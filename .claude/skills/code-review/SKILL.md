---
name: code-review
description: "Revisa los cambios desde un punto fijo (commit, rama, tag o merge-base) según dos ejes: Estándares (¿sigue el código los estándares de programación documentados de este repositorio?) y Especificación (¿hace el código lo que pedía el issue o la  especificación de origen?). Ejecuta ambas revisiones en subagentes paralelos y presenta los resultados uno junto al otro. Úsala cuando el usuario quiera revisar una rama, una PR o cambios en curso, o cuando pida "revisar desde X""
---

Revisión en dos ejes de los cambios desde un punto fijo que indica el usuario:

- Estándares: ¿se ajusta el código a los estándares de programación documentados de este repositorio?
- Especificación: ¿implementa fielmente el código el issue o la especificación de origen?

Ambos ejes se ejecutan como subagentes paralelos para que ninguno contamine el contexto del otro; después, esta skill reúne sus hallazgos. Inicia cada subagente con una ventana de contexto nueva.

# Proceso

1. Fijar el punto de referencia.

El punto fijo es lo que haya dicho el usuario (el SHA de un commit, el nombre de una rama, un tag, main, HEAD~5, etc.). Si no ha indicado ninguno, pídeselo.

El diff es git diff --merge-base <fixed-point> más los archivos sin seguimiento (git ls-files --others --exclude-standard). Lista los commits con git log <fixed-point>..HEAD --oneline.

Antes de continuar, confirma que el punto fijo se resuelve (git rev-parse <fixed-point>) y que el diff no está vacío. Una referencia incorrecta o un diff vacío deben fallar aquí, no dentro de dos subagentes paralelos.

2. Identificar el origen de la especificación.

Busca la especificación de origen, en este orden:

- Referencias a issues en los mensajes de commit (#123, Closes #45, !67 de GitLab, etc.), obtenidas mediante el flujo descrito en el documento del gestor.
- Una ruta que el usuario haya pasado como argumento.
- Un archivo de especificación en docs/, specs/ o .scratch/ que coincida con el nombre de la rama o la funcionalidad.
- Si no encuentras nada, pregunta al usuario dónde está la especificación. Si dice que no hay, el subagente de Especificación se omitirá e informará de «no hay especificación disponible».

3. Identificar las fuentes de los estándares

Busca en el repositorio todos los archivos que documenten cómo debe escribirse el código. Si existen CODING_STANDARDS.md o CONTRIBUTING.md, deben estar en la lista.

Además de lo que documente el repositorio, el eje de Estándares incluye siempre la base de smells que figura más abajo: un conjunto fijo de code smells de Fowler (Refactoring, cap. 3) que se aplica incluso cuando el repositorio no documenta nada. Está sujeta a dos reglas:

El repositorio manda. Un estándar documentado del repositorio siempre prevalece; si aprueba algo que la base señalaría, omite ese smell.
Siempre es cuestión de criterio. Cada smell es una heurística etiquetada («posible Feature Envy»), nunca una infracción clara. Como con cualquier otro estándar, omite lo que ya comprueben las herramientas.

Cada smell se lee así: qué es → cómo corregirlo. Contrástalo con el diff:

Mysterious Name (nombre misterioso): función, variable o tipo cuyo nombre no revela qué hace o contiene. → Renómbralo; si no sale un nombre honesto, el diseño es confuso.
Duplicated Code (código duplicado): la misma forma lógica aparece en más de un fragmento o archivo del cambio. → Extrae la forma común y llámala desde ambos sitios.
Feature Envy (envidia de funcionalidad): método que recurre más a los datos de otro objeto que a los suyos. → Mueve el método a donde están los datos que envidia.
Data Clumps (grupos de datos): los mismos campos o parámetros viajan siempre juntos (un tipo que pide nacer). → Agrúpalos en un tipo y pasa ese tipo.
Primitive Obsession (obsesión por los primitivos): un primitivo o una cadena representa un concepto del dominio que merece su propio tipo. → Dale al concepto su propio tipo pequeño.
Repeated Switches (switches repetidos): el mismo switch o cascada de if sobre el mismo tipo se repite a lo largo del cambio. → Sustitúyelo por polimorfismo o por un único mapa que compartan ambos sitios.
Shotgun Surgery (cirugía a escopetazos): un solo cambio lógico obliga a hacer ediciones dispersas en muchos archivos del diff. → Reúne en un módulo lo que cambia junto.
Divergent Change (cambio divergente): un mismo archivo o módulo se edita por varios motivos sin relación. → Divídelo para que cada módulo cambie por un solo motivo.
Speculative Generality (generalidad especulativa): abstracciones, parámetros o hooks añadidos para necesidades que la especificación no contempla. → Elimínalos; vuelve a integrar el código en línea hasta que haya una necesidad real.
Message Chains (cadenas de mensajes): navegación larga del tipo a.b().c().d() de la que no debería depender quien llama. → Oculta el recorrido tras un método del primer objeto.
Middle Man (intermediario): clase o función que casi solo delega en otra. → Elimínala y llama directamente al destino real.
Refused Bequest (herencia rechazada): subclase o implementación que ignora o sobrescribe la mayor parte de lo que hereda. → Elimina la herencia y usa composición.

4. Lanzar ambos subagentes en paralelo

Haz las dos llamadas a subagentes a la vez, en primer plano, y reúne los informes que devuelvan.

El prompt del subagente de Estándares debe incluir:

Los dos comandos de diff y la lista de commits.
La lista de archivos de estándares encontrados en el paso 3, más la base de smells del paso 3 pegada íntegramente (el subagente no tiene otra forma de acceder a ella).
Las instrucciones: «Informa, por archivo o fragmento cuando proceda, de (a) cada punto en que el diff infrinja un estándar documentado: cita el estándar (archivo y regla); y (b) cualquier smell de la base que detectes: nómbralo y cita el fragmento. Distingue las infracciones claras de las cuestiones de criterio: incumplir un estándar documentado puede ser una infracción clara, pero los smells de la base son siempre cuestión de criterio, y un estándar documentado del repositorio prevalece sobre la base. Omite todo lo que ya comprueben las herramientas».

El prompt del subagente de Especificación debe incluir:

Los dos comandos de diff y la lista de commits.
La ruta o el contenido recuperado de la especificación.
Las instrucciones: «Informa de: (a) requisitos pedidos en la especificación que falten o estén incompletos; (b) comportamiento del diff que no se haya pedido (scope creep); (c) requisitos que parezcan implementados, pero cuya implementación parezca incorrecta. Cita la línea de la especificación en cada hallazgo».

Si falta la especificación, omite el subagente de Especificación e indícalo en el informe final.

5. Reunir los resultados

Presenta los dos informes bajo los encabezados ## Standards y ## Spec, literalmente o con una limpieza ligera. No fusiones ni reordenes los hallazgos, porque los dos ejes están separados a propósito (véase Por qué dos ejes).

Termina con un resumen de una línea: el total de hallazgos por eje y el problema más grave dentro de cada eje (si lo hay). No elijas un único ganador entre ambos ejes: esa es justo la reordenación que la separación pretende evitar.

Por qué dos ejes

Un cambio puede superar un eje y fallar en el otro:

Código que sigue todos los estándares, pero implementa lo que no es → Estándares: bien; Especificación: mal.
Código que hace exactamente lo que pedía el issue, pero rompe las convenciones del proyecto → Especificación: bien; Estándares: mal.

Informar de ellos por separado evita que un eje tape al otro.