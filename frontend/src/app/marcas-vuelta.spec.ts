import { auto, mostrar, sala } from './pantalla-falsa';

describe('marcaVioletaYVerdeConSimbolo', () => {
  const autos = [
    auto({ i: 0, posicion: 1, mejorGlobal: true }),
    auto({ i: 1, posicion: 2, mejorPersonal: true }),
  ];

  it.each([
    ['mejorGlobal en la celda Mejor', 1, '.mejor', '◆', 'var(--global)'],
    ['mejorPersonal en la celda Última', 2, '.ultima', '▲', 'var(--personal)'],
  ])('%s', async (_caso, fila, celda, simbolo, color) => {
    const { dom } = await mostrar(sala({ autos }));

    const marca = dom.querySelector<HTMLElement>(`tbody tr:nth-child(${fila}) ${celda} .marca`)!;

    expect(marca.textContent).toContain(simbolo);
    // El tiempo no se puede perder al marcar la celda.
    expect(marca.textContent).toContain(celda === '.mejor' ? '1:22.000' : '1:23.456');
    expect(marca.style.color).toBe(color);
  });

  it('sin marca no hay color ni símbolo', async () => {
    const { dom } = await mostrar(sala({ autos: [auto()] }));

    expect(dom.querySelector('tbody .marca')).toBeNull();
    expect(dom.querySelector('tbody tr')!.textContent).not.toMatch(/[◆▲]/);
  });

  /** La opacidad de la marca o de sus contenedores aclararía el color que mide `estilos.spec.ts`. */
  function opacidad(marca: HTMLElement): number {
    let total = 1;
    for (let e: HTMLElement | null = marca; e; e = e.parentElement) {
      total *= Number(getComputedStyle(e).opacity || 1);
    }
    return total;
  }

  it.each([
    ['desconectada', 'activa'],
    ['sin conexión', 'sin conexión'],
  ])('las marcas no se aclaran en una fila %s', async (_fila, caso) => {
    const marcado = auto({ mejorGlobal: true, mejorPersonal: true });
    const { dom, stomp, actualizar } = await mostrar(
      sala({ autos: [caso === 'activa' ? { ...marcado, estado: 'desconectado' } : marcado] }),
    );
    if (caso !== 'activa') {
      stomp.clientes[0].conectar();
      stomp.clientes[0].cortar();
      actualizar();
    }

    const marcas = [...dom.querySelectorAll<HTMLElement>('tbody .marca')];

    expect(marcas.length).toBe(2);
    for (const marca of marcas) {
      expect(opacidad(marca)).toBe(1);
    }
  });
});
