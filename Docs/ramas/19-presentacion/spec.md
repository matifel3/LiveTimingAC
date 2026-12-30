# Spec 19 — Presentación

Estado: borrador

Rama de la V2 (ver el [índice](../../task.md)), adelantada a las ramas 15 a 18 porque no necesita pruebas dentro de AC (decidido por el usuario el 2026-12-30). La [spec general](../../../Spec%20Live%20timing%20para%20Assetto%20Corsa.md) sigue mandando: lo que esta spec le agrega se vuelca ahí al aprobarla.

## Contexto y objetivo

La página se usa en situaciones distintas: en un celular al costado, en un segundo monitor durante una carrera de noche o compartida con alguien que no habla español. Hoy tiene un solo aspecto y un solo idioma, y para abrirla en otro dispositivo hay que copiar el link a mano.

El objetivo es que cada quien la vea cómodo en su pantalla y en su idioma, y pueda pasarla a otro dispositivo apuntando la cámara.

## Usuarios

- **Ingeniero o espectador:** mira la sala en PC o celular y la comparte.

## Historias de usuario

- HU-1. Como ingeniero, quiero un tema oscuro para no encandilarme de noche.
- HU-2. Como ingeniero, quiero ver más autos a la vez sin bajar la página.
- HU-3. Como ingeniero, quiero usar la pantalla entera en un segundo monitor.
- HU-4. Como piloto o ingeniero, quiero mostrar un QR para que otro abra la sala en su celular.
- HU-5. Como espectador que no habla español, quiero ver la página en inglés.

## Definiciones

- **Preferencias:** tema, idioma y modo compacto elegidos en ese navegador.
- **Vista normal y compacta:** la normal es la tabla actual. La compacta muestra solo posición, piloto, gap, última y mejor vuelta, con una línea por auto.
- **Link de la vista:** la dirección actual de la página, con el piloto seguido si lo hay.

## Requisitos funcionales

### Tema

- RF-1: MIENTRAS el usuario no eligió un tema, EL SISTEMA usa el claro u oscuro según la configuración del dispositivo, también si esta cambia con la página abierta.
- RF-2: EL SISTEMA ofrece un botón para pasar de un tema al otro.
- RF-3: CUANDO el usuario elige un tema, EL SISTEMA lo aplica sin recargar y lo recuerda en ese navegador.

### Modo compacto y pantalla completa

- RF-4: EL SISTEMA ofrece un botón para pasar de la vista normal a la compacta y volver, en celular y en PC, y arranca en la normal.
- RF-5: CUANDO el usuario cambia de vista, EL SISTEMA la aplica sin recargar y la recuerda en ese navegador.
- RF-6: MIENTRAS la vista es compacta, EL SISTEMA conserva en cada fila las marcas de estado que tiene la normal (mejor vuelta, desconectado, dato viejo, seguido e incidente) y permite abrir el panel del piloto.
- RF-7: MIENTRAS la vista es compacta, EL SISTEMA no cambia las demás partes de la página.
- RF-8: DONDE el navegador permite poner la página en pantalla completa, EL SISTEMA ofrece un botón para entrar y salir. Donde no lo permite, no muestra el botón.
- RF-9: CUANDO se sale de la pantalla completa por cualquier medio, EL SISTEMA muestra el botón en su estado correcto.

### Compartir

- RF-10: EL SISTEMA ofrece un botón «Compartir» que muestra un QR del link de la vista, el link en texto y un botón para copiarlo.
- RF-11: CUANDO cambia el piloto seguido con el diálogo abierto, EL SISTEMA actualiza el QR y el link.
- RF-12: CUANDO el usuario copia el link, EL SISTEMA confirma que se copió.
- RF-13: SI no se puede copiar, ENTONCES EL SISTEMA lo avisa y deja el link en texto para copiarlo a mano.
- RF-14: CUANDO el usuario cierra el diálogo, con su botón o con la tecla Escape, EL SISTEMA vuelve a la página como estaba.

### Idioma

- RF-15: MIENTRAS el usuario no eligió un idioma, EL SISTEMA usa español si el idioma preferido del navegador es español, e inglés en cualquier otro caso.
- RF-16: EL SISTEMA ofrece un botón para pasar entre español e inglés.
- RF-17: CUANDO el usuario elige un idioma, EL SISTEMA cambia sin recargar todos los textos de la interfaz, incluidos los avisos, los eventos que ya están en el feed y los textos para lectores de pantalla, y lo recuerda.
- RF-18: EL SISTEMA muestra los nombres de pilotos, autos, equipos, pista y servidor tal como llegan.

### Preferencias

- RF-19: SI el navegador no permite guardar o lo guardado no es válido, ENTONCES EL SISTEMA funciona igual, usa los valores por defecto y no muestra errores.

## Requisitos no funcionales

- RNF-1: En los dos temas el texto tiene un contraste de 4,5:1 o más, incluidas las filas atenuadas, las marcas de vuelta y el gráfico de ritmo.
- RNF-2: A 360, 600, 1000 y 1280 px no hay scroll horizontal, en las dos vistas, los dos temas y los dos idiomas.
- RNF-3: Un cambio de tema, vista o idioma se ve en menos de 1 s y no suelta al seguido, no cierra el panel ni vacía el feed.
- RNF-4: El navegador guarda solo las preferencias, además de lo que la constitución ya permite. No viajan al servidor ni en el link.
- RNF-5: El QR se genera en el navegador: el link no se manda a ningún servicio externo.
- RNF-6: No cambian la app de Python, el protocolo UDP ni el backend.
- RNF-7: Los botones nuevos se usan con teclado y tienen nombre para lectores de pantalla.

## Casos límite

- **QR con la página en una dirección local** (`localhost`): el QR se muestra igual, aunque otro dispositivo no pueda abrirlo.
- **QR en tema oscuro:** se dibuja oscuro sobre fondo claro para que la cámara lo lea.
- **Link inválido:** tema e idioma funcionan; no se ofrece compartir ni la vista compacta.
- **Sala inactiva, llena o sin conexión:** tema, idioma, pantalla completa y compartir siguen disponibles.
- **Otra pestaña abierta:** toma las preferencias nuevas al recargar.
- **Nombres largos en compacto:** se cortan, como en la vista normal.
- **Textos en inglés más largos o más cortos:** entran sin romper la disposición (RNF-2).

## Fuera de alcance

- Más idiomas que español e inglés.
- Elegir columnas o colores a gusto.
- Fijar tema, idioma o vista desde el link.
- Traducir los archivos exportados (CSV y JSON).
- Evitar que el dispositivo apague la pantalla.
- Instalar la página como app.

## Criterios de finalización

- Cada RF y RNF tiene un test o una comprobación a mano anotada.
- La constitución permite guardar las preferencias (C4) y los textos en inglés (C13) antes de implementar.
- Lo nuevo tiene su fila en el plan maestro (C3).
- Los tests pasan (C12).
- Probado en un navegador a 360 px y en escritorio con el simulador, y el QR leído con un celular.
- La spec general refleja lo nuevo.

## Dudas abiertas

- [NECESITA ACLARACIÓN] Generar el QR requiere sumar una dependencia o escribir el generador a mano. La constitución (C1) exige aprobar cualquier dependencia nueva. Se propone sumar una librería chica; se decide antes del plan.
