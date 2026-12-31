import {
  Component,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

import { VENTANA } from './preferencias';
import { dibujarQr, linkDeLaVista } from './qr';
import { ServicioSeguimiento } from './servicio-seguimiento';
import { textos } from './textos';

/** El diálogo para abrir esta vista en otro dispositivo: QR, link y copiar. */
@Component({
  selector: 'app-compartir',
  templateUrl: './compartir.html',
  styleUrl: './compartir.css',
})
export class Compartir {
  readonly codigo = input.required<string>();
  readonly cerrar = output<void>();

  private readonly ventana = inject(VENTANA);
  private readonly seguimiento = inject(ServicioSeguimiento);
  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  protected get textos() {
    return textos();
  }

  protected readonly link = computed(() =>
    linkDeLaVista(this.ventana.location.origin, this.codigo(), this.seguimiento.seguido()),
  );
  protected readonly qr = computed(() => dibujarQr(this.link()));
  /** Cómo salió la última copia; null si todavía no se intentó con este link. */
  private readonly copiado = signal<{ link: string; bien: boolean } | null>(null);
  protected readonly resultado = computed(() => {
    const copiado = this.copiado();
    if (copiado?.link !== this.link()) {
      return '';
    }
    return copiado.bien ? textos().compartir.copiado : textos().compartir.sinCopiar;
  });

  constructor() {
    // Modal: el foco queda adentro y Escape lo cierra (RF-14).
    afterNextRender(() => this.dialogo().nativeElement.showModal());
  }

  protected async copiar(): Promise<void> {
    const link = this.link();
    let bien = true;
    try {
      // Sin `https` (salvo en localhost) el navegador no tiene portapapeles.
      await this.ventana.navigator.clipboard.writeText(link);
    } catch {
      bien = false;
    }
    this.copiado.set({ link, bien });
  }

  /** Cerrar el diálogo devuelve el foco al botón que lo abrió; `close` avisa después. */
  protected pedirCierre(): void {
    this.dialogo().nativeElement.close();
  }
}
