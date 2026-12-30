# Tareas: Datos de carrera

**Rama:** `feature/datos-carrera`  
**Depende de:** [12](../12-vueltas-y-ritmo/) y [13](../13-seguir-piloto/), integradas en `developer`  
**Tareas:** T-142 a T-160  
**Cubre:** RF-1 a RF-31 · otros: RNF-1 a RNF-7, C3, C5, C8, C9, C11, C12, C13  
**Ver también:** [Spec](spec.md) · [Plan](plan.md) · [Constitución](../../constitucion.md) · [Índice](../../task.md)

Cada tarea es de menos de 30 minutos. Se tilda cuando se cumple su línea «Hecho cuando». En todas, primero el test en rojo y al terminar los tests de lo que se tocó en verde: `./mvnw -B clean test` en `backend/`, `ng test --watch=false` en `frontend/`, y `python -m unittest discover -s tests` con `python tests/check_py33.py` en `AppPython/`. La app de Python y el protocolo no se tocan.

## Antes de empezar

- [ ] **T-142** Mirar en AC qué se informa en la parrilla (la hace el usuario).
  *Cubre:* RF-1, RF-3. *Hecho cuando:* con la app actual y `tests/listener.py --completo`, en una carrera desde la parrilla, queda anotado en `MEMORY.md` si antes de largar `posVivo` da el orden real, si todos los autos llegan con `vueltas` 0 y `vel` menor que 10, y si alguno se mueve durante la espera. No frena a las demás; si falla, se vuelve a la spec antes de cerrar la rama.

## Backend

- [x] **T-143** `DatosCarrera` con la velocidad máxima, conectada a `Auto` y `Sala`, y el campo `velMaxima` en la foto.
  *Cubre:* RF-13, RF-14, RF-30, RF-31. *Hecho cuando:* pasan `guardaLaVelocidadMaximaEnCualquierSesion`, `sinVelocidadNoHayMaxima`, `elCambioDePilotoBorraSusDatos`, `elNombreVacioNoBorra` y un test de que una baja confirmada de `vueltas` borra la máxima.
- [x] **T-144** Parrilla y largada en `Sala`, con el puesto de cada auto y el campo `ganadas`.
  *Cubre:* RF-1, RF-3, RF-4. *Hecho cuando:* pasan `cuentaLasPosicionesGanadasYPerdidas`, `sinLargadaVistaNoHayGanadas`, `antesDeLargarNoHayGanadas`, `elQueEntraDespuesNoTienePuesto`, `unDesconectadoNoTieneGanadas`, `a10KmhExactosHayLargada` y `sinVelocidadNoHayParrilla`.
- [x] **T-145** Carrera nueva al volver a formarse la parrilla, y borrado al reiniciar la sala.
  *Cubre:* RF-5, RF-30. *Hecho cuando:* pasan `otraParrillaEsUnaCarreraNueva` y `reiniciarLaSalaBorraLaLargada`, y un cambio de emisor conserva los puestos.
- [ ] **T-146** Pasos por boxes y cantidad de paradas, con el campo `paradas`.
  *Cubre:* RF-6, RF-7, RF-8, RF-31. *Hecho cuando:* pasan `cuentaLaParadaAlSalir`, `unDriveThroughNoCuenta`, `boxesSinDatoNoTerminaElPaso`, `salirDeBoxesEnLaLargadaNoCuenta`, `desconectarseEnBoxesDescartaElPaso`, `sinLargadaNiParadasEsSinDato` y `laBajaDeVueltasBorraParadasYMaxima`.
- [ ] **T-147** Tiempo de la última parada y vueltas desde entonces, con `tiempoParada` y `vueltasDesdeParada`.
  *Cubre:* RF-9 a RF-12. *Hecho cuando:* pasan `mideDesdeLaEntradaHastaLaSalida`, `masDe5SegundosSinDatosDejaElTiempoSinDato`, `sinVerLaEntradaNoHayTiempo` y `cuentaVueltasDesdeLaSalida`.
- [ ] **T-148** Posible incidente, con el campo `incidente`.
  *Cubre:* RF-15 a RF-19. *Hecho cuando:* pasan `avisaALos5SegundosExactos`, `sinLargadaVistaExigeHaberseMovido`, `avisaDelQueNoLargo`, `seQuitaAlMoverseEntrarABoxesODesconectarse`, `masDe1500MsSinDatosEmpiezaDeCero`, `enPracticaNoAvisa` y uno de que un auto `viejo` no lleva aviso.
- [ ] **T-149** `spline` en la foto y contrato completo.
  *Cubre:* RF-22, RNF-4, RNF-5, C5, C8. *Hecho cuando:* `FotoTest.llevaLosDatosDeCarrera` comprueba los siete campos y `EstadoSalaTest`, el JSON con sus nombres y sin la clave.

## Frontend

- [ ] **T-150** Tipos nuevos en `estado-sala.ts`, `formatearGanadas` y posiciones ganadas junto a la posición.
  *Cubre:* RF-1 a RF-4. *Hecho cuando:* `formatos.spec.ts` prueba `▲2`, `▼1`, `=` y `—`, y `tabla.spec.ts`, que se ven en carrera y no en práctica.
- [ ] **T-151** Columna «Paradas», última y solo en carrera, también en la disposición de celular.
  *Cubre:* RF-6, RF-8. *Hecho cuando:* `tabla.spec.ts` prueba el número, el 0, `—` y que en práctica no hay columna, y `estilos.spec.ts` sigue en verde.
- [ ] **T-152** «Posible incidente» en el estado del auto.
  *Cubre:* RF-15, RF-17, RF-19. *Hecho cuando:* `tabla.spec.ts` prueba la marca con el texto, que se quita con la foto siguiente y que sin conexión no se muestra.
- [ ] **T-153** Evento de posible incidente en el feed.
  *Cubre:* RF-20. *Hecho cuando:* `eventos.spec.ts` prueba que sale una sola vez al empezar y nunca en la primera foto, y `feed.spec.ts`, su texto y el resaltado del seguido.
- [ ] **T-154** Velocidad máxima, última parada y vueltas desde entonces en el panel.
  *Cubre:* RF-9, RF-11 a RF-14. *Hecho cuando:* `panel-piloto.spec.ts` prueba los tres datos en carrera, solo la velocidad en práctica y `—` en cada uno.
- [ ] **T-155** `barra-pista`: qué autos van, dónde y en qué orden se superponen.
  *Cubre:* RF-21 a RF-25, RF-29. *Hecho cuando:* `barra-pista.spec.ts` prueba el lugar con `spline` 0, 0,5 y 1; que faltan los que están en boxes, desconectados o sin `spline`; el orden con el seguido arriba y su `★`; y la barra vacía.
- [ ] **T-156** La barra en la pantalla: toque, aviso de incidente y atenuado.
  *Cubre:* RF-26, RF-27, RF-28, RNF-6. *Hecho cuando:* los tests abren el panel al tocar un auto, ven `⚠` en el incidente y la barra atenuada con la sala sin datos y sin conexión, y pasa `textos.spec.ts`.

## Simulador

- [ ] **T-157** Opción `--carrera` en `correr_app.py` y `fake_ac/ac.py`.
  *Cubre:* C12, plan D46. *Hecho cuando:* un test comprueba que el simulador da parrilla detenida 8 s, una parada con detención, un drive-through y un auto detenido en pista; sin la opción se comporta igual que antes; y `listener.py` con `correr_app.py --carrera` termina sin paquetes inválidos.

## Documentos y comprobación

- [ ] **T-158** Volcar los campos en el contrato de la spec general, las piezas en el plan maestro (RB-24 a RB-26, `DatosCarrera`, `barra-pista` y modelo de datos) y `--carrera` en `CLAUDE.md`.
  *Cubre:* C3. *Hecho cuando:* los siete campos están en «Contrato hacia el navegador» y cada pieza nueva tiene su fila.
- [ ] **T-159** Prueba de punta a punta con el simulador y `--carrera`.
  *Cubre:* RNF-1, RNF-2, RNF-7. *Hecho cuando:* en Chrome se ven las posiciones ganadas, las paradas, el incidente, su evento y la barra, en menos de 1 s; a 360, 600, 1000 y 1280 px no hay scroll horizontal con 20 autos y el panel abierto y cerrado; y `pom.xml` y `package.json` no suman dependencias.
- [ ] **T-160** Prueba en una carrera real de AC, desde la parrilla (la hace el usuario).
  *Cubre:* RF-1, RF-7, RF-9, RF-13, RF-15, RF-21, RNF-3. *Hecho cuando:* los puestos de largada, una parada, un drive-through, un auto detenido y la barra coinciden con lo que pasó en pista, y el tiempo en boxes difiere 1 s como máximo.
