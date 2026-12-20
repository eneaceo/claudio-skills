// Hook PreToolUse: no deja crear una PR si fallan los tipos, el lint o los tests.
// Salida 2: Claude Code bloquea la orden y Claude lee el motivo. Con cualquier otro error, la deja pasar.
import { spawn } from 'node:child_process'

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

const fallos = (await Promise.all(['typecheck', 'lint', 'test'].map(comprobar))).filter(r => r.codigo !== 0)
if (fallos.length > 0) {
  for (const { script, salida } of fallos) console.error(`Falla npm run ${script}:\n${salida.slice(-3000)}\n`)
  console.error('La PR no se ha creado. Corrige los fallos sin debilitar los tests, o explica qué lo impide.')
  process.exitCode = 2
}
