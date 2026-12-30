import { auto, mostrar, sala, CODIGO } from './pantalla-falsa';

describe('compartir', () => {
  const autos = [auto({ i: 4 })];
  const link = `${window.location.origin}/s/${CODIGO}`;
  const escribir = vi.fn<(texto: string) => Promise<void>>();

  beforeAll(() => {
    // jsdom no sabe abrir ni cerrar un diálogo.
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    };
  });

  beforeEach(() => {
    escribir.mockReset().mockResolvedValue();
    Object.defineProperty(window.navigator, 'clipboard', {
      value: { writeText: escribir },
      configurable: true,
    });
  });

  async function abrir() {
    const pantalla = await mostrar(sala({ autos }));
    const { dom, actualizar } = pantalla;
    const tocar = async (selector: string) => {
      dom.querySelector<HTMLElement>(selector)!.click();
      actualizar();
      await new Promise((listo) => queueMicrotask(() => listo(null)));
      actualizar();
    };
    await tocar('button.compartir');
    return { ...pantalla, tocar };
  }

  it('muestra el QR y el link de la sala', async () => {
    const { dom, texto } = await abrir();

    expect(dom.querySelector('dialog')!.open).toBe(true);
    expect(texto('dialog .link')).toEqual([link]);
    expect(dom.querySelector('dialog path')!.getAttribute('d')).toMatch(/^M4 4h1v1h-1z/);
  });

  it('al seguir a un piloto con el diálogo abierto cambian el link y el QR', async () => {
    const { dom, texto, tocar } = await abrir();
    const antes = dom.querySelector('dialog path')!.getAttribute('d');

    await tocar('tbody tr');
    await tocar('app-panel-piloto button.seguir');

    expect(texto('dialog .link')).toEqual([`${link}?piloto=4`]);
    expect(dom.querySelector('dialog path')!.getAttribute('d')).not.toBe(antes);
  });

  it('copia el link y lo confirma', async () => {
    const { texto, tocar } = await abrir();

    await tocar('button.copiar');

    expect(escribir).toHaveBeenCalledWith(link);
    expect(texto('dialog .resultado')).toEqual(['link copiado']);
  });

  it.each([
    ['falla', () => escribir.mockRejectedValue(new Error('no'))],
    [
      'no existe',
      () => Object.defineProperty(window.navigator, 'clipboard', { value: undefined }),
    ],
  ])('si el portapapeles %s, avisa y deja el link a la vista', async (_caso, romper) => {
    romper();
    const { texto, tocar } = await abrir();

    await tocar('button.copiar');

    expect(texto('dialog .resultado')).toEqual(['no se pudo copiar, copialo a mano']);
    expect(texto('dialog .link')).toEqual([link]);
  });

  it('se cierra con su botón', async () => {
    const { dom, tocar } = await abrir();

    await tocar('dialog button.cerrar');

    expect(dom.querySelector('dialog')).toBeNull();
    expect(dom.querySelector('table')).not.toBeNull();
  });

  it('se cierra cuando el navegador lo cierra con Escape', async () => {
    const { dom, actualizar } = await abrir();

    dom.querySelector('dialog')!.dispatchEvent(new Event('close'));
    actualizar();

    expect(dom.querySelector('dialog')).toBeNull();
  });
});
