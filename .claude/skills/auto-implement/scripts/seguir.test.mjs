import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('./seguir.mjs', import.meta.url))

test('muestra el paso actual y el gasto de cada agente de la última ejecución', t => {
  const casa = realpathSync(mkdtempSync(join(tmpdir(), 'seguir-')))
  t.after(() => rmSync(casa, { recursive: true, force: true }))
  const env = { ...process.env, CLAUDE_CONFIG_DIR: casa, CODEX_HOME: casa }
  const ejecutar = () => spawnSync(process.execPath, [script, '--una-vez'], { cwd: casa, env }).stdout.toString()
  assert.match(ejecutar(), /No hay ninguna ejecución/)

  const claude = join(casa, 'projects', casa.replace(/[^a-zA-Z0-9]/g, '-'))
  const subagentes = join(claude, 'sesion', 'subagents')
  mkdirSync(subagentes, { recursive: true })
  const guardar = (ruta, lineas) => writeFileSync(ruta, lineas.map(l => JSON.stringify(l)).join('\n'))
  const timestamp = new Date().toISOString()
  const respuesta = {
    type: 'assistant',
    timestamp,
    message: {
      id: 'msg_1',
      model: 'opus',
      usage: { input_tokens: 500, output_tokens: 1500, cache_read_input_tokens: 9000 },
      content: [{ type: 'tool_use', name: 'Bash', input: { description: 'Pasar los tests' } }],
    },
  }
  guardar(join(claude, 'sesion.jsonl'), [
    { type: 'user', timestamp, message: { content: '<command-name>/auto-implement</command-name>' } },
  ])
  // El mismo mensaje en dos líneas solo cuenta una vez.
  guardar(join(subagentes, 'agent-a1.jsonl'), [respuesta, respuesta])
  writeFileSync(join(subagentes, 'agent-a1.meta.json'), JSON.stringify({ description: 'Revisar el ticket 07' }))

  const hace = segundos => new Date(Date.parse(timestamp) - segundos * 1000).toISOString()
  mkdirSync(join(casa, '.claude'))
  guardar(join(casa, '.claude', 'consumo-historial.jsonl'), [
    { actualizado: timestamp, sesion: 'sesion', cincoHoras: 40, reinicioCincoHoras: 1 },
    { actualizado: hace(-0.001), sesion: 'sesion', cincoHoras: 47, reinicioCincoHoras: 1 },
    { actualizado: timestamp, sesion: 'otra', cincoHoras: 12, reinicioCincoHoras: 1 },
  ])

  const salida = ejecutar()
  assert.match(salida, /Revisar el ticket 07  \(.*5 h al 47% \(\+7\)/)
  assert.match(salida, /Paso actual: Revisar el ticket 07/)
  assert.match(salida, /2k tokens \+ 9k de caché/)
  assert.match(salida, /Bash: Pasar los tests/)
})
