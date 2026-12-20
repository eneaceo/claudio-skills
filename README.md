# Claudio skills

Con estas skills en castellano puedes llevar una funcionalidad desde la idea hasta el código revisado en Claude Code y Codex.

## Uso en Codex

Abre el repositorio en Codex y escribe `$` para elegir una de las diez [skills de proyecto](.agents/skills/). Si ya tenías una sesión abierta, inicia una nueva. Para usarlas en otro repositorio, copia las diez carpetas a su directorio `.agents/skills/` conservando los scripts y las referencias.

```txt
$grill-me Quiero añadir una papelera
$to-spec .decisiones/01-papelera.md
$to-tickets .especificaciones/01-papelera.md
$implement 01
$review main
```

También puedes usar `$mapa ¿Dónde se guardan los cambios?` (requiere Git y Node), `$ponytail lite` y `$unslop <texto>`.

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

Si tienes varios tickets, `/auto-implement 12-15` los completa uno tras otro:

1. Codex implementa el ticket en una rama local.
2. Un subagente de Claude revisa la especificación y la corrección, y Codex corrige los fallos.
3. Solo entonces se publica la PR. El siguiente ticket parte de la rama ya corregida.
4. Al final, los estándares se revisan una sola vez sobre toda la pila. Si hay algo que corregir, va en una última PR.

Necesita Codex CLI con la sesión iniciada (`codex login`) y las skills de `.agents/skills/` en el proyecto. Codex trabaja dentro de su sandbox, con permiso de escritura en el repositorio (incluido `.git`) y acceso a la red. Si no tienes Codex, la skill te pregunta si quieres que implemente Claude.

Por defecto, el revisor usa Opus y Codex usa el modelo de `~/.codex/config.toml` con razonamiento `medium`, o `high` en los tickets difíciles. Puedes cambiarlo en cada ejecución: `/auto-implement 12-15, revisor con sonnet y Codex en high`. El coordinador usa el modelo de tu sesión.

Para controlar el consumo de Claude necesita la barra de estado (`statusLine`) de [`.claude/settings.json`](.claude/settings.json). Si copias la skill a otro proyecto, copia también ese bloque.

Al crear una PR, un hook de Claude Code ejecuta los scripts `typecheck`, `lint` y `test` que tenga `package.json` y la bloquea si fallan. Los agentes no abren la app. Cada PR incluye una lista «Probar a mano» con lo que debes comprobar tú antes de fusionar.

## Skills

| Skill | Qué hace | Resultado |
| --- | --- | --- |
| [`grill-me`](.claude/skills/grill-me/SKILL.md) | Te pregunta por rondas, con una respuesta recomendada en cada pregunta, hasta acordar todas las decisiones. Averigua por su cuenta los hechos del código. | `.decisiones/NN-slug.md` |
| [`to-spec`](.claude/skills/to-spec/SKILL.md) | Convierte las decisiones o la conversación en una especificación: historias de usuario, decisiones de implementación y puntos de test. | `.especificaciones/NN-slug.md` |
| [`to-tickets`](.claude/skills/to-tickets/SKILL.md) | Divide la especificación en tickets verticales de tipo tracer bullet. Cada ticket tiene sus bloqueantes y sus criterios de aceptación. | `.tickets/todo/<funcionalidad>/NN-slug.md` |
| [`implement`](.claude/skills/implement/SKILL.md) | Implementa un ticket en una rama nueva con ciclos de rojo a verde, pasa `review` y mueve el ticket terminado a `.tickets/done/`. | Rama con commits y PR al invocar `/implement` |
| [`auto-implement`](.claude/skills/auto-implement/SKILL.md) | Completa varios tickets seguidos: Codex implementa cada uno y un subagente de Claude lo revisa antes de publicar la PR. Pregunta las dudas al principio y se detiene antes de agotar el límite de consumo de cualquiera de los dos. | Una PR revisada por ticket, en pila |
| [`ponytail`](.claude/skills/ponytail/SKILL.md) | Hace el cambio más pequeño que resuelve la tarea completa, sin código que nadie haya pedido. `implement` la usa al escribir código y también puedes activarla con `/ponytail lite`, `full`, `ultra` u `off`. | Menos código nuevo |
| [`review`](.claude/skills/review/SKILL.md) | Revisa los cambios desde un commit o rama en tres ejes independientes: estándares, especificación y corrección. Usa dos subagentes: uno para los dos primeros y otro para la corrección. | Informe por eje |
| [`mapa`](.claude/skills/mapa/SKILL.md) | Genera un índice local de definiciones e importaciones del repositorio. Claude lo consulta con Grep para encontrar antes el código. Necesita git y Node. | `.mapa/mapa.txt` |
| [`create-standards`](.claude/skills/create-standards/SKILL.md) | Genera `CODING_STANDARDS.md` y `CLAUDE.md` a partir del código y las tecnologías del proyecto. `review` usa esas reglas en el eje de estándares. | `CODING_STANDARDS.md`, `CLAUDE.md` |
| [`unslop`](.claude/skills/unslop/SKILL.md) | Quita de un texto en castellano los rasgos típicos de la escritura generada por IA. | Texto o archivo corregido |
