import { Component, DestroyRef, inject, input, signal } from '@angular/core';

import { Compartir } from './compartir';
import { ServicioPreferencias, VENTANA } from './preferencias';
import { textos } from './textos';

/** Cómo se ve la página y cómo pasarla a otro dispositivo. */
@Component({
  selector: 'app-barra-opciones',
  imports: [Compartir],
  templateUrl: './barra-opciones.html',
  styleUrl: './barra-opciones.css',
})
export class BarraOpciones {
  /** Con un link inválido no hay sala que ver ni que compartir. */
  readonly haySala = input.required<boolean>();
  /** El de la dirección; solo se usa para compartir. */
  readonly codigo = input<string>();
  protected readonly compartiendo = signal(false);
  protected readonly preferencias = inject(ServicioPreferencias);
  protected get textos() {
    return textos();
  }

  private readonly documento = inject(VENTANA).document;
  /** Hay navegadores, como el del iPhone, que no dejan poner una página entera. */
  protected readonly hayPantallaCompleta = !!this.documento.fullscreenEnabled;
  protected readonly enPantallaCompleta = signal(!!this.documento.fullscreenElement);

  constructor() {
    // También se sale con Escape o con un gesto del sistema (RF-9).
    const alCambiar = () => this.enPantallaCompleta.set(!!this.documento.fullscreenElement);
    this.documento.addEventListener('fullscreenchange', alCambiar);
    inject(DestroyRef).onDestroy(() =>
      this.documento.removeEventListener('fullscreenchange', alCambiar),
    );
  }

  protected alternarPantallaCompleta(): void {
    const pedido = this.documento.fullscreenElement
      ? this.documento.exitFullscreen()
      : this.documento.documentElement.requestFullscreen();
    // Si el navegador lo rechaza, todo queda como estaba.
    pedido.catch(() => {});
  }

  protected alternarIdioma(): void {
    this.preferencias.elegir('idioma', this.preferencias.idioma() === 'es' ? 'en' : 'es');
  }

  protected alternarVista(): void {
    this.preferencias.elegir('vista', this.preferencias.vista() === 'normal' ? 'compacta' : 'normal');
  }

  protected alternarTema(): void {
    this.preferencias.elegir('tema', this.preferencias.tema() === 'oscuro' ? 'claro' : 'oscuro');
  }
}
