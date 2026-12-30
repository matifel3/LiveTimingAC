import { AutoEstado, EstadoSala } from './estado-sala';
import { detectarEventos } from './eventos';
import { auto, sala } from './pantalla-falsa';

const HOY = new Date(2026, 11, 24, 14, 3, 22);

const ana = (cambios: Partial<AutoEstado> = {}) =>
  auto({ i: 0, posicion: 1, piloto: 'Ana', ...cambios });
const beto = (cambios: Partial<AutoEstado> = {}) =>
  auto({ i: 1, posicion: 2, piloto: 'Beto', mejor: 83000, ...cambios });
const carla = (cambios: Partial<AutoEstado> = {}) =>
  auto({ i: 2, posicion: 3, piloto: 'Carla', mejor: 84000, ...cambios });

const carrera = (...autos: AutoEstado[]) => sala({ tipo: 2, autos });
const practica = (...autos: AutoEstado[]) => sala({ tipo: 0, autos });

describe('eventos', () => {
  /** Lo que pasó, sin la hora: tipo, piloto y el dato que lleve. */
  const entre = (antes: EstadoSala, ahora: EstadoSala, seguido: number | null = null) =>
    detectarEventos(antes, ahora, seguido, HOY).map((e) =>
      [e.tipo, e.piloto, e.tiempo ?? e.posicion].filter((dato) => dato !== undefined).join(' '),
    );

  it('sin cambios no hay eventos', () => {
    expect(entre(carrera(ana(), beto()), carrera(ana(), beto()), 0)).toEqual([]);
  });

  it('el evento lleva el auto, el piloto y la hora que recibe', () => {
    const eventos = detectarEventos(
      practica(beto()),
      practica(beto({ estado: 'boxes' })),
      null,
      HOY,
    );

    expect(eventos).toEqual([{ tipo: 'boxes', i: 1, piloto: 'Beto', hora: HOY }]);
  });

  it('un posible incidente es un evento al empezar, y no mientras sigue ni al terminar', () => {
    const parado = carrera(ana(), beto({ incidente: true }));

    expect(entre(carrera(ana(), beto()), parado)).toEqual(['incidente Beto']);
    expect(entre(parado, parado)).toEqual([]);
    expect(entre(parado, carrera(ana(), beto()))).toEqual([]);
  });

  it('uno que recién aparece ya detenido no genera evento', () => {
    expect(entre(carrera(ana()), carrera(ana(), beto({ incidente: true })))).toEqual([]);
  });

  describe('mejor vuelta', () => {
    it('la mejor de la sala es de cualquiera y lleva su tiempo', () => {
      const ahora = practica(ana(), beto({ mejor: 81000, mejorGlobal: true }));

      expect(entre(practica(ana({ mejorGlobal: true }), beto()), ahora)).toEqual([
        'mejor_sala Beto 81000',
      ]);
    });

    it('la primera vuelta con tiempo de la sala también es la mejor', () => {
      const ahora = practica(ana({ mejor: 90000, mejorGlobal: true }));

      expect(entre(practica(ana({ mejor: null })), ahora)).toEqual(['mejor_sala Ana 90000']);
    });

    it('si el seguido hace la mejor de la sala hay un solo evento', () => {
      const ahora = practica(ana(), beto({ mejor: 81000, mejorGlobal: true }));

      expect(entre(practica(ana(), beto()), ahora, 1)).toEqual(['mejor_sala Beto 81000']);
    });

    it('igualar la mejor de la sala no es marcarla', () => {
      const antes = practica(ana({ mejorGlobal: true }), beto());
      const ahora = practica(ana({ mejorGlobal: true }), beto({ mejor: 82000, mejorGlobal: true }));

      expect(entre(antes, ahora)).toEqual([]);
    });

    it('heredar la mejor porque se fue quien la tenía no es marcarla', () => {
      const antes = practica(ana({ mejorGlobal: true }), beto());

      expect(entre(antes, practica(beto({ posicion: 1, mejorGlobal: true })))).toEqual([]);
    });

    it('la personal se avisa solo si es del seguido', () => {
      const antes = practica(ana({ mejorGlobal: true }), beto());
      const ahora = practica(ana({ mejorGlobal: true }), beto({ mejor: 82500 }));

      expect(entre(antes, ahora, 1)).toEqual(['mejor_personal Beto 82500']);
      expect(entre(antes, ahora, 0)).toEqual([]);
    });

    it('un tiempo peor o que desaparece no es una mejora', () => {
      expect(entre(practica(beto()), practica(beto({ mejor: 83001 })), 1)).toEqual([]);
      expect(entre(practica(beto()), practica(beto({ mejor: null })), 1)).toEqual([]);
    });
  });

  describe('boxes y desconexión', () => {
    it('entrar a boxes desde la pista es un evento; salir, no', () => {
      const enPista = practica(ana());
      const enBoxes = practica(ana({ estado: 'boxes' }));

      expect(entre(enPista, enBoxes)).toEqual(['boxes Ana']);
      expect(entre(enBoxes, enPista)).toEqual([]);
    });

    it('volver de una desconexión en boxes no es entrar a boxes', () => {
      const antes = practica(ana({ estado: 'desconectado' }));

      expect(entre(antes, practica(ana({ estado: 'boxes' })))).toEqual([]);
    });

    it.each(['en_pista', 'boxes'] as const)('desconectarse estando %s es un evento', (estado) => {
      const conectado = practica(ana({ estado }));
      const desconectado = practica(ana({ estado: 'desconectado' }));

      expect(entre(conectado, desconectado)).toEqual(['desconexion Ana']);
      expect(entre(desconectado, desconectado)).toEqual([]);
    });
  });

  describe('posiciones', () => {
    const antes = carrera(ana(), beto(), carla());
    const adelanta = carrera(beto({ posicion: 1 }), ana({ posicion: 2 }), carla());

    it('ganar una posición en carrera es un evento de cualquiera', () => {
      expect(entre(antes, adelanta)).toEqual(['gana Beto 1']);
    });

    it('perderla se avisa solo si es del seguido', () => {
      expect(entre(antes, adelanta, 0)).toEqual(['gana Beto 1', 'pierde Ana 2']);
    });

    it('en práctica no hay eventos de posición', () => {
      expect(entre({ ...antes, tipo: 0 }, { ...adelanta, tipo: 0 }, 0)).toEqual([]);
      expect(entre({ ...antes, tipo: 0 }, adelanta, 0)).toEqual([]);
    });

    it('subir porque otro se desconectó no es ganar', () => {
      const ahora = carrera(
        beto({ posicion: 1 }),
        carla({ posicion: 2 }),
        ana({ posicion: 3, estado: 'desconectado' }),
      );

      expect(entre(antes, ahora)).toEqual(['desconexion Ana']);
    });

    it('cambiar porque otro entró o salió de la tabla no es ganar ni perder', () => {
      const sinAna = carrera(beto({ posicion: 1 }), carla({ posicion: 2 }));

      expect(entre(antes, sinAna, 1)).toEqual([]);
      expect(entre(sinAna, antes, 1)).toEqual([]);
    });

    it('un adelantamiento real se avisa aunque a la vez se desconecte otro', () => {
      const ahora = carrera(
        carla({ posicion: 1 }),
        beto({ posicion: 2 }),
        ana({ posicion: 3, estado: 'desconectado' }),
      );

      expect(entre(antes, ahora)).toEqual(['desconexion Ana', 'gana Carla 1']);
    });
  });

  it('un auto nuevo, o con otro piloto, no genera eventos', () => {
    const antes = carrera(ana(), beto());
    const nuevo = carrera(
      ana(),
      beto(),
      carla({ mejor: 70000, mejorGlobal: true, estado: 'boxes' }),
    );
    const otroPiloto = carrera(
      beto({ piloto: 'Dani', posicion: 1, mejor: 70000, mejorGlobal: true, estado: 'boxes' }),
      ana({ posicion: 2 }),
    );

    expect(entre(antes, nuevo, 2)).toEqual([]);
    expect(entre(antes, otroPiloto, 1)).toEqual([]);
  });

  describe('un auto que todavía no tuvo ningún timing', () => {
    const sinTiming = { vueltas: null, ultima: null, mejor: null };

    it('no genera eventos con su primer dato', () => {
      const antes = carrera(ana(sinTiming), beto(sinTiming));
      const ahora = carrera(
        beto({ posicion: 1, mejorGlobal: true, estado: 'boxes' }),
        ana({ posicion: 2, mejor: 84000, estado: 'boxes' }),
      );

      expect(entre(antes, ahora, 0)).toEqual([]);
    });

    it('no cambia el puesto de los demás', () => {
      const antes = carrera(ana(sinTiming), beto(), carla());
      const ahora = carrera(beto({ posicion: 1 }), carla({ posicion: 2 }), ana({ posicion: 3 }));

      expect(entre(antes, ahora, 1)).toEqual([]);
    });
  });

  it('no depende del orden en que vienen los autos', () => {
    const antes = carrera(carla(), ana(), beto());
    const ahora = carrera(
      carla({ estado: 'boxes' }),
      ana({ posicion: 2 }),
      beto({ posicion: 1, estado: 'boxes' }),
    );

    expect(entre(antes, ahora)).toEqual(['boxes Beto', 'boxes Carla', 'gana Beto 1']);
  });
});
