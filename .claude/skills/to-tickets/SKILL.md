---
name: to-tickets
description: Transforma una especificación o la conversación actual en tickets de tipo tracer bullet.
argument-hint: "[ruta a la especificación]"
disable-model-invocation: true
---

Fuente: $ARGUMENTS

Transforma la especificación indicada o, si no hay ninguna, la conversación actual, en tickets de tipo tracer bullet.
Cada ticket lo implementará un agente que no ha visto esta conversación. Todo lo que necesite debe estar en el ticket o enlazado desde él.

## Proceso

1. Lee completa la especificación o la conversación. Si falta información de algún tipo que pueda cambiar qué se construye o cómo se divide, pregunta antes de seguir.

2. Explora el código, si no lo has hecho ya, para entender su estado actual. Usa en los tickets el vocabulario del proyecto.

3. Identifica los refactors que simplifican este trabajo y proponlos como tickets. No modifiques código ni incluyas mejoras ajenas al objetivo.

4. Divide el trabajo según las reglas de abajo. Comprueba que cada requisito queda cubierto por algún ticket.

5. Presenta el resumen e itera hasta que el usuario lo apruebe. No escribas archivos antes.

6. Guarda los tickets en `.tickets/todo/<funcionalidad>/<NN>-<slug>.md`, un archivo por ticket, numerados de modo que los bloqueantes vayan primero. No sobrescribas tickets existentes. Indica qué tickets pueden empezarse ya y sugiere `/implement <ruta>` para cada uno, en una sesión nueva.

## Reglas de división

- Cada ticket es un camino estrecho pero completo a través de todas las capas que necesita, como esquema, API, interfaz y tests. Es vertical, no un corte de una sola capa, porque así se puede probar de principio a fin.
- Cada ticket se puede demostrar o verificar por sí solo. Sus criterios se comprueban desde fuera, porque de ellos salen los tests de aceptación, e incluyen lo que podría parecer terminado y estar mal.
- Cada ticket cabe en una ventana de contexto nueva. Divídelo si reúne varios comportamientos demostrables por separado.
- Un ticket bloquea a otro solo si de verdad impide empezarlo.
- Excepción: un refactor previo no tiene que ser vertical. Va primero, no cambia el comportamiento y deja los tests en verde.
- Excepción: divide en expandir y contraer un refactor amplio que rompa muchos usos a la vez, como renombrar una columna o cambiar el tipo de un símbolo compartido:
  1. Expandir: añade la forma nueva junto a la antigua, sin romper nada.
  2. Migrar: mueve los usos en lotes por paquete o por directorio, con un ticket por lote. Cada uno queda bloqueado por el de expandir. Los tests siguen en verde porque la forma antigua existe.
  3. Contraer: elimina la forma antigua cuando nadie la use, en un ticket bloqueado por todos los lotes.
- Describe comportamiento, no rutas de archivos ni código, porque quedan obsoletos enseguida. Se admite un fragmento de un prototipo si fija una decisión con más precisión que el texto.

## Resumen para el usuario

Lista numerada. Para cada ticket:

- Título: nombre corto y descriptivo
- Bloqueado por: tickets que deben completarse antes, o «ninguno»
- Qué aporta: el comportamiento de extremo a extremo que hace funcionar

Indica los requisitos que hayas dejado fuera y por qué. Después pregunta al usuario si cambiaría la granularidad, las dependencias o la división.

## Formato de ticket

Los tickets `done` se guardan en `.tickets/done/`, los `closed` en `.tickets/closed/` y los demás en `.tickets/todo/`. Al cambiar el estado, mueve el archivo a su carpeta.

Estados:
- `ready-for-agent`: definido por completo; puede empezarse cuando sus bloqueantes estén en `done`
- `needs-human`: requiere una decisión o acción del usuario
- `done`: todos los criterios cumplidos
- `closed`: no se implementará porque se ha sustituido o descartado. El ticket explica por qué y enlaza lo que lo sustituye, si existe. Ningún ticket debe quedar bloqueado por uno cerrado.

Ejemplo:

# 03: editar-elemento

- Estado: ready-for-agent
- Bloqueado por: 02 (ver-elemento)
- Especificación: `.especificaciones/01-elementos.md`

## Qué construir

El usuario abre un elemento que ya existe, cambia uno o varios datos y guarda. Al volver a consultarlo, ve los datos actualizados. Si algún dato no es válido, se le indica cuál y por qué, y no pierde lo que había escrito.

## Contexto y decisiones

- Se aplican las mismas validaciones que al crear un elemento
- Si dos usuarios editan a la vez, prevalece el último guardado

## Fuera de alcance

- Historial de cambios

## Criterios de aceptación

- [ ] El usuario puede iniciar la edición desde el elemento que está consultando
- [ ] Al empezar, ve los valores actuales
- [ ] Al guardar cambios válidos, recibe confirmación
- [ ] Los cambios se mantienen al volver a consultar el elemento
- [ ] Si un dato no es válido, no se guarda nada y se indica cuál y por qué
- [ ] Tras un error de validación, conserva lo que había escrito
- [ ] Si cancela, el elemento queda como estaba
- [ ] Hay tests automáticos del guardado válido, el inválido y la cancelación
