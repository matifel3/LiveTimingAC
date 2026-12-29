import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Subject } from 'rxjs';

import { AutoEstado, EstadoSala } from './estado-sala';
import { auto, sala } from './pantalla-falsa';
import { MensajeSala, ServicioSala } from './servicio-sala';
import { ServicioSeguimiento, leerPiloto } from './servicio-seguimiento';

const HOY = new Date(2026, 11, 24, 14, 3, 22);

@Component({ template: '' })
class Vacia {}

describe('leerPiloto', () => {
  it.each([
    ['0', 0],
    ['7', 7],
    ['63', 63],
  ])('%j es el auto %i', (valor, i) => {
    expect(leerPiloto(valor)).toBe(i);
  });

  it.each(['64', '-1', '', ' ', '1.5', '1e1', '0x1', 'abc', '100', undefined, null, ['1', '2']])(
    '%j no es un auto',
    (valor) => {
      expect(leerPiloto(valor)).toBeNull();
    },
  );
});

describe('servicio-seguimiento', () => {
  let mensajes: Subject<MensajeSala>;
  let servicio: ServicioSeguimiento;
  let router: Router;

  beforeEach(async () => {
    vi.useFakeTimers({ now: HOY, toFake: ['Date'] });
    localStorage.clear();
    sessionStorage.clear();
    mensajes = new Subject();
    TestBed.configureTestingModule({
      providers: [
        ServicioSeguimiento,
        { provide: ServicioSala, useValue: { mensajes } },
        provideRouter([{ path: 's/:codigo', component: Vacia }]),
      ],
    });
    router = TestBed.inject(Router);
    await router.navigateByUrl('/s/abc?otro=1');
    servicio = TestBed.inject(ServicioSeguimiento);
  });
  afterEach(() => vi.useRealTimers());

  const ana = (cambios: Partial<AutoEstado> = {}) =>
    auto({ i: 0, posicion: 1, piloto: 'Ana', ...cambios });
  const beto = (cambios: Partial<AutoEstado> = {}) =>
    auto({ i: 1, posicion: 2, piloto: 'Beto', intervalo: 1500, ...cambios });
  const llega = (autos: AutoEstado[], cambios: Partial<EstadoSala> = {}) =>
    mensajes.next(sala({ autos, ...cambios }));
  const avanzar = (ms: number) => vi.setSystemTime(Date.now() + ms);
  /** La dirección cambia en una navegación, que es asincrónica. */
  const direccion = async () => {
    await new Promise((listo) => setTimeout(listo));
    return router.url;
  };
  const tipos = () => servicio.eventos().map((e) => `${e.tipo} ${e.piloto}`);

  describe('dirección', () => {
    it('seguir suma el auto y soltar lo saca, sin tocar lo demás', async () => {
      servicio.seguir(1);
      expect(servicio.seguido()).toBe(1);
      expect(await direccion()).toBe('/s/abc?otro=1&piloto=1');

      servicio.soltar();
      expect(servicio.seguido()).toBeNull();
      expect(await direccion()).toBe('/s/abc?otro=1');
    });

    it('reemplaza la entrada del historial', async () => {
      const navegar = vi.spyOn(router, 'navigate');

      servicio.seguir(1);
      servicio.soltar();

      expect(navegar.mock.calls.map(([, opciones]) => opciones?.replaceUrl)).toEqual([true, true]);
    });

    it('sigue al que dice la dirección, sin volver a navegar', () => {
      const navegar = vi.spyOn(router, 'navigate');

      servicio.fijar('1');
      expect(servicio.seguido()).toBe(1);
      servicio.fijar('abc');
      expect(servicio.seguido()).toBeNull();

      expect(navegar).not.toHaveBeenCalled();
    });

    it('la dirección que confirma lo que ya se sigue no lo reinicia', () => {
      llega([ana(), beto()]);
      servicio.seguir(1);
      llega([ana(), beto()]);

      servicio.fijar('1');

      expect(servicio.nombre()).toBe('Beto');
      expect(servicio.muestras().length).toBe(1);
    });
  });

  describe('cuándo se deja de seguir', () => {
    beforeEach(() => servicio.seguir(1));

    it('espera al auto que todavía no está, también con la sala inactiva', () => {
      mensajes.next({ estado: 'inactiva' });
      mensajes.next({ estado: 'inactiva' });
      llega([ana()]);
      expect(servicio.seguido()).toBe(1);
      expect(servicio.nombre()).toBeNull();

      llega([ana(), beto()]);

      expect(servicio.seguido()).toBe(1);
      expect(servicio.nombre()).toBe('Beto');
    });

    it('suelta si cambia el piloto del auto, y lo saca de la dirección', async () => {
      llega([ana(), beto()]);

      llega([ana(), beto({ piloto: 'Dani' })]);

      expect(servicio.seguido()).toBeNull();
      expect(servicio.nombre()).toBeNull();
      expect(await direccion()).toBe('/s/abc?otro=1');
    });

    it('suelta si el piloto cambió justo después de elegirlo en la tabla', () => {
      servicio.soltar();
      llega([ana(), beto()]);
      servicio.seguir(1);

      llega([ana(), beto({ piloto: 'Dani' })]);

      expect(servicio.seguido()).toBeNull();
    });

    it('un nombre vacío no es otro piloto', () => {
      llega([ana(), beto({ piloto: '' })]);
      llega([ana(), beto()]);
      llega([ana(), beto({ piloto: '' })]);

      expect(servicio.seguido()).toBe(1);
      expect(servicio.nombre()).toBe('Beto');
    });

    it('desconectado o fuera de la tabla se lo sigue igual', () => {
      llega([ana(), beto()]);
      llega([ana(), beto({ estado: 'desconectado' })]);
      llega([ana()]);

      expect(servicio.seguido()).toBe(1);
      expect(servicio.nombre()).toBe('Beto');
    });

    it('suelta si la sala se reinicia, también durante un corte', () => {
      llega([ana(), beto()]);
      mensajes.next('corte');
      expect(servicio.seguido()).toBe(1);

      llega([ana(), beto()], { reinicios: 1 });

      expect(servicio.seguido()).toBeNull();
    });

    it('suelta si una sala que se mostraba pasa a inactiva', async () => {
      llega([ana(), beto()]);

      mensajes.next({ estado: 'inactiva' });

      expect(servicio.seguido()).toBeNull();
      expect(await direccion()).toBe('/s/abc?otro=1');
    });

    it('la sala que vuelve después de estar inactiva no es un reinicio', () => {
      llega([ana(), beto()], { reinicios: 3 });
      mensajes.next({ estado: 'inactiva' });
      servicio.seguir(1);

      llega([ana(), beto()]);

      expect(servicio.seguido()).toBe(1);
    });
  });

  describe('feed', () => {
    const enBoxes = beto({ estado: 'boxes' });

    it('la primera foto es el punto de partida; después van del más nuevo al más viejo', () => {
      llega([ana(), beto()]);
      expect(servicio.eventos()).toEqual([]);

      llega([ana(), enBoxes]);
      avanzar(1000);
      llega([ana({ estado: 'desconectado' }), enBoxes]);

      expect(tipos()).toEqual(['desconexion Ana', 'boxes Beto']);
      expect(servicio.eventos().map((e) => e.hora.getTime())).toEqual([+HOY + 1000, +HOY]);
    });

    it('los eventos propios del seguido salen solo si se lo sigue', () => {
      llega([ana({ mejor: 80000 }), beto()]);
      llega([ana({ mejor: 80000 }), beto({ mejor: 81900 })]);
      expect(tipos()).toEqual([]);

      servicio.seguir(1);
      llega([ana({ mejor: 80000 }), beto({ mejor: 81800 })]);
      expect(tipos()).toEqual(['mejor_personal Beto']);
    });

    it('lo que pasó durante un corte no aparece, y lo anterior se conserva', () => {
      llega([ana(), beto()]);
      llega([ana(), enBoxes]);
      mensajes.next('corte');

      llega([ana({ estado: 'desconectado' }), enBoxes]);

      expect(tipos()).toEqual(['boxes Beto']);
    });

    it.each<[string, () => void]>([
      ['se reinicia', () => llega([ana({ estado: 'desconectado' }), beto()], { reinicios: 1 })],
      ['pasa a inactiva', () => mensajes.next({ estado: 'inactiva' })],
    ])('se vacía si la sala %s', (_, pasa) => {
      llega([ana(), beto()]);
      llega([ana(), enBoxes]);

      pasa();

      expect(servicio.eventos()).toEqual([]);
    });

    it('guarda los últimos 50', () => {
      for (let n = 0; n <= 51; n++) {
        avanzar(1000);
        llega([ana(), beto()]);
        llega([ana(), enBoxes]);
      }

      expect(servicio.eventos().length).toBe(50);
      expect(servicio.eventos()[0].hora.getTime()).toBe(+HOY + 52_000);
      expect(servicio.eventos()[49].hora.getTime()).toBe(+HOY + 3000);
    });
  });

  describe('sala que pudo borrarse sin que la página se entere', () => {
    const DIEZ_MINUTOS = 600_000;
    const conEventos = (cambios: Partial<EstadoSala> = {}) => {
      servicio.seguir(1);
      llega([ana(), beto()]);
      llega([ana(), beto({ estado: 'boxes' })], cambios);
    };

    // Al despertar la notebook, la foto puede llegar antes que el aviso del corte.
    it.each([true, false])('10 minutos sin fotos: suelta y vacía (con corte: %j)', (corte) => {
      conEventos();
      if (corte) {
        mensajes.next('corte');
      }
      avanzar(DIEZ_MINUTOS);

      llega([ana({ estado: 'boxes' }), beto()]);

      expect(servicio.seguido()).toBeNull();
      expect(servicio.eventos()).toEqual([]);
    });

    it('cuenta el silencio que la sala ya tenía', () => {
      conEventos({ estado: 'finalizada', sinDatosMs: 240_000 });
      mensajes.next('corte');
      avanzar(DIEZ_MINUTOS - 240_000);

      llega([ana(), beto()]);

      expect(servicio.seguido()).toBeNull();
      expect(servicio.eventos()).toEqual([]);
    });

    it('un corte más corto conserva todo', () => {
      conEventos();
      mensajes.next('corte');
      avanzar(DIEZ_MINUTOS - 1);

      llega([ana(), beto()]);

      expect(servicio.seguido()).toBe(1);
      expect(tipos()).toEqual(['boxes Beto']);
    });
  });

  describe('muestras', () => {
    beforeEach(() => servicio.seguir(1));

    it('guarda las de los últimos 10 s y la inmediata anterior', () => {
      for (let n = 0; n < 5; n++) {
        llega([ana(), beto({ intervalo: 1000 + n })]);
        avanzar(4000);
      }

      // Llegaron a los 0, 4, 8, 12 y 16 s: a los 16, la de los 4 es la de hace 10 s o más.
      expect(servicio.muestras().map((m) => m.instante - +HOY)).toEqual([
        4000, 8000, 12_000, 16_000,
      ]);
      expect(servicio.muestras().at(-1)!.adelante?.diferencia).toBe(1004);
    });

    it.each<[string, () => void]>([
      ['hay un corte', () => mensajes.next('corte')],
      ['la sala deja de estar activa', () => llega([ana(), beto()], { estado: 'sin_datos' })],
      ['no es una carrera', () => llega([ana(), beto()], { tipo: 1 })],
      ['se sigue a otro', () => servicio.seguir(0)],
      ['se lo suelta', () => servicio.soltar()],
    ])('se borran si %s', (_, pasa) => {
      llega([ana(), beto()]);
      expect(servicio.muestras().length).toBe(1);

      pasa();

      expect(servicio.muestras()).toEqual([]);
    });
  });

  it('no guarda nada en el navegador', async () => {
    llega([ana(), beto()]);
    servicio.seguir(1);
    llega([ana(), beto({ estado: 'boxes' })]);
    await direccion();

    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
  });
});
