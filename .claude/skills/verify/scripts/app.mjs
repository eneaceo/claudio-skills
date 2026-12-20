// Abre la app real en Electron con una base de datos temporal y ejecuta un escenario sobre ella.
// Uso, desde la raíz del proyecto: node app.mjs [escenario.mjs]   (sin escenario, solo hace una captura)
// Salida: 0 el escenario ha pasado; 1 ha fallado. Deja las capturas en la carpeta que imprime.
import { spawn, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const deProyecto = ruta => pathToFileURL(resolve(ruta)).href

if (process.versions.electron) dentroDeElectron()
else fueraDeElectron()

function fueraDeElectron() {
  const compilacion = spawnSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build'], { encoding: 'utf8' })
  if (compilacion.status !== 0) {
    console.error(compilacion.stdout + compilacion.stderr)
    process.exit(1)
  }
  const carpeta = mkdtempSync(join(tmpdir(), 'nicetickets-verify-'))
  console.log(`Capturas y datos: ${carpeta}`)
  const env = { ...process.env, NICETICKETS_BD: join(carpeta, 'tickets.db'), VERIFY_CARPETA: carpeta }
  delete env.ELECTRON_RUN_AS_NODE
  const electron = createRequire(resolve('package.json'))('electron')
  const escenario = process.argv[2] ? [resolve(process.argv[2])] : []
  const hijo = spawn(electron, [fileURLToPath(import.meta.url), ...escenario], { env, stdio: 'inherit' })
  const limite = setTimeout(() => {
    console.error('La app no ha terminado en 45 s.')
    hijo.kill()
  }, 45_000)
  hijo.on('exit', codigo => {
    clearTimeout(limite)
    process.exitCode = codigo ?? 1
  })
}

async function dentroDeElectron() {
  const { app, dialog } = await import('electron')
  const carpeta = process.env.VERIFY_CARPETA
  const fallar = error => {
    console.error(error?.stack ?? error)
    app.exit(1)
  }
  process.on('uncaughtException', fallar)
  process.on('unhandledRejection', fallar)
  app.setPath('userData', join(carpeta, 'perfil'))

  const proyecto = join(carpeta, 'Aves')
  mkdirSync(proyecto)
  // Los cuadros de diálogo son de Windows y nadie puede contestarlos aquí.
  dialog.showErrorBox = (titulo, texto) => fallar(`${titulo}: ${texto}`)
  dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [proyecto] })

  app.on('browser-window-created', (_evento, ventana) => {
    ventana.setPosition(-4000, 0) // Fuera de la pantalla, porque una ventana oculta no se pinta.
    const pagina = ventana.webContents
    pagina.on('console-message', evento => console.log(`[interfaz] ${evento.message}`))
    pagina.once('did-finish-load', async () => {
      const enPagina = (funcion, ...args) =>
        pagina.executeJavaScript(`(${funcion})(...${JSON.stringify(args)})`, true)
      const esperar = async (funcion, ...args) => {
        for (const fin = Date.now() + 5000; Date.now() < fin; await new Promise(r => setTimeout(r, 50))) {
          const valor = await enPagina(funcion, ...args)
          if (valor) return valor
        }
        throw new Error(`No se ha cumplido en 5 s: ${funcion}`)
      }
      const captura = async nombre => {
        const ruta = join(carpeta, `${nombre}.png`)
        // Electron rechaza la captura si la ventana aún no se ha pintado.
        for (let intento = 1; ; intento++) {
          await new Promise(r => setTimeout(r, 300))
          try {
            writeFileSync(ruta, (await pagina.capturePage()).toPNG())
            break
          } catch (error) {
            if (intento === 5) throw error
          }
        }
        console.log(`Captura: ${ruta}`)
      }
      try {
        if (process.argv[2]) {
          const { default: escenario } = await import(pathToFileURL(process.argv[2]).href)
          await escenario({ enPagina, esperar, captura, nucleo, proyecto, ventana })
        } else {
          await captura('inicio')
        }
        console.log('OK')
        app.exit(0)
      } catch (error) {
        await captura('fallo').catch(() => {})
        fallar(error)
      }
    })
  })

  const { abrirNucleo } = await import(deProyecto('src/nucleo/nucleo.ts'))
  const nucleo = abrirNucleo(process.env.NICETICKETS_BD)
  await import(deProyecto('src/app/principal.ts'))
}
