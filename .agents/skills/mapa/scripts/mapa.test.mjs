// Uso: node --test mapa.test.mjs
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'

const proyecto = {
  '.gitignore': 'ignorado/\n',
  'ignorado/x.js': 'function oculta() {}\n',
  'src/app.ts': [
    "import { a } from './util/index.js'",
    'import {',
    '  b,',
    "} from '@/datos/años'",
    "import React from 'react'",
    'export default async function arrancar() {',
    '  if (a) {',
    '  }',
    '}',
    'class Caja<T> {',
    '  async abrir(x: number): Promise<void> {',
    '  }',
    '}',
    'export type Id = string',
    'export const enum Color { Rojo }',
  ].join('\r\n'),
  'src/util/index.ts': 'export const a = 1\n',
  'src/datos/años.ts': 'export const b = 1\n',
  'src/react.ts': '',
  'py/pkg/__init__.py': '',
  'py/pkg/uno.py': 'import json\nfrom . import dos\nfrom .dos import f\nfrom pkg.tres import g\nLIMITE = 3\nclass A:\n    def m(self):\n        pass\n',
  'py/pkg/dos.py': 'def f(): pass\n',
  'py/pkg/tres.py': 'def g(): pass\n',
  'py/pkg/json.txt': '',
  'go/main.go': 'func (s *Srv) Servir() {\n}\ntype Srv struct {\n',
  'rs/lib.rs': 'pub(crate) async fn correr() {}\npub struct Motor;\n',
  'java/com/x/Uno.java': 'import com.x.Dos;\nimport java.util.List;\npublic final class Uno {\n  public static List<String> leer(int a) {\n    return otra(a);\n',
  'java/com/x/Dos.java': 'class Dos {}\n',
  'php/a.php': '<?php\nfinal class Foto {\n  public function ver() {}\n',
  'doc/guia.md': '# Guía de uso\n```\n# no es un título\n```\nMira `src/app.ts` y [dos](../py/pkg/dos.py#f) y https://x.com\n',
}

test('extrae definiciones e importaciones', () => {
  const raiz = mkdtempSync(join(tmpdir(), 'mapa-'))
  try {
    for (const [ruta, texto] of Object.entries(proyecto)) {
      mkdirSync(dirname(join(raiz, ruta)), { recursive: true })
      writeFileSync(join(raiz, ruta), texto)
    }
    execFileSync('git', ['init', '-q'], { cwd: raiz })
    const script = join(import.meta.dirname, 'mapa.mjs')
    // Desde una subcarpeta debe dar el mismo resultado.
    execFileSync('node', [script], { cwd: join(raiz, 'src') })
    const lineas = readFileSync(join(raiz, '.mapa/mapa.txt'), 'utf8').trim().split('\n')
    assert.deepEqual(lineas.sort(), [
      'doc/guia.md:1 def h1 Guía de uso',
      'doc/guia.md:5 imp py/pkg/dos.py',
      'doc/guia.md:5 imp src/app.ts',
      'go/main.go:1 def func Servir',
      'go/main.go:3 def type Srv',
      'java/com/x/Dos.java:1 def class Dos',
      'java/com/x/Uno.java:1 imp java/com/x/Dos.java',
      'java/com/x/Uno.java:2 ext java.util.List',
      'java/com/x/Uno.java:3 def class Uno',
      'java/com/x/Uno.java:4 def method leer',
      'php/a.php:2 def class Foto',
      'php/a.php:3 def function ver',
      'py/pkg/dos.py:1 def def f',
      'py/pkg/tres.py:1 def def g',
      'py/pkg/uno.py:1 ext json',
      'py/pkg/uno.py:2 imp py/pkg/dos.py',
      'py/pkg/uno.py:4 imp py/pkg/tres.py',
      'py/pkg/uno.py:5 def const LIMITE',
      'py/pkg/uno.py:6 def class A',
      'py/pkg/uno.py:7 def def m',
      'rs/lib.rs:1 def fn correr',
      'rs/lib.rs:2 def struct Motor',
      'src/app.ts:1 imp src/util/index.ts',
      'src/app.ts:10 def class Caja',
      'src/app.ts:11 def method abrir',
      'src/app.ts:14 def type Id',
      'src/app.ts:15 def enum Color',
      'src/app.ts:4 imp src/datos/años.ts',
      'src/app.ts:5 ext react',
      'src/app.ts:6 def function arrancar',
      'src/datos/años.ts:1 def const b',
      'src/util/index.ts:1 def const a',
    ].sort())
    assert.equal(execFileSync('git', ['status', '--porcelain', '.mapa'], { cwd: raiz, encoding: 'utf8' }), '')
  } finally {
    rmSync(raiz, { recursive: true, force: true })
  }
})
