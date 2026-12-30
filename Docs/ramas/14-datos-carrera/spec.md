# Spec 14 — Datos de carrera

Estado: aprobada

Tercera rama de la V2 (ver el [índice](../../task.md)). La [spec general](../../../Spec%20Live%20timing%20para%20Assetto%20Corsa.md) sigue mandando: lo que esta spec le agrega se vuelca ahí al aprobarla.

## Contexto y objetivo

La tabla dice en qué puesto va cada piloto, pero no cómo llegó ahí: si ganó o perdió posiciones desde la largada, cuántas veces paró o hace cuánto. Tampoco se ve en qué parte de la pista está cada auto ni si alguno quedó detenido.

El objetivo es que el ingeniero entienda la carrera sin haberla mirado entera y se entere enseguida de un auto parado en pista. Todo sale de datos que la app ya manda.

## Usuarios

- **Ingeniero o espectador:** sigue la carrera y le avisa al piloto.

## Historias de usuario

- HU-1. Como ingeniero, quiero ver cuántas posiciones ganó o perdió cada piloto para saber quién viene remontando.
- HU-2. Como ingeniero, quiero saber quién paró, cuánto tardó y hace cuántas vueltas para decidir cuándo parar.
- HU-3. Como ingeniero, quiero ver la velocidad máxima de un piloto para compararla con la del mío.
- HU-4. Como ingeniero, quiero enterarme de que un auto quedó detenido en pista para avisarle a mi piloto.
- HU-5. Como ingeniero, quiero ver dónde está cada auto en la vuelta para anticipar tráfico.

## Definiciones

- **Detenido:** el auto se informa a menos de 10 km/h. A 10 km/h exactos está en movimiento. Sin dato de velocidad no está ni detenido ni en movimiento.
- **Parrilla formada:** en carrera, todos los autos visibles y conectados tienen datos, 0 vueltas y están detenidos.
- **Largada:** el primer momento, después de una parrilla formada, en que un auto conectado se informa en movimiento.
- **Puesto de largada:** la posición del auto en la tabla en la última parrilla formada antes de la largada.
- **Paso por boxes:** desde que un auto se informa en boxes hasta que se informa fuera. Un dato ausente no lo empieza ni lo termina.
- **Parada:** un paso por boxes en carrera, terminado, en el que el auto estuvo detenido al menos una vez. No es parada si empezó antes de la largada.
- **Posible incidente:** un auto conectado y fuera de boxes que lleva 5 s o más detenido en carrera. Es una sospecha basada en la velocidad: no detecta choques.

## Requisitos funcionales

### Posiciones ganadas y perdidas

- RF-1: MIENTRAS la sesión es de carrera, EL SISTEMA muestra junto a la posición de cada piloto la diferencia entre su puesto de largada y su posición actual.
- RF-2: EL SISTEMA muestra `▲N` si ganó N posiciones, `▼N` si perdió N y `=` si está en el mismo puesto, sin depender solo del color.
- RF-3: SI no se conoce el puesto de largada del auto, ENTONCES EL SISTEMA muestra `—`. Nunca lo estima.
- RF-4: MIENTRAS un piloto está desconectado, EL SISTEMA muestra `—`.
- RF-5: CUANDO vuelve a haber una parrilla formada después de una largada, EL SISTEMA la toma como una carrera nueva: olvida los puestos de largada, las paradas y las velocidades máximas anteriores.

### Paradas en boxes

- RF-6: MIENTRAS la sesión es de carrera, EL SISTEMA muestra en la tabla una columna «Paradas» con la cantidad de paradas de cada piloto.
- RF-7: CUANDO un auto sale de boxes, EL SISTEMA suma una parada si ese paso por boxes lo fue. Un paso sin detenerse no suma.
- RF-8: SI el sistema no vio la largada y tampoco vio ninguna parada del auto, ENTONCES EL SISTEMA muestra `—` en vez de 0.
- RF-9: MIENTRAS la sesión es de carrera, EL SISTEMA muestra en el panel del piloto el tiempo en boxes de su última parada, en segundos con un decimal: desde que entró a la calle de boxes hasta que salió, no solo el tiempo detenido.
- RF-10: SI durante esa parada el auto pasó más de 5 s sin datos, o no se vio cuándo entró a boxes, ENTONCES EL SISTEMA cuenta la parada y muestra su tiempo como `—`.
- RF-11: MIENTRAS la sesión es de carrera, EL SISTEMA muestra en el panel las vueltas completadas desde la salida de la última parada. En la vuelta de salida son 0.
- RF-12: SI el piloto no tiene paradas, ENTONCES EL SISTEMA muestra `—` en el tiempo y en las vueltas desde la última.

### Velocidad máxima

- RF-13: EL SISTEMA muestra en el panel del piloto, en cualquier tipo de sesión, la mayor velocidad que informó, en km/h y redondeada al entero.
- RF-14: SI el piloto no tiene ningún dato de velocidad, ENTONCES EL SISTEMA muestra `—`.

### Posible incidente

- RF-15: CUANDO un auto pasa a posible incidente, EL SISTEMA muestra «Posible incidente» en su estado, con una marca además del color.
- RF-16: SI el sistema no vio la largada, ENTONCES EL SISTEMA solo avisa de un auto que antes vio en movimiento. Si la vio, avisa también de un auto que no se movió de la parrilla, 5 s después de la largada.
- RF-17: CUANDO el auto vuelve a estar en movimiento, entra a boxes o se desconecta, EL SISTEMA quita el aviso.
- RF-18: SI el auto pasa más de 1,5 s sin datos, ENTONCES EL SISTEMA quita el aviso y los 5 s empiezan de cero.
- RF-19: MIENTRAS la sala no está activa o no hay conexión, EL SISTEMA no muestra avisos de posible incidente.
- RF-20: CUANDO un auto pasa a posible incidente, EL SISTEMA agrega un evento al feed, con las mismas reglas de punto de partida y resaltado que los demás.

### Barra de posición en pista

- RF-21: EL SISTEMA muestra arriba de la tabla, en cualquier tipo de sesión, una barra que representa la vuelta de la línea de meta a la línea de meta, con cada auto ubicado según la parte recorrida.
- RF-22: EL SISTEMA muestra en la barra solo los autos conectados, fuera de boxes y con dato de ubicación.
- RF-23: EL SISTEMA identifica a cada auto en la barra con su posición en la tabla.
- RF-24: MIENTRAS hay un seguido, EL SISTEMA lo resalta en la barra con algo más que el color.
- RF-25: SI varios autos se superponen, ENTONCES EL SISTEMA deja arriba al seguido y después al mejor ubicado.
- RF-26: CUANDO el usuario toca un auto de la barra, EL SISTEMA abre su panel, igual que al tocar su fila.
- RF-27: EL SISTEMA marca en la barra los autos en posible incidente.
- RF-28: MIENTRAS la sala no está activa o no hay conexión, EL SISTEMA muestra la barra atenuada, con la última ubicación conocida.
- RF-29: SI no hay ningún auto para mostrar, ENTONCES EL SISTEMA muestra la barra vacía.

### Borrado

- RF-30: CUANDO la sala se reinicia o cambia el piloto de un auto, EL SISTEMA borra el puesto de largada, las paradas, la velocidad máxima y el aviso de lo que se reinició. Un nombre vacío no cuenta como cambio.
- RF-31: CUANDO se borra el historial de vueltas de un auto porque su cuenta de vueltas bajó, EL SISTEMA borra también sus paradas y su velocidad máxima.

## Requisitos no funcionales

- RNF-1: Los datos nuevos se ven con la misma demora que la tabla: menos de 1 s.
- RNF-2: A 360, 600, 1000 y 1280 px de ancho no hay scroll horizontal, con el panel abierto o cerrado y 20 autos.
- RNF-3: El tiempo en boxes puede diferir hasta 1 s del real, porque la app manda datos cada 0,5 s. Por lo mismo, la velocidad máxima puede quedar por debajo de la real.
- RNF-4: Quien abre el link a mitad de carrera ve los mismos datos que quien lo tenía abierto, salvo el feed.
- RNF-5: La clave de la sala, la IP del emisor y el PIN no aparecen en lo que se muestra.
- RNF-6: Los textos nuevos están en español y salen del mismo lugar que los demás.
- RNF-7: No cambian la app de Python ni el protocolo UDP, y no se suman librerías.

## Casos límite

- **App abierta con la carrera empezada:** no hay puestos de largada. Las paradas son las que el sistema vio, así que pueden faltar las anteriores. Se acepta.
- **Piloto que entra después de la largada:** no tiene puesto de largada.
- **Abandono de otro piloto:** los de atrás ganan una posición. Cuenta como ganada, aunque el feed no lo informe.
- **Abandono en boxes:** como el auto no vuelve a salir, no suma una parada.
- **Teletransporte a boxes y vuelta a pista:** cuenta como parada, porque no se distingue de una.
- **Entrada y salida de boxes entre dos datos:** no se ve y no cuenta.
- **Desconexión dentro de boxes:** ese paso se descarta.
- **Largada desde boxes:** tiene puesto de largada, y salir no suma una parada.
- **Un auto sin velocidad en la parrilla:** no hay parrilla formada y nadie tiene puesto de largada.
- **Un solo auto:** su diferencia es `=`. Si se detiene antes de completar la primera vuelta, cuenta como una parrilla nueva y no como incidente. Se acepta.
- **Corte de la app o cambio de emisor:** se conservan los puestos de largada, las paradas y la velocidad máxima.
- **Reinicio del backend o sala borrada:** se pierde todo, como el resto de la sala.
- **Después de la bandera a cuadros:** un auto que se detiene en pista puede figurar como posible incidente. Se acepta hasta la rama 15.
- **Sala finalizada:** los datos quedan visibles, sin avisos de incidente.

## Fuera de alcance

- Detección de choques, de límites de pista y sanciones.
- Posiciones ganadas y posible incidente en práctica y qualy.
- Lista de todas las paradas, tiempo detenido, neumáticos y combustible.
- Dibujo del trazado y movimiento interpolado (rama 17).
- Sumar los datos nuevos a la descarga en CSV o JSON.
- Aviso sonoro.
- Tiempo restante, bandera a cuadros y resultado final (rama 15).

## Criterios de finalización

- Cada regla nueva del backend tiene su test (C9). El resto de los RF y RNF tiene un test o una comprobación a mano anotada.
- Lo nuevo tiene su fila en «Reglas del backend» de la spec general y en el plan maestro (C3).
- Los tests del backend y del frontend pasan (C12).
- Probado en Chrome, a 360 px y en escritorio, con el simulador.
- Una carrera real en AC, desde la parrilla, donde los puestos de largada, una parada, un drive-through y un auto detenido coincidan con lo que pasó en pista.
- La spec general refleja lo nuevo.

## Dudas abiertas

Ninguna.
