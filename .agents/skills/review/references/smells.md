# Base de smells

Un smell es una posibilidad que depende del criterio, nunca una infracción clara. Escribe, por ejemplo, «posible Feature Envy». Si un estándar documentado aprueba algo de esta lista, omítelo.

- Mysterious Name: el nombre no revela qué hace o contiene. Renombrar.
- Duplicated Code: la misma lógica en más de un sitio del cambio. Extraer.
- Feature Envy: un método usa más los datos de otro objeto que los suyos. Moverlo.
- Data Clumps: los mismos campos o parámetros van siempre juntos. Agruparlos en un tipo.
- Primitive Obsession: un primitivo representa un concepto del dominio. Darle su tipo.
- Repeated Switches: el mismo switch o cascada de if se repite. Un único mapa o polimorfismo.
- Shotgun Surgery: un cambio lógico obliga a editar muchos archivos. Reunir lo que cambia junto.
- Divergent Change: un módulo cambia por motivos sin relación. Dividirlo.
- Speculative Generality: abstracciones, parámetros o hooks que la especificación no pide. Eliminarlos.
- Message Chains: cadenas como a.b().c().d(). Ocultarlas tras un método del primer objeto.
- Middle Man: clase o función que casi solo delega. Llamar al destino real.
- Refused Bequest: una subclase ignora casi todo lo que hereda. Usar composición.
