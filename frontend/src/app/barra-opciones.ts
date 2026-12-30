import { Component, inject } from '@angular/core';

import { ServicioPreferencias } from './preferencias';
import { TEXTOS } from './textos';

/** Cómo se ve la página y cómo pasarla a otro dispositivo. */
@Component({
  selector: 'app-barra-opciones',
  templateUrl: './barra-opciones.html',
  styleUrl: './barra-opciones.css',
})
export class BarraOpciones {
  protected readonly preferencias = inject(ServicioPreferencias);
  protected readonly textos = TEXTOS;

  protected alternarTema(): void {
    this.preferencias.elegir('tema', this.preferencias.tema() === 'oscuro' ? 'claro' : 'oscuro');
  }
}
