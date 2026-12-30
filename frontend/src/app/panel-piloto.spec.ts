import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { EstadoSala, RespuestaSala } from './estado-sala';
import { auto, CODIGO, mostrar, sala } from './pantalla-falsa';
import { TEXTOS } from './textos';
import { VueltasAuto, VueltasSala } from './vueltas-sala';

const URL = `/api/salas/${CODIGO}/vueltas`;

function historial(cambios: Partial<VueltasAuto> = {}): VueltasAuto {
  return {
    i: 0,
    piloto: 'Ana',
    auto: 'tcr',
    version: 1,
    mediana: 91000,
    vueltas: [
      { numero: 1, tiempo: 90000, boxes: false, cuenta: true },
      { numero: 2, tiempo: 130000, boxes: true, cuenta: false },
      { numero: 3, tiempo: null, boxes: false, cuenta: false },
    ],
    ...cambios,
  };
}

const respuesta = (...autos: VueltasAuto[]): VueltasSala => ({
  codigo: CODIGO,
  pista: 'monza',
  layout: 'gp',
  tipo: 2,
  autos,
});

const dos = [auto(), auto({ i: 1, posicion: 2, piloto: 'Beto', auto: 'gt3' })];

describe('panel-piloto', () => {
  afterEach(() => vi.useRealTimers());

  async function abrir(autos = dos, consulta = '') {
    const pantalla = await mostrar(sala({ autos }), consulta);
    const rest = TestBed.inject(HttpTestingController);
    const tocar = (selector: string) => {
      pantalla.dom.querySelector<HTMLElement>(selector)!.click();
      pantalla.actualizar();
    };
    const responder = (datos: VueltasSala) => {
      rest.expectOne(URL).flush(datos);
      pantalla.actualizar();
    };
    return { ...pantalla, rest, tocar, responder };
  }

  it.each([
    [2, ['Velocidad máxima 248 km/h', 'Última parada 32.4 s', 'Vueltas desde la parada 0']],
    [0, ['Velocidad máxima 248 km/h']],
  ])('con tipo %i muestra %j', async (tipo, esperado) => {
    const autos = [auto({ velMaxima: 248, tiempoParada: 32400, vueltasDesdeParada: 0 })];
    const { dom, texto, actualizar } = await mostrar(sala({ tipo, autos }));
    dom.querySelector<HTMLElement>('tbody tr')!.click();
    actualizar();

    expect(texto('app-panel-piloto .datos div')).toEqual(esperado);
  });

  it('la velocidad y la parada sin dato son —', async () => {
    const { tocar, texto } = await abrir([auto({ velMaxima: null })]);
    tocar('tbody tr');

    expect(texto('app-panel-piloto dd')).toEqual(['—', '—', '—']);
  });

  it('tocar un auto de la barra de pista abre su panel', async () => {
    const { tocar, texto } = await abrir();
    tocar('app-barra-pista button[title="Beto"]');

    expect(texto('app-panel-piloto h2')).toEqual(['Beto']);
  });

  it('no hay panel ni pedido de vueltas hasta tocar una fila', async () => {
    const { dom, rest } = await abrir();

    expect(dom.querySelector('app-panel-piloto')).toBeNull();
    rest.expectNone(URL);
  });

  it('al tocar la fila muestra el piloto, el auto, la mediana y sus vueltas', async () => {
    const { texto, tocar, responder } = await abrir();

    tocar('tbody tr:nth-child(1) .vueltas');
    expect(texto('app-panel-piloto .cargando')).toEqual([TEXTOS.cargando]);
    responder(respuesta(historial()));

    expect(texto('app-panel-piloto h2')).toEqual(['Ana']);
    expect(texto('app-panel-piloto .del-auto')).toEqual(['tcr']);
    expect(texto('app-panel-piloto .mediana')).toEqual([`${TEXTOS.panel.mediana} 1:31.000`]);
    expect(texto('app-panel-piloto .vuelta')).toEqual([
      `3 — ${TEXTOS.panel.noCuenta}`,
      `2 2:10.000 ${TEXTOS.panel.marcaBoxes} ${TEXTOS.panel.noCuenta}`,
      '1 1:30.000',
    ]);
  });

  it('grafica las vueltas que cuentan', async () => {
    const { dom, tocar, responder } = await abrir();
    tocar('tbody tr:nth-child(1)');

    responder(respuesta(historial()));

    expect(dom.querySelectorAll('app-grafico-ritmo path.punto').length).toBe(1);
  });

  const tres = [...dos, auto({ i: 2, posicion: 3, piloto: 'Carla' })];
  const beto = historial({ i: 1, piloto: 'Beto', version: 1 });

  async function comparando() {
    const pantalla = await abrir(tres);
    pantalla.tocar('tbody tr:nth-child(1)');
    pantalla.responder(respuesta(historial(), beto));
    const elegir = (valor: string) => {
      const select = pantalla.dom.querySelector('select')!;
      select.value = valor;
      select.dispatchEvent(new Event('change'));
      pantalla.actualizar();
    };
    elegir('1');
    const [cliente] = pantalla.stomp.clientes;
    cliente.conectar();
    const llega = (autos: typeof tres) => {
      cliente.mandar(sala({ autos }));
      pantalla.actualizar();
    };
    const series = () => pantalla.texto('app-grafico-ritmo .leyenda li');
    return { ...pantalla, elegir, llega, series };
  }

  it('se puede comparar con cualquier otro piloto de la tabla', async () => {
    const { texto, series, elegir, rest } = await comparando();

    expect(texto('select option')).toEqual([TEXTOS.panel.nadie, 'Beto', 'Carla']);
    expect(series()).toEqual(['Ana', 'Beto']);
    // Ya tenía las vueltas de Beto: no hace falta pedirlas.
    rest.expectNone(URL);

    elegir('');
    expect(series()).toEqual(['Ana']);
  });

  it('pide las vueltas cuando cambian las del comparado', async () => {
    const { llega, responder } = await comparando();

    llega([tres[0], { ...tres[1], versionVueltas: 2 }, tres[2]]);

    responder(respuesta(historial(), { ...beto, version: 2 }));
  });

  it('quita la comparación si el comparado desaparece, y no vuelve sola', async () => {
    const { llega, series } = await comparando();

    llega([tres[0], tres[2]]);
    expect(series()).toEqual(['Ana']);
    llega(tres);

    expect(series()).toEqual(['Ana']);
  });

  it('quita la comparación si cambia el piloto de ese auto', async () => {
    const { llega, series } = await comparando();

    llega([tres[0], { ...tres[1], piloto: 'Dani' }, tres[2]]);

    expect(series()).toEqual(['Ana']);
  });

  it('quita la comparación si se borra su historial', async () => {
    const { llega, series, responder } = await comparando();
    llega([tres[0], { ...tres[1], versionVueltas: 2 }, tres[2]]);

    responder(respuesta(historial()));

    expect(series()).toEqual(['Ana']);
  });

  it('no quita la comparación por una copia vieja de vueltas, de antes de elegir', async () => {
    const { tocar, responder, stomp, actualizar, dom, texto } = await abrir(tres);
    tocar('tbody tr:nth-child(1)');
    responder(respuesta(historial(), beto));
    stomp.clientes[0].conectar();
    // En el auto de Beto entra Dani: se borra el historial, pero nadie lo pidió todavía.
    stomp.clientes[0].mandar(
      sala({ autos: [tres[0], { ...tres[1], piloto: 'Dani', versionVueltas: 2 }, tres[2]] }),
    );
    actualizar();

    const select = dom.querySelector('select')!;
    select.value = '1';
    select.dispatchEvent(new Event('change'));
    actualizar();
    responder(respuesta(historial()));

    expect(texto('app-grafico-ritmo .leyenda li')).toEqual(['Ana', 'Dani']);
  });

  it('compara con un piloto sin vueltas sin quitarlo', async () => {
    const { elegir, series } = await comparando();

    elegir('2');

    expect(series()).toEqual(['Ana', 'Carla']);
  });

  it('al pasar a mirar al comparado se quita la comparación', async () => {
    const { tocar, series } = await comparando();

    tocar('tbody tr:nth-child(2)');

    expect(series()).toEqual(['Beto']);
  });

  it('el nombre es un botón, para abrir sin mouse', async () => {
    const { dom, tocar, rest } = await abrir();

    expect(dom.querySelector('tbody .piloto button')).not.toBeNull();
    tocar('tbody .piloto button');

    rest.expectOne(URL);
  });

  it('tocar otra fila cambia de piloto y hay un solo panel', async () => {
    const { dom, texto, tocar, responder } = await abrir();
    tocar('tbody tr:nth-child(1)');
    responder(respuesta(historial()));

    tocar('tbody tr:nth-child(2)');

    expect(dom.querySelectorAll('app-panel-piloto').length).toBe(1);
    expect(texto('app-panel-piloto h2')).toEqual(['Beto']);
    expect(texto('tbody tr.abierta .piloto')).toEqual(['Beto']);
  });

  it('el botón cierra el panel', async () => {
    const { dom, tocar, responder } = await abrir();
    tocar('tbody tr:nth-child(1)');
    responder(respuesta(historial()));

    tocar('app-panel-piloto .cerrar');

    expect(dom.querySelector('app-panel-piloto')).toBeNull();
    expect(dom.querySelector('tr.abierta')).toBeNull();
  });

  it('seguir y dejar de seguir cambia la dirección y la fila, sin pedir nada nuevo', async () => {
    const { dom, texto, tocar, responder, rest, actualizar } = await abrir();
    const router = TestBed.inject(Router);
    const navegado = async () => {
      await new Promise((listo) => setTimeout(listo));
      actualizar();
    };
    tocar('tbody tr:nth-child(2)');
    responder(respuesta(historial()));
    expect(texto('.seguir')).toEqual([TEXTOS.panel.seguir]);

    tocar('.seguir');
    await navegado();
    expect(router.url).toBe(`/s/${CODIGO}?piloto=1`);
    expect(texto('tr.seguido .piloto')).toEqual(['★ Beto']);
    expect(texto('.seguir')).toEqual([TEXTOS.panel.dejarDeSeguir]);

    tocar('.seguir');
    await navegado();
    expect(router.url).toBe(`/s/${CODIGO}`);
    expect(dom.querySelector('tr.seguido')).toBeNull();
    expect(dom.querySelector('app-panel-piloto')).not.toBeNull();
    rest.verify();
  });

  it('con otro piloto seguido, el botón pasa a seguir al del panel', async () => {
    const { texto, tocar } = await abrir(dos, '?piloto=0');
    tocar('tbody tr:nth-child(2)');

    expect(texto('.seguir')).toEqual([TEXTOS.panel.seguir]);
    tocar('.seguir');

    expect(texto('tr.seguido .piloto')).toEqual(['★ Beto']);
  });

  it('la franja del seguido está sobre la tabla y se repite en el panel, que la tapa', async () => {
    const { texto, tocar } = await abrir(dos, '?piloto=1');
    expect(texto('.sala app-franja-seguido .quien')).toEqual(['★ Beto · 2.º']);

    tocar('tbody tr:nth-child(1)');

    expect(texto('app-panel-piloto .situacion app-franja-seguido .quien')).toEqual(['★ Beto · 2.º']);
  });

  it('el feed va entre la tabla y la descarga y suma lo que pasa', async () => {
    const { dom, texto, stomp, actualizar } = await abrir();
    expect([...dom.querySelector('.sala')!.children].slice(-3).map((e) => e.localName)).toEqual([
      'table',
      'app-feed',
      'app-descarga',
    ]);
    stomp.clientes[0].conectar();

    stomp.clientes[0].mandar(sala({ autos: [dos[0], { ...dos[1], estado: 'boxes' }] }));
    actualizar();

    expect(texto('app-feed li').map((t) => t.slice(8))).toEqual([' · Beto · entra a boxes']);
  });

  it('sin vueltas lo dice y deja el panel abierto', async () => {
    const { texto, tocar, responder } = await abrir();
    tocar('tbody tr:nth-child(1)');

    responder(respuesta());

    expect(texto('app-panel-piloto .sin-vueltas')).toEqual([TEXTOS.panel.sinVueltas]);
    expect(texto('app-panel-piloto .mediana')).toEqual([`${TEXTOS.panel.mediana} —`]);
  });

  it('agrega las vueltas nuevas cuando la foto avisa que cambiaron', async () => {
    const { texto, tocar, responder, stomp, actualizar, rest } = await abrir();
    tocar('tbody tr:nth-child(1)');
    responder(respuesta(historial()));
    stomp.clientes[0].conectar();

    stomp.clientes[0].mandar(sala({ autos: [auto({ versionVueltas: 1, ultima: 1 })] }));
    actualizar();
    rest.expectNone(URL);
    stomp.clientes[0].mandar(sala({ autos: [auto({ versionVueltas: 2 })] }));
    actualizar();
    responder(
      respuesta(
        historial({ version: 2, vueltas: [{ numero: 4, tiempo: 89000, boxes: false, cuenta: true }] }),
      ),
    );

    expect(texto('app-panel-piloto .vuelta')).toEqual(['4 1:29.000']);
  });

  async function abiertoEnAna() {
    const pantalla = await abrir();
    pantalla.tocar('tbody tr:nth-child(1)');
    pantalla.responder(respuesta(historial()));
    const [cliente] = pantalla.stomp.clientes;
    cliente.conectar();
    const llega = (foto: RespuestaSala) => {
      cliente.mandar(foto);
      pantalla.actualizar();
    };
    const hayPanel = () => pantalla.dom.querySelector('app-panel-piloto') !== null;
    return { ...pantalla, cliente, llega, hayPanel };
  }

  const cierres: [string, EstadoSala | RespuestaSala][] = [
    ['la sala pasa a inactiva', { estado: 'inactiva' }],
    ['la sala se reinicia', sala({ autos: dos, reinicios: 1 })],
    ['cambia el piloto del auto', sala({ autos: [auto({ piloto: 'Carla' }), dos[1]] })],
    ['la fila desaparece', sala({ autos: [dos[1]] })],
  ];

  it.each(cierres)('se cierra cuando %s', async (_, foto) => {
    const { llega, hayPanel, dom } = await abiertoEnAna();

    llega(foto);

    expect(hayPanel()).toBe(false);
    expect(dom.querySelector('tr.abierta')).toBeNull();
  });

  it('cerrado solo, no se vuelve a abrir cuando la sala vuelve a ser la de antes', async () => {
    const { llega, hayPanel } = await abiertoEnAna();
    llega(sala({ autos: [dos[1]] }));

    llega(sala({ autos: dos }));

    expect(hayPanel()).toBe(false);
  });

  it('se cierra con la sala llena', async () => {
    const { cliente, hayPanel, actualizar } = await abiertoEnAna();

    cliente.rechazar('sala_llena');
    actualizar();

    expect(hayPanel()).toBe(false);
  });

  it('cerrado por la sala llena, no se vuelve a abrir cuando hay lugar', async () => {
    const { cliente, hayPanel, actualizar, rest, stomp, texto } = await abiertoEnAna();
    vi.useFakeTimers();
    cliente.rechazar('sala_llena');
    actualizar();

    vi.advanceTimersByTime(10_000);
    rest.expectOne(`/api/salas/${CODIGO}/estado`).flush(sala({ autos: dos }));
    stomp.clientes[1].conectar();
    stomp.clientes[1].mandar(sala({ autos: dos }));
    actualizar();

    expect(texto('tbody .piloto')).toEqual(['Ana', 'Beto']);
    expect(hayPanel()).toBe(false);
  });

  it('sigue abierto, con lo que mostraba, si se corta la conexión', async () => {
    const { cliente, texto, actualizar } = await abiertoEnAna();

    cliente.cortar();
    actualizar();

    expect(texto('app-panel-piloto h2')).toEqual(['Ana']);
    expect(texto('app-panel-piloto .vuelta').length).toBe(3);
  });

  it('el panel dice cómo está la sala y si se cortó, porque a pantalla completa los tapa', async () => {
    const { cliente, llega, texto, actualizar } = await abiertoEnAna();
    expect(texto('app-panel-piloto .situacion p')).toEqual([TEXTOS.activa]);

    llega(sala({ autos: dos, estado: 'sin_datos', sinDatosMs: 4200 }));
    expect(texto('app-panel-piloto .situacion p')).toEqual([TEXTOS.sinDatos(4)]);

    cliente.cortar();
    actualizar();
    expect(texto('app-panel-piloto .situacion p')).toEqual([TEXTOS.sinConexion, TEXTOS.sinDatos(4)]);
  });

  it('sigue abierto si el piloto se desconecta', async () => {
    const { llega, hayPanel } = await abiertoEnAna();

    llega(sala({ autos: [auto({ estado: 'desconectado', posicion: 2 }), dos[1]] }));

    expect(hayPanel()).toBe(true);
  });

  it('si el pedido falla y no hay nada que mostrar, avisa', async () => {
    const { texto, tocar, rest, actualizar } = await abrir();
    tocar('tbody tr:nth-child(1)');

    rest.expectOne(URL).flush(null, { status: 500, statusText: 'error' });
    actualizar();

    expect(texto('app-panel-piloto .aviso')).toEqual([TEXTOS.sinConexion]);
  });
});
