# Plan 13 — Seguir a un piloto

**Rama:** `feature/seguir-piloto`  
**Spec:** [spec.md](spec.md) (aprobada)  
**Ver también:** [Spec general](../../../Spec%20Live%20timing%20para%20Assetto%20Corsa.md) · [Plan maestro](../../plan.md) · [Constitución](../../constitucion.md)

La rama sale de `developer` cuando la rama 12 ya esté integrada (C15): se apoya en su panel.

## 1. Resumen

Todo se resuelve en el frontend con lo que la foto ya trae (`posicion`, `intervalo`, `mejor`, `mejorGlobal`, `estado`, `tipo`, `reinicios`). No cambian el backend, la app de Python ni el protocolo, y no se suman dependencias (RNF-6, C1, C6).

```
ServicioSala ── cada foto, o «corte» ──> ServicioSeguimiento
                                          ├─ seguido (dirección ?piloto=N)  → fila, franja y panel
                                          ├─ detectarEventos(antes, ahora)  → feed
                                          └─ muestras de diferencia         → tendencia
```

## 2. Archivos y responsabilidades (`frontend/src/app/`)

| Archivo | Cambio | Responsabilidad | RF |
| --- | --- | --- | --- |
| `eventos.ts` | nuevo | Tipos y función pura que compara dos fotos y devuelve los eventos. | RF-15 a RF-21 |
| `tendencia.ts` | nuevo | Funciones puras: vecinos y tendencia a partir de las muestras. | RF-9 a RF-11 |
| `servicio-seguimiento.ts` | nuevo | Estado del seguido, feed y muestras; aplica cuándo soltar, vaciar y tomar punto de partida. | RF-2 a RF-6, RF-13, RF-22, RF-23 |
| `franja-seguido.ts`, `.html`, `.css` | nuevo | Nombre, posición y tendencias del seguido. | RF-8 a RF-12 |
| `feed.ts`, `.html`, `.css` | nuevo | Lista de eventos, resaltado y texto vacío. | RF-13, RF-14, RF-24 |
| `servicio-sala.ts` | cambia | Emite cada foto recibida y cada corte, en el momento. | RF-22 |
| `pantalla-sala.ts`, `.html`, `.css` | cambia | Lee `piloto` de la dirección, ubica franja y feed, resalta la fila. | RF-3, RF-4, RF-7, RF-8 |
| `panel-piloto.ts`, `.html`, `.css` | cambia | Botón «Seguir» / «Dejar de seguir»; repite la franja a pantalla completa. | RF-1, RF-8 |
| `formatos.ts` | cambia | `formatearHora` (`HH:mm:ss`) y `formatearCambio` (un decimal). | RF-10, RF-13 |
| `textos.ts` | cambia | Textos nuevos. | RNF-5 |

## 3. Funciones puras

El instante entra siempre como parámetro (`hoy`); ninguna lee el reloj.

- `leerPiloto(valor: unknown) → number | null`: entero de 0 a 63; cualquier otra cosa, `null`. **RF-4**
- `detectarEventos(antes, ahora, seguido, hoy: Date) → Evento[]` **RF-15 a RF-21**
- `vecinos(filas, i) → { adelante?, atras? }`, cada uno con quién es y la diferencia. **RF-9**
- `tendencia(muestras, hoy: number) → { sentido, cambio } | null` **RF-10, RF-11**
- `formatearHora(fecha)`, `formatearCambio(ms)`

`Evento = { tipo: 'mejor_sala' | 'mejor_personal' | 'boxes' | 'desconexion' | 'gana' | 'pierde', i, piloto, hora, tiempo?, posicion? }`

## 4. Algoritmos

### Eventos (`detectarEventos`) — RF-15 a RF-21

```
comunes = autos presentes en las dos fotos con el mismo i y el mismo piloto,
          y con vueltas != null en la de antes                         // RF-22: ya tuvo timing
mejorDeAntes = menor mejor de antes (null si no hay)

para cada auto de comunes, en orden de posición:
    mejoró = ahora.mejor != null y (antes.mejor == null o ahora.mejor < antes.mejor)
    si mejoró y ahora.mejorGlobal y (mejorDeAntes == null o ahora.mejor < mejorDeAntes):
        evento mejor_sala                                              // RF-15
    si no, si mejoró y es el seguido:
        evento mejor_personal                                          // RF-16
    si antes.estado == en_pista y ahora.estado == boxes: evento boxes  // RF-17
    si antes.estado != desconectado y ahora.estado == desconectado:
        evento desconexion                                             // RF-18

si antes.tipo == 2 y ahora.tipo == 2:
    conectados = comunes que no están desconectados en ninguna de las dos
    puesto(foto, auto) = lugar de auto entre los conectados, ordenados por posicion
    para cada auto de conectados:
        si puesto(ahora) < puesto(antes): evento gana(ahora.posicion)              // RF-19
        si puesto(ahora) > puesto(antes) y es el seguido: evento pierde(ahora.posicion)  // RF-20
```

Comparar el puesto solo entre los que siguen conectados en las dos fotos cubre **RF-21**: la desconexión, entrada o salida de otro no cambia el orden entre ellos.

### Con cada mensaje de `ServicioSala` — RF-3, RF-5, RF-13, RF-22, RF-23

```
si es un corte:           base = null; muestras = []; fin
si la foto es inactiva:
    si ya se había mostrado la sala: soltar(); feed = []
    base = null; muestras = []; reinicios = null; mostrada = false; fin
sinDatos = (sinDatosMs de la foto anterior, o 0) + tiempo desde que llegó
si había foto anterior y (foto.reinicios != reinicios o sinDatos >= 10 min):   // pudo borrarse la sala
    soltar(); feed = []; base = null; muestras = []
mostrada = true; reinicios = foto.reinicios

fila = fila del seguido
si hay fila:
    si no había nombre guardado: guardarlo
    si no, si es otro: soltar()                       // una fila ausente no suelta
si base != null: feed = detectarEventos(base, foto, seguido, hoy) + feed, hasta 50
base = foto
si hay seguido, la sala está activa y es carrera: agregar muestra
si no: muestras = []
```

`soltar()` borra el seguido y el nombre guardado, y saca `piloto` de la dirección.

### Tendencia — RF-9 a RF-12

Una muestra es `{ instante, adelante: {quien, diferencia}, atras: {quien, diferencia} }`, con `quien` = `i` más nombre. Se guardan las de los últimos 10 s y la inmediata anterior. Por cada lado:

```
referencia = última muestra con instante <= hoy - 10 000
ventana    = referencia y todas las posteriores
devolver null si:
    no hay referencia, o es de hace más de 12 s
    o la diferencia actual o la de la referencia es null
    o alguna muestra de la ventana tiene otro quien
    o todas las de la ventana tienen la misma diferencia      // no se actualizó
cambio = actual - referencia
sentido = cambio <= -200 ? acerca : cambio >= 200 ? aleja : estable
```

La tendencia se recalcula con cada foto y con un reloj propio de 1 s, para que pase a `—` aunque no llegue nada. Con la sala no activa o sin conexión la franja muestra `—` sin calcular (RF-11). Sin vecino de un lado, ese lado no se dibuja. Fuera de carrera no se dibuja ninguno (RF-12).

### Dirección — RF-2 a RF-4

```
al cambiar el parámetro piloto de la ruta: seguido = leerPiloto(valor), si es distinto
seguir(i):  seguido = i;    navegar con ?piloto=i, reemplazando la entrada del historial
soltar():   seguido = null; navegar sin piloto, igual
```

## 5. Cómo se ve

- **Franja** (RF-8 a RF-12): arriba de la tabla, fija al bajar. `★ Ana · 3.º` y debajo «Adelante: se acerca 0.4 s» y «Atrás: estable». Si el auto todavía no apareció: «auto 7, esperando». Si desapareció de la tabla: el último nombre y `—` como posición.
- **Fila** (RF-7): `★` antes del nombre y barra a la izquierda. Se distingue de la fila abierta en el panel.
- **Panel** (RF-1): botón junto a «Cerrar». Por debajo de 1000 px repite la franja arriba, porque tapa la de la pantalla.
- **Feed** (RF-13, RF-14, RF-24): bajo la tabla y antes de la descarga, con el título «Eventos». Cada línea: `14:03:22 · Pérez · pasa al 3.º`. Los del seguido, en negrita y con `★`. Alto máximo de 20rem con desplazamiento propio.
- **Textos de evento:** «mejor vuelta de la sala 1:23.456», «mejoró su vuelta 1:24.000», «entra a boxes», «se desconectó», «pasa al 3.º», «cae al 4.º».

## 6. Decisiones

| # | Decisión | Por qué | Alternativa descartada | RF |
| --- | --- | --- | --- | --- |
| D32 | **Todo en el frontend.** | La foto ya trae los datos; un feed del backend obligaría a un contrato nuevo. | Detectar eventos en el backend: sobreviviría a las recargas, que la spec no pide. | RF-13, RF-22 |
| D33 | **`ServicioSala` emite cada foto por un flujo de RxJS.** | Un efecto sobre la señal junta los cambios y, en una pestaña oculta, podría saltearse fotos y perder eventos. | Observar la señal `foto`. | RF-19, RNF-1 |
| D34 | **El corte se emite como mensaje.** | Un solo lugar decide cuándo se pierde el punto de partida. | Mirar `problema` desde el seguimiento. | RF-22 |
| D35 | **La dirección es el único guardado del seguido,** y se reemplaza sin sumar historial. | Cumple C4 y «Atrás» no recorre cada cambio. | `localStorage`. | RF-2, RNF-3 |
| D36 | **«No se actualizó» = la diferencia no varió en 10 s.** | La foto no dice cuándo se cruzó el último mini-sector; con ms, repetir el valor exacto es raro. | Publicar el instante del cruce: cambia el contrato y el backend. | RF-11 |
| D37 | **Las muestras se guardan solo del seguido.** | Al empezar a seguir se ve `—` durante 10 s, y se acepta. | Guardar las de los 64 autos. | RF-11 |
| D38 | **Eventos y tendencia son funciones puras aparte del servicio.** | Las reglas se prueban con dos fotos, sin componentes ni reloj. | Todo dentro del servicio. | RF-10, RF-15 a RF-21 |

## 7. Cambios a los documentos

- **Spec general:** en «Comportamiento de la página», `?piloto=N` (no es un link inválido); en «Pantalla», franja, tendencia y feed.
- **Plan maestro:** filas de `servicio-seguimiento`, `eventos`, `tendencia`, `franja-seguido` y `feed` en «Frontend Angular» (C3).

## 8. Tests

Comando: `cd frontend && ng test --watch=false`. El tiempo se pasa como parámetro o se controla con los temporizadores falsos de Vitest (C11). El backend no se toca.

| Cubre | Test |
| --- | --- |
| RF-4 | `servicio-seguimiento.spec.ts`: valores válidos e inválidos de `piloto` |
| RF-15 a RF-21 | `eventos.spec.ts`: un caso por regla, más empate de mejor vuelta, desconexión ajena sin eventos de posición, auto nuevo sin eventos y práctica sin posiciones |
| RF-9 a RF-12 | `tendencia.spec.ts`: 199 y 200 ms en los dos sentidos, menos de 10 s, vecino cambiado, diferencia quieta, `null` |
| RF-2, RF-3, RF-5, RF-6, RF-13, RF-22, RF-23 | `servicio-seguimiento.spec.ts`: soltar por piloto, reinicio e inactiva; inactiva inicial conserva; corte sin eventos; tope de 50 |
| RF-22 | `servicio-sala.spec.ts`: emite cada foto y cada corte; con sala llena no emite fotos |
| RF-1, RF-7, RF-8 | `panel-piloto.spec.ts`, `tabla.spec.ts`, `franja-seguido.spec.ts` |
| RF-14, RF-24 | `feed.spec.ts` |
| RNF-3 | `servicio-seguimiento.spec.ts`: nada en `localStorage` ni `sessionStorage` |
| RNF-4 | La dirección solo suma el número de auto |
| RNF-5 | `textos.spec.ts` |
| RNF-6 | `constitucion.spec.ts` |

**A mano:** RNF-1 con el simulador; RNF-2 en Chrome a 360, 600, 1000 y 1280 px, con el panel abierto y cerrado; y una carrera en AC.

## 9. Riesgos

- **Tendencia quieta:** dos autos a ritmo idéntico darían `—` en vez de «estable». Si el simulador lo muestra, probar con ritmos distintos.
- **Largada y peleas cerradas:** `posVivo` puede alternar y llenar el feed. Lo acepta la spec.
- **`correr_app.py`:** si no genera boxes, desconexiones o adelantamientos, esos eventos se prueban con tests y en AC.
- **Seguido que no aparece:** el botón «Dejar de seguir» está solo en el panel (RF-1), así que no hay forma de soltar un auto que no está en la tabla salvo seguir a otro o editar la dirección.
