---
name: to-tickets
description: Transforma una especificacion o la conversacion actual en tickets de tipo tracer bullet.
disable-model-invocation: true
---

Transforma la especificación que comparte el usuario o la conversación actual en tickets de tipo tracer bullet.

## Proceso

1. Recoge y lee todo el contexto de la conversación o archivo de especificaciones que el usuario comparte como argumento. 

2. Explora la base de codigo, sino lo has hecho ya, para entender el estado actual del codigo.

3. Busca oportunidades para refactorizar el codigo, si ofrece una mejora o hace la implementación mas sencilla.

4. Boceta las vertical slices.

5. Presenta al usuario un resumen de todos los tickets como una lista numerada. Itera hasta que el usuario lo apruebe.

6. Guarda los tickets en `.tickets/<NN>-<slug>.md`.

## Formato de boceto de las vertical slices

Divide el trabajo en tickets de tipo tracer bullet, los cuales sean lo suficientemente pequeños como para que los pueda entender un desarrollador junior.
Indica en cada ticket sus dependencias y bloqueos. Que tickets que deben completarse antes de poder empezarlo. Un ticket sin bloqueos puede empezarse de inmediato.

Reglas:
- Cada slice es un camino estrecho pero COMPLETO a través de todas las capas de la estructura (esquema, API, interfaz, tests, etc). Es vertical, NO un corte horizontal de una sola capa.
- Cada slice se puede demostrar o verificar sola.
- Cada slice tiene el tamaño adecuado para caber en una única ventana de contexto nueva.
- Si hace falta alguna refactorización previa, se hace primero.

## Formato de resumen de tickets

Presenta el resumen propuesto como una lista numerada. Para cada ticket, muestra:

- Título: nombre corto y descriptivo
- Bloqueado por: qué otros tickets (si los hay) deben completarse antes
- Qué aporta: el comportamiento de extremo a extremo que este ticket hace funcionar

Pregunta al usuario:

- ¿Te parece adecuada la granularidad? (demasiado gruesa / demasiado fina)
- ¿Son correctas las dependencias bloqueantes? ¿Depende cada ticket solo de los que realmente impiden empezarlo?
- ¿Habría que fusionar algún ticket o dividirlo más?

## Formato de tickets

# 03: editar-elemento

- Qué construir: el usuario abre un elemento que ya existe, cambia uno o varios de sus datos y guarda. Al volver a consultarlo, ve los datos actualizados. Si algún dato no es válido, se le indica cuál y por qué, y no pierde lo que había escrito.

- Bloqueado por: 01 (crear-elemento), 02 (ver-elemento)

- Estado: ready-for-agent

[ ] El usuario puede iniciar la edición desde el elemento que está consultando
[ ] Al empezar, ve los valores actuales del elemento
[ ] Al guardar cambios válidos, recibe confirmación de que se han guardado
[ ] Los cambios se mantienen al volver a consultar el elemento más tarde
[ ] Si un dato no es válido, no se guarda nada y se indica qué debe corregir
[ ] Si cancela, el elemento queda como estaba

