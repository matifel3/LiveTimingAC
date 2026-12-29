import { Component, computed, inject } from '@angular/core';

import { Evento } from './eventos';
import { formatearHora, formatearTiempo } from './formatos';
import { ServicioSeguimiento } from './servicio-seguimiento';
import { TEXTOS } from './textos';

/** Los eventos de la sala, del más nuevo al más viejo. */
@Component({
  selector: 'app-feed',
  templateUrl: './feed.html',
  styleUrl: './feed.css',
})
export class Feed {
  private readonly seguimiento = inject(ServicioSeguimiento);

  protected readonly textos = TEXTOS;
  protected readonly lineas = computed(() => {
    const seguido = this.seguimiento.seguido();
    const nombre = this.seguimiento.nombre();
    return this.seguimiento.eventos().map((evento) => ({
      evento,
      hora: formatearHora(evento.hora),
      que: this.que(evento),
      // El mismo auto pudo tener antes a otro piloto.
      delSeguido: evento.i === seguido && evento.piloto === nombre,
    }));
  });

  private que({ tipo, tiempo, posicion }: Evento): string {
    switch (tipo) {
      case 'mejor_sala':
      case 'mejor_personal':
        return TEXTOS.feed[tipo](formatearTiempo(tiempo!));
      case 'gana':
      case 'pierde':
        return TEXTOS.feed[tipo](posicion!);
      default:
        return TEXTOS.feed[tipo];
    }
  }
}
