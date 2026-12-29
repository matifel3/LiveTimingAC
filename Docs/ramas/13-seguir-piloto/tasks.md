# Tareas: Seguir a un piloto

**Rama:** `feature/seguir-piloto`  
**Depende de:** [12](../12-vueltas-y-ritmo/), integrada en `developer`  
**Tareas:** T-132 a T-141  
**Cubre:** RF-1 a RF-24 · otros: RNF-1 a RNF-6, C3, C4, C11, C13  
**Ver también:** [Spec](spec.md) · [Plan](plan.md) · [Constitución](../../constitucion.md) · [Índice](../../task.md)

Cada tarea es de menos de 30 minutos. Se tilda cuando se cumple su línea «Hecho cuando». Los comandos se corren en `frontend/`. En todas, primero el test en rojo y al terminar `ng test --watch=false` en verde. El backend, la app de Python y el protocolo no se tocan.

## Lógica

- [x] **T-132** `eventos.ts`: comparar dos fotos y devolver los eventos.
  *Cubre:* RF-15 a RF-21. *Hecho cuando:* pasa `eventos.spec.ts` con un caso por regla, más empate de mejor vuelta, desconexión ajena sin eventos de posición, auto o piloto nuevo sin eventos y práctica sin posiciones.
- [x] **T-133** `tendencia.ts` (vecinos y tendencia) y `formatearCambio`.
  *Cubre:* RF-9, RF-10, RF-11. *Hecho cuando:* pasa `tendencia.spec.ts` con 199 y 200 ms en los dos sentidos, menos de 10 s de muestras, vecino cambiado, diferencia quieta, `null` y sin vecino.
- [x] **T-134** `ServicioSala` emite cada foto recibida y cada corte.
  *Cubre:* RF-22. *Hecho cuando:* los tests de `servicio-sala.spec.ts` ven una emisión por cada foto de REST y de STOMP, un corte al perder la conexión y ninguna foto de una sala existente con «sala llena».
- [x] **T-135** `servicio-seguimiento`: `leerPiloto`, seguir y soltar con la dirección, feed de hasta 50 y muestras.
  *Cubre:* RF-2 a RF-6, RF-13, RF-22, RF-23, RNF-3, RNF-4. *Hecho cuando:* los tests sueltan por cambio de piloto, reinicio e inactiva; conservan el seguido con la primera sala inactiva, un desconectado o una fila ausente; no hay eventos tras un corte; y `localStorage` y `sessionStorage` quedan vacíos.

## Pantalla

- [x] **T-136** Botón «Seguir» en el panel, parámetro `piloto` de la ruta y fila resaltada.
  *Cubre:* RF-1 a RF-4, RF-7. *Hecho cuando:* los tests pulsan el botón y la dirección suma y quita `?piloto=N` sin un pedido nuevo; `?piloto=3` resalta esa fila con `★`; y `?piloto=abc` o `64` muestra la página normal.
- [x] **T-137** `franja-seguido`: nombre, posición y tendencias, fija arriba y repetida en el panel a pantalla completa.
  *Cubre:* RF-8 a RF-12. *Hecho cuando:* pasa `franja-seguido.spec.ts` con «esperando», fila ausente, carrera y práctica, sala no activa, sin conexión y el paso a `—` por el reloj de 1 s.
- [x] **T-138** `feed` y `formatearHora`.
  *Cubre:* RF-13, RF-14, RF-24, RNF-5. *Hecho cuando:* pasa `feed.spec.ts` (del más nuevo al más viejo, hora, seguido resaltado, «sin eventos todavía») y `textos.spec.ts`.

## Documentos y comprobación

- [x] **T-139** Volcar lo nuevo en la spec general (`?piloto=N`, franja, tendencia y feed) y en el plan maestro.
  *Cubre:* C3. *Hecho cuando:* cada módulo nuevo del plan tiene su fila en «Frontend Angular».
- [x] **T-140** Prueba de punta a punta con el simulador.
  *Cubre:* RNF-1, RNF-2, RNF-6. *Hecho cuando:* en Chrome se ven seguimiento, tendencia y feed; un evento aparece en menos de 1 s; y a 360, 600, 1000 y 1280 px no hay scroll horizontal, con el panel abierto y cerrado. Lo que el simulador no genere queda anotado.
- [ ] **T-141** Prueba en una carrera real de AC (la hace el usuario).
  *Cubre:* RF-9, RF-10, RF-17 a RF-20. *Hecho cuando:* la tendencia y los eventos coinciden con lo que pasó en pista.
