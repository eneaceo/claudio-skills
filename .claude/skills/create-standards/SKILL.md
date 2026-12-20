---
name: create-standards
description: Genera CODING_STANDARDS.md y CLAUDE.md a partir del código y las tecnologías del proyecto.
argument-hint: "[tecnologías, por ejemplo «TypeScript, React, Firestore»]"
disable-model-invocation: true
---

Tecnologías: $ARGUMENTS

Genera dos archivos para el proyecto:

- `CODING_STANDARDS.md`: reglas sobre cómo debe ser el código. Las usa `review` en el eje de Estándares.
- `CLAUDE.md`: lo que el agente necesita saber y no puede ver en el código, como los comandos y las advertencias.

## Proceso

1. Explora el repositorio: dependencias y sus versiones, scripts, estructura de carpetas, configuración del linter, del formateador y del compilador, y algunos archivos representativos. Si los argumentos no indican tecnologías, dedúcelas de aquí. Si tampoco hay código, pregunta.

2. Lee los que ya existan de estos documentos: `CODING_STANDARDS.md`, `CLAUDE.md`, `AGENTS.md`, `CONTRIBUTING.md` y `.decisiones/`. Si existe alguno de los dos archivos que generas, trabaja sobre él, conserva lo que siga siendo válido y propón los cambios.

3. Comprueba cuáles son las prácticas actuales para las versiones instaladas. Si tienes búsqueda web, consulta la documentación oficial cuando dudes. Propón solo APIs vigentes en esas versiones.

4. Redacta las reglas. Si el repositorio ya tiene código, las reglas siguen las convenciones que ya usa. Si propones una distinta, señálalo.

5. Ejecuta cada comando que vayas a poner en `CLAUDE.md` y comprueba que funciona. Si alguno falla, indícalo en el resumen.

6. Presenta un resumen con las reglas agrupadas por sección, las que contradicen el código actual, los comandos que faltan o fallan y las decisiones que has tomado sin datos. Haz como mucho tres preguntas, solo sobre lo que no puedas deducir. Ajusta hasta que el usuario lo apruebe.

7. Escribe los dos archivos en la raíz del repositorio, o aplica los cambios aprobados si ya existían. Sugiere el siguiente paso: `/review` sobre la rama actual para comprobar que las reglas detectan problemas reales.

## Reglas para CODING_STANDARDS.md

- Cada regla se puede comprobar leyendo un diff. «Escribe código limpio» no vale; «Usa `unknown` en lugar de `any`» sí.
- Formula cada regla como lo que hay que hacer. Usa «Prohibido» solo cuando no exista una alternativa que nombrar.
- Las reglas que no son obvias llevan su porqué en la misma línea.
- No repitas lo que ya comprueban el linter, el formateador o el compilador con la configuración actual.
- No repitas los smells de la base de `review`, como nombre misterioso, código duplicado o envidia de funcionalidad. El eje de Estándares ya los aplica siempre.
- Incluye reglas propias de cada tecnología, no solo genéricas. Una buena regla nombra el mecanismo concreto: «Toda colección nueva de Firestore tiene reglas de seguridad y tests en el emulador».
- Añade un ejemplo «Mal / Bien» solo donde la regla sea fácil de malinterpretar, y como mucho uno por sección.
- Escribe entre 25 y 50 reglas. Si salen más, quédate con las que evitan los errores más caros.
- Incluye la forma de saltarse una regla.

## Reglas para CLAUDE.md

- Ocupa menos de 40 líneas, porque se carga en todas las sesiones.
- No describe el código, las carpetas ni las tecnologías. El agente ya los lee, y la descripción se queda antigua.
- Cada regla lleva su porqué y está escrita como una frase normal, sin mayúsculas ni «IMPORTANTE», porque el énfasis hace que se aplique donde no toca.
- No incluye «piensa bien» ni «sé exhaustivo». Eso se ajusta con el nivel de esfuerzo.
- Una regla que no se puede romper no se queda en el texto. Propón en el resumen una regla `deny`, un hook o una comprobación de CI, y deja aquí una frase.
- Incluye solo comandos que existen en el proyecto y que has ejecutado. Si falta alguno necesario, como comprobar tipos o ejecutar un archivo de tests o la batería completa, indícalo en el resumen en lugar de inventarlo.
- Remite a `CODING_STANDARDS.md` en lugar de repetir sus reglas.
- Incluye solo advertencias que el agente no pueda deducir del código: archivos generados, gestor de paquetes, servicios o emuladores que hay que arrancar, datos reales que no se deben tocar.

## Formato de CODING_STANDARDS.md

```markdown
# Estándares de código

Reglas que no comprueban ni el linter ni el compilador. Se aplican al código nuevo o modificado. El código antiguo se adapta solo cuando se modifica por otro motivo.

Para saltarte una regla, deja junto al código un comentario `excepción-estándar: <motivo>`.

## Nombres
## Estructura
## Tipos
## Errores
## Datos
## Seguridad
## Tests
## Dependencias
## Comentarios
## <Una sección por tecnología con reglas propias>
```

Incluye solo las secciones que correspondan.

## Formato de CLAUDE.md

```markdown
# <Nombre del proyecto>

<Qué es, en una línea.>

## Comandos

- <Acción>: `<comando>`

## Reglas

- Sigue `CODING_STANDARDS.md`.
- <Advertencia>, porque <motivo>.
```
