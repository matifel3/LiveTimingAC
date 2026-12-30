import { Component, inject, input } from '@angular/core';

import { ServicioPreferencias } from './preferencias';
import { textos } from './textos';

/** Cómo se ve la página y cómo pasarla a otro dispositivo. */
@Component({
  selector: 'app-barra-opciones',
  templateUrl: './barra-opciones.html',
  styleUrl: './barra-opciones.css',
})
export class BarraOpciones {
  /** Con un link inválido no hay sala que ver ni que compartir. */
  readonly haySala = input.required<boolean>();
  protected readonly preferencias = inject(ServicioPreferencias);
  protected get textos() {
    return textos();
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
