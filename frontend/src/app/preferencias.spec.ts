import { TestBed } from '@angular/core/testing';

import {
  CLAVE,
  ServicioPreferencias,
  VENTANA,
  aplicarAlDocumento,
  idiomaVigente,
  leerPreferencias,
  temaVigente,
} from './preferencias';
import { idioma } from './textos';
import { ventanaFalsa } from './ventana-falsa';

describe('Preferencias: reglas', () => {
  it.each([null, '', 'no es json', 'null', '3', '"oscuro"'])('%s no vale nada', (guardado) => {
    expect(leerPreferencias(guardado)).toEqual({});
  });

  it('un valor desconocido no arrastra a los demás', () => {
    const guardado = JSON.stringify({ tema: 'rosa', idioma: 'en', vista: 'compacta', otra: 1 });

    expect(leerPreferencias(guardado)).toEqual({ idioma: 'en', vista: 'compacta' });
  });

  it('sin elección, el tema es el del dispositivo y la elección manda', () => {
    expect(temaVigente(undefined, true)).toBe('oscuro');
    expect(temaVigente(undefined, false)).toBe('claro');
    expect(temaVigente('claro', true)).toBe('claro');
  });

  it.each([
    [['es'], 'es'],
    [['es-AR', 'en'], 'es'],
    [['en-US', 'es'], 'en'],
    [['pt-BR'], 'en'],
    [['est'], 'en'],
    [[], 'en'],
  ])('sin elección, con el navegador en %s el idioma es %s', (delNavegador, idioma) => {
    expect(idiomaVigente(undefined, delNavegador)).toBe(idioma);
  });

  it('el idioma elegido manda', () => {
    expect(idiomaVigente('es', ['en-US'])).toBe('es');
  });
});

describe('Preferencias: servicio', () => {
  afterEach(() => idioma.set('es'));

  function abrir(opciones: Parameters<typeof ventanaFalsa>[0] = {}) {
    const falsa = ventanaFalsa(opciones);
    TestBed.configureTestingModule({ providers: [{ provide: VENTANA, useValue: falsa.ventana }] });
    const html = falsa.ventana.document.documentElement;
    return { ...falsa, html, servicio: TestBed.inject(ServicioPreferencias) };
  }

  it('aplica el tema y el idioma del dispositivo sin guardar nada', () => {
    const { html, datos } = abrir({ oscuro: true, idiomas: ['en-US'] });

    expect(html.dataset['tema']).toBe('oscuro');
    expect(html.lang).toBe('en');
    expect(datos.size).toBe(0);
  });

  it('sigue al dispositivo solo mientras no se eligió un tema', () => {
    const { html, servicio, cambiarDispositivo } = abrir();

    cambiarDispositivo(true);
    expect(html.dataset['tema']).toBe('oscuro');

    servicio.elegir('tema', 'claro');
    cambiarDispositivo(false);
    cambiarDispositivo(true);
    expect(html.dataset['tema']).toBe('claro');
  });

  it('guarda solo lo elegido y lo recupera', () => {
    const { servicio, datos } = abrir();

    servicio.elegir('vista', 'compacta');

    expect(JSON.parse(datos.get(CLAVE)!)).toEqual({ vista: 'compacta' });
    TestBed.resetTestingModule();
    expect(abrir({ guardado: datos.get(CLAVE) }).servicio.vista()).toBe('compacta');
  });

  it('con el almacenamiento bloqueado funciona igual', () => {
    const { html, servicio } = abrir({ sinAlmacenamiento: true });

    servicio.elegir('tema', 'oscuro');

    expect(servicio.tema()).toBe('oscuro');
    expect(html.dataset['tema']).toBe('oscuro');
  });

  it('antes de arrancar Angular se aplica lo guardado', () => {
    const { ventana } = ventanaFalsa({ guardado: '{"tema":"oscuro","idioma":"en"}' });

    aplicarAlDocumento(ventana);

    expect(ventana.document.documentElement.dataset['tema']).toBe('oscuro');
    expect(ventana.document.documentElement.lang).toBe('en');
  });
});
