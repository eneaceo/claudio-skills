---
name: implement
description: Implementa un ticket o una especificación en una rama nueva, con tests y revisión.
argument-hint: "[ticket o especificación]"
disable-model-invocation: true
---

Trabajo: $ARGUMENTS

Implementa un solo ticket por sesión. Si recibes una especificación que no cabe en una sesión, recomienda usar `/to-tickets` y detente.

## Proceso

1. Busca el ticket en `.tickets/` y lee también su especificación, si la tiene. Indica su título antes de empezar. Si la referencia es ambigua, pregunta.

2. Comprueba que el ticket está en `ready-for-agent`, que sus bloqueantes están en `done` y que el código de estos ya está en la rama base. Si algo no se cumple, explícalo y detente.

3. Crea desde la rama base una rama con el nombre del ticket. La rama base es la rama en la que estás al empezar. Si hay cambios sin guardar, pregunta qué hacer con ellos.

4. Identifica los puntos de test: las interfaces públicas donde observarás el comportamiento. Usa los que indique la especificación. Si no indica ninguno, propón los más altos posibles, con una línea sobre qué detecta y qué no detecta cada uno, y confírmalos con el usuario antes de escribir el primer test.

5. Implementa solo lo que pide el ticket, siguiendo las convenciones del proyecto, en ciclos rojo → verde:
   - Escribe un test que falle por un criterio de aceptación y comprueba que falla.
   - Escribe el código mínimo para que pase.
   - Repite con el siguiente comportamiento. Escribe un test por ciclo, no todos al principio.

   Ejecuta con regularidad la comprobación de tipos y los tests afectados. Haz commits pequeños que funcionen por sí solos.

6. Haz commit de todo lo pendiente. Llama a la herramienta Skill con `review`, pasando la rama base y la ruta del ticket. Corrige en commits nuevos los hallazgos de gravedad alta y media que estén dentro del alcance. Anota el resto.

7. Ejecuta la comprobación de tipos y la batería completa de tests. Si algo falla por tus cambios, corrígelo y repite.

8. Verifica los criterios de aceptación uno a uno y marca los cumplidos. Si se cumplen todos, pasa el ticket a `done` y añadelo a la carpeta `.tickets/done/...`. Luego haz commit, push y crea la Pull Request hacia la rama base.

9. Resume qué has hecho, qué criterios quedan sin cumplir y qué has dejado fuera. No hagas push ni merge.

## Tests

- Prueba el comportamiento a través de la interfaz pública. Un test bien hecho sobrevive a una refactorización que no cambia el comportamiento.
- Saca los valores esperados de una fuente independiente: un literal conocido, un ejemplo resuelto a mano o la especificación. Un test que recalcula el resultado como lo hace el código pasa siempre y no prueba nada.
- Simula solo dependencias externas, nunca colaboradores internos. Cada simulación devuelve lo que devolvería la dependencia real según su documentación, sus tipos o una respuesta grabada.

## Reglas

- No elimines, desactives ni debilites tests para que pasen. Si un test ya fallaba antes de empezar, indícalo.
- Si falta una decisión que cambia el resultado, o el ticket contradice el código, pregunta en lugar de suponer.