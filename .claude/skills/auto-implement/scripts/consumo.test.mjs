import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('./consumo.mjs', import.meta.url))

test('comprueba el margen solo con datos fiables', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'consumo-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  mkdirSync(join(cwd, '.claude'))
  function salida(datos, umbral = '85', reserva = '20') {
    const consumo = { actualizado: new Date().toISOString(), contexto: 10, ...datos }
    writeFileSync(join(cwd, '.claude/consumo.json'), JSON.stringify(consumo))
    const result = spawnSync(process.execPath, [script, umbral, reserva], { cwd })
    assert.equal(result.stderr.toString(), '')
    return result.status
  }
  assert.equal(salida({ cincoHoras: 79 }), 0)
  assert.equal(salida({ cincoHoras: 80 }), 1)
  assert.equal(salida({ sieteDias: 85 }), 1)
  assert.equal(salida({}), 2)
  assert.equal(salida({}, '85', '0'), 0)
  assert.equal(salida({ cincoHoras: 10, actualizado: 'ayer' }), 2)
  assert.equal(salida({ cincoHoras: 10, actualizado: new Date(Date.now() - 960000) }), 2)
  assert.equal(salida({ cincoHoras: 10 }, '101'), 2)
  assert.equal(salida({ cincoHoras: 10 }, '85', '-1'), 2)
})
