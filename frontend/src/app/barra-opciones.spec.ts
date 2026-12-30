import { auto, mostrar, sala } from './pantalla-falsa';

describe('barra de opciones: tema', () => {
  const html = document.documentElement;

  it('el botón pasa de un tema al otro y lo marca', async () => {
    const { dom, actualizar } = await mostrar(sala({ autos: [auto()] }));
    const boton = dom.querySelector<HTMLButtonElement>('button.tema')!;
    expect(html.dataset['tema']).toBe('claro');

    boton.click();
    actualizar();

    expect(html.dataset['tema']).toBe('oscuro');
    expect(boton.getAttribute('aria-pressed')).toBe('true');
    boton.click();
    expect(html.dataset['tema']).toBe('claro');
  });

  it('está también con la sala inactiva', async () => {
    const { dom } = await mostrar({ estado: 'inactiva' });

    expect(dom.querySelector('button.tema')).not.toBeNull();
  });
});
