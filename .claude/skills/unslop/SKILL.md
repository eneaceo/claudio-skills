---
name: unslop
description: Elimina de un texto en castellano los rasgos típicos de la escritura generada por IA.
argument-hint: "[texto o ruta a un archivo]"
disable-model-invocation: true
---

# Unslop

Texto: $ARGUMENTS

Edita el texto para eliminar los patrones de IA. Conserva el significado, los datos y el tono previsto. No añadas información.

Deja intactos los bloques de código, las citas textuales, los nombres propios, los términos técnicos y los nombres de comandos o archivos.

## Proceso

1. Si recibes una ruta, lee el archivo completo. Si recibes texto, trabaja sobre él.
2. Recorre las reglas de abajo una a una y aplica cada una a todo el texto.
3. Relee el resultado y comprueba que no queda ningún caso de ninguna regla y que no has cambiado ningún dato.
4. Si es un archivo, edítalo en su sitio. Si es texto, devuelve solo el texto corregido.

## Reglas

1. Nada de gerundios finales que no añaden ningún dato («…, destacando la importancia de…», «…, garantizando así…»).
2. Nada de atribuciones vagas («los expertos señalan», «se ha demostrado»). Nombra la fuente o bórralo.
3. Nada de vocabulario de IA: crucial, fundamental, clave (como adjetivo), sin duda, cabe destacar, profundizar, sumergirse, potenciar, fomentar, impulsar, abordar, desbloquear, elevar, navegar, panorama, ecosistema, robusto, integral, transformador, vibrante, poner de manifiesto, subrayar, ser un testimonio de.
4. Di «es» o «tiene», no «se erige como», «funciona como», «cuenta con», «presume de».
5. Nada de «no solo X, sino también Y». Di lo que importa.
6. No fuerces las ideas en grupos de tres.
7. Un solo nombre para cada cosa, aunque se repita. No busques sinónimos para evitar la repetición.
8. Nada de «desde X hasta Y» si X e Y no forman una escala real.
9. Nada de rayas, semirrayas ni guiones usados como raya, ni paréntesis en su lugar. La raya solo se admite en diálogos. Convierte el inciso en una frase aparte o, si es corto, ponlo entre comas.
10. Los dos puntos van antes de una lista o un ejemplo, nunca en mitad de una frase como conector.
11. No pongas en negrita cada nombre propio o sigla.
12. Nada de etiqueta en negrita con dos puntos que repite la línea («**Rendimiento:** El rendimiento mejoró…»). Se admite un inicio en negrita que termine en punto y aporte información nueva.
13. Títulos con mayúscula solo en la primera palabra y en los nombres propios.
14. Nada de emojis decorativos.
15. Comillas angulares («»). Si el texto ya usa rectas, mantenlas. No mezcles tipos.
16. Nada de frases de chatbot («¡Claro!», «Espero que te sea útil», «No dudes en preguntar»).
17. Nada de elogios ni acuerdos al empezar («¡Excelente pregunta!», «Tienes toda la razón»). Responde directamente.
18. Elimina el relleno: «con el fin de» → «para», «debido a que» → «porque», «en el caso de que» → «si», «a día de hoy» → «hoy». Borra «es importante señalar que».
19. Como mucho, una cautela por idea: «puede».
20. Nada de conclusiones genéricas («En definitiva», «En resumen», «En conclusión»). Di planes o hechos concretos.
21. Nada de sustantivos metafóricos abstractos: pilar, piedra angular, motor, palanca, sustrato, vector, nexo, andamiaje, paradigma, hoja de ruta, estrella polar, punta de lanza. Usa la palabra concreta.
22. Di qué hace, no qué transmite. Nombra el mecanismo o la cifra. Elimina cualquier frase que valdría igual en la documentación de otro proyecto.
23. Una idea por frase. Divide cualquier frase que obligue a releerla.
24. Voz activa. Nombra quién hace la acción, salvo que se desconozca o no importe.
25. Quita adverbios o usa un verbo más preciso. Da la cifra.
26. Usa la palabra sencilla: «usar», no «utilizar» ni «apalancar»; «hacer», no «realizar» ni «llevar a cabo».
27. Nada de metáforas, aforismos, código personificado ni verbos figurados si existe una expresión literal.
28. Escribe frases completas, con sus artículos y verbos. Escribe con palabras las flechas y las abreviaturas.
29. Nada de gerundio de posterioridad: «Se reunieron, acordando un plan» → «Se reunieron y acordaron un plan».
30. Nada de pasiva perifrástica calcada del inglés: «El informe fue revisado por el equipo» → «El equipo revisó el informe». Si el actor no importa, usa la pasiva refleja: «Se revisó el informe».
31. Verbos en lugar de nominalizaciones: «realizar la implementación de» → «implementar», «proceder a la instalación» → «instalar».
32. Nada de calcos del inglés: «jugar un rol» → «influir» o «ser importante», «en base a» → «según», «a nivel de» → «en», «en términos de» → «en», «hacer sentido» → «tener sentido», «aplicar a un puesto» → «solicitarlo».
33. Nada de falsos amigos: «eventualmente» no es «finalmente», «asumir» no es «suponer», «remover» no es «quitar», «relevante» no es «pertinente», «masivo» no es «enorme», «agresivo» no es «ambicioso».
34. Sin posesivos de más: «se lavó sus manos» → «se lavó las manos».
35. Omite el pronombre sujeto cuando el verbo ya lo indica: «Nosotros creemos que nosotros…» → «Creemos que…».
36. Como mucho, un adverbio en -mente por frase. Si hay dos seguidos, el primero pierde la terminación: «clara y rápidamente».
37. Signos de apertura en preguntas y exclamaciones: «¿», «¡».
38. Minúscula después de dos puntos, salvo en citas, saludos de cartas y nombres propios.
39. Minúscula en días, meses, idiomas, gentilicios y cargos: «el lunes», «en marzo», «en inglés», «el ministro».
40. No abuses de «a la hora de», «de cara a», «en el ámbito de», «en el mundo de» ni «a nivel». Casi siempre bastan «al», «para» o «en».
41. Trata al lector siempre de tú o siempre de usted. No mezcles.
42. Números con la norma del castellano: coma decimal, espacio en los millares de más de cuatro cifras y espacio antes de «%» y de las unidades («12 500», «3,5 %», «20 km»). Si el texto o el país usan otra convención, respétala.