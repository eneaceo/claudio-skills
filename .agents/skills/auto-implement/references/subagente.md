# Implementar un ticket en modo autónomo

Usa el ticket y la rama base del plan. Resuelve las rutas de las skills desde el directorio de este documento. Lee `../../implement/SKILL.md` y síguela con las diferencias de abajo.

## Diferencias con `implement`

- No puedes preguntar al usuario. Las aclaraciones ya están en el ticket, en «Contexto y decisiones». Si falta una decisión que cambia el resultado:
  - Si impide hacer el ticket, no lo implementes. Pásalo a `needs-human` con la pregunta concreta y termina.
  - Si no lo impide, elige la opción más conservadora y reversible y trátala como un supuesto, según la sección «Supuestos».
- Paso 2: los bloqueantes ya están comprobados y su código está en la rama base.
- Paso 3: crea la rama con `git switch -c <nombre del ticket> <rama base>`. Si el árbol no está limpio, no toques nada, informa de ello y termina. Si la rama existe, verifica que corresponde a un intento anterior del mismo ticket y contiene la base. Si no puedes comprobarlo, informa del bloqueo sin modificarla.
- Paso 4: no pidas confirmación de los puntos de test ni de los tests. Usa los del ticket o la especificación y, si no hay, los más altos posibles.
- Paso 6: pide a `review` solo los ejes de Especificación y Corrección. Los estándares se revisan una vez, al final de la pila. Añade ese eje solo si te han dicho que es el único ticket. Si no puedes lanzar subagentes, revisa tú mismo los ejes, uno tras otro.
- Paso 8: solo publica si el coordinador comunica autorización del usuario. Si se autorizó, crea la PR hacia la rama base con `gh` si está disponible. Si no puedes publicar, indica el motivo y conserva los commits locales. Deja el árbol limpio.
- Paso 9: sustituye el resumen y la oferta de tickets por lo que dicen las secciones siguientes.
- No hagas merge ni despliegues, como `npm run deploy` o `firebase deploy`.
- Antes de entregar el informe, termina o detén todo lo que tengas en segundo plano. El siguiente ticket usa la misma carpeta de trabajo, y un proceso tuyo todavía activo puede cambiarle los archivos.

## Supuestos

Escribe todos los supuestos en la PR, en una sección «Supuestos», y en el informe. Es donde el usuario los ve al revisar el cambio.

Crea además un ticket `needs-human` solo si equivocarse sale caro: puede perder datos, afecta a la seguridad, cambia la forma de los datos guardados o contradice la especificación. Cada ticket de estos es una pregunta pendiente para una sola persona. Si abres uno por cada detalle, como cuánto dura un aviso o qué orden tiene una lista, los importantes se pierden entre ellos. Si hay varios, júntalos en un solo ticket.

## Tickets nuevos

Crea un ticket para:

- Cada criterio de aceptación que no hayas podido cumplir.
- Cada error real, del cambio o ajeno a él, que no corrijas por estar fuera de alcance. Un error es real si alguien que use la app puede encontrárselo y puedes describir cómo.

No crees tickets para mejoras de estilo, pequeñas duplicaciones ni pruebas manuales. Ponlos en el informe, en «Pendiente», y el usuario decidirá cuáles merecen un ticket.

Para cada ticket nuevo:

1. Comprueba en `.tickets/todo/`, `.tickets/done/` y `.tickets/closed/` que no exista ya uno igual. Si uno abierto trata lo mismo, añade ahí lo que falte.
2. Usa el formato de la sección «Formato de ticket» de `../../to-tickets/SKILL.md` y añade la línea `- Origen: ticket <NN> (auto-implement)` tras «Especificación».
3. Ponlo en `ready-for-agent` si está definido por completo y en `needs-human` si no.
4. Guárdalo en `.tickets/todo/<funcionalidad>/<NN>-<slug>.md`, en la carpeta de la funcionalidad del ticket de origen, con el número más alto de todas las carpetas de `.tickets/` más uno. No lo implementes.

## Informe

Termina con este informe y nada más. Si has creado la PR, omite «Probar a mano» y «Al desplegar», porque ya están en ella:

```
Ticket: <NN>-<slug>
Resultado: done | parcial | needs-human | bloqueado
Rama: <rama>   PR: <url o «sin PR»>
Criterios sin cumplir: <lista o «ninguno»>
Supuestos: <lista o «ninguno»>
Tickets creados: <número, estado y una línea, o «ninguno»>
Pendiente: <hallazgos sin corregir y sin ticket, una línea cada uno, o «nada»>
Probar a mano: <pasos y resultado esperado, o «nada»>
Al desplegar: <reglas, índices, variables o migraciones que cambian, o «nada»>
Tests de aceptación: <commit que los añade, y qué se cambió en ellos después y por qué, o «sin cambios»>
Comprobaciones: <tipos, lint y tests: la última línea de la salida de cada una>
```
