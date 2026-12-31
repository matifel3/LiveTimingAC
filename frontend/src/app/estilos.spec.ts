// Los tests corren en Node: se lee el disco sin sumar @types/node (C1).
const fs = (globalThis as any).process.getBuiltinModule('node:fs');

/**
 * jsdom no calcula el diseño: se comprueba que las reglas estén escritas. El efecto se mide a mano en
 * un navegador.
 */
describe('pantalla-sala: estilos', () => {
  const css: string = fs
    .readFileSync('src/app/pantalla-sala.css', 'utf-8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ');
  const celular = '@container (width < 600px)';
  const intermedio = '@container (600px <= width < 1000px)';
  const base = css.slice(0, css.indexOf('@container'));
  const enCelular = css.slice(css.indexOf(celular), css.indexOf(intermedio));
  const enIntermedio = css.slice(css.indexOf(intermedio));

  it('los rangos de ancho no dejan huecos para anchos fraccionarios', () => {
    expect(css.match(/@(media|container)[^{]*/g)!.map((m) => m.trim())).toEqual([
      '@media (width < 1000px)',
      '@container (width < 1000px)',
      celular,
      intermedio,
    ]);
  });

  it('la tabla se adapta al ancho de su contenedor y no al de la ventana', () => {
    expect(base).toContain('.sala { container-type: inline-size; }');
  });

  it('a pantalla completa, la tabla tapada no recibe el teclado', () => {
    expect(base).toContain(
      '@media (width < 1000px) { .sala:has(+ app-panel-piloto) { visibility: hidden; } ' +
        'app-barra-opciones:has(~ .disposicion > app-panel-piloto) { visibility: hidden; } }',
    );
  });

  it('con sin conexión las filas viejas y desconectadas se siguen distinguiendo', () => {
    expect(base).toContain('.atenuada .viejo, .atenuada .desconectado { color: inherit; }');
    expect(base).toContain('.atenuada .desconectado { background: var(--fondo-apagado); }');
  });

  it('la franja del seguido queda a la vista al bajar', () => {
    expect(base).toContain('.sala > app-franja-seguido { position: sticky; top: 0;');
  });

  it('un layout largo se parte', () => {
    expect(base).toContain('h1, .layout { overflow-wrap: anywhere; }');
  });

  it('en escritorio los nombres tienen un tope relativo al ancho', () => {
    expect(base).toContain('max-width: min(14rem, 18cqw);');
  });

  it('en celular los nombres usan todo el lugar de su celda', () => {
    expect(enCelular).toContain('.piloto, .auto { max-width: none; }');
  });

  it('en celular las paradas comparten la celda del auto', () => {
    expect(enCelular).toContain('tr > :nth-child(11) { grid-area: coche;');
    expect(base).toContain('.corta { display: none; }');
  });

  it('entre 600 y 999 px los nombres se cortan antes', () => {
    expect(enIntermedio).toContain('.piloto { max-width: 16cqw; }');
    expect(enIntermedio).toContain('.auto { max-width: 8cqw; }');
  });
});

/** Contraste WCAG entre dos colores `#rgb` o `#rrggbb`. */
function contraste(uno: string, otro: string): number {
  const luz = (color: string) => {
    const hex = color.length === 4 ? [...color.slice(1)].map((c) => c + c) : color.slice(1).match(/../g)!;
    const [r, g, b] = hex.map((v) => {
      const c = parseInt(v, 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [clara, oscura] = [luz(uno), luz(otro)].sort((a, b) => b - a);
  return (clara + 0.05) / (oscura + 0.05);
}

describe('temas', () => {
  const css: string = fs.readFileSync('src/styles.css', 'utf-8');
  const variables = (selector: string): Record<string, string> => {
    const bloque = css.slice(css.indexOf(`${selector} {`)).split('}')[0];
    return Object.fromEntries(
      [...bloque.matchAll(/--([\w-]+): (#[0-9a-f]+);/g)].map((m) => [m[1], m[2]]),
    );
  };
  const textos = [
    'texto', 'tenue', 'viejo', 'apagado', 'acento', 'mal', 'bien', 'global', 'personal', 'serie-2',
  ];
  const fondos = ['fondo', 'fondo-apagado', 'abierta'];

  it.each([':root', ":root[data-tema='oscuro']"])('%s contrasta 4,5:1 o más', (selector) => {
    const color = variables(selector);
    for (const texto of textos) {
      for (const fondo of fondos) {
        expect(contraste(color[texto], color[fondo]), `${texto} sobre ${fondo}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('los dos temas definen las mismas variables', () => {
    expect(Object.keys(variables(":root[data-tema='oscuro']"))).toEqual(Object.keys(variables(':root')));
  });

  it('ningún componente tiene un color fijo', () => {
    const archivos: string[] = fs.readdirSync('src/app');
    const conEstilo = archivos.filter((a) => a.endsWith('.css') || (a.endsWith('.ts') && !a.endsWith('.spec.ts')));
    expect(conEstilo).toContain('pantalla-sala.css');
    for (const archivo of conEstilo) {
      const contenido: string = fs.readFileSync(`src/app/${archivo}`, 'utf-8');
      expect(contenido.match(/#[0-9a-fA-F]{3,8}\b|rgba?\(/g), archivo).toBeNull();
    }
  });
});

describe('pantalla-sala: vista compacta', () => {
  const css: string = fs.readFileSync('src/app/pantalla-compacta.css', 'utf-8').replace(/\s+/g, ' ');

  it('deja posición, piloto, última, mejor y gap', () => {
    expect(css).toContain('.compacta tr > :is(:nth-child(3), :nth-child(4), :nth-child(7), :nth-child(9), :nth-child(10), :nth-child(11)), .compacta .ganadas { display: none; }');
  });

  it('en celular cada auto ocupa una línea', () => {
    expect(css).toContain("@container (width < 600px) { .compacta tr { grid-template-areas: 'posicion piloto ultima mejor gap';");
  });
});
