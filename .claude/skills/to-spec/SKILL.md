---
name: to-spec
description: Genera una especificación a partir de un archivo o la conversación actual.
disable-model-invocation: true
---

Genera la espeficación de un proyecto, idea, plan o decision a partir de los datos del archivo que comparte el usuario o la conversacion actual. No hagas preguntas, solo sintetiza la información.

## Proceso

1. Explora el repositorio o entorno para conocer el estado actual de la base de codigo, sino se ha hecho ya. 

2. Prototipa la estructura del proyecto, dependencias, codigo, seguridad, etc. 

3. Comprueba que el usuario esta de acuerdo con el protipo.

3. Escribe la especificación siguiendo el formato proporcionada.

4. Guardala en `.especificaciones/<NN>-<slug>.md`.

## Formato especificaciones

# Idea, plan, proyecto, decision o problema

Idea, plan, proyecto, decision o problema que el usuario plantea desde su perspectiva.

# Solución

La solución al problema, desde la perspectiva del usuario.

# Historias de usuario

Listado de todas las historias de usuario necesarias para cubrir la solución.
Las historias de usuario deben ser extremadamente detalladas y cubrir todos los aspectos de las funcionalides de la solución.

Ejemplos:
1. Como cliente de banca móvil, quiero ver el saldo de mis cuentas para poder tomar decisiones mejor informadas sobre mis gastos.
2. Como cliente de una tienda online, quiero guardar productos en una lista de favoritos para poder encontrarlos fácilmente y comprarlos más adelante.
3. ...

# Decisiones de implementación

Listado de todas las decisiones de implementacion.

Estas pueden ser:
- Modulos que se construyen o modifican.
- Interfaces de los modulos que se construyen o modifican.
- Aclaraciones tecnicas para el desarrolaldor.
- Decisiones de arquitectura.
- Esquema de cambios.
- Contratos API.
- Interaciones especificas.

NO incluyas paths de archivos especificos o muestras de codigo.

# Decisiones de Tests

Listado de las decisiones de test.

Estas pueden ser:
- Descripcion de que hace un buen test (solo se testea el comportamiento exterior, no detalles de implementacion)
- Que modulos se testearan.
- Tests similares anteriores en la base de codigo.

# Fuera de alcance

Listado de lo que esta fuera del alcance en esta especificación.

# Notas adicionales

Notas adicionales sobre la especificacion, si fuera necesario.
