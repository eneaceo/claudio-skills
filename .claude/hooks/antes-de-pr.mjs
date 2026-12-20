import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

let entrada = ''
for await (const trozo of process.stdin) entrada += trozo
const orden = JSON.parse(entrada).tool_input?.command ?? ''
if (!/\bgh(\.exe)?\s+pr\s+create\b/.test(orden)) process.exit(0)

const comprobar = script =>
  new Promise(resolver => {
    const hijo = spawn(`npm run -s ${script}`, { cwd: process.env.CLAUDE_PROJECT_DIR, shell: true })
    let salida = ''
    hijo.stdout.on('data', datos => (salida += datos))
    hijo.stderr.on('data', datos => (salida += datos))
    hijo.on('close', codigo => resolver({ script, codigo, salida }))
  })

const paquete = join(process.env.CLAUDE_PROJECT_DIR, 'package.json')
const scripts = (existsSync(paquete) && JSON.parse(readFileSync(paquete, 'utf8')).scripts) || {}
// «npm init» crea un script test que siempre falla.
const falta = script => !scripts[script] || scripts[script].includes('no test specified')
const todos = ['typecheck', 'lint', 'test']
const ausentes = todos.filter(falta)

const fallos = (await Promise.all(todos.filter(script => !falta(script)).map(comprobar))).filter(r => r.codigo !== 0)
if (fallos.length > 0) {
  for (const { script, salida } of fallos) console.error(`Falla npm run ${script}:\n${salida.slice(-3000)}\n`)
  console.error('La PR no se ha creado. Corrige los fallos sin debilitar los tests, o explica qué lo impide.')
  process.exitCode = 2
} else if (ausentes.length > 0) {
  const aviso = `El hook no ha comprobado ${ausentes.join(', ')}: package.json no tiene esos scripts.`
  const additionalContext = `${aviso} Si el proyecto los comprueba de otra forma y no lo has hecho ya, ejecútala e indica el resultado.`
  console.log(JSON.stringify({ systemMessage: aviso, hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext } }))
}
