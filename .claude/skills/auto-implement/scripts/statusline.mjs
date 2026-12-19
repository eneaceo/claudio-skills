// Barra de estado de Claude Code. Muestra el consumo y lo guarda en
// .claude/consumo.json del proyecto abierto, esté donde esté este script,
// para que /auto-implement pueda consultarlo.
import { writeFileSync } from 'node:fs'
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

try {
  writeFileSync(destino, JSON.stringify(consumo, null, 2))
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
