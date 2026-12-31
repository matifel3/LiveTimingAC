# Plan 20 — Rediseño «Torre de tiempos»

**Rama:** `feature/rediseno` (sale de la 19; si la 19 cambia antes de integrarse, traer esos cambios)  
**Spec:** [spec.md](spec.md) (aprobada)  
**Referencia visual:** opción A de [la maqueta](https://claude.ai/artifact/295bPZdUd38WE3pDajfSWs)  
**Ver también:** [Plan maestro](../../plan.md) · [Constitución](../../constitucion.md)

## 1. Resumen

Solo frontend y casi todo CSS: no cambian los datos, el backend, la app ni el protocolo (RNF-4). Se suman la tipografía Barlow como dependencia (C1) y una franja grande para el seguido.

## 2. Archivos y responsabilidades (`frontend/`)

| Archivo | Cambio | Responsabilidad | RF |
| --- | --- | --- | --- |
| `package.json`, `angular.json` | cambia | Suman `@fontsource/barlow` y `@fontsource/barlow-condensed` y sus hojas. | RF-8, RNF-3 |
| `src/styles.css` | cambia | Colores de la maqueta en los dos temas, ocho colores de auto y las dos tipografías. | RF-4, RNF-1 |
| `app/color-auto.ts` | nuevo | Función pura: el color de un modelo. | RF-4 |
| `app/destacado.ts`, `.html`, `.css` | nuevo | Franja grande: seguido o líder, puesto, auto, última, ganadas y vecinos. | RF-1, RF-2, RF-3 |
| `app/franja-seguido.*` | sin cambios | Sigue dentro del panel a pantalla completa. | RF-7 |
| `app/pantalla-sala.*`, `pantalla-compacta.css` | cambia | Cabecera, filas de la torre, marca de color y fondo del seguido. | RF-4, RF-5, RF-7 |
| `app/barra-pista.*` | cambia | Puntos redondos con el color del modelo; el del seguido, más grande. | RF-6 |
| `app/barra-opciones.css`, `panel-piloto.css`, `feed.css`, `descarga.css`, `compartir.css`, `grafico-ritmo.css` | cambia | Mismo estilo, sin cambiar qué hacen. | RF-7 |
| `app/textos.ts` | cambia | Textos nuevos en los dos idiomas. | RF-3 |

## 3. Funciones puras

Ninguna depende de la hora.

- `colorDeAuto(modelo: string | null) → number | null`: de 0 a 7, calculado a partir del nombre; `null` sin nombre (gris). El mismo modelo da siempre el mismo número. **RF-4**

## 4. Algoritmos

### Destacado (RF-1 a RF-3)

```
fila = la del seguido; si no hay seguido, la de posicion 1
si no hay fila: si hay seguido, mostrar su nombre (o «auto N, esperando») con «—»; si no, nada
si no hay seguido: añadir «tocá un piloto para seguirlo»
si es carrera:
    ganadas
    para cada lado con vecino: nombre, diferencia y, solo con seguido, tendencia
```

La tendencia sale de `ServicioSeguimiento` y `tendencia.ts`, como hoy; sin conexión o sin sala activa, `—`. Para el líder sin seguido no hay muestras: se muestra la diferencia sin tendencia.

## 5. Cómo se ve

- **Destacado:** borde superior de acento, puesto en 76 px, tres bloques (adelante, atrás, última vuelta). En menos de 600 px, el puesto y el nombre arriba y los dos vecinos en dos columnas.
- **Tabla:** filas alternadas, puesto en Barlow Condensed, barra de color delante del nombre y fondo de acento en la del seguido, con `★`. Mismas columnas que hoy.
- **Tema claro:** misma estructura con los colores claros; el oscuro es el de la maqueta. Sigue mandando la preferencia de la rama 19.

## 6. Decisiones

| # | Decisión | Por qué | Alternativa descartada | RF |
| --- | --- | --- | --- | --- |
| D55 | **Barlow desde `@fontsource`.** | Queda dentro del paquete, con versión fija. | Google Fonts (servicio externo, RNF-3) o copiar binarios al repo. | RF-8 |
| D56 | **Color por una cuenta sobre el nombre del modelo.** | Estable sin guardar nada ni conocer los modelos. | Una tabla de modelos: no cubre los mods. Se acepta que dos modelos compartan color. | RF-4 |
| D57 | **La marca de color va dentro de la celda del piloto.** | La compacta y el celular ubican las celdas por número. | Una columna nueva. | RF-4, RF-7 |
| D58 | **`destacado` es un componente nuevo.** | La franja chica se repite en el panel y no cambia. | Un modo «grande» dentro de `franja-seguido`. | RF-1 |

## 7. Cambios a los documentos

- **Constitución:** C1 suma las dos tipografías.
- **Plan maestro:** filas de `destacado` y `color-auto` (C3).
- **Spec general:** la franja grande y el aspecto de la tabla.

## 8. Tests

Comando: `cd frontend && npx ng test --watch=false`, y `npx ng build`.

| Cubre | Test |
| --- | --- |
| RF-1 a RF-3 | `destacado.spec.ts`: seguido, líder sin seguido, sin vecino, fuera de carrera, seguido que falta, sin conexión |
| RF-4 | `color-auto.spec.ts` y `tabla.spec.ts` |
| RF-5, RF-6 | `tabla.spec.ts`, `barra-pista.spec.ts` |
| RF-7 | Los tests actuales siguen en verde |
| RF-8, RNF-3 | `constitucion.spec.ts` y `estilos.spec.ts`: ninguna hoja pide una dirección externa |
| RNF-1 | `estilos.spec.ts`: contraste de texto, y del número sobre cada color de auto |

**A mano:** RNF-2 a 375, 600, 1000 y 1280 px con nombres largos, los dos temas, y el visto bueno del usuario.

## 9. Riesgos

- **La franja grande ocupa alto:** en celular deja menos filas a la vista. Mirarlo a 375 px.
- **La franja fija al bajar:** hoy queda pegada arriba; la grande no puede quedar fija entera. Al bajar queda fija solo la franja chica actual.
