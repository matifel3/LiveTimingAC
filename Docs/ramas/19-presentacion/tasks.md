# Tareas: Presentación

**Rama:** `feature/presentacion`  
**Depende de:** [14](../14-datos-carrera/), integrada en `developer`  
**Tareas:** T-161 a T-175  
**Cubre:** RF-1 a RF-19 · otros: RNF-1 a RNF-7, C1, C3, C4, C11, C12, C13  
**Ver también:** [Spec](spec.md) · [Plan](plan.md) · [Constitución](../../constitucion.md) · [Índice](../../task.md)

Cada tarea es de menos de 30 minutos. Se tilda cuando se cumple su línea «Hecho cuando». Todas son de `frontend/`: primero el test en rojo y al terminar `npx ng test --watch=false` en verde. No se tocan el backend, la app de Python ni el protocolo.

## Preferencias y tema

- [x] **T-161** `preferencias.ts`: las funciones puras `leerPreferencias`, `temaVigente` e `idiomaVigente`.
  *Cubre:* RF-1, RF-15, RF-19. *Hecho cuando:* `preferencias.spec.ts` prueba JSON roto, un valor desconocido que no arrastra a los demás, sin elección según dispositivo y navegador, y la elección que manda sobre ambos.
- [x] **T-162** El servicio de preferencias: guarda lo elegido, sigue al dispositivo, pone `data-tema` y `lang` en `<html>` y se aplica en `main.ts`.
  *Cubre:* RF-1, RF-3, RF-5, RF-19, RNF-4, C4. *Hecho cuando:* `preferencias.spec.ts` prueba que un cambio del dispositivo cambia `data-tema` solo sin elección, que nada se guarda sin elegir y que un almacenamiento que falla no rompe nada.
- [ ] **T-163** Colores como variables en `styles.css`, con el tema oscuro, y usadas en todos los `.css` y en `marcas-vuelta.ts`.
  *Cubre:* RF-1, RNF-1. *Hecho cuando:* `estilos.spec.ts` comprueba 4,5:1 o más en cada par de texto y fondo de los dos temas y que ningún `.css` de componente tiene un color fijo.
- [ ] **T-164** `barra-opciones` en la pantalla, con el botón de tema.
  *Cubre:* RF-2, RF-3, RNF-7. *Hecho cuando:* `barra-opciones.spec.ts` prueba que el botón cambia `data-tema`, su `aria-pressed` y que está también con link inválido y sala llena.

## Idioma

- [ ] **T-165** `textos.ts` con español, inglés (`P3` para el puesto) y la señal del idioma; `exportar.ts` sigue en español.
  *Cubre:* RF-15, RF-17, C13. *Hecho cuando:* compila con `EN: typeof ES`, `textos.spec.ts` prueba `textos()` en los dos idiomas y `exportar.spec.ts` da lo mismo con la interfaz en inglés.
- [ ] **T-166** Todos los componentes y `formatos.ts` leen el idioma vigente.
  *Cubre:* RF-17, RF-18. *Hecho cuando:* `idioma.spec.ts` cambia a inglés con la pantalla, el panel y el feed cargados y no queda ningún texto en español, los nombres de pilotos, autos y pista no cambian, y no queda ningún `TEXTOS.` fuera de `textos.ts`, `exportar.ts` y los tests.
- [ ] **T-167** Botón de idioma en la barra.
  *Cubre:* RF-16, RF-17, RNF-3. *Hecho cuando:* `idioma.spec.ts` prueba que al tocarlo cambia sin recargar, se recuerda y conserva seguido, panel y feed.

## Vista compacta y pantalla completa

- [ ] **T-168** Botón de vista y `pantalla-compacta.css`: columnas ocultas, filas más bajas y una línea por auto en celular.
  *Cubre:* RF-4, RF-5, RF-7, RNF-3. *Hecho cuando:* `tabla.spec.ts` prueba la clase `.compacta`, que el panel se abre desde una fila y que el resto de la página no cambia; `estilos.spec.ts`, que las reglas están escritas; y el botón no está con link inválido.
- [ ] **T-169** Marcas junto al nombre en compacta: `⚠` incidente, `B` boxes y `✕` desconectado.
  *Cubre:* RF-6, RNF-7. *Hecho cuando:* `tabla.spec.ts` prueba cada marca con su texto para lectores de pantalla en los dos idiomas, que el incidente no se muestra sin conexión y que en la vista normal no aparecen.
- [ ] **T-170** Botón de pantalla completa en la barra.
  *Cubre:* RF-8, RF-9. *Hecho cuando:* `barra-opciones.spec.ts` prueba entrar, salir, el evento de salida por fuera del botón, un rechazo del navegador y que sin soporte no hay botón.

## Compartir

- [ ] **T-171** `qr.ts`: `linkDeLaVista` y `dibujarQr`.
  *Cubre:* RF-10, RF-11, RNF-5, C1. *Hecho cuando:* `qr.spec.ts` prueba el link con y sin seguido, los 4 módulos de margen, los tres cuadros de las esquinas y que dibujar no hace pedidos.
- [ ] **T-172** Diálogo `compartir` con el QR, el link, copiar y cerrar, abierto desde la barra.
  *Cubre:* RF-10 a RF-14, RNF-7. *Hecho cuando:* `compartir.spec.ts` prueba el link que cambia al seguir con el diálogo abierto, copiar bien, falla y sin portapapeles, cerrar con el botón y con Escape, y que con link inválido no hay botón.

## Documentos y comprobación

- [ ] **T-173** Volcar lo nuevo en la spec general, el plan maestro y `CLAUDE.md` si hace falta.
  *Cubre:* C3. *Hecho cuando:* `preferencias`, `barra-opciones`, `compartir` y `qr` tienen su fila en «Frontend Angular» y la spec general ya no lista esto como pendiente.
- [ ] **T-174** Prueba de punta a punta con el backend, el simulador y un navegador.
  *Cubre:* RNF-1, RNF-2, RNF-3, RNF-6. *Hecho cuando:* queda anotado en `MEMORY.md` que a 360, 600, 1000 y 1280 px no hay scroll horizontal en las dos vistas, temas e idiomas, con y sin panel, y que un cambio se ve en menos de 1 s.
- [ ] **T-175** Leer el QR con un celular y probar la pantalla completa (la hace el usuario).
  *Cubre:* RF-8, RF-10. *Hecho cuando:* queda anotado en `MEMORY.md` que el celular abre el link del QR, con la página servida en la red local.
