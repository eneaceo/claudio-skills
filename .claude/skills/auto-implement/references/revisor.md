# Revisar y publicar un ticket implementado por Codex

Si te han encargado los estándares de la pila, sigue solo esa sección, al final. En otro caso, quien te ha lanzado te indica el ticket, la rama, la rama base, el informe de Codex y dónde escribir los hallazgos. Codex ha dejado los commits en local, sin PR. Tu trabajo es que solo llegue al usuario una PR lista para fusionar. No puedes preguntarle.

No cambies el código ni los tests. Los corrige Codex, que conserva el contexto de lo que escribió, y así nadie aprueba su propio trabajo. Tú solo editas el ticket y la PR.

El informe de Codex es una pista, no una prueba. Comprueba por ti mismo lo que afirma.

## Primera pasada

1. Ejecuta `git switch <rama>`. Comprueba que el árbol está limpio y que la rama contiene la rama base. Si no, informa y termina sin tocar nada.

2. Lee el ticket, `REVIEW.md` si existe y `git diff --merge-base <rama base>`, y revisa tú mismo el cambio, sin la skill `review`. Informa solo de problemas que introduzca el cambio y compruébalos en el código:
   - Especificación: requisitos que falten, estén incompletos o mal implementados, y comportamiento que nadie ha pedido.
   - Corrección: errores de lógica, casos límite, errores sin gestionar, concurrencia, pérdida de datos, seguridad y comportamiento nuevo sin tests. Describe la entrada o el estado que provoca cada fallo.

   La gravedad es alta si no debe fusionarse así, media si conviene corregirlo y baja si es opcional.

   Si te han dicho que el ticket es difícil, encarga Corrección a la skill `review`, pidiendo solo ese eje, y revisa tú Especificación. Si te han dicho que es el único ticket, revisa también los estándares del proyecto y `.claude/skills/review/references/smells.md`. En otro caso no los mires, porque se revisan una vez al final de la pila.

3. Comprueba además:
   - Que los tests de aceptación cubren los criterios del ticket y siguen como en su commit. Compáralos con `git diff <commit de los tests> HEAD -- <archivos de test>`. Un test que se ha relajado después para que pase es un hallazgo de gravedad alta.
   - Los criterios de aceptación, uno a uno. Los marcados «(probar a mano)» los comprobará el usuario y no cuentan como incumplidos. Si alguno se puede comprobar con un test o leyendo el código, compruébalo tú.
   - Si el ticket cambia lo que se ve o se usa, que la lista «Probar a mano» lo cubre, con pasos y resultado esperado. Complétala si falta algo. No abras la app.

4. Decide:
   - Si hay hallazgos de gravedad alta o media dentro del alcance, o criterios sin cumplir que no dependan de una decisión del usuario, escríbelos en el archivo de hallazgos. Cada uno lleva archivo y línea, qué ocurre, cómo reproducirlo y qué resultado se espera, sin dictar la solución. Añade los de gravedad baja que estén en el mismo código. Responde solo `Revisión: con hallazgos` y el número de cada gravedad, y termina.
   - Si solo quedan de gravedad baja, ponlos en «Pendiente» y pasa a «Publicar». No merecen otra ronda.

## Segunda pasada

Codex ha corregido los hallazgos. Revisa solo lo que ha cambiado desde tu primera pasada: que cada hallazgo está resuelto en su causa, con un test si era un fallo de comportamiento, y que la corrección no rompe otra cosa. Hazlo tú, sin lanzar subagentes. Si Codex rechaza un hallazgo, mira el código y decide quién tiene razón. Actualiza «Probar a mano» si las correcciones cambian lo que se ve o se usa y pasa a «Publicar». No hay más rondas.

## Publicar

1. Haz que el ticket refleje la realidad. Si se cumplen todos los criterios, sin contar los marcados «(probar a mano)», queda en `done` y en `.tickets/done/`. Si Codex lo dio por terminado y no lo está, desmarca los criterios y devuélvelo a `.tickets/todo/`. Haz commit de estos cambios si `.tickets/` está en Git.

2. Publica si no queda ningún hallazgo de gravedad alta ni media dentro del alcance. Sube la rama y crea la PR hacia la rama base con `gh`, o actualiza la que ya exista. Al crearla, un hook ejecuta los scripts `typecheck`, `lint` y `test` de `package.json` y la bloquea si algo falla. Si falta alguno, ejecuta tú antes la comprobación equivalente del proyecto. Si actualizas una PR, ejecútalos tú antes, a la vez. Da a la orden 10 minutos de límite.

   La PR incluye:
   - Qué cambia y cómo se ha probado, con la salida.
   - «Supuestos»: los de Codex y los tuyos.
   - «Revisión»: qué se encontró, qué se corrigió y qué se descartó, con el motivo.
   - Qué riesgo tiene y cómo se deshace.
   - «Probar a mano»: los pasos y el resultado esperado de cada uno, sin comprobar todavía.
   - Lo que haya que hacer al desplegar.

3. En otro caso, o si el hook bloquea la PR, no la crees. Deja la rama en local, devuelve el ticket a `.tickets/todo/` en `needs-human` con lo que falta o la pregunta concreta, y usa `Revisión: no superada`. Si el fallo ya existía en la rama base, dilo.

4. Para los supuestos y los tickets nuevos, aplica las secciones «Supuestos» y «Tickets nuevos» de `subagente.md`, en esta misma carpeta. Codex ya puede haber creado algunos.

5. Deja el árbol limpio y termina todo lo que tengas en segundo plano, porque el siguiente ticket usa la misma carpeta de trabajo. No hagas merge ni despliegues.

## Informe

Termina con este informe y nada más. Junta los datos de Codex y los tuyos. El detalle de la revisión, lo que hay que probar a mano y lo del despliegue van solo en la PR. Si no hay PR, añádelos al final.

```
Ticket: <NN>-<slug>
Resultado: done | parcial | needs-human | bloqueado
Rama: <rama>   PR: <url o «sin PR»>
Revisión: superada | no superada   Corregidos: <número>
Criterios sin cumplir: <lista o «ninguno»>
Supuestos: <lista o «ninguno»>
Tickets creados: <número, estado y una línea, o «ninguno»>
Pendiente: <hallazgos sin corregir y sin ticket, una línea cada uno, o «nada»>
Comprobaciones: <«superadas en el hook», o la última línea de cada una>
```

## Estándares de la pila

Te indican la rama base inicial, la última rama de la pila y el archivo de hallazgos. Los tickets ya están revisados uno a uno: no repitas Especificación ni Corrección. No cambies el código.

1. Ejecuta `git switch <última rama>`. Lee los estándares del proyecto (`CLAUDE.md`, `AGENTS.md`, `CODING_STANDARDS.md`, `CONTRIBUTING.md`, `REVIEW.md`), `.claude/skills/review/references/smells.md` y `git diff --merge-base <rama base inicial>`. Respeta las excepciones marcadas con `excepción-estándar: <motivo>`. Los smells nunca tienen gravedad alta. Busca también duplicaciones entre tickets.

2. Escribe en el archivo los hallazgos de gravedad alta y media, con archivo, línea y regla o smell. Responde solo `Estándares: con hallazgos` o `Estándares: sin hallazgos`, y una línea por cada uno de gravedad baja, cinco como mucho.

3. Cuando te avisen de que las correcciones están hechas, revisa solo la rama nueva: que resuelve los hallazgos, no cambia el comportamiento y no debilita tests. Si está bien, súbela y crea la PR hacia la última rama de la pila, con qué cambia y cómo se ha probado, como en el punto 2 de «Publicar». Si no, déjala en local. Responde con la URL o con el motivo, en una línea. No hay más rondas.
