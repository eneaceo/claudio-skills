// Barra de estado de Claude Code. Muestra el consumo y lo guarda en
// .claude/consumo.json del proyecto abierto, esté donde esté este script,
// para que /auto-implement pueda consultarlo.
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

let entrada = ''
for await (const trozo of process.stdin) entrada += trozo

let datos = {}
try {
  datos = JSON.parse(entrada)
} catch {
  process.stdout.write('consumo: sin datos')
  process.exit(0)
}

const proyecto = datos.workspace?.project_dir ?? datos.cwd ?? process.cwd()
const destino = join(proyecto, '.claude', 'consumo.json')

function porcentajeContexto(ventana) {
  if (!ventana) return null
  if (typeof ventana.used_percentage === 'number') return ventana.used_percentage
  const uso = ventana.current_usage
  if (!uso || !ventana.context_window_size) return null
  const usados =
    (uso.input_tokens ?? 0) +
    (uso.cache_creation_input_tokens ?? 0) +
    (uso.cache_read_input_tokens ?? 0)
  return (usados / ventana.context_window_size) * 100
}

const consumo = {
  actualizado: new Date().toISOString(),
  sesion: datos.session_id ?? null,
  contexto: porcentajeContexto(datos.context_window),
  cincoHoras: datos.rate_limits?.five_hour?.used_percentage ?? null,
  sieteDias: datos.rate_limits?.seven_day?.used_percentage ?? null,
  reinicioCincoHoras: datos.rate_limits?.five_hour?.resets_at ?? null,
}

let anterior = {}
try {
  anterior = JSON.parse(readFileSync(destino, 'utf8'))
} catch {
  // Primera vez.
}

// Dentro de una ventana el consumo solo sube: un valor menor de otra sesión es de una que está parada.
const atrasado =
  anterior.sesion !== consumo.sesion &&
  anterior.reinicioCincoHoras === consumo.reinicioCincoHoras &&
  anterior.cincoHoras > consumo.cincoHoras

try {
  if (!atrasado) writeFileSync(destino, JSON.stringify(consumo, null, 2))
  // Historial para que seguir.mjs calcule lo que gasta cada agente.
  const cambia = anterior.sesion !== consumo.sesion || anterior.cincoHoras !== consumo.cincoHoras
  if (cambia && typeof consumo.cincoHoras === 'number') {
    const { actualizado, sesion, cincoHoras, reinicioCincoHoras } = consumo
    appendFileSync(
      join(proyecto, '.claude', 'consumo-historial.jsonl'),
      `${JSON.stringify({ actualizado, sesion, cincoHoras, reinicioCincoHoras })}\n`,
    )
  }
} catch {
  // La barra de estado no debe fallar por no poder escribir.
}

const formato = (valor) => (typeof valor === 'number' ? `${Math.round(valor)}%` : '–')
const partes = [
  datos.model?.display_name,
  `contexto ${formato(consumo.contexto)}`,
  `5 h ${formato(consumo.cincoHoras)}`,
  `7 días ${formato(consumo.sieteDias)}`,
]
process.stdout.write(partes.filter(Boolean).join(' · '))
