import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';

import { AutoEstado, EstadoSala } from './estado-sala';
import { BarraOpciones } from './barra-opciones';
import { BarraPista } from './barra-pista';
import { CARRERA } from './eventos';
import { formatearGanadas, formatearGap, formatearTiempo } from './formatos';
import { Feed } from './feed';
import { FranjaSeguido } from './franja-seguido';
import { MarcaVuelta } from './marcas-vuelta';
import { Descarga } from './descarga';
import { PanelPiloto } from './panel-piloto';
import { ServicioPreferencias } from './preferencias';
import { ServicioSala } from './servicio-sala';
import { ServicioSeguimiento } from './servicio-seguimiento';
import { textos } from './textos';

const CODIGO = /^[0-9a-f]{16}$/;

/** La única pantalla: la sala de `/s/{código}`. Cualquier otra URL llega sin un código válido. */
@Component({
  selector: 'app-pantalla-sala',
  imports: [BarraOpciones, BarraPista, Descarga, Feed, FranjaSeguido, MarcaVuelta, PanelPiloto],
  providers: [ServicioSala, ServicioSeguimiento],
  templateUrl: './pantalla-sala.html',
  styleUrls: ['./pantalla-sala.css', './pantalla-compacta.css'],
})
export class PantallaSala {
  readonly codigo = input<string>();
  /** De `?piloto=N`: el auto que se sigue. */
  readonly piloto = input<unknown>();
  protected readonly codigoValido = computed(() => CODIGO.test(this.codigo() ?? ''));
  protected readonly servicio = inject(ServicioSala);
  protected readonly seguimiento = inject(ServicioSeguimiento);
  protected get textos() {
    return textos();
  }
  private readonly preferencias = inject(ServicioPreferencias);
  protected readonly tiempo = formatearTiempo;
  protected readonly gap = formatearGap;
  protected readonly ganadas = formatearGanadas;

  /** La foto de una sala que existe; null mientras carga o con la sala inactiva. */
  /** El link tiene un código que puede ser de una sala. */
  protected readonly haySala = computed(
    () => this.codigoValido() && this.servicio.problema() !== 'link_invalido',
  );

  protected readonly compacta = computed(() => this.preferencias.vista() === 'compacta');

  protected readonly abierta = computed<EstadoSala | null>(() => {
    const foto = this.servicio.foto();
    return foto && foto.estado !== 'inactiva' ? foto : null;
  });

  protected readonly enCarrera = computed(() => this.abierta()?.tipo === CARRERA);

  /** Lo que se ve está pasando ahora. */
  protected readonly enVivo = computed(
    () => this.abierta()?.estado === 'activa' && this.servicio.problema() !== 'sin_conexion',
  );

  protected readonly filas = computed(() =>
    [...(this.abierta()?.autos ?? [])].sort((a, b) => a.posicion - b.posicion),
  );

  /** Lo que se mira en el panel y cómo estaba la sala al abrirlo; null si está cerrado. */
  private readonly abierto = signal<{ i: number; piloto: string; reinicios: number } | null>(null);

  /** La fila del panel; null si está cerrado o lo que se abrió ya no es lo mismo. */
  protected readonly filaAbierta = computed(() => {
    const abierto = this.abierto();
    const sala = this.abierta();
    if (!abierto || !sala || this.servicio.problema() === 'sala_llena') {
      return null;
    }
    const fila = this.filas().find((fila) => fila.i === abierto.i);
    return sala.reinicios === abierto.reinicios && fila?.piloto === abierto.piloto ? fila : null;
  });

  constructor() {
    // Lo que se cerró solo queda cerrado, aunque la sala vuelva a verse como antes.
    effect(() => {
      if (!this.filaAbierta()) {
        this.abierto.set(null);
      }
    });
    effect(() => {
      const piloto = this.piloto();
      // Solo manda un cambio de la dirección: al tocar «Seguir», la vieja no tiene que deshacerlo.
      untracked(() => this.seguimiento.fijar(piloto));
    });
    effect(() => {
      if (this.codigoValido()) {
        this.servicio.abrir(this.codigo()!);
      }
    });
  }

  protected abrir(fila: AutoEstado): void {
    this.abierto.set({ i: fila.i, piloto: fila.piloto, reinicios: this.abierta()!.reinicios });
  }

  protected cerrar(): void {
    this.abierto.set(null);
  }

  protected estadoDeLaSala(sala: EstadoSala): string {
    if (sala.estado === 'sin_datos') {
      return textos().sinDatos(Math.floor((sala.sinDatosMs ?? 0) / 1000));
    }
    return sala.estado === 'activa' ? textos().activa : textos().finalizada;
  }
}
