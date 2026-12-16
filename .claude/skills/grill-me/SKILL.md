---
name: grill-me
description: Pregunta al usuario sobre un proyecto, una decisión, una idea o un plan.
argument-hint: "[decisión, idea, proyecto]"
disable-model-invocation: true
---

Tema: $ARGUMENTS

Haz preguntas técnicas al usuario sobre el tema hasta que se haya llegado a un entendimiento mutuo pleno. Agrupa las preguntas por rondas.
Si el tema está vacío, pregunta primero al usuario por el.
Mapea las decisiones como un árbol, donde cada decisión ramifica en las decisiones dependientes de esta y cada nivel es una ronda. Cada ronda que el usuario responde aumenta el árbol.

La frontera son las decisiones cuyos prerrequisitos ya han quedado acordados. La frontera la forman las preguntas que puedes hacer sin adivinar, inventar o suponer respuestas que no has escuchado aún.
Haz hasta tres preguntas por ronda, si la frontera es mayor, prioriza las que más ramas desbloquean.
Las decisiones acordadas amplían la frontera y desbloquean preguntas que dependan de estas decisiones.
Recalcula la frontera al inicio de cada ronda. Una pregunta que dependa de otra pertenece a la siguiente ronda.

Encontrar hechos es tu trabajo, no el del usuario. Cuando la frontera necesita un hecho sobre el entorno (sistema de ficheros, herramientas, etc.), lanza un subagente con un contexto nuevo para averiguarlo. No preguntes al usuario por algo que puedes encontrar tú.
La sesión acaba cuando la frontera está vacía y cada rama del árbol de decisión se ha visitado y verificado. No asumas nada sin que se haya acordado. No actúes hasta que el usuario confirme que se ha llegado a un acuerdo mutuo.

Numera todas las preguntas. Ofrece siempre una respuesta recomendada explicando el porqué.
Las preguntas pueden ser complejas e incluir varias respuestas posibles.

Si el usuario cambia una decisión ya tomada, se reinician todas las ramas que dependen de esta decisión. Los cambios de decisión no se guardan.

Al finalizar o si el usuario decide finalizar, guarda el árbol de decisión en un archivo `.decisiones/<NN>-<slug>.md`

## Formato de las rondas:

Árbol:
├─ Usuarios: varios por cuenta ✔
│  └─ Borrado de datos: ? (ronda 2)
│     └─ Plazo de recuperación: bloqueada (depende de Borrado de datos)
└─ ...

Ronda 2

1. ¿Qué debe pasar cuando un usuario borra un elemento?

   A) Se elimina al momento y no se puede recuperar
   B) Se oculta y se puede recuperar durante un plazo
   C) Se archiva y nunca se elimina
   
   Recomendado: B, porque con varios usuarios por cuenta es más fácil que
   alguien borre por error algo de otro. A cambio, hay que gestionar el
   plazo y la eliminación definitiva.

2. ...

3. ...