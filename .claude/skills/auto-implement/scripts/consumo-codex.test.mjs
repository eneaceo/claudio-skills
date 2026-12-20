import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('./consumo-codex.mjs', import.meta.url))

test('comprueba el margen con la última cuota guardada por Codex', t => {
  const casa = mkdtempSync(join(tmpdir(), 'consumo-codex-'))
  t.after(() => rmSync(casa, { recursive: true, force: true }))
  function ejecutar(umbral = '85', reserva = '20') {
    const env = { ...process.env, CODEX_HOME: casa }
    const result = spawnSync(process.execPath, [script, umbral, reserva], { env })
    assert.equal(result.stderr.toString(), '')
    return result.status
  }
  assert.equal(ejecutar(), 2)

  const carpeta = join(casa, 'sessions/2026/12/20')
  mkdirSync(carpeta, { recursive: true })
  const enUnaHora = Math.floor(Date.now() / 1000) + 3600
  const haceUnaHora = enUnaHora - 7200
  const ventana = (used_percent, window_minutes, resets_at = enUnaHora) => ({ used_percent, window_minutes, resets_at })
  const linea = (primary, secondary = null) =>
    JSON.stringify({ type: 'event_msg', payload: { type: 'token_count', rate_limits: { primary, secondary } } })
  function salida(lineas, ...args) {
    writeFileSync(join(carpeta, 'rollout-1.jsonl'), lineas.join('\n'))
    return ejecutar(...args)
  }
  assert.equal(salida([linea(ventana(79, 300))]), 0)
  assert.equal(salida([linea(ventana(80, 300))]), 1)
  assert.equal(salida([linea(ventana(10, 300), ventana(85, 10080))]), 1)
  assert.equal(salida([linea(ventana(95, 300, haceUnaHora))]), 0)
  assert.equal(salida([linea(ventana(95, 300)), linea(ventana(10, 300)), '{"rate_limits"']), 0)
  assert.equal(salida([linea(null)]), 2)
  assert.equal(salida([linea(ventana(10, 10080))]), 2)
  assert.equal(salida([linea(ventana(10, 10080))], '85', '0'), 0)
  assert.equal(salida([linea(ventana(10, 300))], '101'), 2)
})
