---
name: to-spec
description: Genera una especificación a partir de un archivo o la conversación actual.
argument-hint: "[ruta a un archivo]"
disable-model-invocation: true
---

Fuente: $ARGUMENTS

Sintetiza en una especificación el archivo indicado o, si no hay ninguno, la conversación actual.

No entrevistes al usuario ni inventes requisitos: lo que falte o sea ambiguo va a "Pendiente". No reabras decisiones ya acordadas.

## Proceso

1. Lee la fuente completa y explora el código, si no lo has hecho ya, para conocer su estado actual.

2. Propón el diseño sin escribir código: módulos que se crean o modifican, sus interfaces, dependencias, seguridad y qué se testeará. Prioriza reutilizar lo que ya existe.

3. Presenta un resumen del diseño y de lo pendiente. Ajústalo hasta que el usuario lo apruebe.

4. Guarda la especificación en `.especificaciones/<NN>-<slug>.md`, con el siguiente número libre.

## Formato de la especificación

# <Título>

## Problema

Qué problema u objetivo plantea el usuario, desde su perspectiva.

## Solución

Cómo se resuelve, desde la perspectiva del usuario, y cómo se comprobará que funciona.

## Historias de usuario

Lista numerada que cubre toda la solución, incluidos errores y casos límite. Un solo comportamiento por historia, deducible de la fuente.

1. Como cliente de una tienda online, quiero guardar productos en favoritos para encontrarlos fácilmente más adelante.
2. Como cliente de una tienda online, quiero que se me avise si un favorito ya no está disponible para buscar una alternativa.

## Decisiones de implementación

Cada decisión con su porqué. Incluye solo lo que aplique:

- Módulos que se crean o modifican y sus interfaces
- Arquitectura y dependencias
- Cambios en el esquema de datos
- Contratos de API
- Seguridad y permisos
- Interacciones específicas

Marca con "(propuesta)" las que has añadido tú y el usuario ha aprobado en el paso 3. NO incluyas rutas de archivos ni código de implementación. Sí puedes describir la forma de los datos y los contratos.

## Decisiones de tests

- Qué módulos se testean y qué comportamientos. Solo comportamiento externo, no detalles de implementación.
- Tests similares del proyecto que sirven de referencia.

## Fuera de alcance

Lo que no cubre esta especificación.

## Pendiente

Lagunas, ambigüedades y decisiones sin cerrar, con las historias a las que afectan. Si no hay, escribe "Nada".

## Notas

Solo si hacen falta.