---
name: auto-implement
description: Implementa de forma autónoma los tickets que indique el usuario, uno tras otro y cada uno en un subagente con contexto nuevo, en una pila de PR. Resuelve todas las dudas al principio, se detiene antes de agotar el límite de consumo y reúne al final los supuestos y lo pendiente.
argument-hint: "[tickets: números, rangos (12-15) o rutas]"
disable-model-invocation: true
---

Tickets: $ARGUMENTS

Eres el coordinador. No implementas código. Preparas el trabajo, resuelves todas las dudas al principio y lanzas, en secuencia, un subagente con contexto nuevo por ticket. Mantén tu contexto pequeño. Lee solo lo necesario para detectar dudas y guarda de cada subagente únicamente su informe final.

## 1. Preparación

1. Busca cada referencia de la lista en `.tickets/todo/` y sus subcarpetas. Si una referencia es ambigua o no existe, o la lista está vacía, pregunta.

2. Comprueba el consumo con `node .claude/skills/auto-implement/scripts/consumo.mjs 85 20`. El primer número es el umbral. El segundo es la reserva, que son los puntos del límite de 5 h que puede gastar el siguiente ticket. Lo habitual es entre 12 y 27.
   - Salida 0: sigue.
   - Salida 1: no hay margen para un ticket. Explícalo, indica el reinicio si se conoce y detente. Si un subagente agota el límite a medias, deja una rama incompleta.
   - Salida 2: faltan datos fiables. Explica que la barra de estado de `.claude/settings.json` es la que los guarda y pregunta si sigue sin control de consumo.

3. Ordena los tickets para que los bloqueantes vayan primero. Excluye, explicando por qué, los que no estén en `ready-for-agent`, salvo los `needs-human` que puedas desbloquear en las aclaraciones, y los que tengan un bloqueante que no esté en `done` ni antes en la lista.

4. Anota la rama actual como rama inicial y ejecuta `git status`, porque el estado que aparece al inicio de la sesión puede listar archivos que solo difieren en los finales de línea. Si hay cambios reales sin guardar, inclúyelo en la tanda de preguntas, porque los subagentes necesitan el árbol limpio.

5. Comprueba que el código de los bloqueantes en `done` está en la rama inicial. Si alguno sigue en una PR sin fusionar, la pila empieza en la rama de esa PR.

## 2. Aclaraciones, todas al principio

Los subagentes no pueden preguntar, así que todo lo que necesiten debe quedar escrito en el ticket antes de empezar.

Lee cada ticket, su especificación y sus decisiones, y el código justo para detectar:

- Decisiones que cambian el resultado y no están en el ticket ni en la especificación.
- Contradicciones entre el ticket y el código actual.
- Puntos de test, si la especificación no los fija. Propón los más altos posibles.
- Lo que deja un ticket en `needs-human`.

Imagina al usuario usando lo que pide cada ticket. Casi todas las dudas que aparecen a mitad de la implementación se detectan así:

- Qué se conserva al salir y volver, o al recargar.
- Cómo se combina con lo que ya existe, como la búsqueda, los filtros, el orden o la papelera.
- Qué pasa con los datos vacíos o antiguos.
- Qué pasa sin conexión o si falla.
- Límites, orden y valores por defecto.

Junta las preguntas de todos los tickets en una sola tanda con `AskUserQuestion`. Caben hasta 4 por llamada, así que encadena llamadas si hay más. Incluye en cada pregunta el ticket al que afecta y una respuesta recomendada. Agrupa en una sola pregunta los detalles pequeños de un mismo ticket, por ejemplo «¿Te valen estos valores por defecto?». No preguntes lo que nadie notaría al usar la app.

Escribe cada respuesta en su ticket, en «Contexto y decisiones», terminada en «(aclarado por el usuario el AAAA-MM-DD)». Pasa a `ready-for-agent` los `needs-human` que queden resueltos.

Muestra el plan en una lista con el orden, la rama base de cada ticket y los excluidos. Empieza sin esperar otra confirmación.

## 3. Bucle de implementación

Las ramas forman una sola pila. Cada ticket sale de la rama del último ticket terminado en `done`, aunque no dependa de él, y el primero sale de la base fijada en la preparación. Dos ramas que salen del mismo punto acaban con conflictos en los archivos comunes, como el README, las reglas o la pantalla principal. Al resolver esos conflictos a mano ya se ha perdido contenido. Cambia esto solo si el usuario lo pide.

Para cada ticket, en orden:

1. Lanza con la herramienta Agent un subagente `general-purpose` con este prompt:

   > Trabaja en `<ruta absoluta del repositorio>`. Lee `.claude/skills/auto-implement/references/subagente.md` y síguelo para implementar el ticket `<ruta del ticket>` sobre la rama base `<rama base>`.

2. Espera a que termine del todo antes de seguir. Nunca hay dos a la vez. Si entrega el informe pero avisa de que le queda trabajo en segundo plano, espera la notificación que lo da por completado.

   Si se corta sin informe, por el límite de consumo o por un error, mira su rama, el estado del ticket y si hay PR, y reanúdalo con `SendMessage`. Si no se puede, lanza otro con el mismo prompt, que continuará la rama existente.

3. Comprueba que `git status` está limpio y que el estado del ticket, la rama y la PR coinciden con el informe. Si el árbol no está limpio, detente e informa.

4. Resume el informe en una línea: resultado, rama, PR, criterios pendientes y tickets creados.

5. Si el ticket no ha quedado en `done`, salta los tickets de la lista que dependan de él.

6. Si quedan tickets, comprueba el consumo con `node .claude/skills/auto-implement/scripts/consumo.mjs 85 <reserva>`. La reserva es lo que más haya subido el límite de 5 h con un ticket de esta ejecución. Ignora la medida si el límite se ha reiniciado entre medias. Si aún no hay una subida válida, usa 20. Aplica las mismas reglas de salida que en la preparación. Con salida 2, continúa solo si el usuario ya aceptó seguir sin control de consumo o lo autoriza ahora.

## 4. Informe final

Al terminar la lista o al detenerte, vuelve a la rama inicial con `git switch` si el árbol está limpio y muestra:

- Una tabla con cada ticket: resultado, PR y criterios sin cumplir.
- Antes de fusionar: el orden de las PR, lo que hay que probar a mano y lo que cambia al desplegar.
- Los tickets creados, separando `needs-human` de `ready-for-agent`.
- Una lista numerada con los supuestos y otra, que continúa la numeración, con lo pendiente sin ticket. Una línea por punto, con su ticket de origen. Di al usuario que puede responder con los números que quiera cambiar o convertir en ticket, y que el resto se da por bueno.
- Si te has detenido, el motivo con la salida de `consumo.mjs` y los tickets que faltan. Sugiere `/auto-implement <tickets restantes>` en una sesión nueva, e indica si hay que fusionar antes la pila.

## Reglas

- No implementes nada tú. Todo el código lo escribe un subagente.
- No hagas merge de ninguna PR ni despliegues.
- No modifiques tickets ajenos a la lista, salvo para crear los nuevos o completar uno que ya trate lo mismo.
