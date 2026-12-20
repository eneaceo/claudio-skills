---
name: to-spec
description: Genera una especificación a partir de un archivo o la conversación actual.
argument-hint: "[ruta a un archivo, por ejemplo de .decisiones/]"
disable-model-invocation: true
---

Fuente: $ARGUMENTS

Sintetiza en una especificación el archivo indicado o, si no hay ninguno, la conversación actual.

No entrevistes al usuario ni inventes requisitos. Lo que falte o sea ambiguo va a «Pendiente». No reabras decisiones ya acordadas.

## Proceso

1. Lee la fuente completa y explora el código, si no lo has hecho ya, para conocer su estado actual. Lee también `CLAUDE.md`, `AGENTS.md` y las decisiones documentadas de la zona que tocas, en `.decisiones/` o en ADR. Usa el vocabulario del proyecto y respeta esas decisiones.

2. Propón el diseño sin escribir código: módulos que se crean o modifican, sus interfaces, dependencias y seguridad. Prioriza reutilizar lo que ya existe.

3. Propón los puntos de test, que son las interfaces públicas donde se observará el comportamiento. Prefiere los que ya existen y, entre ellos, el más alto. Cuantos menos puntos, mejor; lo ideal es uno. Propón uno nuevo solo si ninguno existente sirve.

4. Presenta un resumen del diseño, de los puntos de test y de lo pendiente. Ajústalo hasta que el usuario lo apruebe.

5. Guarda la especificación en `.especificaciones/<NN>-<slug>.md`, con el siguiente número libre. Indica la ruta y sugiere el siguiente paso: `/to-tickets <ruta>`, o `/implement <ruta>` si el trabajo cabe en una sesión.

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

Cada decisión con su porqué. Incluye solo lo que corresponda:

- Módulos que se crean o modifican y sus interfaces
- Arquitectura y dependencias
- Cambios en el esquema de datos
- Contratos de API
- Seguridad y permisos
- Interacciones específicas

Marca con «(propuesta)» las que has añadido tú y el usuario ha aprobado en el paso 4. No incluyas rutas de archivos ni código de implementación, porque quedan obsoletos enseguida. Sí puedes describir la forma de los datos y los contratos. Excepción: si un prototipo produjo un fragmento que fija una decisión con más precisión que el texto, inclúyelo recortado a lo esencial e indica que viene de un prototipo. Puede ser una máquina de estados, un esquema o la forma de un tipo.

## Decisiones de tests

- Puntos de test acordados: la interfaz pública de cada uno y qué comportamientos se observan en ella. Solo comportamiento externo, no detalles de implementación.
- Tests similares del proyecto que sirven de referencia.

## Fuera de alcance

Lo que no cubre esta especificación.

## Pendiente

Lagunas, ambigüedades y decisiones sin cerrar, con las historias a las que afectan. Si no hay, escribe «Nada».

## Notas

Solo si hacen falta.