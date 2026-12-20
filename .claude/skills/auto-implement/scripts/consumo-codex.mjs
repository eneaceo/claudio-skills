// Lee la última cuota que Codex guardó en sus sesiones locales y la compara con un umbral.
// Uso: node consumo-codex.mjs [umbral] [reserva]   (por defecto 85 y 0)
// Salida, como consumo.mjs: 0 hay margen; 1 umbral alcanzado o la reserva no cabe en 5 h; 2 sin datos.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const umbral = Number(process.argv[2] ?? 85)
const reserva = Number(process.argv[3] ?? 0)
const porcentaje = valor => Number.isFinite(valor) && valor >= 0 && valor <= 100
if (!porcentaje(umbral) || !porcentaje(reserva) || process.argv.slice(2).some(arg => !arg.trim())) {
  console.log('Uso: node consumo-codex.mjs [umbral] [reserva], los dos en puntos de 0 a 100.')
  process.exit(2)
}

function ultimaCuota() {
  const raiz = join(process.env.CODEX_HOME || join(homedir(), '.codex'), 'sessions')
  let sesiones
  try {
    sesiones = readdirSync(raiz, { recursive: true })
      .filter(nombre => nombre.endsWith('.jsonl'))
      .map(nombre => join(raiz, nombre))
      .map(ruta => ({ ruta, fecha: statSync(ruta).mtimeMs }))
      .sort((a, b) => b.fecha - a.fecha)
  } catch {
    return null
  }
  for (const { ruta } of sesiones) {
    for (const linea of readFileSync(ruta, 'utf8').split('\n').reverse()) {
      if (!linea.includes('"rate_limits"')) continue
      try {
        const cuota = JSON.parse(linea).payload?.rate_limits
        if (cuota?.primary || cuota?.secondary) return cuota
      } catch {
        // Línea a medio escribir: se prueba la anterior.
      }
    }
  }
  return null
}

const cuota = ultimaCuota()
const medidas = [cuota?.primary, cuota?.secondary]
  .filter(ventana => ventana && porcentaje(ventana.used_percent))
  .map(ventana => ({
    cincoHoras: ventana.window_minutes === 300,
    nombre: ventana.window_minutes === 300 ? 'límite de 5 h' : `límite de ${Math.round(ventana.window_minutes / 1440)} días`,
    // Si la ventana ya se reinició, el porcentaje guardado no vale.
    valor: ventana.resets_at * 1000 <= Date.now() ? 0 : ventana.used_percent,
    reinicio: ventana.resets_at,
  }))

if (medidas.length === 0) {
  console.log('Sin datos de cuota de Codex.')
  process.exit(2)
}
console.log(`Codex: ${medidas.map(m => `${m.nombre} ${Math.round(m.valor)}%`).join(' · ')} (umbral ${umbral}%)`)

const sinMargen = medidas.filter(m => m.valor >= umbral || (m.cincoHoras && reserva > 0 && m.valor + reserva >= 100))
for (const m of sinMargen) {
  console.log(`Sin margen en el ${m.nombre}. Se reinicia: ${new Date(m.reinicio * 1000).toLocaleString('es-ES')}.`)
}
if (sinMargen.length > 0) process.exit(1)

if (reserva > 0 && !medidas.some(m => m.cincoHoras)) {
  console.log('Falta el consumo de 5 h para comprobar la reserva.')
  process.exit(2)
}
