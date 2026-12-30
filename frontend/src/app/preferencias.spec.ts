import { idiomaVigente, leerPreferencias, temaVigente } from './preferencias';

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
