// Vista en vivo de la última ejecución de /auto-implement: qué hace cada agente y cuánto gasta.
// Uso, desde la raíz del proyecto y en otra terminal: node seguir.mjs [--una-vez]
// Solo lee los registros que Claude Code y Codex ya guardan, así que no gasta tokens.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, join, resolve } from 'node:path'

const proyecto = resolve('.')
const claude = join(
  process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude'),
  'projects',
  proyecto.replace(/[^a-zA-Z0-9]/g, '-'),
)
const codex = join(process.env.CODEX_HOME || join(homedir(), '.codex'), 'sessions')

const listar = (carpeta, opciones) =>
  existsSync(carpeta) ? readdirSync(carpeta, opciones).map(nombre => join(carpeta, nombre)) : []
const recientes = rutas =>
  rutas
    .filter(ruta => ruta.endsWith('.jsonl'))
    .map(ruta => ({ ruta, cambio: statSync(ruta).mtimeMs }))
    .sort((a, b) => b.cambio - a.cambio)

function lineas(ruta) {
  return readFileSync(ruta, 'utf8')
    .split('\n')
    .flatMap(linea => {
      try {
        return [JSON.parse(linea)]
      } catch {
        return [] // Línea vacía o a medio escribir.
      }
    })
}

const unaLinea = texto => String(texto ?? '').replace(/\s+/g, ' ').trim()

function inicioDeEjecucion(registro) {
  return registro.find(
    l =>
      l.type === 'user' &&
      typeof l.message?.content === 'string' &&
      l.message.content.includes('<command-name>/auto-implement</command-name>'),
  )
}

function buscarEjecucion() {
  for (const { ruta, cambio } of recientes(listar(claude))) {
    if (!readFileSync(ruta, 'utf8').includes('/auto-implement</command-name>')) continue
    const registro = lineas(ruta)
    const inicio = inicioDeEjecucion(registro)
    if (inicio) return { ruta, cambio, registro, desde: Date.parse(inicio.timestamp) }
  }
}

function agenteClaude(registro, desde) {
  const usos = new Map() // Cada mensaje se repite en una línea por bloque.
  const acciones = []
  let nota = ''
  let modelo = ''
  let inicio
  let fin
  for (const linea of registro) {
    const hora = Date.parse(linea.timestamp)
    // Los adjuntos pueden traer horas anteriores al propio agente.
    if (!(hora >= desde) || (linea.type !== 'user' && linea.type !== 'assistant')) continue
    inicio ??= hora
    fin = hora
    if (linea.type !== 'assistant') continue
    const { id, usage, content, model } = linea.message
    if (usage) usos.set(id, usage)
    if (model && model !== '<synthetic>') modelo = model
    for (const bloque of content ?? []) {
      if (bloque.type === 'text' && bloque.text.trim()) nota = bloque.text
      if (bloque.type !== 'tool_use') continue
      const e = bloque.input ?? {}
      const detalle = e.description ?? e.file_path ?? e.pattern ?? e.command ?? e.skill ?? ''
      acciones.push(`${bloque.name}: ${unaLinea(detalle)}`)
    }
  }
  let nuevos = 0
  let cache = 0
  for (const u of usos.values()) {
    nuevos += (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.output_tokens ?? 0)
    cache += u.cache_read_input_tokens ?? 0
  }
  return { inicio, fin, modelo, nota, acciones, nuevos, cache }
}

function agenteCodex(registro) {
  const agente = { inicio: Date.parse(registro[0].timestamp), modelo: '', nota: '', acciones: [], nuevos: 0, cache: 0 }
  let primeraCuota
  for (const { timestamp, type, payload: p = {} } of registro) {
    agente.fin = Date.parse(timestamp)
    if (type === 'turn_context') agente.modelo = p.model ?? agente.modelo
    if (p.type === 'thread_settings_applied') agente.modelo = p.thread_settings?.model ?? agente.modelo
    if (p.type === 'task_started') agente.acabado = false
    if (p.type === 'task_complete') agente.acabado = true
    if (p.type === 'token_count') {
      const total = p.info?.total_token_usage
      if (total) {
        agente.cache = total.cached_input_tokens ?? 0
        agente.nuevos = (total.input_tokens ?? 0) - agente.cache + (total.output_tokens ?? 0)
      }
      const cuota = p.rate_limits?.primary?.used_percent
      if (typeof cuota === 'number') {
        primeraCuota ??= cuota
        agente.cuota = `5 h al ${Math.round(cuota)}% (+${Math.max(0, Math.round(cuota - primeraCuota))})`
      }
    }
    if (p.type !== 'item_completed') continue
    const { item } = p
    if (item.type === 'UserMessage') {
      agente.ticket ??= JSON.stringify(item.content).match(/\.tickets\/[^`"]*\/([^/`"]+)\.md/)?.[1]
    }
    if (item.type === 'AgentMessage') agente.nota = item.content.map(c => c.text).join(' ')
    if (item.type === 'CommandExecution') agente.acciones.push(`Orden: ${unaLinea(item.command.at(-1))}`)
    if (item.type === 'FileChange') {
      agente.acciones.push(`Edita: ${Object.keys(item.changes).map(ruta => basename(ruta)).join(', ')}`)
    }
  }
  return agente
}

function agentes(ejecucion) {
  const coordinador = {
    nombre: 'Coordinador',
    ...agenteClaude(ejecucion.registro, ejecucion.desde),
    acabado: false,
    cambio: ejecucion.cambio,
  }

  const subagentes = listar(join(ejecucion.ruta.replace(/\.jsonl$/, ''), 'subagents'))
    .filter(ruta => ruta.endsWith('.jsonl'))
    .flatMap(ruta => {
      const cambio = statSync(ruta).mtimeMs
      let meta = {}
      let reanudado = false
      try {
        const rutaMeta = ruta.replace(/jsonl$/, 'meta.json')
        meta = JSON.parse(readFileSync(rutaMeta, 'utf8'))
        // Al acabar se escriben los dos archivos a la vez. Si el registro sigue creciendo, ha vuelto al trabajo.
        reanudado = cambio - statSync(rutaMeta).mtimeMs > 2000
      } catch {
        // Aún sin escribir.
      }
      const agente = agenteClaude(lineas(ruta), ejecucion.desde)
      if (!agente.inicio) return []
      return [{
        ...agente,
        nombre: meta.description ?? 'Subagente',
        id: basename(ruta, '.jsonl').replace(/^agent-/, ''),
        padre: meta.parentAgentId,
        acabado: meta.finished === true && !reanudado,
        cambio,
      }]
    })

  const deCodex = recientes(listar(codex, { recursive: true }))
    .filter(({ cambio }) => cambio >= ejecucion.desde)
    .flatMap(({ ruta, cambio }) => {
      const registro = lineas(ruta)
      const sesion = registro[0]?.payload
      if (sesion?.originator !== 'codex_exec' || resolve(sesion.cwd) !== proyecto) return []
      const agente = agenteCodex(registro)
      if (agente.inicio < ejecucion.desde) return []
      return [{ ...agente, nombre: `Codex · ${agente.ticket ?? 'sin ticket'}`, cambio }]
    })

  // Por orden de inicio, con los ejes de revisión debajo de su revisor.
  const pasos = [...subagentes, ...deCodex].sort((a, b) => a.inicio - b.inicio)
  const hijosDe = id => pasos.filter(a => a.padre === id).map(a => ({ ...a, hijo: true }))
  return [coordinador, ...pasos.filter(a => !a.padre).flatMap(a => [a, ...(a.id ? hijosDe(a.id) : [])])]
}

const miles = n => (n < 1000 ? `${n}` : n < 1e6 ? `${Math.round(n / 1000)}k` : `${(n / 1e6).toFixed(1)}M`)
const duracion = ms => {
  const s = Math.max(0, Math.round(ms / 1000))
  return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min`
}

function cuotaClaude() {
  try {
    const c = JSON.parse(readFileSync(join(proyecto, '.claude', 'consumo.json'), 'utf8'))
    const pct = v => (typeof v === 'number' ? `${Math.round(v)}%` : '–')
    return `Claude: 5 h ${pct(c.cincoHoras)} · 7 días ${pct(c.sieteDias)}`
  } catch {
    return 'Claude: sin datos de cuota'
  }
}

// Lo que subió el límite de 5 h de Claude mientras trabajaba el agente.
function cuotaDeAgente(historial, desde, hasta) {
  const antes = historial.findLast(h => h.hora <= desde)
  const tramo = [...(antes ? [antes] : []), ...historial.filter(h => h.hora > desde && h.hora <= hasta)]
  const ultima = tramo.at(-1)
  if (!ultima || ultima.hora < desde) return
  // Si la ventana se reinició a medias, solo cuenta desde el reinicio.
  const primera = tramo.find(h => h.reinicioCincoHoras === ultima.reinicioCincoHoras)
  const subida = Math.max(0, Math.round(ultima.cincoHoras - primera.cincoHoras))
  return `5 h al ${Math.round(ultima.cincoHoras)}% (+${subida})`
}

function pintar() {
  const ejecucion = buscarEjecucion()
  if (!ejecucion) return `No hay ninguna ejecución de /auto-implement en ${claude}.`

  const todos = agentes(ejecucion)
  const [coordinador, ...resto] = todos
  const enMarcha = resto.filter(a => !a.acabado)
  const paso = enMarcha.findLast(a => !a.hijo) ?? coordinador
  const salida = [
    `AUTO-IMPLEMENT · ${duracion(Date.now() - ejecucion.desde)} desde el inicio · ${cuotaClaude()}`,
    `Paso actual: ${paso.nombre}`,
    '',
  ]

  // Solo la sesión del coordinador: las demás pueden guardar valores atrasados.
  const sesion = basename(ejecucion.ruta, '.jsonl')
  const ruta = join(proyecto, '.claude', 'consumo-historial.jsonl')
  const historial = (existsSync(ruta) ? lineas(ruta) : [])
    .filter(h => h.sesion === sesion)
    .map(h => ({ ...h, hora: Date.parse(h.actualizado) }))
  // Los agentes de Codex traen su cuota, y los ejes van en paralelo dentro de la de su revisor.
  for (const a of todos) {
    if (a.hijo || a.cuota || a.nombre.startsWith('Codex')) continue
    // El margen recoge la barra de estado que se refresca justo después de acabar.
    a.cuota = cuotaDeAgente(historial, a.inicio, a.acabado ? a.fin + 15_000 : Date.now())
  }

  for (const a of todos) {
    const activo = !a.acabado
    const quieto = Date.now() - a.cambio
    const sangria = a.hijo ? '    ' : ''
    const estado = !activo ? '✓' : quieto > 120_000 ? '…' : '●'
    const datos = [
      a.modelo,
      duracion((activo ? Date.now() : a.fin) - a.inicio),
      `${miles(a.nuevos)} tokens + ${miles(a.cache)} de caché`,
      a.cuota,
      activo && quieto > 120_000 && `sin novedades hace ${duracion(quieto)}`,
    ]
    salida.push(`${sangria}${estado} ${a.nombre}  (${datos.filter(Boolean).join(' · ')})`)
    if (!activo) continue
    if (a.nota) salida.push(`${sangria}    «${unaLinea(a.nota)}»`)
    salida.push(...a.acciones.slice(-3).map(accion => `${sangria}    - ${accion}`))
  }

  const ancho = process.stdout.columns
  return salida.map(l => (ancho && l.length >= ancho ? `${l.slice(0, ancho - 2)}…` : l)).join('\n')
}

if (process.argv.includes('--una-vez')) {
  console.log(pintar())
} else {
  const refrescar = () => process.stdout.write(`\x1b[2J\x1b[3J\x1b[H${pintar()}\n\nCtrl+C para salir.\n`)
  refrescar()
  setInterval(refrescar, 3000)
}
