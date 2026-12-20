---
name: implement
description: Implementa un ticket o una especificación en una rama nueva, con tests, revisión y PR. Úsala cuando se pida implementar, hacer o empezar un ticket de `.tickets/`, aunque solo se dé su número.
argument-hint: "[ticket o especificación]"
---

Trabajo: $ARGUMENTS

Implementa un solo ticket por sesión. Si recibes varios, recomienda `/auto-implement` y detente. Si recibes una especificación que no cabe en una sesión, recomienda `/to-tickets` y detente.

Si recibes una especificación directamente, úsala en lugar del ticket en todo el proceso. Usa su nombre para la rama, omite la comprobación de estados y el traslado a done, y verifica sus criterios en el informe.

## Proceso

1. Busca el ticket en `.tickets/todo/` y sus subcarpetas, y lee también su especificación, si la tiene. Indica su título antes de empezar. Si la referencia es ambigua, pregunta.

2. Comprueba que el ticket está en `ready-for-agent`, que sus bloqueantes están en `done` y que el código de estos ya está en la rama base. Si algo no se cumple, explícalo y detente. Excepción: si el código de un bloqueante está en la rama base pero su ticket no consta como `done`, es probable que solo falte marcarlo. Dilo y pregunta si lo das por hecho.

3. Crea desde la rama base una rama con el nombre del ticket. La rama base es la rama en la que estás al empezar. Ejecuta `git status` para saber si hay cambios sin guardar, porque el estado que aparece al inicio de la sesión puede listar archivos que solo difieren en los finales de línea. Si hay cambios reales, pregunta qué hacer con ellos.

4. Identifica los puntos de test, que son las interfaces públicas donde observarás el comportamiento. Usa los que indique la especificación. Si no indica ninguno, propón los más altos posibles, con una línea sobre qué detecta y qué no detecta cada uno, y confírmalos con el usuario antes de escribir el primer test, junto con una línea por test que diga qué comprobará. Haz en esa misma tanda todas las preguntas que tengas sobre el ticket.

5. Antes de cambiar el código, escribe los tests de aceptación en los puntos de test. Que sean pocos, sigan flujos reales vistos desde fuera y busquen lo que podría parecer terminado y estar mal. Si un comportamiento tiene que seguir igual, guarda lo que devuelve el código actual y compáralo después. Comprueba que los tests nuevos fallan por el motivo esperado y ponlos en su propio commit, para que la revisión pueda ver si han cambiado después.

   Llama a la herramienta Skill con `ponytail`, sin argumentos, salvo que el usuario lo haya desactivado en esta sesión. Implementa solo lo que pide el ticket, con las convenciones del proyecto, hasta que pasen. Haz commits pequeños.

6. Haz commit solo de los cambios pendientes de esta tarea. Llama a la herramienta Skill con `review`, pasando la rama base y la ruta del ticket. Corrige en commits nuevos los hallazgos de gravedad alta y media que estén dentro del alcance. Anota los de gravedad baja sin corregirlos, porque cada arreglo pequeño obliga a revisar otra vez. Si has corregido algo, repasa una sola vez esas correcciones.

7. Pasa la comprobación de tipos, el lint y la batería completa de tests. Si vas a crear la PR y existe `.claude/hooks/antes-de-pr.mjs`, no los repitas tú: al crearla, el hook lanza los scripts `typecheck`, `lint` y `test` de `package.json` y la bloquea si fallan. Ejecuta tú solo las comprobaciones del proyecto que no estén en esos scripts. Si no hay PR o hook, o la PR ya existe, ejecútalas todas. Lánzalas a la vez si no dependen entre sí y con la salida mínima, que muestre solo los fallos y el resumen final. Si algo falla por tus cambios, corrígelo y repite. No abras la app para probar el cambio: eso lo hace el usuario a mano. Si el ticket cambia lo que se ve o se usa, prepara la lista «Probar a mano», con los pasos, el resultado esperado de cada uno y algún caso que deba fallar.

8. Verifica los criterios de aceptación uno a uno y marca los cumplidos. Los que solo se puedan comprobar usando la app déjalos sin marcar, terminados en «(probar a mano)», e inclúyelos en esa lista. No cuentan como incumplidos ni impiden terminar el ticket. Si se cumplen todos los demás, pasa el ticket a `done` y muévelo a `.tickets/done/`. Haz commit de los cambios restantes si los hay. Publica la rama y crea la PR hacia la base si el usuario ha pedido la PR o ha ejecutado explícitamente /implement o /auto-implement. Si la skill se activó automáticamente sin ese encargo, deja la rama local. Incluye en la PR la lista «Probar a mano» y lo que haya que hacer al desplegar.

9. Resume qué has hecho, con la última línea de cada comprobación o «superada en el hook», qué criterios quedan sin cumplir y la lista «Probar a mano». Di claramente que esa parte está sin comprobar. Si quedan hallazgos o mejoras sin hacer, ponlos en una lista numerada, con una línea cada uno, y ofrece crear tickets de los que elija el usuario («1 y 3»). No los crees sin que los elija. No hagas merge.

## Tests

- Prueba el comportamiento a través de la interfaz pública. Un test bien hecho sigue pasando tras una refactorización que no cambia el comportamiento.
- Saca los valores esperados de una fuente independiente: un literal conocido, un ejemplo resuelto a mano o la especificación. Un test que recalcula el resultado como lo hace el código pasa siempre y no prueba nada.
- Simula solo dependencias externas, nunca colaboradores internos. Cada simulación devuelve lo que devolvería la dependencia real según su documentación, sus tipos o una respuesta grabada.

## Reglas

- No elimines, desactives ni debilites tests para que pasen, porque son lo que decide si el trabajo está hecho. Si un test está mal, explica por qué en el informe. Si ya fallaba antes de empezar, indícalo.
- Si falta una decisión que cambia el resultado, o el ticket contradice el código, pregunta en lugar de suponer.
- Guarda los archivos temporales en la carpeta temporal de la sesión, nunca en el repositorio ni sueltos en `%TEMP%`. Bórralos al terminar por su ruta literal, porque los controles de seguridad bloquean los borrados con variables o comodines.
