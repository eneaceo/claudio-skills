---
name: verify
description: Comprueba un cambio abriendo la app NiceTickets de verdad, con datos de prueba, y mirando el resultado. Úsala antes de dar por terminado un cambio que se vea o se use en la app o en el comando `tickets`.
argument-hint: "[qué comprobar]"
---

Comprobar: $ARGUMENTS

Recorre la parte que ha cambiado como lo haría el usuario, prueba también algo que deba fallar y enseña la salida o la captura. Los tests pueden pasar con un botón fuera de la pantalla, así que abre cada captura con Read antes de dar la interfaz por buena.

Instala las dependencias con `npm install` si falta `node_modules`.

## La app

```bash
node .claude/skills/verify/scripts/app.mjs "<carpeta temporal>/escenario.mjs"
```

Compila la interfaz y abre la app en Electron fuera de la pantalla, con una base de datos y un perfil temporales, así que no toca los datos reales. Sin escenario, solo hace una captura de la pantalla inicial. Termina con 0 si el escenario pasa y con 1 si falla, y entonces deja `fallo.png`.

Escribe el escenario en la carpeta temporal de la sesión:

```js
export default async ({ enPagina, esperar, captura, nucleo, proyecto, ventana }) => {
  await esperar(() => [...document.querySelectorAll('button')].some(b => b.textContent.includes('Añadir')))
  await enPagina(() => [...document.querySelectorAll('button')].find(b => b.textContent.includes('Añadir')).click())
  await esperar(() => document.body.innerText.includes('Aves'))
  if (nucleo.listarProyectos().length !== 1) throw new Error('No se ha guardado el proyecto')
  await captura('proyecto-anadido')
}
```

- `enPagina(fn, ...args)` ejecuta la función en la interfaz y `esperar(fn, ...args)` la repite hasta que devuelve algo, con un límite de 5 s. No ven las variables del escenario, por eso reciben argumentos.
- `nucleo` es el de `src/nucleo/nucleo.ts` sobre la misma base de datos. Sirve para crear datos y para comprobar lo guardado.
- `proyecto` es una carpeta vacía llamada `Aves`. Es la que devuelve el selector de carpetas.
- `ventana` es la `BrowserWindow`, por ejemplo para probar otro tamaño con `setSize`.

Codex no puede abrir Electron dentro de su sandbox. En ese caso deja la comprobación como «sin mirar», y la hace el revisor.

## El comando

Usa otra base de datos con `NICETICKETS_BD`, porque por defecto el comando escribe en la real:

```bash
NICETICKETS_BD="<carpeta temporal>/prueba.db" node src/comando/tickets.ts list
```

Los proyectos se añaden desde la app o con `nucleo.anadirProyecto(<carpeta>)`, y el comando reconoce el proyecto por la carpeta en la que se ejecuta.
