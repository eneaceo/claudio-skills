---
name: auto-implement
description: "Implementa en orden una lista o rango de tickets, con una rama por ticket y PR apiladas si el usuario autoriza publicarlas. Resuelve dudas al principio y reúne los resultados."
---

Recibe números, rangos como 12-15 o rutas. Eres el coordinador. Preparas el trabajo, resuelves todas las dudas al principio y lanzas, en secuencia, un subagente con contexto nuevo por ticket. Si no puedes delegar, trabaja tú en secuencia siguiendo `references/subagente.md` para cada ticket y avisa de que compartirán contexto. Mantén tu contexto pequeño. Lee solo lo necesario para detectar dudas y guarda de cada subagente únicamente su informe final.

## 1. Preparación

1. Busca cada referencia de la lista en `.tickets/todo/` y sus subcarpetas. Si una referencia es ambigua o no existe, o la lista está vacía, pregunta.

2. Comprueba los límites de Codex si el entorno ofrece datos actuales de esta sesión. Detente si algún porcentaje usado alcanza el 85 % o si quedan 20 puntos o menos en la ventana de 5 h. Si no puedes comprobar la cuota, avisa una vez y pregunta en las aclaraciones si puedes continuar sin ese control. No uses las métricas de Claude Code. Confirma también si el usuario quiere publicar PR cuando no lo haya indicado. Si prefiere trabajo local, conserva las ramas en pila sin push ni PR.

3. Ordena los tickets para que los bloqueantes vayan primero. Excluye, explicando por qué, los que no estén en `ready-for-agent`, salvo los `needs-human` que puedas desbloquear en las aclaraciones, y los que tengan un bloqueante que no esté en `done` ni antes en la lista.

4. Anota la rama actual como rama inicial y ejecuta `git status`, porque el estado que aparece al inicio de la sesión puede listar archivos que solo difieren en los finales de línea. Si hay cambios reales sin guardar, inclúyelo en la tanda de preguntas, porque los subagentes necesitan el árbol limpio.

5. Comprueba que el código de los bloqueantes en `done` está en la rama inicial. Si alguno sigue en una PR sin fusionar, la pila empieza en la rama de esa PR.

## 2. Aclaraciones, todas al principio

Los subagentes no pueden preguntar, así que todo lo que necesiten debe quedar escrito en el ticket antes de empezar.

Lee cada ticket y, una sola vez, su especificación. Abre `.decisiones/` o el código solo para resolver una duda concreta que no aclaren. Detecta:

- Decisiones que cambian el resultado y no están en el ticket ni en la especificación.
- Contradicciones entre el ticket y la especificación, otro ticket de la lista o el código que hayas tenido que abrir.
- Puntos de test, si la especificación no los fija. Propón los más altos posibles.
- Lo que deja un ticket en `needs-human`.

Imagina al usuario usando lo que pide cada ticket. Casi todas las dudas que aparecen a mitad de la implementación se detectan así:

- Qué se conserva al salir y volver, o al recargar.
- Cómo se combina con lo que ya existe, como la búsqueda, los filtros, el orden o la papelera.
- Qué pasa con los datos vacíos o antiguos.
- Qué pasa sin conexión o si falla.
- Límites, orden y valores por defecto.
- Qué podría parecer terminado y estar mal. Añádelo a los criterios de aceptación del ticket, porque de ellos salen los tests.

Junta las preguntas de todos los tickets en una sola tanda y espera sus respuestas. Incluye en cada pregunta el ticket al que afecta y una respuesta recomendada. Agrupa en una sola pregunta los detalles pequeños de un mismo ticket, por ejemplo «¿Te valen estos valores por defecto?». No preguntes lo que nadie notaría al usar la app.

Escribe cada respuesta en su ticket, en «Contexto y decisiones», terminada en «(aclarado por el usuario el AAAA-MM-DD)». Pasa a `ready-for-agent` los `needs-human` que queden resueltos.

Muestra el plan en una lista con el orden, la rama base de cada ticket y los excluidos. Empieza cuando estén resueltas las aclaraciones y el control de consumo permita continuar.

## 3. Bucle de implementación

Las ramas forman una sola pila. Cada ticket sale de la rama del último ticket terminado en `done`, aunque no dependa de él, y el primero sale de la base fijada en la preparación. Dos ramas que salen del mismo punto acaban con conflictos en los archivos comunes, como el README, las reglas o la pantalla principal. Al resolver esos conflictos a mano ya se ha perdido contenido. Cambia esto solo si el usuario lo pide.

Para cada ticket, en orden:

1. Si puedes delegar, lanza un subagente nuevo. Sustituye las rutas por rutas absolutas y especifica si se autorizó publicar.

   > Trabaja en `<ruta absoluta del repositorio>`. Lee `<directorio de esta skill>/references/subagente.md` y síguelo para implementar el ticket `<ruta del ticket>` sobre la rama base `<rama base>`.

   Añade «Es el único ticket» si la lista solo tiene uno.

2. Espera a que termine del todo antes de seguir. Nunca hay dos a la vez. Si entrega el informe pero avisa de que le queda trabajo en segundo plano, espera la notificación que lo da por completado.

   Si se corta sin informe, por el límite de consumo o por un error, mira su rama, el estado del ticket y si hay PR, y comprueba el consumo antes de reanudarlo. Si el árbol está sucio, detente e informa. Con el árbol limpio y margen disponible, reanuda el trabajo desde la rama verificada.

3. Comprueba que `git status` está limpio y que el estado del ticket, la rama y la PR coinciden con el informe. Si el árbol no está limpio, detente e informa.

4. Resume el informe en una línea: resultado, rama, PR, criterios pendientes y tickets creados.

5. Si el ticket no ha quedado en `done`, salta los tickets de la lista que dependan de él.

6. Antes del siguiente ticket repite el control de consumo de la preparación, respetando la decisión previa si sigue sin haber métricas. Si observaste un gasto superior a 20 puntos en un ticket, reserva ese máximo en la ventana de 5 h. Descarta mediciones que crucen un reinicio.

### Estándares de la pila

Al acabar la lista o detenerte, revisa los estándares una sola vez si había más de un ticket, alguno ha quedado en `done` y hay margen de consumo. Si no hay margen, dilo en el informe final. Lanza un subagente nuevo, o hazlo tú si no puedes delegar. Indica en el prompt si se autorizó publicar:

> Trabaja en `<ruta absoluta del repositorio>`, en la rama `<última rama en done>`. Aplica la skill `review` solo en el eje de Estándares, sin lanzar subagentes, desde `<base inicial>`. Busca también duplicaciones entre tickets. Si hay hallazgos de gravedad alta o media, crea la rama `estandares-<primer NN>-<último NN>`, corrígelos en commits pequeños sin cambiar el comportamiento ni los tests de aceptación, y pasa los tipos, el lint y los tests. Publica la PR hacia la última rama solo si hay autorización. Deja el árbol limpio. Responde con la rama, la PR, la última línea de cada comprobación y los hallazgos de gravedad baja, una línea cada uno.

## 4. Informe final

Al terminar la lista o al detenerte, vuelve a la rama inicial con `git switch` si el árbol está limpio y muestra:

- Una tabla con cada ticket: resultado, PR y criterios sin cumplir. Añade la rama o la PR de estándares, si la hay.
- Antes de fusionar: el orden de las PR y un aviso de que cada una trae lo que hay que probar a mano y lo que cambia al desplegar. Copia esas listas solo para las ramas sin PR.
- Los tickets creados, separando `needs-human` de `ready-for-agent`.
- Una lista numerada con los supuestos y otra, que continúa la numeración, con lo pendiente sin ticket. Una línea por punto, con su ticket de origen. Di al usuario que puede responder con los números que quiera cambiar o convertir en ticket, y que el resto se da por bueno.
- Si te has detenido, el motivo con los datos disponibles y los tickets que faltan. Sugiere `$auto-implement <tickets restantes>` en una sesión nueva, e indica si hay que fusionar antes la pila.

## Reglas

- Cuando delegues, solo modifican el código el subagente del ticket y el de estándares.
- No hagas merge de ninguna PR ni despliegues.
- No modifiques tickets ajenos a la lista, salvo para crear los nuevos o completar uno que ya trate lo mismo.
