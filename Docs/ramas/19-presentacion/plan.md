# Plan 19 — Presentación

**Rama:** `feature/presentacion`  
**Spec:** [spec.md](spec.md) (aprobada)  
**Ver también:** [Spec general](../../../Spec%20Live%20timing%20para%20Assetto%20Corsa.md) · [Plan maestro](../../plan.md) · [Constitución](../../constitucion.md)

## 1. Resumen

Todo se resuelve en el frontend. No cambian el backend, la app de Python ni el protocolo (RNF-6). La única dependencia nueva es `qrcode-generator` (C1, ya instalada).

```
localStorage ─┐
dispositivo ──┼─> preferencias (signals) ─┬─ tema    → atributo data-tema en <html> → variables CSS
navegador  ───┘            ▲              ├─ idioma  → textos() y atributo lang
                           │              └─ vista   → clase .compacta en la tabla
                     barra-opciones ──────── pantalla completa · compartir (QR y link)
```

## 2. Archivos y responsabilidades (`frontend/src/`)

| Archivo | Cambio | Responsabilidad | RF |
| --- | --- | --- | --- |
| `app/preferencias.ts` | nuevo | Lee y guarda las preferencias, resuelve el valor vigente de cada una y aplica `data-tema` y `lang` al documento. | RF-1, RF-3, RF-5, RF-15, RF-17, RF-19, RNF-4 |
| `app/barra-opciones.ts`, `.html`, `.css` | nuevo | Botones de tema, vista, pantalla completa, idioma y compartir. | RF-2, RF-4, RF-8, RF-9, RF-10, RF-16, RNF-7 |
| `app/compartir.ts`, `.html`, `.css` | nuevo | Diálogo con el QR, el link, copiar y cerrar. | RF-10 a RF-14 |
| `app/qr.ts` | nuevo | Funciones puras: link de la vista y dibujo del QR. | RF-10, RF-11, RNF-5 |
| `app/textos.ts` | cambia | Textos en español y en inglés, y la señal del idioma vigente. | RF-15, RF-17 |
| Componentes que usan `TEXTOS` y `formatos.ts` | cambia | Leen el idioma vigente. | RF-17 |
| `app/exportar.ts` | cambia | Usa siempre los textos en español. | Fuera de alcance |
| `styles.css` | cambia | Variables de color de los dos temas. | RF-1, RNF-1 |
| Los `.css` de los componentes y `app/marcas-vuelta.ts` | cambia | Usan las variables en lugar de colores fijos. | RNF-1 |
| `app/pantalla-sala.ts`, `.html` | cambia | Ubica la barra, aplica la vista y suma las marcas de la compacta. | RF-4, RF-6, RF-7 |
| `app/pantalla-compacta.css` | nuevo | Reglas de la vista compacta, segunda hoja de `pantalla-sala`. | RF-4, RF-6 |
| `main.ts` | cambia | Aplica las preferencias antes de arrancar Angular. | RF-1, RF-15 |

## 3. Funciones puras

Ninguna depende de la hora, así que no llevan `hoy`.

- `leerPreferencias(guardado: string | null) → { tema?, idioma?, vista? }`: descarta lo que no sea JSON o no sea un valor conocido, campo por campo. **RF-19**
- `temaVigente(elegido, dispositivoOscuro: boolean) → 'claro' | 'oscuro'` **RF-1, RF-3**
- `idiomaVigente(elegido, idiomasDelNavegador: readonly string[]) → 'es' | 'en'` **RF-15**
- `linkDeLaVista(origen, codigo, seguido: number | null) → string` **RF-10, RF-11**
- `dibujarQr(texto) → { lado, trazo }`: los módulos oscuros como un trazo de SVG, con 4 módulos de margen. **RF-10**

## 4. Algoritmos

### Preferencias

```
al crear:
    elegidas = leerPreferencias(intentar leer 'livetiming.preferencias')   // si falla, {}
    oscuro   = consulta del dispositivo «prefiere oscuro»; escuchar sus cambios
    tema     = temaVigente(elegidas.tema, oscuro)
    idioma   = idiomaVigente(elegidas.idioma, idiomas del navegador)
    vista    = elegidas.vista o 'normal'

cada vez que cambia tema:    <html data-tema="...">
cada vez que cambia idioma:  señal de textos.ts y <html lang="...">

elegir(campo, valor):
    elegidas[campo] = valor
    intentar guardar elegidas; si falla, seguir sin avisar                  // RF-19
```

Solo se guarda lo que el usuario eligió: mientras no elija, tema e idioma siguen al dispositivo y al navegador.

### Textos (RF-17)

```
ES = { ...lo de hoy }
EN: typeof ES = { ... }              // si falta un texto, no compila
idioma = señal('es')
textos() = idioma() == 'en' ? EN : ES
```

Cada componente cambia `textos = TEXTOS` por `get textos() { return textos(); }`: las plantillas no cambian y Angular las vuelve a dibujar solas. Los `computed` y las funciones de `formatos.ts` llaman a `textos()`. El feed guarda eventos sin texto, así que se traduce solo.

En inglés los puestos se escriben `P3` en lugar de `3.º`.

### Pantalla completa (RF-8, RF-9)

```
disponible = document.fullscreenEnabled
activa     = señal(document.fullscreenElement != null)
al evento 'fullscreenchange': activa = ...       // cubre Escape y los gestos del sistema
alternar(): activa ? document.exitFullscreen() : document.documentElement.requestFullscreen()
            si el navegador lo rechaza, no hacer nada
```

### Compartir (RF-10 a RF-14)

```
link = linkDeLaVista(location.origin, codigo, seguimiento.seguido())   // computed
qr   = dibujarQr(link)                                                 // computed
copiar(): navigator.clipboard.writeText(link)
              bien   → «link copiado»
              falla o no existe → «no se pudo copiar»; el link queda seleccionable
```

`navigator.clipboard` no existe si la página se abre por `http` fuera de `localhost`; ese caso es el de RF-13.

## 5. Cómo se ve

- **Barra** (arriba de todo, a la derecha): «Oscuro», «Compacta», «Pantalla completa» (con `aria-pressed`), «English» o «Español», y «Compartir». Pasa a dos líneas si no entra. Con link inválido quedan solo tema, idioma y pantalla completa.
- **Vista compacta:** se ocultan auto, vueltas, ritmo, intervalo, estado, paradas y las posiciones ganadas. Filas de menos alto. En celular, una línea por auto: posición, piloto, última, mejor y gap.
- **Marcas en compacta** (RF-6): las de mejor vuelta, seguido, dato viejo y fila atenuada ya están en celdas o filas que quedan. Junto al nombre se suman `⚠` para incidente y `✕` para desconectado, cada una con su texto para lectores de pantalla. Boxes no se marca: no está en RF-6.
- **Compartir:** diálogo nativo con el QR (siempre negro sobre blanco), el link, «Copiar» y «Cerrar».
- **Tema oscuro:** fondo casi negro y los colores de marcas, seguido, incidente y gráfico aclarados hasta 4,5:1.

## 6. Decisiones

| # | Decisión | Por qué | Alternativa descartada | RF |
| --- | --- | --- | --- | --- |
| D47 | **Traducción propia con una señal.** | Cambia sin recargar, sin dependencias y el compilador exige los dos idiomas. | `@angular/localize` (un build por idioma, recarga) o `ngx-translate` (dependencia nueva, C1). | RF-17 |
| D48 | **El idioma es una señal de módulo en `textos.ts`.** | `formatos.ts` son funciones sueltas y no pueden pedir un servicio. Los tests la vuelven a `es`. | Pasar los textos como parámetro por toda la cadena. | RF-17 |
| D49 | **Variables CSS y `data-tema` en `<html>`.** | Un solo lugar por color; el contraste se puede probar leyendo el archivo. | Una hoja de estilos por tema, o `light-dark()`, que igual necesita forzar la elección. | RF-1, RNF-1 |
| D50 | **El tema se aplica en `main.ts`.** Se acepta un destello claro mientras carga el paquete. | La regla vive en un solo lugar. | Un script en `index.html`: repite la lógica fuera de los tests. | RF-1 |
| D51 | **La compacta oculta columnas con CSS.** | La tabla es una sola y la disposición de celular ya ubica las celdas por número. | Una segunda plantilla de tabla. | RF-4, RF-7 |
| D52 | **El QR se dibuja como un trazo SVG propio** con la matriz de la librería. | Sin HTML inyectado y nítido a cualquier tamaño. | El `<img>` o `<table>` que genera la librería, con `innerHTML`. | RF-10, RNF-5 |
| D53 | **El link se arma con la sala y el seguido,** no se lee de la barra del navegador. | Es reactivo (RF-11) y no arrastra parámetros ajenos. | Copiar `location.href`. | RF-10, RF-11 |
| D54 | **Las reglas compactas van en una hoja aparte.** | `pantalla-sala.css` ya pesa 5 kB y el aviso de Angular es a los 4 kB por hoja (error a los 8). | Sumarlas al mismo archivo. | RF-4 |

## 7. Cambios a los documentos

- **Spec general:** en «Pantalla», tema, vista compacta, pantalla completa, compartir e idioma; sacarlos de la lista de V2 pendiente.
- **Plan maestro:** filas de `preferencias`, `barra-opciones`, `compartir` y `qr` en «Frontend Angular» (C3), y la de `textos` con los dos idiomas.
- **`Docs/task.md`:** la rama 19 pasa a tener carpeta y queda adelantada a las ramas 15 a 18.

## 8. Tests

Comando: `cd frontend && npx ng test --watch=false`. Sin temporizadores reales ni red (C11). El dispositivo, el almacenamiento, el portapapeles y la pantalla completa se reemplazan en cada test.

| Cubre | Test |
| --- | --- |
| RF-1, RF-3, RF-5, RF-15, RF-19, RNF-4 | `preferencias.spec.ts`: valores vigentes, cambio del dispositivo, JSON roto, valor desconocido, almacenamiento que falla, nada guardado sin elegir |
| RF-2, RF-4, RF-8, RF-9, RF-16, RNF-7 | `barra-opciones.spec.ts`: botones, `aria-pressed`, sin pantalla completa no hay botón, evento de salida |
| RF-10 a RF-14 | `qr.spec.ts` y `compartir.spec.ts`: link con y sin seguido, cambio con el diálogo abierto, copiar bien y mal, Escape |
| RF-6, RF-7 | `tabla.spec.ts`: marcas en compacta, panel desde una fila, el resto de la página igual |
| RF-17, RF-18 | `idioma.spec.ts`: la pantalla pasa a inglés con el feed cargado; los nombres no cambian |
| RNF-1 | `estilos.spec.ts`: contraste de cada par texto y fondo de los dos temas, y ningún color fijo en los `.css` de los componentes |
| RNF-3 | `idioma.spec.ts`: cambiar de tema, vista o idioma conserva seguido, panel y feed |
| RNF-5, RNF-6 | `constitucion.spec.ts` y `qr.spec.ts`, que dibuja sin pedidos |
| Textos | `textos.spec.ts`: sigue sin texto escrito en las plantillas |

**A mano:** RNF-2 en un navegador a 360, 600, 1000 y 1280 px, en las dos vistas, temas e idiomas; los dos temas a ojo; pantalla completa; y el QR leído con un celular.

## 9. Riesgos

- **Tests que usan `TEXTOS`:** muchos specs lo importan. `TEXTOS` queda como los textos en español, y así siguen valiendo.
- **Un texto que no se actualiza:** un `textos()` leído una sola vez (en un campo de clase) queda en el idioma inicial. `idioma.spec.ts` recorre la pantalla entera en inglés.
- **`<dialog>` en los tests:** jsdom puede no traer `showModal`; el test lo reemplaza.
- **QR desde el celular:** con la página en `localhost` no se puede abrir; para probarlo hay que servirla en la red local, y ahí copiar falla (RF-13).
