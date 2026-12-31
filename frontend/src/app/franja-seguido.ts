import { Component, DestroyRef, computed, inject, input, signal } from '@angular/core';

import { EstadoSala } from './estado-sala';
import { CARRERA } from './eventos';
import { formatearCambio } from './formatos';
import { ServicioSeguimiento } from './servicio-seguimiento';
import { Lado, tendencia, vecinos } from './tendencia';
import { textos } from './textos';

const LADOS: Lado[] = ['adelante', 'atras'];

/** El piloto que se sigue: nombre, posición y, en carrera, si se acercan o se alejan sus vecinos. */
@Component({
  selector: 'app-franja-seguido',
  templateUrl: './franja-seguido.html',
  styleUrl: './franja-seguido.css',
})
export class FranjaSeguido {
  readonly sala = input.required<EstadoSala>();
  readonly sinConexion = input.required<boolean>();

  protected readonly seguimiento = inject(ServicioSeguimiento);
  protected get textos() {
    return textos();
  }
  /** Avanza cada segundo, para que la tendencia venza aunque no llegue ninguna foto (RF-11). */
  private readonly reloj = signal(0);

  protected readonly quien = computed(() => {
    const i = this.seguimiento.seguido();
    const nombre = this.seguimiento.nombre();
    if (i === null) {
      return null;
    }
    if (!nombre) {
      return textos().seguido.esperando(i);
    }
    const fila = this.sala().autos.find((auto) => auto.i === i);
    return `${nombre} · ${fila ? textos().seguido.puesto(fila.posicion) : textos().sinDato}`;
  });

  /** Solo en carrera y de los lados donde hay alguien (RF-12). */
  protected readonly lados = computed(() => {
    this.reloj();
    const i = this.seguimiento.seguido();
    const { autos, tipo } = this.sala();
    if (i === null || tipo !== CARRERA) {
      return [];
    }
    const hay = vecinos(autos, i);
    return LADOS.filter((lado) => hay[lado]).map(
      (lado) => `${textos().seguido.lados[lado]}: ${this.textoDe(lado)}`,
    );
  });

  constructor() {
    const reloj = setInterval(() => this.reloj.update((n) => n + 1), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(reloj));
  }

  private textoDe(lado: Lado): string {
    const enVivo = this.sala().estado === 'activa' && !this.sinConexion();
    const actual = enVivo ? tendencia(this.seguimiento.muestras(), lado, Date.now()) : null;
    return actual ? textos().seguido[actual.sentido](formatearCambio(actual.cambio)) : textos().sinDato;
  }
}
