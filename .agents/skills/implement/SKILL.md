---
name: implement
description: "Implementa un ticket o una especificación en una rama nueva, con tests, revisión y PR opcional. Úsala cuando se pida implementar, hacer o empezar un ticket de `.tickets/`, aunque solo se dé su número."
---

Implementa un solo ticket por sesión. Si recibes varios, recomienda `$auto-implement` y detente. Si recibes una especificación que no cabe en una sesión, recomienda `$to-tickets` y detente.

Si recibes una especificación directamente, úsala en lugar del ticket en todo el proceso. Usa su nombre para la rama, omite la comprobación de estados y el traslado a done, y verifica sus criterios en el informe.

## Proceso

1. Busca el ticket en `.tickets/todo/` y sus subcarpetas, y lee también su especificación, si la tiene. Indica su título antes de empezar. Si la referencia es ambigua, pregunta.

2. Comprueba que el ticket está en `ready-for-agent`, que sus bloqueantes están en `done` y que el código de estos ya está en la rama base. Si algo no se cumple, explícalo y detente. Excepción: si el código de un bloqueante está en la rama base pero su ticket no consta como `done`, es probable que solo falte marcarlo. Dilo y pregunta si lo das por hecho.

3. Crea desde la rama base una rama con el nombre del ticket. La rama base es la rama en la que estás al empezar. Ejecuta `git status` para saber si hay cambios sin guardar, porque el estado que aparece al inicio de la sesión puede listar archivos que solo difieren en los finales de línea. Si hay cambios reales, pregunta qué hacer con ellos.

4. Identifica los puntos de test, que son las interfaces públicas donde observarás el comportamiento. Usa los que indique la especificación. Si no indica ninguno, propón los más altos posibles, con una línea sobre qué detecta y qué no detecta cada uno, y confírmalos con el usuario antes de escribir el primer test. Haz en esa misma tanda todas las preguntas que tengas sobre el ticket.

5. Lee y aplica `../ponytail/SKILL.md` (ruta relativa a esta skill), salvo que el usuario lo haya desactivado en esta sesión. Implementa solo lo que pide el ticket. Sigue las convenciones del proyecto y trabaja en ciclos de rojo a verde:
   - Escribe un test que falle por un criterio de aceptación y comprueba que falla.
   - Escribe el código mínimo para que pase.
   - Repite con el siguiente comportamiento. Escribe un test por ciclo, no todos al principio.

   Ejecuta con regularidad la comprobación de tipos y los tests afectados. Haz commits pequeños que funcionen por sí solos.

6. Haz commit solo de los cambios pendientes de esta tarea. Aplica `../review/SKILL.md` con la rama base y la ruta del ticket. Corrige en commits nuevos los hallazgos de gravedad alta y media que estén dentro del alcance. Corrige también los de gravedad baja que se arreglen en pocas líneas del código que ya has tocado, porque cuesta menos que anotarlos. Anota el resto.

7. Ejecuta la comprobación de tipos, el lint y la batería completa de tests. Si algo falla por tus cambios, corrígelo y repite. Si el ticket cambia lo que se ve, míralo también en un navegador si tienes uno disponible, porque los tests de componentes no calculan el diseño y no detectan un botón fuera de la pantalla. Si no lo tienes, no lo des por comprobado.

8. Verifica los criterios de aceptación uno a uno y marca los cumplidos. Si se cumplen todos, pasa el ticket a `done` y muévelo a `.tickets/done/`. Haz commit de los cambios restantes si los hay. Publica la rama y crea la PR hacia la base solo si el usuario ha autorizado la publicación. En otro caso deja la rama local e incluye en el informe la base y un borrador de PR. Incluye en la PR lo que haya que probar a mano y lo que haya que hacer al desplegar.

9. Resume qué has hecho, qué criterios quedan sin cumplir y qué falta por probar a mano. Si quedan hallazgos o mejoras sin hacer, ponlos en una lista numerada, con una línea cada uno, y ofrece crear tickets de los que elija el usuario («1 y 3»). No los crees sin que los elija. No hagas merge.

## Tests

- Prueba el comportamiento a través de la interfaz pública. Un test bien hecho sigue pasando tras una refactorización que no cambia el comportamiento.
- Saca los valores esperados de una fuente independiente: un literal conocido, un ejemplo resuelto a mano o la especificación. Un test que recalcula el resultado como lo hace el código pasa siempre y no prueba nada.
- Simula solo dependencias externas, nunca colaboradores internos. Cada simulación devuelve lo que devolvería la dependencia real según su documentación, sus tipos o una respuesta grabada.

## Reglas

- No elimines, desactives ni debilites tests para que pasen. Si un test ya fallaba antes de empezar, indícalo.
- Si falta una decisión que cambia el resultado, o el ticket contradice el código, pregunta en lugar de suponer.
- Guarda los archivos temporales en la carpeta temporal de la sesión, nunca en el repositorio ni sueltos en `%TEMP%`. Bórralos al terminar por su ruta literal, porque los controles de seguridad bloquean los borrados con variables o comodines.
