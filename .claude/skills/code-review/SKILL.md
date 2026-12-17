---
name: code-review
description: Revisa los cambios desde un commit, rama o tag. Úsala cuando se pida revisar una rama, una PR o cambios en curso.
argument-hint: "[punto fijo] [ticket o especificación]"
---

Argumentos: $ARGUMENTS

Revisa los cambios desde un punto fijo en tres ejes independientes:

- Estándares: ¿sigue el código los estándares documentados del repositorio?
- Especificación: ¿hace lo que pedía el ticket o la especificación?
- Corrección: ¿tiene bugs, fallos de seguridad o comportamientos sin tests?

Cada eje se revisa en un subagente con contexto nuevo, para que ninguno influya en otro. Esta skill solo informa: ni tú ni los subagentes modificáis archivos.

## Proceso

### 1. Fijar el punto de referencia

Usa el que haya indicado quien te llama. Si no hay ninguno, pídelo.

- Validar: `git rev-parse --verify "<punto-fijo>^{commit}"`
- Cambios: `git diff --merge-base <punto-fijo>`
- Archivos sin seguimiento: `git ls-files --others --exclude-standard`
- Commits: `git log <punto-fijo>..HEAD --oneline`

Si el punto fijo no es válido, o no hay ni diff ni archivos sin seguimiento, explícalo y detente.

### 2. Identificar la especificación

Usa la primera que encuentres:

1. La ruta o referencia recibida como argumento
2. El ticket de `.tickets/` que coincida con el nombre de la rama
3. El archivo de `.especificaciones/` que coincida con la rama o la funcionalidad
4. Los issues citados en los commits, si hay una herramienta para leerlos

Si es un ticket, evalúa solo lo que pide el ticket, la especificación sirve de contexto. Si no encuentras nada, pregunta. Si no existe, omite este eje e indícalo en el informe.

### 3. Identificar los estándares

Reúne los archivos que documenten cómo escribir el código, como `CLAUDE.md`, `AGENTS.md`, `CODING_STANDARDS.md` o `CONTRIBUTING.md`. Añade siempre la base de smells, con dos reglas:

- El repositorio manda: si un estándar documentado aprueba algo que la base señalaría, omite ese smell.
- Siempre es cuestión de criterio: un smell es una posibilidad («posible Feature Envy»), nunca una infracción clara.

#### Base de smells

- Mysterious Name (nombre misterioso): función, variable o tipo cuyo nombre no revela qué hace o contiene. → Renómbralo, si no sale un nombre coherente, el diseño es confuso.
- Duplicated Code (código duplicado): la misma forma lógica aparece en más de un fragmento o archivo del cambio. → Extrae la forma común y llámala desde ambos sitios.
- Feature Envy (envidia de funcionalidad): método que recurre más a los datos de otro objeto que a los suyos. → Mueve el método a donde están los datos que necesita.
- Data Clumps (grupos de datos): los mismos campos o parámetros viajan siempre juntos. → Agrúpalos en un tipo y pasa ese tipo.
- Primitive Obsession (obsesión por los primitivos): un primitivo o una cadena representa un concepto del dominio que merece su propio tipo. → Dale al concepto su propio tipo.
- Repeated Switches (switches repetidos): el mismo switch o cascada de if sobre el mismo tipo se repite a lo largo del cambio. → Sustitúyelo por polimorfismo o por un único mapa que compartan ambos sitios.
- Shotgun Surgery (cirugía a escopetazos): un solo cambio lógico obliga a hacer ediciones dispersas en muchos archivos del diff. → Reúne en un módulo lo que cambia junto.
- Divergent Change (cambio divergente): un mismo archivo o módulo se edita por varios motivos sin relación. → Divídelo para que cada módulo cambie por un solo motivo.
- Speculative Generality (generalidad especulativa): abstracciones, parámetros o hooks añadidos para necesidades que la especificación no contempla. → Elimínalos, vuelve a integrar el código en línea hasta que haya una necesidad real.
- Message Chains (cadenas de mensajes): navegación larga del tipo a.b().c().d() de la que no debería depender quien llama. → Oculta el recorrido tras un método del primer objeto.
- Middle Man (intermediario): clase o función que casi solo delega en otra. → Elimínala y llama directamente al destino real.
- Refused Bequest (herencia rechazada): subclase o implementación que ignora o sobrescribe la mayor parte de lo que hereda. → Elimina la herencia y usa composición.

### 4. Lanzar los subagentes en paralelo

Lánzalos a la vez y espera todos los informes. Incluye en cada prompt los comandos de cambios, archivos sin seguimiento y commits, más estas instrucciones comunes:

> Haz la revisión tú mismo: no invoques la skill `code-review` ni lances otros subagentes. No modifiques nada. Informa solo de problemas introducidos por estos cambios y compruébalos en el código antes de incluirlos. En cada hallazgo indica archivo y línea, qué ocurre, por qué importa y su gravedad: alta (no debe fusionarse así), media (conviene corregirlo) o baja (mejora opcional). Omite lo que ya comprueben las herramientas. Si no hay hallazgos, dilo.

Añade a cada uno:

- Estándares: la lista de archivos de estándares y la base de smells íntegra. «Informa de las infracciones de estándares documentados, citando archivo y regla, y de los smells, citando el fragmento. Respeta las excepciones marcadas en el código con `excepción-estándar: <motivo>`. Los smells nunca tienen gravedad alta.»
- Especificación: la ruta o el contenido del ticket o la especificación. «Informa de requisitos que falten o estén incompletos, comportamiento que no se haya pedido y requisitos mal implementados. Cita el requisito en cada hallazgo, salvo en lo no pedido.»
- Corrección: «Busca errores de lógica, casos límite, errores sin gestionar, concurrencia, pérdida de datos, fallos de seguridad y comportamiento nuevo sin tests. Describe la entrada o el estado concreto que provoca cada fallo.»

### 5. Comprobar los hallazgos graves

El informe de un subagente es una hipótesis. Abre el archivo y la línea de cada hallazgo de gravedad alta y comprueba que el problema existe. Descarta los que no se sostengan y corrige la cita o la gravedad de los que estén mal descritos. Indica en el informe cuántos has descartado.

### 6. Presentar los resultados

Muestra los informes bajo `## Estándares`, `## Especificación` y `## Corrección`, con una limpieza ligera. No fusiones ni reordenes hallazgos entre ejes: un eje sin problemas no debe ocultar los de otro.

Termina con una línea: hallazgos por eje y el más grave de cada uno. No elijas un ganador entre ejes.