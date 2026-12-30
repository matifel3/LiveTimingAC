# Plan 14 — Datos de carrera

**Rama:** `feature/datos-carrera`  
**Spec:** [spec.md](spec.md) (aprobada)  
**Ver también:** [Spec general](../../../Spec%20Live%20timing%20para%20Assetto%20Corsa.md) · [Plan maestro](../../plan.md) · [Constitución](../../constitucion.md)

## 1. Resumen

El `timing` ya trae `posVivo`, `vel`, `spline` y `boxes`. El backend deduce de ahí la largada, las paradas, la velocidad máxima y el posible incidente, y los publica en la foto. El frontend los muestra y dibuja la barra de pista. No cambian la app de Python ni el protocolo UDP, y no se suman dependencias (RNF-7, C1, C6).

```
timing → Sala (parrilla y largada) → DatosCarrera por auto (puesto, paradas, máxima, detenido)
  → EstadoSala: 7 campos nuevos por auto            (REST y STOMP, como hoy)
  → tabla, panel, feed y barra de pista
```

## 2. Archivos y responsabilidades

### Backend (`ac.livetiming`)

| Archivo | Cambio | Responsabilidad | RF |
| --- | --- | --- | --- |
| `salas/DatosCarrera` | nuevo | Lo de un auto: puesto de largada, paso por boxes en curso, paradas, velocidad máxima y desde cuándo está detenido. | RF-1, RF-5 a RF-18 |
| `salas/Auto` | cambia | Tiene su `DatosCarrera`; la borra al cambiar el piloto y, al bajar `vueltas`, borra paradas y máxima. | RF-30, RF-31 |
| `salas/Sala` | cambia | Detecta la parrilla y la largada, le pasa cada `timing` a `DatosCarrera` y pone los campos en la foto. | RF-1, RF-3 a RF-5, RF-8, RF-30 |
| `publicacion/AutoEstado` | cambia | Campos nuevos. | RF-1, RF-6 a RF-22 |

`Clasificador`, `Fila` y la publicación no cambian.

### Frontend (`frontend/src/app/`)

| Archivo | Cambio | Responsabilidad | RF |
| --- | --- | --- | --- |
| `estado-sala.ts` | cambia | Tipos de los campos nuevos. | — |
| `barra-pista.ts`, `.html`, `.css` | nuevo | La barra, con sus autos, el orden de superposición y el toque. | RF-21 a RF-29 |
| `pantalla-sala.ts`, `.html`, `.css` | cambia | Ganadas junto a la posición, columna «Paradas», aviso en el estado y barra. | RF-1, RF-2, RF-6, RF-15, RF-19, RF-26 |
| `panel-piloto.ts`, `.html`, `.css` | cambia | Velocidad máxima, tiempo de la última parada y vueltas desde entonces. | RF-9 a RF-14 |
| `eventos.ts`, `feed.ts` | cambian | Evento `incidente`. `feed.ts` cambia solo si el texto lo necesita. | RF-20 |
| `formatos.ts` | cambia | `formatearGanadas(n)`: `▲2`, `▼1`, `=` o `—`. | RF-2, RF-3 |
| `textos.ts` | cambia | Textos nuevos. | RNF-6 |

### Simulador (`AppPython/tests/`)

| Archivo | Cambio | Responsabilidad |
| --- | --- | --- |
| `fake_ac/ac.py`, `correr_app.py` | cambian | Opción `--carrera`: parrilla detenida 8 s, paradas con detención, un drive-through y un auto que queda parado en pista. Sin la opción, todo sigue igual. |

Son herramientas de prueba: la app que corre en AC no se toca.

## 3. Contrato y algoritmos

### Campos nuevos de cada auto en `EstadoSala`

| Campo | Tipo | Sin dato |
| --- | --- | --- |
| `ganadas` | entero, negativo si perdió | `null` fuera de carrera, antes de la largada, sin puesto o desconectado |
| `paradas` | entero | `null` fuera de carrera, o sin largada vista ni paradas |
| `tiempoParada` | ms de la última | `null` sin paradas o si no se pudo medir |
| `vueltasDesdeParada` | entero | `null` sin paradas |
| `velMaxima` | km/h, redondeada | `null` sin ninguna `vel` |
| `incidente` | booleano | `false` |
| `spline` | 0 a 1, del último `timing` | `null` |

### Parrilla y largada (`Sala`) — RF-1, RF-3, RF-5

Se evalúa al terminar de aplicar cada `timing` aceptado, solo con tipo confirmado 2.

```
estado de la sala: hayParrilla = false, largadaVista = false      // reiniciar la sala los apaga

autos = visibles y conectados
formada = hay autos y todos tienen timing, vueltas == 0 y vel < 10

si formada:
    si largadaVista: cada auto borra puesto, paradas y máxima; largadaVista = false     // RF-5
    cada auto borra su puesto; los de las filas conectadas toman su posición
    cada auto: seMovio = false, detenidoDesde = null
    hayParrilla = true
si no, si hayParrilla y algún auto tiene vel >= 10:
    largadaVista = true; hayParrilla = false
    cada auto: anula el paso por boxes en curso; si está detenido, detenidoDesde = ahora

ganadas = largadaVista y puesto != null y no desconectado ? puesto - posicion : null
```

Si la parrilla se deshace sin que nadie se mueva (por ejemplo, entra un piloto sin datos), se conserva la última.

### Paradas (`DatosCarrera`) — RF-7 a RF-12

Con cada `timing` aplicado al auto, solo en carrera:

```
si conectado == false: paso = null; fin
hueco = pasaron más de 5 s desde el timing anterior del auto        // reloj del backend
si hay paso y hueco: paso.sinTiempo = true
si boxes == true:
    si no hay paso: paso = { entrada: ts, sinTiempo: el último boxes con dato no fue false, o hueco }
    si vel < 10: paso.detenido = true
si boxes == false y hay paso:
    si paso.detenido y no paso.anulado:
        paradas++; tiempoParada = paso.sinTiempo ? null : ts - paso.entrada
        vueltasAlSalir = vueltas contadas por el historial
    paso = null

vueltasDesdeParada = vueltas contadas ahora - vueltasAlSalir
paradas publicadas = paradas == 0 y no largadaVista ? null : paradas
```

Si el auto ya estaba en boxes cuando llegó su primer dato, no se vio la entrada: la parada cuenta y su tiempo es `null` (C7). Las vueltas salen del historial, que ya ignora los `null` y las bajas aisladas (RB-13).

### Posible incidente (`DatosCarrera`) — RF-15 a RF-19

```
con cada timing del auto, en carrera:
    si pasaron más de 1,5 s desde el anterior: detenidoDesde = null
    si vel >= 10: seMovio = true
    sospechoso = conectado != false y boxes != true y vel < 10 y (largadaVista o seMovio)
    si no sospechoso: detenidoDesde = null
    si no, si detenidoDesde == null: detenidoDesde = ahora
    detenido5s = detenidoDesde != null y ahora - detenidoDesde >= 5 s

incidente publicado = detenido5s y el auto no es `viejo`
```

Una `vel` en `null` corta la cuenta. A los 3 s de silencio la sala deja de estar activa y todos los autos ya son `viejo`, así que RF-19 se cumple en el backend; la página solo agrega el caso sin conexión.

### Evento y barra (frontend) — RF-20, RF-22, RF-25

```
en detectarEventos, para cada auto común a las dos fotos:
    si no viejo.incidente y nuevo.incidente: evento incidente

autos de la barra = estado en_pista y spline != null
orden de dibujo   = de la peor posición a la mejor, y el seguido al final (queda arriba)
lugar             = spline × (ancho de la barra − ancho de la marca)
```

## 4. Cómo se ve

- **Posición:** `3 ▲2`, con la flecha más chica. En celular va debajo del número, en la misma celda. Verde con contraste 4,5:1 para `▲` y rojo para `▼`; fuera de carrera no aparece.
- **«Paradas»:** última columna, solo en carrera. En celular comparte la celda del auto y las vueltas, como `2P`, para no pasar de dos líneas.
- **Estado:** `⚠ Posible incidente` en lugar de «En pista». En celular puede ocupar dos renglones de su celda.
- **Panel:** bajo el nombre, «Velocidad máxima 247 km/h» y, en carrera, «Última parada 32.4 s» y «Vueltas desde la parada 5».
- **Barra:** entre la franja del seguido y la tabla. Una línea con marcas de 1,6rem que muestran la posición. El seguido lleva `★` y borde grueso; el incidente, `⚠`. Atenuada si la sala no está activa o no hay conexión.
- **Feed:** `14:03:22 · Pérez · posible incidente`.

## 5. Decisiones

| # | Decisión | Por qué | Alternativa descartada | RF |
| --- | --- | --- | --- | --- |
| D39 | **Todo se calcula en el backend,** menos el evento del feed. | Quien entra a mitad de carrera ve lo mismo. | Deducirlo en el navegador: se perdería al recargar. | RNF-4 |
| D40 | **Una sola clase nueva, `DatosCarrera`.** La largada queda en `Sala`, porque mira a todos los autos. | Las tres reglas usan el mismo `timing` y se borran juntas. | Una clase por regla: más piezas para lo mismo (C3). | RF-5 a RF-18 |
| D41 | **El tiempo en boxes usa el `ts` de la app;** los huecos y los 5 s del incidente, el reloj del backend. | El `ts` no tiene la demora de la red, pero vuelve a empezar si cambia el emisor. Ese cambio exige más de 5 s de silencio, así que el tiempo ya queda en `null`. | Un solo reloj. | RF-9, RF-10, RF-15 |
| D42 | **El incidente se evalúa al llegar un `timing`.** | La foto no recalcula reglas y un auto mudo no puede pasar a incidente. | Evaluarlo en cada `Tick`. | RF-15, RF-18 |
| D43 | **Campos sueltos en `AutoEstado`.** | Es como ya está el contrato. | Un objeto anidado solo para carrera. | — |
| D44 | **La barra se dibuja con botones ubicados en porcentaje,** fuera del orden del teclado. | El toque y el texto salen gratis, y con el teclado se llega por la tabla. | SVG: hay que calcular el ancho. | RF-21 a RF-26 |
| D45 | **«Paradas» va última en la tabla.** | Aparece y desaparece sin mover la disposición de celular, que ubica las celdas por su número. | Ponerla junto a «Vueltas». | RF-6, RNF-2 |
| D46 | **El simulador suma `--carrera`.** | Hoy larga en movimiento y nadie se detiene: no se podría probar nada de esto de punta a punta. | Probar solo con tests y en AC. | RF-1 a RF-20 |

## 6. Cambios a los documentos

- **Spec general:** las tres reglas y la pantalla ya están. Falta sumar los siete campos a «Contrato hacia el navegador».
- **Plan maestro:** RB-24 (Largada y posiciones ganadas), RB-25 (Paradas y velocidad máxima) y RB-26 (Posible incidente) en los identificadores; fila de `DatosCarrera` en el backend y de `barra-pista` en el frontend; campos en el modelo de datos (C3).
- **`CLAUDE.md`:** la opción `--carrera` en los comandos.

## 7. Tests

Comandos: `cd backend && ./mvnw -B clean test` · `cd frontend && ng test --watch=false` · `cd AppPython && python -m unittest discover -s tests && python tests/check_py33.py`. Sin hora real ni `sleep` (C11).

| Cubre | Test |
| --- | --- |
| RF-1, RF-3, RF-4, RB-24 | `DatosCarreraTest`: `cuentaLasPosicionesGanadasYPerdidas`, `sinLargadaVistaNoHayGanadas`, `antesDeLargarNoHayGanadas`, `elQueEntraDespuesNoTienePuesto`, `unDesconectadoNoTieneGanadas`, `a10KmhExactosHayLargada`, `sinVelocidadNoHayParrilla` |
| RF-5 | `otraParrillaEsUnaCarreraNueva` |
| RF-6 a RF-8, RB-25 | `cuentaLaParadaAlSalir`, `unDriveThroughNoCuenta`, `boxesSinDatoNoTerminaElPaso`, `salirDeBoxesEnLaLargadaNoCuenta`, `desconectarseEnBoxesDescartaElPaso`, `sinLargadaNiParadasEsSinDato` |
| RF-9 a RF-12 | `mideDesdeLaEntradaHastaLaSalida`, `masDe5SegundosSinDatosDejaElTiempoSinDato`, `sinVerLaEntradaNoHayTiempo`, `cuentaVueltasDesdeLaSalida` |
| RF-13, RF-14 | `guardaLaVelocidadMaximaEnCualquierSesion`, `sinVelocidadNoHayMaxima` |
| RF-15 a RF-18, RB-26 | `avisaALos5SegundosExactos`, `sinLargadaVistaExigeHaberseMovido`, `avisaDelQueNoLargo`, `seQuitaAlMoverseEntrarABoxesODesconectarse`, `masDe1500MsSinDatosEmpiezaDeCero`, `enPracticaNoAvisa` |
| RF-30, RF-31 | `elCambioDePilotoBorraSusDatos`, `elNombreVacioNoBorra`, `reiniciarLaSalaBorraLaLargada`, `laBajaDeVueltasBorraParadasYMaxima` |
| RNF-4, RNF-5 | `EstadoSalaTest` (campos nuevos y sin la clave), `FotoTest`: `llevaLosDatosDeCarrera` |
| RF-1 a RF-4, RF-6, RF-15, RF-19 | `tabla.spec.ts`, `formatos.spec.ts` |
| RF-9, RF-11 a RF-14 | `panel-piloto.spec.ts` |
| RF-20 | `eventos.spec.ts`, `feed.spec.ts` |
| RF-21 a RF-29 | `barra-pista.spec.ts` |
| RNF-6, RNF-7 | `textos.spec.ts`, `constitucion.spec.ts`, `ConstitucionTest` |

**A mano:** RNF-1 y el recorrido completo con el simulador y `--carrera`; RNF-2 en Chrome a 360, 600, 1000 y 1280 px con 20 autos y el panel abierto y cerrado; RNF-3 y los puestos de largada, en una carrera de AC.

## 8. Riesgos

- **`posVivo` en la parrilla:** si AC no da el orden real antes de largar, las posiciones ganadas salen mal. Se mira en AC; si falla, hay que volver a la spec.
- **Autos que no están en la parrilla:** en un servidor, un auto conectado sin velocidad o que se mueve en boxes impide formar la parrilla, y nadie tendría puesto. También se mira en AC.
- **Ancho:** once columnas con el panel abierto a 1000 px dejan unos 640 px. Si no entran, se achican los nombres; no se ocultan columnas.
- **Tráfico:** con `spline` la foto cambia con cada `timing`. Ya pasaba en carrera por los gaps; en práctica y qualy va a haber más envíos. Hay 3 espectadores como máximo por sala, así que se acepta.
