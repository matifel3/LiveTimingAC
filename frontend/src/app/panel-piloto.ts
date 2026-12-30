import { Component, computed, effect, inject, input, output, signal, untracked } from '@angular/core';

import { AutoEstado, EstadoSala } from './estado-sala';
import { CARRERA } from './eventos';
import { formatearCambio, formatearTiempo } from './formatos';
import { FranjaSeguido } from './franja-seguido';
import { GraficoRitmo } from './grafico-ritmo';
import { ServicioSeguimiento } from './servicio-seguimiento';
import { ServicioVueltas } from './servicio-vueltas';
import { textos } from './textos';

/** El detalle de un piloto: su mediana de referencia y sus vueltas, de la más nueva a la más vieja. */
@Component({
  selector: 'app-panel-piloto',
  imports: [FranjaSeguido, GraficoRitmo],
  providers: [ServicioVueltas],
  templateUrl: './panel-piloto.html',
  styleUrl: './panel-piloto.css',
})
export class PanelPiloto {
  readonly codigo = input.required<string>();
  /** La fila de la tabla que se está mirando. */
  readonly fila = input.required<AutoEstado>();
  /** Todas las filas de la tabla, para elegir con quién comparar. */
  readonly filas = input.required<AutoEstado[]>();
  /** Para repetir la franja del seguido, que a pantalla completa queda tapada. */
  readonly sala = input.required<EstadoSala>();
  /** El estado de la sala y el corte: a pantalla completa, el panel tapa los de la tabla. */
  readonly estadoSala = input.required<string>();
  readonly sinConexion = input.required<boolean>();
  readonly cerrar = output<void>();

  protected readonly servicio = inject(ServicioVueltas);
  private readonly seguimiento = inject(ServicioSeguimiento);
  protected readonly seguido = computed(() => this.seguimiento.seguido() === this.fila().i);
  protected get textos() {
    return textos();
  }
  protected readonly tiempo = formatearTiempo;

  /** La máxima de la sesión y, en carrera, la última parada. */
  protected readonly datos = computed(() => {
    const { velMaxima, tiempoParada, vueltasDesdeParada } = this.fila();
    const { panel, sinDato } = textos();
    const maxima = [panel.velMaxima, velMaxima === null ? sinDato : panel.kmh(velMaxima)];
    if (this.sala().tipo !== CARRERA) {
      return [maxima];
    }
    const parada = tiempoParada === null ? sinDato : panel.segundos(formatearCambio(tiempoParada));
    return [
      maxima,
      [panel.ultimaParada, parada],
      [panel.vueltasDesdeParada, vueltasDesdeParada ?? sinDato],
    ];
  });

  /** Sin entrada en la respuesta, el auto no tiene vueltas guardadas. */
  private readonly historial = computed(() =>
    this.servicio.datos()?.autos.find((auto) => auto.i === this.fila().i),
  );
  protected readonly mediana = computed(() => this.historial()?.mediana ?? null);
  private readonly elegido = signal<{ i: number; piloto: string } | null>(null);
  /** El elegido ya llegó a tener vueltas: si se queda sin ninguna, es que se borró su historial. */
  private conVueltas = false;

  protected readonly otros = computed(() => this.filas().filter((f) => f.i !== this.fila().i));
  /** La fila con la que se compara; null si no hay, o si ya no es la que se eligió. */
  protected readonly comparada = computed(() => {
    const elegido = this.elegido();
    const fila = this.otros().find((f) => f.i === elegido?.i);
    return fila && fila.piloto === elegido!.piloto ? fila : null;
  });
  private readonly historialComparado = computed(() =>
    this.servicio.datos()?.autos.find((auto) => auto.i === this.comparada()?.i),
  );

  protected readonly series = computed(() => {
    const propia = { nombre: this.fila().piloto, vueltas: this.historial()?.vueltas ?? [] };
    const comparada = this.comparada();
    return comparada
      ? [propia, { nombre: comparada.piloto, vueltas: this.historialComparado()?.vueltas ?? [] }]
      : [propia];
  });
  protected readonly vueltas = computed(() => [...(this.historial()?.vueltas ?? [])].reverse());

  constructor() {
    effect(() => {
      const codigo = this.codigo();
      const { i, versionVueltas } = this.fila();
      const versiones = { [i]: versionVueltas };
      const comparada = this.comparada();
      if (comparada) {
        versiones[comparada.i] = comparada.versionVueltas;
      }
      // El servicio lee sus propias señales: no tienen que volver a disparar este efecto.
      untracked(() => this.servicio.seguir(codigo, versiones));
    });
    // Una comparación que dejó de valer no vuelve sola.
    effect(() => {
      const historial = this.historialComparado();
      const hayVueltas = !!historial?.vueltas.length;
      const borrado = this.conVueltas && this.servicio.datos() !== null && !hayVueltas;
      if (this.elegido() && (!this.comparada() || borrado)) {
        this.quitar();
      } else {
        // Solo cuenta la copia al día: una vieja puede tener vueltas que ya se borraron.
        this.conVueltas ||= hayVueltas && historial!.version === this.comparada()?.versionVueltas;
      }
    });
  }

  protected alternarSeguir(): void {
    if (this.seguido()) {
      this.seguimiento.soltar();
    } else {
      this.seguimiento.seguir(this.fila().i);
    }
  }

  protected comparar(valor: string): void {
    this.quitar();
    const fila = this.otros().find((f) => String(f.i) === valor);
    if (fila) {
      this.elegido.set({ i: fila.i, piloto: fila.piloto });
    }
  }

  private quitar(): void {
    this.conVueltas = false;
    this.elegido.set(null);
  }
}
