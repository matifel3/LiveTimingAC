import { auto, mostrar, sala } from './pantalla-falsa';
import { TEXTOS } from './textos';
import { CLAVE } from './preferencias';
import { idioma } from './textos';

describe('pantalla-sala: tabla', () => {
  const tres = [
    auto({
      i: 2,
      posicion: 3,
      piloto: 'Carla',
      auto: null,
      gapLider: null,
      vueltasDoblado: 1,
      intervalo: null,
      ganadas: -2,
      paradas: null,
    }),
    auto({ i: 0, posicion: 1, piloto: 'Ana', ganadas: 2, paradas: 2 }),
    auto({ i: 1, posicion: 2, piloto: 'Beto', estado: 'boxes', gapLider: 1234, intervalo: 1234 }),
  ];

  it('tiene las columnas de RF-3 y las filas en el orden de posicion', async () => {
    const { texto } = await mostrar(sala({ autos: tres }));

    expect(texto('thead th')).toEqual([
      // Donde hay título largo y corto, en pantalla se ve uno, según el ancho.
      ...Object.values(TEXTOS.columnas).map(
        (t) => ({ Vueltas: 'VueltasV', Paradas: 'ParadasP' })[t] ?? t,
      ),
    ]);
    expect(texto('tbody tr:nth-child(1) td')).toEqual([
      '1 ▲2',
      'Ana',
      'tcr',
      '3',
      '1:23.456',
      '1:22.000',
      '1:23.000',
      '—',
      '—',
      'En pista',
      '2P',
    ]);
    expect(texto('tbody tr:nth-child(2) td')).toEqual([
      '2 =',
      'Beto',
      'tcr',
      '3',
      '1:23.456',
      '1:22.000',
      '1:23.000',
      '+1.2',
      '+1.2',
      'Boxes',
      '0P',
    ]);
    expect(texto('tbody tr:nth-child(3) td')).toEqual([
      '3 ▼2',
      'Carla',
      '—',
      '3',
      '1:23.456',
      '1:22.000',
      '1:23.000',
      '+1 vuelta',
      '—',
      'En pista',
      '—',
    ]);
  });

  it('las posiciones ganadas se ven solo en carrera, y — si no se conocen', async () => {
    const autos = [auto({ ganadas: null })];
    const { texto, stomp, actualizar } = await mostrar(sala({ autos }));
    expect(texto('tbody .posicion')).toEqual(['1 —']);

    stomp.clientes[0].conectar();
    stomp.clientes[0].mandar(sala({ autos, tipo: 0 }));
    actualizar();

    expect(texto('tbody .posicion')).toEqual(['1']);
  });

  it('un posible incidente reemplaza al estado y se va con la foto siguiente', async () => {
    const { texto, stomp, actualizar } = await mostrar(
      sala({ autos: [auto({ incidente: true }), auto({ i: 1, posicion: 2, piloto: 'Beto' })] }),
    );
    expect(texto('tbody .estado-auto')).toEqual(['⚠\uFE0E Posible incidente', 'En pista']);

    stomp.clientes[0].conectar();
    stomp.clientes[0].mandar(sala());
    actualizar();

    expect(texto('tbody .estado-auto')).toEqual(['En pista']);
  });

  it('la barra de pista está en toda sesión y se atenúa sin conexión', async () => {
    const { dom, stomp, actualizar } = await mostrar(sala({ tipo: 0 }));
    expect(dom.querySelectorAll('app-barra-pista button')).toHaveLength(1);
    expect(dom.querySelector('.apagada')).toBeNull();
    stomp.clientes[0].conectar();

    stomp.clientes[0].cortar();
    actualizar();

    expect(dom.querySelectorAll('.apagada button')).toHaveLength(1);
  });

  it('sin conexión o con la sala sin datos no hay posible incidente', async () => {
    const autos = [auto({ incidente: true })];
    const { texto, stomp, actualizar } = await mostrar(
      sala({ autos, estado: 'sin_datos', sinDatosMs: 3000 }),
    );
    expect(texto('tbody .estado-auto')).toEqual(['En pista']);
    stomp.clientes[0].conectar();
    stomp.clientes[0].mandar(sala({ autos }));
    actualizar();
    expect(texto('tbody .incidente')).toHaveLength(1);

    stomp.clientes[0].cortar();
    actualizar();

    expect(texto('tbody .estado-auto')).toEqual(['En pista']);
  });

  it('la columna de paradas existe solo en carrera', async () => {
    const { texto } = await mostrar(sala({ tipo: 0 }));

    expect(texto('.paradas')).toEqual([]);
    expect(texto('thead th')).toHaveLength(10);
  });

  it('sin autos avisa que todavía no hay pilotos', async () => {
    const { texto, dom } = await mostrar(sala({ autos: [] }));

    expect(texto('.sin-pilotos')).toEqual([TEXTOS.sinPilotos]);
    expect(dom.querySelector('table')).toBeNull();
  });

  it('vueltas, última y mejor sin dato son —', async () => {
    const { texto } = await mostrar(
      sala({ autos: [auto({ vueltas: null, ultima: null, mejor: null })] }),
    );

    expect(texto('tbody td').slice(3, 6)).toEqual(['—', '—', '—']);
  });

  it('muestra el ritmo de cada piloto, o — sin dato', async () => {
    const { texto } = await mostrar(
      sala({
        autos: [auto({ ritmo: 91500 }), auto({ i: 1, posicion: 2, piloto: 'Beto', ritmo: null })],
      }),
    );

    expect(texto('tbody .ritmo')).toEqual(['1:31.500', '—']);
  });

  it.each([
    ['?piloto=1', ['Ana', '★ Beto', 'Carla']],
    ['?piloto=5', ['Ana', 'Beto', 'Carla']],
    ['?piloto=64', ['Ana', 'Beto', 'Carla']],
    ['?piloto=abc', ['Ana', 'Beto', 'Carla']],
    ['', ['Ana', 'Beto', 'Carla']],
  ])('con «%s» en la dirección los pilotos son %j', async (consulta, nombres) => {
    const { texto, dom } = await mostrar(sala({ autos: tres }), consulta);

    expect(texto('tbody .piloto')).toEqual(nombres);
    expect(texto('tbody tr.seguido .piloto')).toEqual(nombres.filter((n) => n.startsWith('★')));
    expect(dom.querySelector('header')).not.toBeNull();
  });

  it('cero vueltas se muestra como 0', async () => {
    const { texto } = await mostrar(sala({ autos: [auto({ vueltas: 0 })] }));

    expect(texto('tbody td')[3]).toBe('0');
  });
});

describe('pantalla-sala: vista compacta', () => {
  const autos = [auto({ i: 0, posicion: 1 }), auto({ i: 1, posicion: 2, piloto: 'Beto' })];

  it('el botón achica solo la tabla y se recuerda', async () => {
    const { dom, actualizar } = await mostrar(sala({ autos }));
    const boton = dom.querySelector<HTMLButtonElement>('button.vista')!;
    const resto = () => [...dom.querySelectorAll('header, app-feed, app-descarga')].map((e) => e.innerHTML);
    const antes = resto();

    boton.click();
    actualizar();

    expect(dom.querySelector('table')!.classList).toContain('compacta');
    expect(boton.getAttribute('aria-pressed')).toBe('true');
    expect(localStorage.getItem(CLAVE)).toContain('compacta');
    expect(resto()).toEqual(antes);
    dom.querySelector<HTMLElement>('tbody tr')!.click();
    actualizar();
    expect(dom.querySelector('app-panel-piloto')).not.toBeNull();
    boton.click();
    actualizar();
    expect(dom.querySelector('table')!.classList).not.toContain('compacta');
  });
});

describe('pantalla-sala: marcas de la vista compacta', () => {
  const autos = [
    auto({ i: 0, posicion: 1, incidente: true }),
    auto({ i: 1, posicion: 2, piloto: 'Beto', estado: 'boxes' }),
    auto({ i: 2, posicion: 3, piloto: 'Carla', estado: 'desconectado' }),
  ];
  const marcas = (dom: Element) =>
    [...dom.querySelectorAll('td.piloto .marca-estado')].map((m) => [
      m.textContent!.trim(),
      m.getAttribute('aria-label'),
    ]);

  afterEach(() => idioma.set('es'));

  async function compacta() {
    const pantalla = await mostrar(sala({ autos }));
    pantalla.dom.querySelector<HTMLButtonElement>('button.vista')!.click();
    pantalla.actualizar();
    return pantalla;
  }

  it('cada estado tiene su marca y su texto, en los dos idiomas', async () => {
    const { dom, actualizar } = await compacta();

    expect(marcas(dom)).toEqual([
      ['⚠\uFE0E', 'Posible incidente'],
      ['B', 'Boxes'],
      ['✕\uFE0E', 'Desconectado'],
    ]);
    dom.querySelector<HTMLButtonElement>('button.idioma')!.click();
    actualizar();
    expect(marcas(dom).map((m) => m[1])).toEqual(['Possible incident', 'Pits', 'Disconnected']);
    expect(marcas(dom)[1][0]).toBe('P');
  });

  it('sin conexión no se marca el incidente', async () => {
    const { dom, stomp, actualizar } = await compacta();

    stomp.clientes[0].conectar();
    stomp.clientes[0].cortar();
    actualizar();

    expect(marcas(dom).map((m) => m[1])).toEqual(['Boxes', 'Desconectado']);
  });

  it('en la vista normal no aparecen', async () => {
    const { dom } = await mostrar(sala({ autos }));

    expect(marcas(dom)).toEqual([]);
  });
});
