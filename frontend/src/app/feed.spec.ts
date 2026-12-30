import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Evento } from './eventos';
import { Feed } from './feed';
import { ServicioSeguimiento } from './servicio-seguimiento';
import { TEXTOS } from './textos';

const evento = (cambios: Partial<Evento> = {}): Evento => ({
  tipo: 'boxes',
  i: 0,
  piloto: 'Ana',
  hora: new Date(2026, 11, 24, 14, 3, 22),
  ...cambios,
});

describe('feed', () => {
  function mostrar(eventos: Evento[], seguido: number | null = null, nombre: string | null = null) {
    const seguimiento = {
      eventos: signal(eventos),
      seguido: signal(seguido),
      nombre: signal(nombre),
    };
    TestBed.configureTestingModule({
      providers: [{ provide: ServicioSeguimiento, useValue: seguimiento }],
    });
    const fixture = TestBed.createComponent(Feed);
    fixture.detectChanges();
    const texto = (selector: string) =>
      [...(fixture.nativeElement as HTMLElement).querySelectorAll(selector)].map((e) =>
        e.textContent!.replace(/\s+/g, ' ').trim(),
      );
    return { fixture, seguimiento, texto };
  }

  it('sin eventos lo dice', () => {
    const { texto } = mostrar([]);

    expect(texto('h2')).toEqual([TEXTOS.feed.titulo]);
    expect(texto('.sin-eventos')).toEqual(['sin eventos todavía']);
    expect(texto('li')).toEqual([]);
  });

  it.each<[Partial<Evento>, string]>([
    [{ tipo: 'mejor_sala', tiempo: 83456 }, 'mejor vuelta de la sala 1:23.456'],
    [{ tipo: 'mejor_personal', tiempo: 84000 }, 'mejoró su vuelta 1:24.000'],
    [{ tipo: 'boxes' }, 'entra a boxes'],
    [{ tipo: 'desconexion' }, 'se desconectó'],
    [{ tipo: 'incidente' }, 'posible incidente'],
    [{ tipo: 'gana', posicion: 3 }, 'pasa al 3.º'],
    [{ tipo: 'pierde', posicion: 4 }, 'cae al 4.º'],
  ])('%j dice la hora, el piloto y «%s»', (cambios, que) => {
    const { texto } = mostrar([evento(cambios)]);

    expect(texto('li')).toEqual([`14:03:22 · Ana · ${que}`]);
    expect(texto('.sin-eventos')).toEqual([]);
  });

  it('respeta el orden, del más nuevo al más viejo, y suma los que llegan arriba', () => {
    const viejos = [evento({ piloto: 'Beto' }), evento({ piloto: 'Ana' })];
    const { seguimiento, fixture, texto } = mostrar(viejos);

    seguimiento.eventos.set([evento({ piloto: 'Carla' }), ...viejos]);
    fixture.detectChanges();

    expect(texto('li .piloto')).toEqual(['Carla', 'Beto', 'Ana']);
  });

  it('los del seguido llevan ★, pero no los de otro piloto que usó ese auto', () => {
    const { texto } = mostrar(
      [evento({ i: 1, piloto: 'Beto' }), evento(), evento({ i: 1, piloto: 'Dani' })],
      1,
      'Beto',
    );

    expect(texto('li.del-seguido')).toEqual(['14:03:22 · ★ Beto · entra a boxes']);
    expect(texto('li').filter((t) => t.includes('★')).length).toBe(1);
  });
});
