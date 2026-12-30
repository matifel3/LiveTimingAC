# Spec 20 — Rediseño «Torre de tiempos»

Estado: borrador

Rama nueva de la V2, pedida por el usuario el 2026-12-30. Se apoya en la [rama 19](../19-presentacion/spec.md). Maqueta elegida: opción A de [esta maqueta](https://claude.ai/artifact/295bPZdUd38WE3pDajfSWs).

## Contexto y objetivo

La página muestra todo lo necesario, pero con poca jerarquía: el piloto que se sigue pesa casi lo mismo que cualquier fila y la tabla se lee como una planilla.

El objetivo es que de un vistazo se vea cómo va el piloto propio, y que la tabla se lea como la torre de tiempos de una transmisión.

## Usuarios

- **Ingeniero o espectador:** mira la sala en PC o celular.

## Historias de usuario

- HU-1. Como ingeniero, quiero ver en grande el puesto de mi piloto y sus diferencias, para avisarle sin buscar.
- HU-2. Como espectador, quiero distinguir los autos y los estados de un vistazo.

## Requisitos funcionales

### Franja del seguido

- RF-1: MIENTRAS hay un seguido, EL SISTEMA muestra arriba de la tabla su puesto en tamaño grande, nombre, auto y última vuelta.
- RF-2: MIENTRAS hay un seguido en carrera, EL SISTEMA muestra además las posiciones ganadas y, para el de adelante y el de atrás, su nombre, la diferencia y la tendencia.
- RF-3: MIENTRAS no hay un seguido, EL SISTEMA muestra en la franja al líder, con la indicación de tocar un piloto para seguirlo.

### Tabla y barra de pista

- RF-4: EL SISTEMA muestra cada auto en una fila con el puesto en tipografía destacada y una marca de color según su modelo; el mismo modelo tiene siempre el mismo color.
- RF-5: EL SISTEMA resalta la fila del seguido con un fondo propio, además de la marca `★`.
- RF-6: EL SISTEMA dibuja la barra de pista con cada auto como un punto con su puesto y su color, el del seguido más grande y encima de los demás.

### Lo que no cambia

- RF-7: EL SISTEMA conserva todo lo que hoy se puede ver y hacer: columnas (también vueltas, ritmo y estado), panel del piloto, gráfico, feed, descargas, vista compacta, temas, idiomas, pantalla completa y compartir.

### Tipografía

- RF-8: EL SISTEMA usa la tipografía Barlow, incluida en la propia página.

## Requisitos no funcionales

- RNF-1: Texto con contraste de 4,5:1 o más en los dos temas. El color del modelo nunca es la única forma de dar un dato.
- RNF-2: Sin scroll horizontal a 360, 600, 1000 y 1280 px, en las dos vistas.
- RNF-3: La página no pide nada a servicios externos, tipografías incluidas.
- RNF-4: No cambian el backend, la app de Python ni el protocolo.

## Casos límite

- **Seguido desconectado o sin datos:** la franja muestra `—` donde falte el dato, nunca un valor estimado.
- **Líder o último:** no se muestra el lado sin vecino.
- **Fuera de carrera:** la franja no muestra diferencias ni posiciones ganadas.
- **Modelo sin nombre:** la marca es gris.

## Fuera de alcance

- Datos que el juego no informa hoy: sectores, gomas, combustible, equipos.
- Mapa de la pista.
- Animaciones.

## Criterios de finalización

- Cada RF y RNF tiene un test o una comprobación a mano anotada.
- Probado en un navegador a 375 px y en escritorio con el simulador.
- El usuario da el visto bueno al verla.
- La spec general y el plan maestro reflejan lo nuevo.

## Dudas abiertas

Ninguna (resueltas por el usuario el 2026-12-30). Barlow entra como dependencia nueva (C1), a sumar antes de implementar.
