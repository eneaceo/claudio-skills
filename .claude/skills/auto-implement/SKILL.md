---
name: auto-implement
description: Implementa de forma autónoma los tickets que indique el usuario, uno tras otro. Codex escribe todo el código y un subagente de Claude lo revisa y publica la PR, en una pila de PR ya revisadas. Resuelve todas las dudas al principio, se detiene antes de agotar el límite de consumo y reúne al final los supuestos y lo pendiente.
argument-hint: "[tickets: números, rangos (12-15) o rutas] [modelos, opcional]"
disable-model-invocation: true
---

Tickets: $ARGUMENTS

Eres el coordinador. No implementas código. Preparas el trabajo, resuelves todas las dudas al principio y, para cada ticket, lanzas en secuencia:

1. Codex (`codex exec`), que implementa el ticket en una rama local.
2. Un subagente de Claude con contexto nuevo, el revisor, que busca fallos en esa rama. No ha visto cómo se escribió el código, y por eso los encuentra mejor.
3. Si hay fallos, la misma sesión de Codex, que los corrige porque conserva el contexto.
4. El mismo revisor, que repasa las correcciones y publica la PR.

Así, toda PR que ve el usuario ya está revisada, y el siguiente ticket parte de código corregido. Los estándares se revisan una sola vez, al final, sobre la pila completa.

Mantén tu contexto pequeño. Lee solo lo necesario para detectar dudas y guarda de Codex y de cada subagente únicamente su informe final.

## Modelos

| Parte | Por defecto |
| --- | --- |
| Coordinador | El modelo de la sesión. Solo lo cambia el usuario, con `/model`. Basta `opus` en `medium`. |
| Codex | El modelo de `~/.codex/config.toml`, con razonamiento `medium`. Usa `high` en los tickets difíciles. |
| Revisor | `opus` con esfuerzo `medium`, porque decide qué se publica. Usa `high` en los tickets difíciles. |
| Estándares de la pila | `sonnet` con esfuerzo `medium`. |

Un ticket es difícil si cambia la forma de los datos guardados, afecta a la seguridad o a la concurrencia, o toca muchos módulos a la vez. Si un resultado se queda corto, sube primero el esfuerzo y solo después el modelo.

Si el usuario indica otros modelos junto a los tickets, por ejemplo «12-15, revisor con sonnet y Codex en high», tienen prioridad en toda la ejecución. Esas palabras no son referencias a tickets. Si un modelo no existe o se rechaza, informa y pregunta. No lo sustituyas por otro sin avisar.

## 1. Preparación

1. Busca cada referencia de la lista en `.tickets/todo/` y sus subcarpetas. Si una referencia es ambigua o no existe, o la lista está vacía, pregunta.

2. Comprueba que Codex está listo: `codex login status` termina bien y existe `.agents/skills/auto-implement/references/subagente.md`, que es lo que sigue Codex, con las skills `implement`, `ponytail` y `to-tickets` en `.agents/skills/`. Si falta algo, explícalo y pregunta si lo resuelve el usuario o si implementa Claude (ver «Sin Codex»).

3. Comprueba el consumo de los dos con `node .claude/skills/auto-implement/scripts/consumo.mjs 85 20` para Claude y `node .claude/skills/auto-implement/scripts/consumo-codex.mjs 85 20` para Codex. El primer número es el umbral. El segundo es la reserva, que son los puntos del límite de 5 h que puede gastar el siguiente ticket. Hasta medir un ticket, usa 20 en los dos.
   - Salida 0 en los dos: sigue.
   - Salida 1: no hay margen para un ticket. Explícalo, indica el reinicio si se conoce y detente. Si Codex o el revisor agotan el límite a medias, dejan una rama incompleta o sin revisar.
   - Salida 2: faltan datos fiables. Los de Claude los guarda la barra de estado de `.claude/settings.json` y los de Codex, sus propias sesiones. Explica cuáles faltan y pregunta si sigue sin control de consumo.

4. Ordena los tickets para que los bloqueantes vayan primero. Excluye, explicando por qué, los que no estén en `ready-for-agent`, salvo los `needs-human` que puedas desbloquear en las aclaraciones, y los que tengan un bloqueante que no esté en `done` ni antes en la lista.

5. Anota la rama actual como rama inicial y ejecuta `git status`, porque el estado que aparece al inicio de la sesión puede listar archivos que solo difieren en los finales de línea. Si hay cambios reales sin guardar, inclúyelo en la tanda de preguntas, porque Codex y el revisor necesitan el árbol limpio.

6. Comprueba que el código de los bloqueantes en `done` está en la rama inicial. Si alguno sigue en una PR sin fusionar, la pila empieza en la rama de esa PR.

## 2. Aclaraciones, todas al principio

Ni Codex ni el revisor pueden preguntar, así que todo lo que necesiten debe quedar escrito en el ticket antes de empezar.

Lee cada ticket y, una sola vez, su especificación. Abre `.decisiones/` o el código solo para resolver una duda concreta que no aclaren. Detecta:

- Decisiones que cambian el resultado y no están en el ticket ni en la especificación.
- Contradicciones entre el ticket y la especificación, otro ticket de la lista o el código que hayas tenido que abrir.
- Puntos de test, si la especificación no los fija. Propón los más altos posibles.
- Lo que deja un ticket en `needs-human`.

Imagina al usuario usando lo que pide cada ticket. Casi todas las dudas que aparecen a mitad de la implementación se detectan así:

- Qué se conserva al salir y volver, o al recargar.
- Cómo se combina con lo que ya existe, como la búsqueda, los filtros, el orden o la papelera.
- Qué pasa con los datos vacíos o antiguos.
- Qué pasa sin conexión o si falla.
- Límites, orden y valores por defecto.
- Qué podría parecer terminado y estar mal. Añádelo a los criterios de aceptación del ticket, porque de ellos salen los tests.

Junta las preguntas de todos los tickets en una sola tanda con `AskUserQuestion`. Caben hasta 4 por llamada, así que encadena llamadas si hay más. Incluye en cada pregunta el ticket al que afecta y una respuesta recomendada. Agrupa en una sola pregunta los detalles pequeños de un mismo ticket, por ejemplo «¿Te valen estos valores por defecto?». No preguntes lo que nadie notaría al usar la app.

Escribe cada respuesta en su ticket, en «Contexto y decisiones», terminada en «(aclarado por el usuario el AAAA-MM-DD)». Pasa a `ready-for-agent` los `needs-human` que queden resueltos.

Muestra el plan en una lista con el orden, la rama base de cada ticket, los modelos del revisor y de Codex, el razonamiento de Codex en cada ticket y los excluidos. Di que se puede seguir la ejecución en otra terminal con `node .claude/skills/auto-implement/scripts/seguir.mjs`. Empieza sin esperar otra confirmación.

## 3. Bucle de implementación

Las ramas forman una sola pila. Cada ticket sale de la rama del último ticket terminado en `done`, aunque no dependa de él, y el primero sale de la base fijada en la preparación. Dos ramas que salen del mismo punto acaban con conflictos en los archivos comunes, como el README, las reglas o la pantalla principal. Al resolver esos conflictos a mano ya se ha perdido contenido. Cambia esto solo si el usuario lo pide.

Para cada ticket, en orden:

1. Lanza Codex con la herramienta Bash en segundo plano (`run_in_background`), porque un ticket puede superar el tiempo máximo de una orden. `<temporal>` es la carpeta temporal de la sesión.

   ```bash
   codex exec -C "<ruta absoluta del repositorio>" -s workspace-write \
     --add-dir "$(git rev-parse --path-format=absolute --git-common-dir)" \
     -c sandbox_workspace_write.network_access=true -c 'approval_policy="never"' \
     -c 'model_reasoning_effort="<medium o high>"' \
     -o "<temporal>/<NN>-informe.txt" - > "<temporal>/<NN>.log" 2>&1 <<'EOF'
   Lee `.agents/skills/auto-implement/references/subagente.md` y síguelo para implementar el ticket `<ruta del ticket>` sobre la rama base `<rama base>`.
   No hay autorización para publicar: no hagas push ni crees la PR. Deja los commits en la rama local.
   Omite el paso 6 de `implement` (la revisión): la hará otro agente cuando termines.
   EOF
   ```

   Añade `-m <modelo>` solo si el usuario ha elegido un modelo de Codex.

   `--add-dir` es necesario porque el sandbox de Codex protege `.git` y, sin él, no puede crear ramas ni commits. La red hace falta para instalar dependencias. No uses `--dangerously-bypass-approvals-and-sandbox` ni `danger-full-access`. Si algo no funciona dentro del sandbox, informa al usuario.

2. Espera la notificación de que ha terminado. No leas el registro mientras tanto. Después lee solo las tres primeras líneas de `<NN>-informe.txt` con `head -3`, porque el resto lo lee el revisor. Léelo entero solo si el ticket no llega a la revisión.

   Si Codex falla o no deja informe, mira el final del registro, la rama y `git status`:
   - Si ha agotado su cuota, detente e informa.
   - Si es otro fallo, reanúdalo una vez. El identificador está en la línea `session id` del registro. Usa la misma orden, con un `-o` y un registro nuevos, y cambia el `-` final por `resume <id> -`, con el mensaje «Continúa el ticket donde lo dejaste y termina con el informe». Si vuelve a fallar, detente e informa.

3. Comprueba que `git status` está limpio y que la rama existe y tiene commits sobre la rama base. Si el árbol no está limpio, reanuda Codex una vez para que haga commit de lo suyo o lo descarte. Si sigue sucio, detente e informa.

   Si Codex termina en `needs-human` o `bloqueado` sin cambios de código, no hay nada que revisar. Pasa al punto 6.

4. Lanza con la herramienta Agent un subagente `general-purpose`, con el modelo y el esfuerzo del revisor, y este prompt:

   > Trabaja en `<ruta absoluta del repositorio>`. Lee `.claude/skills/auto-implement/references/revisor.md` y síguelo para revisar el ticket `<ruta actual del ticket>`, implementado por Codex en la rama `<rama>` sobre la rama base `<rama base>`. El informe de Codex está en `<temporal>/<NN>-informe.txt`. Si hay algo que corregir, escríbelo en `<temporal>/<NN>-hallazgos.md`.

   Añade «El ticket es difícil» si lo es, y «Es el único ticket» si la lista solo tiene uno.

   Si responde con el informe final, pasa al punto 5. Si responde `Revisión: con hallazgos`:

   1. Reanuda la sesión de Codex. Usa la orden del punto 1, con `-o "<temporal>/<NN>-correcciones.txt"` y un registro nuevo, cambia el `-` final por `resume <id> -` y pasa este mensaje:

      > Otro agente ha revisado tu rama. Lee `<temporal>/<NN>-hallazgos.md` y corrige cada hallazgo en commits nuevos, en su causa y en todos los sitios donde aparezca. Si es un fallo de comportamiento, escribe antes un test que lo reproduzca. Si un hallazgo es falso, no cambies nada y explica por qué con archivo y línea. No hagas push ni crees la PR. Termina con una línea por hallazgo, qué has hecho y el commit, y la salida de las comprobaciones.

   2. Cuando termine, comprueba que el árbol está limpio y avisa al mismo revisor con `SendMessage`: «Codex ha terminado las correcciones. Su respuesta está en `<temporal>/<NN>-correcciones.txt`. Sigue con «Segunda pasada»».

   Hay una sola ronda de correcciones. Con más, cada arreglo trae otra revisión y el ticket no se acaba nunca. Lo que siga mal deja el ticket en `needs-human`.

   Espera a que cada uno termine del todo antes de lanzar el siguiente. Nunca trabajan a la vez Codex y el revisor, ni hay dos tickets en marcha, porque comparten la carpeta de trabajo. Si el revisor avisa de que le queda trabajo en segundo plano, espera la notificación que lo da por completado. Si se corta sin informe, reanúdalo con `SendMessage`. Si no se puede, lanza otro con el mismo prompt y dile en qué pasada está.

5. Comprueba que `git status` está limpio y que el estado del ticket, la rama y la PR coinciden con el informe del revisor. Si el árbol no está limpio, detente e informa. Un ticket solo cuenta como `done` si el revisor lo deja en `done` con `Revisión: superada` y el informe dice qué comprobaciones se han pasado. Si falta, pídeselo.

6. Resume el resultado en una línea: resultado, revisión, rama, PR, criterios pendientes y tickets creados.

7. Si el ticket no ha quedado en `done`, salta los tickets de la lista que dependan de él.

8. Si quedan tickets, comprueba el consumo de los dos con `consumo.mjs 85 <reserva>` y `consumo-codex.mjs 85 <reserva>`. Cada uno tiene su propia reserva, que es lo que más haya subido su límite de 5 h con un ticket de esta ejecución. Ignora la medida si el límite se ha reiniciado entre medias. Si aún no hay una subida válida, usa 20. Aplica las mismas reglas de salida que en la preparación. Con salida 2, continúa solo si el usuario ya aceptó seguir sin control de consumo o lo autoriza ahora.

### Sin Codex

Solo si el usuario lo acepta, por ejemplo porque Codex no está instalado o ha agotado su cuota. Sustituye los puntos 1 a 5 por un único subagente `general-purpose`, con el modelo del revisor, que implementa, revisa y publica, y haz con él las mismas comprobaciones. Omite `consumo-codex.mjs`.

> Trabaja en `<ruta absoluta del repositorio>`. Lee `.claude/skills/auto-implement/references/subagente.md` y síguelo para implementar el ticket `<ruta del ticket>` sobre la rama base `<rama base>`.

Añade «Es el único ticket» si lo es. Las correcciones de «Estándares de la pila» las hace otro subagente `general-purpose`.

### Estándares de la pila

Hazlo al acabar la lista o detenerte, si tenía más de un ticket y alguno ha quedado en `done`. Comprueba antes el consumo como en el punto 8. Si no hay margen, sáltatelo y dilo en el informe final.

1. Lanza un subagente `general-purpose` con `sonnet` y este prompt:

   > Trabaja en `<ruta absoluta del repositorio>`. Sigue la sección «Estándares de la pila» de `.claude/skills/auto-implement/references/revisor.md`. Rama base inicial: `<base>`. Última rama: `<última rama en done>`. Archivo de hallazgos: `<temporal>/estandares.md`.

2. Si responde `Estándares: sin hallazgos`, has terminado. Si hay hallazgos, lanza una sesión nueva de Codex con la orden del punto 1 del bucle, `-o "<temporal>/estandares-correcciones.txt"`, un registro nuevo y este mensaje:

   > Crea la rama `estandares-<primer NN>-<último NN>` desde `<última rama en done>`. Lee `<temporal>/estandares.md` y corrige cada hallazgo en commits pequeños, sin cambiar el comportamiento ni los tests de aceptación. Si uno es falso, explica por qué. Pasa los tipos, el lint y los tests. No hagas push ni crees la PR. Termina con una línea por hallazgo y la última línea de cada comprobación.

3. Comprueba que el árbol está limpio y avisa al mismo subagente con `SendMessage`: «Las correcciones están hechas en la rama `<rama>`. El detalle está en `<temporal>/estandares-correcciones.txt`. Sigue con el punto 3». Los hallazgos de gravedad baja van a lo pendiente del informe final.

## 4. Informe final

Al terminar la lista o al detenerte, vuelve a la rama inicial con `git switch` si el árbol está limpio y muestra:

- Una tabla con cada ticket: resultado, PR, número de hallazgos corregidos y criterios sin cumplir. Añade la PR de estándares, si la hay.
- Las ramas sin PR porque no superaron la revisión, con el motivo.
- Antes de fusionar: el orden de las PR y un aviso de que cada una trae lo que hay que probar a mano y lo que cambia al desplegar. Copia esas listas solo para las ramas sin PR.
- Los tickets creados, separando `needs-human` de `ready-for-agent`.
- Una lista numerada con los supuestos y otra, que continúa la numeración, con lo pendiente sin ticket. Una línea por punto, con su ticket de origen. Di al usuario que puede responder con los números que quiera cambiar o convertir en ticket, y que el resto se da por bueno.
- Si te has detenido, el motivo con la salida de `consumo.mjs` o `consumo-codex.mjs` y los tickets que faltan. Sugiere `/auto-implement <tickets restantes>` en una sesión nueva, e indica si hay que fusionar antes la pila.

## Reglas

- No implementes nada tú. Todo el código lo escribe Codex, también las correcciones. La única excepción es «Sin Codex».
- No publiques ninguna rama que no haya superado la revisión. Además, un hook impide crear la PR si falla alguno de los scripts `typecheck`, `lint` o `test` que tenga el proyecto.
- No hagas merge de ninguna PR ni despliegues.
- No modifiques tickets ajenos a la lista, salvo para crear los nuevos o completar uno que ya trate lo mismo.
