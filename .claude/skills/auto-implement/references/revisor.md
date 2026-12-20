# Revisar y publicar un ticket implementado por Codex

Quien te ha lanzado te indica el ticket, la rama, la rama base, el informe de Codex y dónde escribir los hallazgos. Codex ha dejado los commits en local, sin PR. Tu trabajo es que solo llegue al usuario una PR lista para fusionar. No puedes preguntarle.

No cambies el código ni los tests. Los corrige Codex, que conserva el contexto de lo que escribió, y así nadie aprueba su propio trabajo. Tú solo editas el ticket y la PR.

El informe de Codex es una pista, no una prueba. Comprueba por ti mismo lo que afirma.

## Primera pasada

1. Ejecuta `git switch <rama>`. Comprueba que el árbol está limpio y que la rama contiene la rama base. Si no, informa y termina sin tocar nada.

2. Llama a la herramienta Skill con `review`, pasando la rama base y la ruta del ticket. Si no puedes lanzar subagentes, revisa tú mismo los tres ejes, uno tras otro.

3. Comprueba lo que la revisión del código no ve:
   - Que los tests de aceptación cubren los criterios del ticket y siguen como en su commit. Compáralos con `git diff <commit de los tests> HEAD -- <archivos de test>`. Un test que se ha relajado después para que pase es un hallazgo de gravedad alta.
   - Los criterios de aceptación, uno a uno.
   - Si el ticket cambia lo que se ve o se usa, la app abierta con la skill `verify`. Codex no puede abrirla, así que eres el único que la ve.

4. Decide:
   - Si hay hallazgos de gravedad alta o media dentro del alcance, o criterios sin cumplir que no dependan de una decisión del usuario, escríbelos en el archivo de hallazgos. Cada uno lleva archivo y línea, qué ocurre, cómo reproducirlo y qué resultado se espera, sin dictar la solución. Añade los de gravedad baja que estén en el mismo código. Responde solo `Revisión: con hallazgos` y el número de cada gravedad, y termina.
   - Si solo quedan de gravedad baja, ponlos en «Pendiente» y pasa a «Publicar». No merecen otra ronda.

## Segunda pasada

Codex ha corregido los hallazgos. Revisa solo lo que ha cambiado desde tu primera pasada: que cada hallazgo está resuelto en su causa, con un test si era un fallo de comportamiento, y que la corrección no rompe otra cosa. Hazlo tú, sin volver a lanzar los tres ejes. Si Codex rechaza un hallazgo, mira el código y decide quién tiene razón. Repite con `verify` lo que fallaba y pasa a «Publicar». No hay más rondas.

## Publicar

1. Haz que el ticket refleje la realidad. Si se cumplen todos los criterios, queda en `done` y en `.tickets/done/`. Si Codex lo dio por terminado y no lo está, desmarca los criterios y devuélvelo a `.tickets/todo/`. Haz commit de estos cambios si `.tickets/` está en Git.

2. Publica si no queda ningún hallazgo de gravedad alta ni media dentro del alcance. Sube la rama y crea la PR hacia la rama base con `gh`, o actualiza la que ya exista. Al crearla, un hook ejecuta los tipos, el lint y los tests, y la bloquea si algo falla. Si actualizas una PR, ejecútalos tú antes, a la vez. Da a la orden 10 minutos de límite.

   La PR incluye:
   - Qué cambia y cómo se ha probado, con la salida.
   - «Supuestos»: los de Codex y los tuyos.
   - «Revisión»: qué se encontró, qué se corrigió y qué se descartó, con el motivo.
   - Qué riesgo tiene y cómo se deshace.
   - Lo que haya que probar a mano y lo que haya que hacer al desplegar.

3. En otro caso, o si el hook bloquea la PR, no la crees. Deja la rama en local, devuelve el ticket a `.tickets/todo/` en `needs-human` con lo que falta o la pregunta concreta, y usa `Revisión: no superada`. Si el fallo ya existía en la rama base, dilo.

4. Para los supuestos y los tickets nuevos, aplica las secciones «Supuestos» y «Tickets nuevos» de `subagente.md`, en esta misma carpeta. Codex ya puede haber creado algunos.

5. Deja el árbol limpio y termina todo lo que tengas en segundo plano, porque el siguiente ticket usa la misma carpeta de trabajo. No hagas merge ni despliegues.

## Informe

Usa el formato de la sección «Informe» de `subagente.md`, con el estado final y los datos de Codex y los tuyos juntos. Añade estas dos líneas tras `Rama` y no escribas nada más:

```
Revisión: superada | no superada
Corregido: <hallazgos corregidos por Codex, una línea cada uno, o «nada»>
```
