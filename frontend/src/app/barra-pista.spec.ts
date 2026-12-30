import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { BarraPista } from './barra-pista';
import { AutoEstado } from './estado-sala';
import { auto } from './pantalla-falsa';
import { ServicioSeguimiento } from './servicio-seguimiento';

describe('barra-pista', () => {
  function mostrar(filas: AutoEstado[], seguido: number | null = null, enVivo = true) {
    TestBed.configureTestingModule({
      providers: [{ provide: ServicioSeguimiento, useValue: { seguido: signal(seguido) } }],
    });
    const fixture = TestBed.createComponent(BarraPista);
    fixture.componentRef.setInput('filas', filas);
    fixture.componentRef.setInput('enVivo', enVivo);
    fixture.detectChanges();
    const dom = fixture.nativeElement as HTMLElement;
    const botones = [...dom.querySelectorAll('button')];
    const marcas = botones.map((b) => b.textContent!.replace(/\s+/g, ' ').trim());
    return { dom, fixture, botones, marcas };
  }

  const tres = [
    auto({ i: 0, posicion: 1, spline: 0.5 }),
    auto({ i: 1, posicion: 2, spline: 0 }),
    auto({ i: 2, posicion: 3, spline: 1 }),
  ];

  it('ubica a cada auto según lo que lleva recorrido', () => {
    const { botones } = mostrar(tres);

    expect(botones.map((b) => b.style.getPropertyValue('--recorrido'))).toEqual(['1', '0', '0.5']);
  });

  it('muestra solo a los que están en pista y tienen ubicación', () => {
    const { marcas } = mostrar([
      auto({ i: 0, posicion: 1 }),
      auto({ i: 1, posicion: 2, estado: 'boxes' }),
      auto({ i: 2, posicion: 3, estado: 'desconectado' }),
      auto({ i: 3, posicion: 4, spline: null }),
    ]);

    expect(marcas).toEqual(['1']);
  });

  it('el mejor ubicado queda arriba', () => {
    expect(mostrar(tres).marcas).toEqual(['3', '2', '1']);
  });

  it('el seguido queda arriba de todos, con su marca', () => {
    const { marcas, botones } = mostrar(tres, 2);

    expect(marcas).toEqual(['2', '1', '★ 3']);
    expect(botones.map((b) => b.classList.contains('seguido'))).toEqual([false, false, true]);
  });

  it('marca el posible incidente, salvo que no sea de ahora', () => {
    const parado = [auto({ incidente: true })];

    const { marcas, dom } = mostrar(parado);

    expect(marcas).toEqual(['1 ⚠\uFE0E']);
    expect(dom.querySelector('.apagada')).toBeNull();
  });

  it('atenuada conserva la última ubicación y no marca incidentes', () => {
    const { marcas, dom } = mostrar([auto({ incidente: true })], null, false);

    expect(marcas).toEqual(['1']);
    expect(dom.querySelector('.apagada')).not.toBeNull();
  });

  it('sin autos queda la barra vacía', () => {
    const { dom, botones } = mostrar([]);

    expect(dom.querySelector('.pista')).not.toBeNull();
    expect(botones).toEqual([]);
  });
});
