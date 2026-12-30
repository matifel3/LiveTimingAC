import { dibujarQr, linkDeLaVista } from './qr';

describe('qr', () => {
  const link = 'https://ejemplo.test/s/0123456789abcdef';

  it('el link lleva la sala y, si hay, el seguido', () => {
    expect(linkDeLaVista('https://ejemplo.test', '0123456789abcdef', null)).toBe(link);
    expect(linkDeLaVista('https://ejemplo.test', '0123456789abcdef', 0)).toBe(`${link}?piloto=0`);
  });

  it('dibuja los tres cuadros de las esquinas, con 4 módulos de margen', () => {
    const { lado, trazo } = dibujarQr(link);
    const oscuros = new Set([...trazo.matchAll(/M(\d+) (\d+)/g)].map((m) => `${m[1]},${m[2]}`));
    const coordenadas = [...oscuros].flatMap((m) => m.split(',').map(Number));

    expect(Math.min(...coordenadas)).toBe(4);
    expect(Math.max(...coordenadas)).toBe(lado - 5);
    for (const [x, y] of [
      [4, 4],
      [lado - 11, 4],
      [4, lado - 11],
    ]) {
      for (let k = 0; k < 7; k++) {
        expect(oscuros.has(`${x + k},${y}`)).toBe(true);
        expect(oscuros.has(`${x},${y + k}`)).toBe(true);
      }
      expect(oscuros.has(`${x + 1},${y + 1}`)).toBe(false);
    }
  });

  it('dibuja sin pedirle nada a nadie', () => {
    const pedir = vi.spyOn(globalThis, 'fetch');
    const abrir = vi.spyOn(XMLHttpRequest.prototype, 'open');

    dibujarQr(link);

    expect(pedir).not.toHaveBeenCalled();
    expect(abrir).not.toHaveBeenCalled();
    vi.restoreAllMocks();
  });
});
