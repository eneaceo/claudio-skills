// Genera .mapa/mapa.txt en la raíz del repositorio, con un dato por línea: «ruta:línea tipo valor».
// Uso: node mapa.mjs   (requiere git; no tiene dependencias ni usa la red)
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, posix, resolve } from 'node:path'

const MAX_BYTES = 5_000_000
const MAX_LINEA = 1000 // Salta el código minificado.

const git = (cwd, ...args) =>
  execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 2 ** 28, stdio: ['ignore', 'pipe', 'ignore'] })

// Cada patrón de definición captura [tipo, nombre]. Si solo captura el nombre, el tipo es el indicado al lado.
const JS = {
  defs: [
    [/^\s*(?:export\s+)?(?:default\s+)?(?:declare\s+)?(?:abstract\s+)?(?:async\s+|const\s+(?=enum\b))?(function|class|interface|enum|namespace)\b\s*\*?\s*([\w$]+)/],
    [/^\s*(?:export\s+)?(?:declare\s+)?(type)\s+([\w$]+)\s*[=<]/],
    [/^(?:export\s+)?(?:declare\s+)?(const|let|var)\s+([\w$]+)/],
    [/^\s+(?:(?:public|private|protected|static|override|async|get|set)\s+)*(?!(?:if|for|while|switch|catch|with|function|return)\b)([\w$#]+)\s*(?:<[^>]*>)?\([^;]*\)\s*(?::[^;=]+)?\{\s*$/, 'method'],
  ],
  imports: importsJs,
}
const JVM = {
  soloCodigo: true,
  defs: [
    [/^\s*(?:[a-z]+\s+)*(class|interface|enum|record|struct|object|trait)\s+(\w+)/],
    [/^\s*(?:[a-z]+\s+)*(fun)\s+(?:<[^>]*>\s*)?(?:\w+\.)?(\w+)/],
    [/^\s*(?:(?:public|private|protected|internal|static|final|abstract|override|virtual|async|synchronized)\s+)+(?:<[^>]*>\s*)?(?:[\w<>[\],.?]+\s+)*(\w+)\s*\(/, 'method'],
  ],
  imports: importsJvm,
}
const PY = {
  soloCodigo: true,
  defs: [[/^\s*(?:async\s+)?(def|class)\s+(\w+)/], [/^([A-Z][A-Z0-9_]+)\s*(?::[^=]+)?=/, 'const']],
  imports: importsPy,
}
const GO = { defs: [[/^(func)\s+(?:\([^)]*\)\s*)?(\w+)/], [/^(type|const|var)\s+(\w+)/]] }
const RUST = {
  defs: [[/^\s*(?:pub(?:\([^)]*\))?\s+)?(?:(?:async|unsafe|const)\s+)*(fn|struct|enum|trait|mod|type|const|static|macro_rules!)\s+(\w+)/]],
}
const PHP = {
  defs: [[/^\s*(?:(?:public|private|protected|static|final|abstract|readonly)\s+)*(function|class|interface|trait|enum)\s+&?(\w+)/]],
}
const MD = { md: true, defs: [], imports: importsMd }

const LENGUAJES = {
  js: JS, jsx: JS, mjs: JS, cjs: JS, ts: JS, tsx: JS, mts: JS, cts: JS, vue: JS, svelte: JS,
  py: PY, go: GO, rs: RUST, java: JVM, kt: JVM, cs: JVM, php: PHP, md: MD, mdx: MD,
}

const extension = (ruta) => posix.extname(ruta).slice(1).toLowerCase()
const sinExtension = (ruta) => ruta.slice(0, ruta.length - posix.extname(ruta).length)
const lenguaje = (ruta) => LENGUAJES[extension(ruta)]

let raiz
try {
  // Git de MSYS2 devuelve rutas absolutas POSIX que Node en Windows no reconoce.
  raiz = resolve(git(process.cwd(), 'rev-parse', '--show-cdup').trim())
} catch {
  console.error('No hay ningún repositorio de git en esta carpeta, o git no está instalado.')
  process.exit(1)
}
// Incluye los archivos nuevos sin añadir y respeta .gitignore. Un archivo en conflicto sale repetido.
const archivos = [...new Set(git(raiz, 'ls-files', '-z', '--cached', '--others', '--exclude-standard').split('\0'))]
  .filter(Boolean)
  .sort()

// «src/a/index.ts» se encuentra como «src/a/index.ts», «src/a/index» y «src/a», y por el final de esas rutas.
const exactos = new Map()
const sufijos = new Map()
const anadir = (mapa, clave, ruta) => (mapa.has(clave) ? mapa.get(clave).push(ruta) : mapa.set(clave, [ruta]))
for (const ruta of archivos) {
  const corta = sinExtension(ruta)
  for (const clave of new Set([ruta, corta, corta.replace(/\/(index|__init__)$/, '')])) {
    anadir(exactos, clave, ruta)
    for (let i = clave.indexOf('/'); i !== -1; i = clave.indexOf('/', i + 1)) {
      anadir(sufijos, clave.slice(i + 1), ruta)
    }
  }
}

// Con varias coincidencias gana la del mismo lenguaje y, después, la que comparte más carpetas con el origen.
function elegir(rutas, origen) {
  // En Python y Java solo se importa código: «import json» no es «json.txt».
  if (lenguaje(origen).soloCodigo) rutas = rutas?.filter((ruta) => lenguaje(ruta) === lenguaje(origen))
  if (!rutas?.length) return
  const cercania = (ruta) => {
    const [a, b] = [ruta.split('/'), origen.split('/')]
    let i = 0
    while (i < a.length && a[i] === b[i]) i++
    return i + (lenguaje(ruta) === lenguaje(origen) ? 1000 : 0)
  }
  return rutas.reduce((mejor, ruta) => (cercania(ruta) > cercania(mejor) ? ruta : mejor))
}

const exacto = (ruta, origen) => elegir(exactos.get(posix.normalize(ruta)), origen)
const relativo = (ruta, origen) => exacto(posix.join(posix.dirname(origen), ruta), origen)
// Un nombre suelto («json», «react») no se busca por el final: coincidiría con archivos que no son.
const porFinal = (ruta, origen) =>
  exacto(ruta, origen) ?? (ruta.includes('/') ? elegir(sufijos.get(ruta), origen) : undefined)

function importsJs(linea, origen) {
  const halladas = linea.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)(['"])([^'"]+)\1/g)
  return [...halladas].map(([, , texto]) => {
    const spec = texto.replace(/\?.*$/, '')
    // En TypeScript, «./a.js» puede ser «./a.ts».
    const opciones = [spec, spec.replace(/\.[cm]?jsx?$/, '')]
    for (const opcion of opciones) {
      let ruta
      if (opcion.startsWith('.')) ruta = relativo(opcion, origen)
      else if (/^[@~]\//.test(opcion)) {
        const resto = opcion.slice(2)
        ruta = elegir(sufijos.get(`src/${resto}`), origen) ?? exacto(`src/${resto}`, origen) ?? porFinal(resto, origen)
      } else if (opcion.includes('/')) ruta = porFinal(opcion, origen)
      if (ruta) return [ruta]
    }
    return [undefined, texto]
  })
}

function importsPy(linea, origen) {
  const buscar = (modulo) => {
    const [, puntos, resto] = modulo.match(/^(\.*)(.*)$/)
    const ruta = resto.replaceAll('.', '/')
    if (puntos) return relativo(`${'../'.repeat(puntos.length - 1)}${ruta}` || '.', origen)
    return porFinal(ruta, origen) ?? exacto(`src/${ruta}`, origen) ?? relativo(ruta, origen)
  }
  const desde = linea.match(/^\s*from\s+(\.*[\w.]*)\s+import\s+([^#]*)/)
  if (desde) {
    const [, modulo, nombres] = desde
    const base = modulo.endsWith('.') ? modulo : `${modulo}.`
    // «from a import b» puede importar el módulo a/b.py o un nombre de a.py.
    const submodulos = nombres
      .split(',')
      .map((nombre) => nombre.match(/\w+/)?.[0])
      .map((nombre) => nombre && buscar(base + nombre))
      .filter(Boolean)
    return submodulos.length > 0 ? submodulos.map((ruta) => [ruta]) : [[buscar(modulo), modulo]]
  }
  const directo = linea.match(/^\s*import\s+([\w.]+(?:\s+as\s+\w+)?(?:\s*,\s*[\w.]+(?:\s+as\s+\w+)?)*)\s*(?:#.*)?$/)
  if (!directo) return []
  return directo[1].split(',').map((parte) => {
    const modulo = parte.trim().split(/\s+/)[0]
    return [buscar(modulo), modulo]
  })
}

function importsJvm(linea, origen) {
  if (extension(origen) === 'cs') return []
  const nombre = linea.match(/^\s*import\s+(?:static\s+)?([\w.]+)/)?.[1]
  if (!nombre) return []
  const ruta = nombre.replaceAll('.', '/')
  // El segundo intento cubre «import static paquete.Clase.metodo».
  return [[porFinal(ruta, origen) ?? porFinal(posix.dirname(ruta), origen), nombre]]
}

function importsMd(linea, origen) {
  const halladas = linea.matchAll(/\]\(<?([^)>\s#]+)|`([^`\s]+\.\w+)`/g)
  return [...halladas].map(([, enlace, codigo]) => {
    const texto = enlace ?? codigo
    return [relativo(texto, origen) ?? porFinal(texto.replace(/^\.?\//, ''), origen)]
  })
}

const datos = []
const importadores = new Map()
const carpetas = new Map()
const sinAnalizar = new Map()
let analizados = 0
const omitidos = []

for (const ruta of archivos) {
  const reglas = lenguaje(ruta)
  if (!reglas) {
    const tipo = posix.extname(ruta) || posix.basename(ruta)
    sinAnalizar.set(tipo, (sinAnalizar.get(tipo) ?? 0) + 1)
    continue
  }
  let texto
  try {
    const info = statSync(join(raiz, ruta))
    if (info.size > MAX_BYTES) throw new Error('demasiado grande')
    texto = readFileSync(join(raiz, ruta), 'utf8')
  } catch {
    omitidos.push(ruta) // Demasiado grande, o borrado sin confirmar.
    continue
  }
  analizados++
  const carpeta = posix.dirname(ruta).split('/').slice(0, 3).join('/')
  const total = carpetas.get(carpeta) ?? { archivos: 0, defs: 0 }
  carpetas.set(carpeta, total)
  total.archivos++

  let enBloque = false
  const vistos = new Set()
  texto.split(/\r?\n/).forEach((linea, i) => {
    if (linea.length > MAX_LINEA) return
    const sitio = `${ruta}:${i + 1}`
    if (reglas.md) {
      if (/^\s*(```|~~~)/.test(linea)) enBloque = !enBloque
      if (enBloque) return
      const titulo = linea.match(/^(#{1,6})\s+(.+?)\s*#*$/)
      if (titulo) {
        datos.push(`${sitio} def h${titulo[1].length} ${titulo[2]}`)
        total.defs++
      }
    }
    for (const [patron, tipo] of reglas.defs) {
      const hallado = linea.match(patron)
      if (!hallado) continue
      datos.push(`${sitio} def ${tipo ?? hallado[1]} ${tipo ? hallado[1] : hallado[2]}`)
      total.defs++
      break
    }
    for (const [destino, externo] of reglas.imports?.(linea, ruta) ?? []) {
      const valor = destino ? `imp ${destino}` : externo && `ext ${externo}`
      if (!valor || destino === ruta || vistos.has(valor)) continue
      vistos.add(valor)
      datos.push(`${sitio} ${valor}`)
      if (destino) importadores.set(destino, (importadores.get(destino) ?? 0) + 1)
    }
  })
}

mkdirSync(join(raiz, '.mapa'), { recursive: true })
writeFileSync(join(raiz, '.mapa/.gitignore'), '*\n')
writeFileSync(join(raiz, '.mapa/mapa.txt'), datos.join('\n') + '\n')

const mayores = (entradas, valor, n) => [...entradas].sort((a, b) => valor(b) - valor(a)).slice(0, n)
console.log(`${raiz}/.mapa/mapa.txt: ${datos.length} datos de ${analizados} archivos`)
if (omitidos.length) {
  console.log(`Omitidos por tamaño o por no poder leerse (${omitidos.length}): ${omitidos.slice(0, 10).join(', ')}`)
}
if (sinAnalizar.size) {
  console.log(`Sin analizar: ${mayores(sinAnalizar, (e) => e[1], 10).map(([tipo, n]) => `${tipo} ${n}`).join(', ')}`)
}
console.log(`\nCarpetas con más definiciones (${Math.min(25, carpetas.size)} de ${carpetas.size}):`)
for (const [carpeta, t] of mayores(carpetas, (e) => e[1].defs, 25)) {
  console.log(`  ${carpeta}  ${t.archivos} archivos, ${t.defs} definiciones`)
}
console.log('\nArchivos más importados:')
for (const [ruta, n] of mayores(importadores, (e) => e[1], 15)) console.log(`  ${ruta}  ${n}`)
