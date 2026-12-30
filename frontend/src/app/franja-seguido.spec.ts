import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AutoEstado, EstadoSala } from './estado-sala';
import { FranjaSeguido } from './franja-seguido';
import { auto, sala } from './pantalla-falsa';
import { ServicioSeguimiento } from './servicio-seguimiento';
import { Muestra } from './tendencia';
import { TEXTOS } from './textos';

const HOY = 1_000_000;

describe('franja-seguido', () => {
  beforeEach(() => vi.useFakeTimers({ now: HOY }));
  afterEach(() => vi.useRealTimers());

  const ana = (cambios: Partial<AutoEstado> = {}) =>
    auto({ i: 0, posicion: 1, piloto: 'Ana', ...cambios });
  const beto = (cambios: Partial<AutoEstado> = {}) =>
    auto({ i: 1, posicion: 2, piloto: 'Beto', intervalo: 1600, ...cambios });
  const carla = auto({ i: 2, posicion: 3, piloto: 'Carla', intervalo: 700 });
  const tres = [ana(), beto(), carla];

  /** Beto se acerca 0,4 s a Ana, y Carla se le aleja 0,3 s. */
  const muestra = (instante: number, adelante: number, atras: number): Muestra => ({
    instante,
    adelante: { quien: '0 Ana', diferencia: adelante },
    atras: { quien: '2 Carla', diferencia: atras },
  });
  const muestras = [muestra(HOY - 10_000, 2000, 400), muestra(HOY, 1600, 700)];

  function mostrar(
    cambios: Partial<EstadoSala> = {},
    { seguido = 1 as number | null, nombre = 'Beto' as string | null, sinConexion = false } = {},
  ) {
    const seguimiento = {
      seguido: signal(seguido),
      nombre: signal(nombre),
      muestras: signal(muestras),
    };
    TestBed.configureTestingModule({
      providers: [{ provide: ServicioSeguimiento, useValue: seguimiento }],
    });
    const fixture = TestBed.createComponent(FranjaSeguido);
    fixture.componentRef.setInput('sala', sala({ autos: tres, ...cambios }));
    fixture.componentRef.setInput('sinConexion', sinConexion);
    fixture.detectChanges();
    const texto = (selector: string) =>
      [...(fixture.nativeElement as HTMLElement).querySelectorAll(selector)].map((e) =>
        e.textContent!.replace(/\s+/g, ' ').trim(),
      );
    return { fixture, seguimiento, texto };
  }

  it('sin seguido no muestra nada', () => {
    const { fixture } = mostrar({}, { seguido: null, nombre: null });

    expect(fixture.nativeElement.textContent.trim()).toBe('');
  });

  it('en carrera muestra nombre, posición y las dos tendencias', () => {
    const { texto } = mostrar();

    expect(texto('.quien')).toEqual(['★ Beto · 2.º']);
    expect(texto('.lado')).toEqual(['Adelante: se acerca 0.4 s', 'Atrás: se aleja 0.3 s']);
  });

  it('dice «estable» sin número', () => {
    const { seguimiento, fixture, texto } = mostrar();
    seguimiento.muestras.set([muestra(HOY - 10_000, 1700, 700), muestra(HOY, 1600, 701)]);
    fixture.detectChanges();

    expect(texto('.lado')).toEqual(['Adelante: estable', 'Atrás: estable']);
  });

  it('un auto que todavía no apareció se espera', () => {
    const { texto } = mostrar({}, { seguido: 7, nombre: null });

    expect(texto('.quien')).toEqual(['★ auto 7, esperando']);
    expect(texto('.lado')).toEqual([]);
  });

  it('si desapareció de la tabla queda su nombre, sin posición', () => {
    const { texto } = mostrar({ autos: [ana()] });

    expect(texto('.quien')).toEqual(['★ Beto · —']);
    expect(texto('.lado')).toEqual([]);
  });

  it('el líder no tiene tendencia adelante, ni el último atrás', () => {
    expect(mostrar({ autos: [beto({ posicion: 1 }), carla] }).texto('.lado')).toEqual([
      'Atrás: se aleja 0.3 s',
    ]);
    TestBed.resetTestingModule();
    expect(mostrar({ autos: [ana(), beto()] }).texto('.lado')).toEqual([
      'Adelante: se acerca 0.4 s',
    ]);
  });

  it.each([0, 1, -1])('con el tipo %i no hay tendencias', (tipo) => {
    const { texto } = mostrar({ tipo });

    expect(texto('.quien')).toEqual(['★ Beto · 2.º']);
    expect(texto('.lado')).toEqual([]);
  });

  it.each<[string, Partial<EstadoSala>, boolean]>([
    ['la sala sin datos', { estado: 'sin_datos' }, false],
    ['la sala finalizada', { estado: 'finalizada' }, false],
    ['sin conexión', {}, true],
  ])('con %s las tendencias son —', (_, cambios, sinConexion) => {
    const { texto } = mostrar(cambios, { sinConexion });

    expect(texto('.lado')).toEqual([`Adelante: ${TEXTOS.sinDato}`, `Atrás: ${TEXTOS.sinDato}`]);
  });

  it('pasa a — sola si dejan de llegar fotos', () => {
    const { fixture, texto } = mostrar();

    vi.advanceTimersByTime(2000);
    fixture.detectChanges();
    expect(texto('.lado')[0]).toBe('Adelante: se acerca 0.4 s');
    vi.advanceTimersByTime(1000);
    fixture.detectChanges();

    expect(texto('.lado')).toEqual([`Adelante: ${TEXTOS.sinDato}`, `Atrás: ${TEXTOS.sinDato}`]);
  });

  it('al sacarla deja de mirar el reloj', () => {
    const { fixture } = mostrar();
    expect(vi.getTimerCount()).toBeGreaterThan(0);

    fixture.destroy();

    expect(vi.getTimerCount()).toBe(0);
  });
});
