import { Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';

import { EstadoSala } from './estado-sala';
import { CARRERA, Evento, detectarEventos } from './eventos';
import { MensajeSala, ServicioSala } from './servicio-sala';
import { Muestra, VENTANA_MS, vecinos } from './tendencia';

const MAXIMO_EVENTOS = 50;
/** El backend borra una sala después de este tiempo sin paquetes (RB-17). */
const VIDA_SIN_DATOS_MS = 600_000;
/** La sala admite 64 autos, del 0 al 63. */
const MAXIMO_AUTO = 63;

/** El auto que pide `?piloto=N`; null si no es un entero de 0 a 63 (RF-4). */
export function leerPiloto(valor: unknown): number | null {
  const i = typeof valor === 'string' && /^\d{1,2}$/.test(valor) ? Number(valor) : null;
  return i !== null && i <= MAXIMO_AUTO ? i : null;
}

/** El auto que se sigue y los eventos de la sala. Nada se guarda: el seguido viaja en la dirección. */
@Injectable()
export class ServicioSeguimiento {
  private readonly router = inject(Router);
  /** La última foto de la sala; null si todavía no se mostró. */
  private anterior: EstadoSala | null = null;
  /** Cuándo llegó `anterior`. */
  private instanteAnterior = 0;
  /** Si hubo un corte después de `anterior`: con la siguiente foto no se compara (RF-22). */
  private cortada = false;

  /** El `i` del auto; null si no se sigue a ninguno. */
  readonly seguido = signal<number | null>(null);
  /** El último nombre que tuvo; null si todavía no apareció. */
  readonly nombre = signal<string | null>(null);
  /** Del más nuevo al más viejo. */
  readonly eventos = signal<Evento[]>([]);
  /** Las diferencias del seguido con sus vecinos, de la más vieja a la más nueva. */
  readonly muestras = signal<Muestra[]>([]);

  constructor() {
    inject(ServicioSala)
      .mensajes.pipe(takeUntilDestroyed())
      .subscribe((mensaje) => this.recibir(mensaje));
  }

  /** Lo que dice la dirección al abrir la página o al cambiar. */
  fijar(valor: unknown): void {
    this.poner(leerPiloto(valor));
  }

  seguir(i: number): void {
    this.poner(i);
    this.navegar(i);
  }

  soltar(): void {
    if (this.seguido() !== null) {
      this.poner(null);
      this.navegar(null);
    }
  }

  private poner(i: number | null): void {
    if (i === this.seguido()) {
      return;
    }
    this.seguido.set(i);
    this.nombre.set(this.nombreEn(this.anterior));
    this.muestras.set([]);
  }

  /** Sin sumar una entrada al historial: «Atrás» no recorre cada cambio. */
  private navegar(piloto: number | null): void {
    void this.router.navigate([], {
      queryParams: { piloto },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  /** El nombre del seguido en esa foto; null si no está o está vacío, que no cuenta como cambio (RF-5). */
  private nombreEn(foto: EstadoSala | null): string | null {
    return foto?.autos.find((auto) => auto.i === this.seguido())?.piloto || null;
  }

  private recibir(mensaje: MensajeSala): void {
    if (mensaje === 'corte') {
      this.cortada = true;
      this.muestras.set([]);
    } else if (mensaje.estado === 'inactiva') {
      // Si nunca se mostró, se sigue esperando al auto de la dirección (RF-3).
      if (this.anterior) {
        this.empezarDeNuevo();
      }
    } else {
      this.recibirFoto(mensaje);
    }
  }

  private recibirFoto(foto: EstadoSala): void {
    const hoy = new Date();
    if (this.anterior && this.esOtraSala(this.anterior, foto, hoy.getTime())) {
      this.empezarDeNuevo();
    }
    const nombre = this.nombreEn(foto);
    if (nombre && this.nombre() && nombre !== this.nombre()) {
      this.soltar();
    } else if (nombre) {
      this.nombre.set(nombre);
    }
    if (this.anterior && !this.cortada) {
      const nuevos = detectarEventos(this.anterior, foto, this.seguido(), hoy);
      if (nuevos.length) {
        this.eventos.update((eventos) => [...nuevos, ...eventos].slice(0, MAXIMO_EVENTOS));
      }
    }
    this.anterior = foto;
    this.instanteAnterior = hoy.getTime();
    this.cortada = false;
    this.muestrear(foto, hoy.getTime());
  }

  /**
   * Si se reinició, o si pasó tanto tiempo que pudo borrarse y crearse otra con el mismo código, que
   * también arranca con `reinicios` en 0. No depende del corte: al despertar, la foto puede ganarle.
   */
  private esOtraSala(anterior: EstadoSala, foto: EstadoSala, hoy: number): boolean {
    const sinDatos = (anterior.sinDatosMs ?? 0) + hoy - this.instanteAnterior;
    return foto.reinicios !== anterior.reinicios || sinDatos >= VIDA_SIN_DATOS_MS;
  }

  private empezarDeNuevo(): void {
    this.soltar();
    this.eventos.set([]);
    this.muestras.set([]);
    this.anterior = null;
  }

  private muestrear(foto: EstadoSala, instante: number): void {
    const i = this.seguido();
    if (i === null || foto.estado !== 'activa' || foto.tipo !== CARRERA) {
      this.muestras.set([]);
      return;
    }
    const muestras = [...this.muestras(), { instante, ...vecinos(foto.autos, i) }];
    // Alcanza con las de la ventana y la última de antes, que es contra la que se compara.
    const viejas = muestras.filter((m) => m.instante <= instante - VENTANA_MS).length;
    this.muestras.set(muestras.slice(Math.max(0, viejas - 1)));
  }
}
