---
name: grill-me
description: Interroga al usuario sobre un proyecto, una decisión, una idea o un plan hasta acordar todas las decisiones importantes.
argument-hint: "[tema o ruta a un archivo]"
disable-model-invocation: true
---

Tema: $ARGUMENTS

Interroga al usuario por rondas hasta acordar todas las decisiones que cambian el resultado. Si el tema está vacío, usa la conversación actual. Si tampoco la hay, pregúntale por él.

No implementes nada durante la sesión.

## Árbol de decisiones

Acuerda primero con el usuario el objetivo, cómo se comprobará que se ha cumplido y qué queda fuera de alcance. Esa es la raíz del árbol. Después, añade solo las decisiones necesarias para alcanzar el objetivo, cada una debajo de la decisión de la que depende, o de la raíz si no depende de ninguna otra.

La frontera son las decisiones pendientes cuyos prerrequisitos ya están acordados. Recalcúlala al inicio de cada ronda y pregunta solo por ella.

## Rondas

- Haz hasta tres preguntas por ronda. Prioriza las que más ramas desbloquean.
- Numera las preguntas de forma continua durante toda la sesión.
- Da una respuesta recomendada en cada pregunta, con su porqué y su coste.
- El usuario puede contestar con el número y la letra («4B») o con «ok» para aceptar todas las recomendaciones de la ronda.
- Una pregunta cuya respuesta depende de otra de la misma ronda va en la ronda siguiente.
- Pregunta solo si la respuesta cambia el resultado. Apunta los detalles menores y reversibles como supuestos.
- Las preguntas sin responder siguen en la frontera. Si el usuario no sabe qué elegir, propón la recomendada y márcala como provisional si la acepta.

## Cuestiona las respuestas

Si una respuesta es vaga, contradice otra decisión o un hecho, o tiene un riesgo que el usuario no ha mencionado, dilo y resuélvelo antes de darla por acordada. Si el usuario mantiene su decisión tras conocer el riesgo, acéptala y anótalo.

## Hechos

Averigua tú los hechos sobre el entorno, como el código, los archivos y las herramientas. Al usuario le corresponden las decisiones. Haz directamente las consultas rápidas y usa un subagente `Explore` con el modelo `haiku` para las búsquedas amplias, porque encontrar archivos no necesita un modelo mayor. Espera sus resultados antes de formular la ronda, porque lo que encuentre puede cambiar las preguntas. Pregunta solo lo que dependa de hechos ya comprobados.

## Cambios de decisión

Si el usuario cambia una decisión, revisa las que dependen de ella. Reabre las afectadas, conserva las demás e indica cuáles son.

## Cierre

La sesión termina cuando la frontera está vacía y todos los hechos están comprobados, cada uno con su fuente. Entonces presenta las decisiones y la lista de supuestos, y pide confirmación. Si el usuario corrige algo, vuelve a las rondas.

Cuando confirme, o si decide terminar antes, guarda el resultado en `.decisiones/<NN>-<slug>.md` con el siguiente número libre. Indica la ruta y sugiere el siguiente paso: `/to-spec <ruta>`.

## Formato de ronda

```
Objetivo: gestionar elementos en equipo ✔
├─ Usuarios: varios por cuenta ✔
│  └─ Borrado de datos: ? (pregunta 4)
│     └─ Plazo de recuperación: bloqueada
└─ Permisos: ? (pregunta 5)
```

Marcas: ✔ acordada, ~ provisional, ? en la frontera, bloqueada. Cuando el árbol crezca, resume en una línea las ramas cerradas.

**Ronda 2**

4. ¿Qué debe pasar cuando un usuario borra un elemento?

   A) Se elimina al momento y no se puede recuperar
   B) Se oculta y se puede recuperar durante un plazo
   C) Se archiva y nunca se elimina

   Recomendado: B, porque con varios usuarios por cuenta es más fácil que alguien borre por error algo de otro. A cambio, hay que gestionar el plazo y la eliminación definitiva.

5. ...

## Formato del archivo

# 01: gestion-de-elementos

- Estado: acordado | incompleto

## Objetivo
Qué se quiere conseguir, cómo se sabrá que ha salido bien y qué queda fuera.

## Árbol
El árbol final.

## Decisiones
### Borrado de datos
- Decisión: se oculta y se puede recuperar durante un plazo
- Porqué: con varios usuarios por cuenta, es fácil borrar por error algo de otro
- Descartado: borrado inmediato, porque es irreversible, y archivo permanente, porque acumula datos
- Riesgos aceptados: ninguno

## Hechos comprobados
Cada hecho con su fuente.

## Supuestos
Detalles menores. Indica si el usuario los confirmó.

## Pendiente
Decisiones provisionales, abiertas o bloqueadas.