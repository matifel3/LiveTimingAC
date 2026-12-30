# Spec 13 — Seguir a un piloto

Estado: aprobada

Segunda rama de la V2 (ver el [índice](../../task.md)). La [spec general](../../../Spec%20Live%20timing%20para%20Assetto%20Corsa.md) sigue mandando: lo que esta spec le agrega se vuelca ahí al aprobarla.

## Contexto y objetivo

La tabla muestra cómo está la sesión en este momento, pero el ingeniero tiene que buscar a su piloto entre todos, calcular de memoria si gana o pierde terreno y no se entera de lo que pasó mientras miraba otra cosa.

El objetivo es que quien abre el link pueda fijar un piloto, saber si se acerca o se aleja de los autos que lo rodean y enterarse de lo importante que pasa en la sesión.

## Usuarios

- **Ingeniero o espectador:** sigue a un piloto y la marcha del resto.

## Historias de usuario

- HU-1. Como ingeniero, quiero fijar a mi piloto y compartir ese link para que se vea resaltado sin tener que buscarlo.
- HU-2. Como ingeniero, quiero saber si mi piloto se acerca o se aleja del de adelante y del de atrás para avisarle.
- HU-3. Como ingeniero, quiero un registro de los eventos de la sesión para saber qué pasó mientras no miraba.

## Definiciones

- **Número de auto:** el lugar (0 a 63) que el juego le asigna a cada auto en la sesión. No cambia con los adelantamientos.
- **Seguido:** el auto cuyo número está fijado. Hay como máximo uno.
- **De adelante y de atrás:** las filas inmediatamente anterior y posterior al seguido en la tabla.
- **Diferencia:** el intervalo de la tabla entre el seguido y el de adelante, o entre el de atrás y el seguido.
- **Tendencia:** la diferencia actual menos la de 10 segundos antes.
- **Foto:** el estado de la sala que la página recibe en un momento dado.
- **Evento:** un cambio de un piloto entre dos fotos seguidas, de uno de estos cuatro tipos: mejor vuelta, entrada a boxes, cambio de posición y desconexión.

## Requisitos funcionales

### Elegir al seguido

- RF-1: EL SISTEMA ofrece en el panel de un piloto un botón «Seguir» y, si ya es el seguido, «Dejar de seguir».
- RF-2: CUANDO el usuario sigue o deja de seguir, EL SISTEMA actualiza la dirección de la página para que incluya o no `?piloto=N`, con N el número de auto, sin recargar.
- RF-3: CUANDO se abre una dirección con `?piloto=N`, EL SISTEMA sigue a ese auto. Si el auto todavía no está en la tabla o la sala está inactiva y nunca se mostró, lo sigue cuando aparece.
- RF-4: SI el valor de `piloto` no es un entero de 0 a 63, ENTONCES EL SISTEMA lo ignora y muestra la página normal.
- RF-5: CUANDO cambia el piloto del auto seguido, la sala se reinicia o una sala que se estaba mostrando pasa a inactiva, EL SISTEMA deja de seguir. Un nombre vacío no cuenta como cambio. También deja de seguir si la sala pudo pasar 10 minutos sin paquetes sin que la página se entere, sumando el tiempo sin fotos y el silencio que ya tenía.
- RF-6: MIENTRAS el seguido está desconectado, EL SISTEMA lo sigue igual.

### Resaltado y tendencia

- RF-7: MIENTRAS hay un seguido, EL SISTEMA resalta su fila con algo más que el color.
- RF-8: MIENTRAS hay un seguido, EL SISTEMA muestra siempre a la vista su nombre y su posición, también si su fila quedó fuera de la pantalla.
- RF-9: MIENTRAS hay un seguido y la sesión es de carrera, EL SISTEMA muestra junto a su nombre la tendencia contra el de adelante y contra el de atrás.
- RF-10: SI la diferencia bajó 0,2 s o más en los últimos 10 s, ENTONCES EL SISTEMA muestra «se acerca» y el cambio en segundos con un decimal; si subió 0,2 s o más, «se aleja»; en otro caso, «estable».
- RF-11: SI falta la diferencia actual o la de hace 10 s, el vecino no fue el mismo durante esos 10 s, la diferencia no se actualizó en ese lapso, la sala no está activa o no hay conexión, ENTONCES EL SISTEMA muestra `—`. La de hace 10 s puede tener hasta 12 s; si es más vieja, falta. Nunca estima un valor.
- RF-12: SI la sesión no es de carrera, ENTONCES EL SISTEMA no muestra tendencias.

### Feed de eventos

- RF-13: EL SISTEMA muestra un feed con los eventos de todos los pilotos, del más nuevo al más viejo, cada uno con la hora del navegador, el piloto y lo que pasó. Guarda los últimos 50.
- RF-14: MIENTRAS hay un seguido, EL SISTEMA resalta sus eventos con algo más que el color.
- RF-15: CUANDO un piloto marca la mejor vuelta de la sala, EL SISTEMA agrega un evento con su tiempo.
- RF-16: CUANDO el seguido mejora su mejor vuelta personal sin que sea la de la sala, EL SISTEMA agrega un evento con su tiempo.
- RF-17: CUANDO un piloto pasa de estar en pista a estar en boxes, EL SISTEMA agrega un evento de entrada a boxes.
- RF-18: CUANDO un piloto se desconecta, EL SISTEMA agrega un evento de desconexión.
- RF-19: CUANDO un piloto gana una posición en carrera, EL SISTEMA agrega en el momento, sin esperar a que se sostenga, un evento con su nueva posición.
- RF-20: CUANDO el seguido pierde una posición en carrera, EL SISTEMA agrega un evento con su nueva posición.
- RF-21: SI una posición cambia solo porque otro piloto se desconectó, entró o salió de la tabla, ENTONCES EL SISTEMA no agrega evento de posición.
- RF-22: CUANDO llega la primera foto tras abrir la página, recuperar la conexión o reiniciarse la sala, EL SISTEMA la toma como punto de partida y no genera eventos. Lo mismo vale para un auto con su primer dato de tiempos.
- RF-23: CUANDO la sala se reinicia o una sala mostrada pasa a inactiva, o pudo pasar 10 minutos sin paquetes como en RF-5, EL SISTEMA vacía el feed.
- RF-24: SI no hay eventos, ENTONCES EL SISTEMA muestra «sin eventos todavía».

## Requisitos no funcionales

- RNF-1: Un evento aparece en el feed en menos de 1 s desde que el cambio se ve en la tabla.
- RNF-2: A 360, 600, 1000 y 1280 px de ancho no hay scroll horizontal, con el panel abierto o cerrado.
- RNF-3: El navegador no guarda nada nuevo entre cargas: ni el seguido ni el feed. El seguido viaja solo en la dirección.
- RNF-4: La clave de la sala, la IP del emisor y el PIN no aparecen en la dirección ni en lo que se muestra.
- RNF-5: Los textos nuevos están en español y salen del mismo lugar que los demás.
- RNF-6: No cambian la app de Python ni el protocolo UDP, y no se suman librerías.

## Casos límite

- **El seguido es líder o último:** la tendencia del lado sin vecino no se muestra.
- **Vecino doblado o a una vuelta o más:** no hay diferencia y se muestra `—`.
- **Antes de la largada:** sin diferencias, `—`.
- **Adelantamiento:** cambia el vecino y la tendencia de ese lado vuelve a `—` durante 10 s.
- **Seguido en boxes:** la tendencia se calcula igual que en pista.
- **Pelea cerrada:** cada intercambio de posición genera un evento. Se acepta que el feed se llene.
- **Corte de conexión:** lo que pasó durante el corte no aparece en el feed. Se acepta.
- **Corte de 10 minutos o más:** se deja de seguir y se vacía el feed aunque la sala siga viva, porque no se distingue de una sala nueva con el mismo código. Se acepta.
- **Recarga:** el feed arranca vacío; el seguido se mantiene por la dirección.
- **Link abierto en otra sesión:** sigue al auto que tenga ese número, aunque sea otro piloto. Se acepta.
- **Sala finalizada:** el seguido y el feed quedan visibles; no hay eventos nuevos.
- **Sala llena:** no se muestran seguido ni feed; el parámetro de la dirección se conserva.

## Fuera de alcance

- Seguir a más de un piloto.
- Recordar el seguido sin la dirección.
- Tendencia en práctica y qualy.
- Eventos de reconexión o de salida de boxes, y eventos de la página o de la app.
- Aviso sonoro, voz y notificaciones del sistema (sacados por decisión del usuario).
- Filtrar o exportar el feed.

## Criterios de finalización

- Cada RF y RNF tiene un test o una comprobación a mano anotada.
- Lo nuevo tiene su fila en el plan maestro (C3).
- Los tests pasan (C12).
- Probado en Chrome, a 360 px y en escritorio, con el simulador.
- Una carrera real en AC donde la tendencia y los eventos coincidan con lo que pasó en pista.
- La spec general refleja lo nuevo, incluido que `?piloto=N` no es un «link inválido».

## Dudas abiertas

Ninguna.
