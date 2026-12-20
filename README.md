# Claudio skills

Con estas skills en castellano puedes llevar una funcionalidad desde la idea hasta el código revisado en Claude Code y Codex.

Están basadas en [mattpocock/skills](https://github.com/mattpocock/skills), adaptadas al castellano y a un flujo que guarda todo en archivos locales, sin gestor de incidencias.

## Uso en Codex

Abre el repositorio en Codex y escribe `$` para elegir una de las diez [skills de proyecto](.agents/skills/). Si ya tenías una sesión abierta, inicia una nueva. Para usarlas en otro repositorio, copia las diez carpetas a su directorio `.agents/skills/` conservando los scripts y las referencias.

```txt
$grill-me Quiero añadir una papelera
$to-spec .decisiones/01-papelera.md
$to-tickets .especificaciones/01-papelera.md
$implement 01
$review main
```

También puedes usar `$mapa ¿Dónde se guardan los cambios?` (requiere Git y Node), `$ponytail lite` y `$unslop <texto>`. La adaptación de [ponytail](.agents/skills/ponytail/LICENSE) conserva la licencia MIT de DietrichGebert.

- `$create-standards` prepara `AGENTS.md` y `CODING_STANDARDS.md`.
- `$auto-implement 12-15` trabaja en serie. Si Codex no proporciona datos de cuota, pregunta si puede continuar sin ese control. No utiliza la barra de Claude.
- Si no hay subagentes disponibles, la implementación por lotes y la revisión se hacen en la sesión actual. La publicación de ramas y PR requiere autorización.

## Flujo en Claude Code

```txt
/grill-me    →  .decisiones/
/to-spec     →  .especificaciones/
/to-tickets  →  .tickets/todo/
/implement   →  rama revisada con review y PR
```

Cada paso guarda su resultado en una carpeta del proyecto, y el siguiente lo lee. Al terminar, cada skill sugiere el paso siguiente con la ruta del archivo que ha creado.

Si el trabajo es pequeño, puedes saltarte pasos. `/implement` acepta una especificación directamente.

Si tienes varios tickets, `/auto-implement 12-15` los implementa uno tras otro y crea una PR por ticket. Para controlar el consumo necesita la barra de estado (`statusLine`) de [`.claude/settings.json`](.claude/settings.json). Si copias la skill a otro proyecto, copia también ese bloque.

## Skills

| Skill | Qué hace | Resultado |
| --- | --- | --- |
| [`grill-me`](.claude/skills/grill-me/SKILL.md) | Te pregunta por rondas, con una respuesta recomendada en cada pregunta, hasta acordar todas las decisiones. Averigua por su cuenta los hechos del código. | `.decisiones/NN-slug.md` |
| [`to-spec`](.claude/skills/to-spec/SKILL.md) | Convierte las decisiones o la conversación en una especificación: historias de usuario, decisiones de implementación y puntos de test. | `.especificaciones/NN-slug.md` |
| [`to-tickets`](.claude/skills/to-tickets/SKILL.md) | Divide la especificación en tickets verticales de tipo tracer bullet. Cada ticket tiene sus bloqueantes y sus criterios de aceptación. | `.tickets/todo/<funcionalidad>/NN-slug.md` |
| [`implement`](.claude/skills/implement/SKILL.md) | Implementa un ticket en una rama nueva con ciclos de rojo a verde, pasa `review` y mueve el ticket terminado a `.tickets/done/`. | Rama con commits y PR al invocar `/implement` |
| [`auto-implement`](.claude/skills/auto-implement/SKILL.md) | Implementa varios tickets seguidos, cada uno en un subagente con contexto nuevo. Pregunta las dudas al principio y se detiene antes de agotar el límite de consumo. | Una PR por ticket, en pila |
| [`review`](.claude/skills/review/SKILL.md) | Revisa los cambios desde un commit o rama en tres ejes independientes: estándares, especificación y corrección. Cada eje se revisa en su propio subagente. | Informe por eje |
| [`create-standards`](.claude/skills/create-standards/SKILL.md) | Genera `CODING_STANDARDS.md` y `CLAUDE.md` a partir del código y las tecnologías del proyecto. `review` usa esas reglas en el eje de estándares. | `CODING_STANDARDS.md`, `CLAUDE.md` |
| [`unslop`](.claude/skills/unslop/SKILL.md) | Quita de un texto en castellano los rasgos típicos de la escritura generada por IA. | Texto o archivo corregido |
