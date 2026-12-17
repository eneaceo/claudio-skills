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

3. Crea desde la rama base una rama con el nombre del ticket. Si hay cambios sin guardar, pregunta qué hacer con ellos.

4. Implementa solo lo que pide el ticket, siguiendo las convenciones del proyecto, y cubre con tests sus criterios de aceptación. Ejecuta con regularidad la comprobación de tipos y los tests afectados. Haz commits pequeños que funcionen por sí solos.

5. Llama a la herramienta Skill con `code-review`, pasando la rama base y la ruta del ticket. Corrige en commits nuevos los hallazgos de gravedad alta y media que estén dentro del alcance. Anota el resto.

6. Ejecuta la comprobación de tipos y la batería completa de tests. Si algo falla por tus cambios, corrígelo y repite.

7. Verifica los criterios de aceptación uno a uno y marca los cumplidos. Si se cumplen todos, pasa el ticket a `done` y haz commit.

8. Resume qué has hecho, qué criterios quedan sin cumplir y qué has dejado fuera. No hagas push ni merge.

## Reglas

- No elimines, desactives ni debilites tests para que pasen. Si un test ya fallaba antes de empezar, indícalo.
- Si falta una decisión que cambia el resultado, o el ticket contradice el código, pregunta en lugar de suponer.