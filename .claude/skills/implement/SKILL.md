---
name: implement
description: Implementa una especificacion o ticket.
disable-model-invocation: false
---

Implementa el trabajo que el usuario ha descrito en la especificación o en los tickets.

Si el usuario pasa una referencia a un ticket, recupéralo de .tickets/ (junto con su especificación, si la tiene en .especificaciones/) e indica su título antes de empezar. Si la referencia es ambigua, pregunta.

Implementa el codigo en una rama nueva con el nombre del ticket a implementar.

Ejecuta con regularidad la comprobación de tipos y archivos de test individuales, y la batería completa de tests una sola vez, al final.

Después, llama a la herramienta Skill con «code-review» para revisar todos los commits hechos en esta sesión. Si hay correcciones, añádelas en nuevos commits encima de los anteriores.