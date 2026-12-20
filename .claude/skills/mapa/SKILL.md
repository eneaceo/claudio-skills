---
name: mapa
description: Genera un índice local del repositorio con dónde se define cada símbolo y qué archivo importa a cuál, para consultarlo con Grep en lugar de abrir archivos a ciegas. Úsala antes de explorar un repositorio que no conoces, al preguntar por la arquitectura, por dónde está algo o por qué depende de un archivo, y cuando el usuario diga «mapa».
argument-hint: "[pregunta sobre el código]"
---

# Mapa

Pregunta: $ARGUMENTS

1. Ejecuta el script desde cualquier carpeta del repositorio:

   ```bash
   node "${CLAUDE_SKILL_DIR}/scripts/mapa.mjs"
   ```

   Imprime un resumen con las carpetas y los archivos más importados, y escribe el índice en `.mapa/mapa.txt`, en la raíz del repositorio. Siempre lo genera entero. Vuelve a ejecutarlo si el código ha cambiado desde la última vez.

2. Consulta `.mapa/mapa.txt` con Grep en modo `content`. No lo leas entero. Git lo ignora, así que pasa a Grep la ruta del archivo, no la de la carpeta.

3. Abre solo las líneas que necesites de los archivos encontrados. El índice dice dónde mirar. La respuesta sale del código.

4. Si has recibido una pregunta, respóndela con referencias `ruta:línea`. Si no, resume la estructura en pocas líneas.

## Formato

Cada línea es un dato con la forma `ruta:línea tipo valor`:

```txt
src/auth/login.ts:3 imp src/db/users.ts
src/auth/login.ts:4 ext bcrypt
src/auth/login.ts:12 def function login
docs/auth.md:8 def h2 Inicio de sesión
docs/auth.md:10 imp src/auth/login.ts
```

- `def`: definición de un símbolo o título de Markdown.
- `imp`: importación de un archivo del repositorio, o mención de ese archivo en Markdown.
- `ext`: importación que no corresponde a ningún archivo del repositorio. Suele ser una dependencia.

## Consultas

| Pregunta | Patrón |
| --- | --- |
| ¿Dónde se define `login`? | ` def \S+ login$` |
| ¿Qué hay sobre autenticación? | `(?i)auth` |
| ¿Qué contiene un archivo? | `^src/auth/login\.ts:\d+ def` |
| ¿Qué importa un archivo? | `^src/auth/login\.ts:\d+ (imp\|ext)` |
| ¿Quién importa un archivo? | ` imp src/auth/login\.ts$` |
| ¿Quién usa una dependencia? | ` ext bcrypt` |

En los patrones, `\|` es una barra normal, escapada por la tabla. Para saber a qué afecta un cambio, repite «¿Quién importa un archivo?» con cada resultado.

## Límites

- El script usa expresiones regulares, no un parser. Si algo no aparece en el índice, búscalo en el código antes de decir que no existe.
- Extrae definiciones de JavaScript, TypeScript, Vue, Svelte, Python, Go, Rust, Java, Kotlin, C#, PHP y Markdown. Solo extrae importaciones de JavaScript, TypeScript, Vue, Svelte, Python, Java, Kotlin y Markdown. El resumen cuenta los archivos sin analizar.
- No registra llamadas entre funciones. Para ver los usos de un símbolo, búscalo en el código con Grep.
