import { Component, computed, inject, input, output } from '@angular/core';

import { AutoEstado } from './estado-sala';
import { ServicioSeguimiento } from './servicio-seguimiento';
import { textos } from './textos';

/** La vuelta en una línea, de meta a meta, con cada auto según la parte que lleva recorrida. */
@Component({
  selector: 'app-barra-pista',
  templateUrl: './barra-pista.html',
  styleUrl: './barra-pista.css',
})
export class BarraPista {
  readonly filas = input.required<AutoEstado[]>();
  /** Si no, lo que se ve es lo último que se supo. */
  readonly enVivo = input.required<boolean>();
  readonly abrir = output<AutoEstado>();

  protected readonly seguimiento = inject(ServicioSeguimiento);
  protected get textos() {
    return textos();
  }

  /** Lo último se dibuja arriba: el seguido y, antes, los mejor ubicados. */
  protected readonly autos = computed(() => {
    const seguido = this.seguimiento.seguido();
    return this.filas()
      .filter((fila) => fila.estado === 'en_pista' && fila.spline !== null)
      .sort(
        (a, b) => Number(a.i === seguido) - Number(b.i === seguido) || b.posicion - a.posicion,
      );
  });
}
