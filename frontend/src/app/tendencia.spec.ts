import { formatearCambio } from './formatos';
import { auto } from './pantalla-falsa';
import { Muestra, tendencia, vecinos } from './tendencia';

const HOY = 1_000_000;

describe('vecinos', () => {
  const filas = [
    auto({ i: 5, posicion: 3, piloto: 'Carla', intervalo: 700 }),
    auto({ i: 0, posicion: 1, piloto: 'Ana' }),
    auto({ i: 9, posicion: 2, piloto: 'Beto', intervalo: 1500 }),
  ];

  it('son la fila anterior y la posterior, con la diferencia de cada lado', () => {
    const { adelante, atras } = vecinos(filas, 9);

    expect(adelante?.diferencia).toBe(1500);
    expect(atras?.diferencia).toBe(700);
    expect(adelante?.quien).not.toBe(atras?.quien);
  });

  it('el líder no tiene a nadie adelante y el último, a nadie atrás', () => {
    expect(vecinos(filas, 0).adelante).toBeUndefined();
    expect(vecinos(filas, 0).atras?.diferencia).toBe(1500);
    expect(vecinos(filas, 5).adelante?.diferencia).toBe(700);
    expect(vecinos(filas, 5).atras).toBeUndefined();
  });

  it('un auto que no está en la tabla no tiene vecinos', () => {
    expect(vecinos(filas, 7)).toEqual({});
  });

  it('otro piloto en el mismo auto es otro vecino', () => {
    const cambiadas = filas.map((f) => (f.i === 0 ? { ...f, piloto: 'Dani' } : f));

    expect(vecinos(cambiadas, 9).adelante?.quien).not.toBe(vecinos(filas, 9).adelante?.quien);
  });
});

describe('tendencia', () => {
  /** Muestras del vecino de adelante: hace cuántos ms, la diferencia y quién era. */
  const muestras = (...datos: [number, number | null, string?][]): Muestra[] =>
    datos.map(([hace, diferencia, quien = 'Ana']) => ({
      instante: HOY - hace,
      adelante: { quien, diferencia },
    }));
  const deAdelante = (...datos: [number, number | null, string?][]) =>
    tendencia(muestras(...datos), 'adelante', HOY);

  it.each([
    [1200, 1000, 'acerca', -200],
    [1199, 1000, 'estable', -199],
    [1000, 1199, 'estable', 199],
    [1000, 1200, 'aleja', 200],
  ])('de %i a %i ms: %s', (antes, ahora, sentido, cambio) => {
    expect(deAdelante([10_000, antes], [0, ahora])).toEqual({ sentido, cambio });
  });

  it('compara contra la última muestra de hace 10 s o más, no contra las intermedias', () => {
    expect(deAdelante([15_000, 5000], [10_400, 2000], [9_999, 9000], [0, 1500])).toEqual({
      sentido: 'acerca',
      cambio: -500,
    });
  });

  it('con menos de 10 s de muestras no hay tendencia', () => {
    expect(deAdelante()).toBeNull();
    expect(deAdelante([9_999, 2000], [0, 1000])).toBeNull();
  });

  it('una referencia de hace más de 12 s no sirve: las fotos se frenaron', () => {
    expect(deAdelante([12_000, 2000], [0, 1000])?.cambio).toBe(-1000);
    expect(deAdelante([12_001, 2000], [0, 1000])).toBeNull();
    // Las que se frenaron llegan todas juntas.
    expect(deAdelante([15_000, 2000], [0, 1500], [0, 1000])).toBeNull();
  });

  it('si el vecino cambió en el medio no hay tendencia, aunque haya vuelto', () => {
    expect(deAdelante([10_000, 2000, 'Beto'], [0, 1000])).toBeNull();
    expect(deAdelante([10_000, 2000], [5000, 1500, 'Beto'], [0, 1000])).toBeNull();
  });

  it('un vecino distinto de antes de la ventana no molesta', () => {
    expect(deAdelante([12_000, 9000, 'Beto'], [10_000, 2000], [0, 1000])?.cambio).toBe(-1000);
  });

  it('una diferencia que no se actualizó en 10 s no es «estable»', () => {
    expect(deAdelante([10_000, 1000], [5000, 1000], [0, 1000])).toBeNull();
    // Volvió al mismo valor, pero se actualizó.
    expect(deAdelante([10_000, 1000], [5000, 1100], [0, 1000])?.sentido).toBe('estable');
  });

  it('si dejan de llegar fotos se apaga sola', () => {
    const viejas = muestras([10_000, 2000], [0, 1000]);

    expect(tendencia(viejas, 'adelante', HOY + 2000)).not.toBeNull();
    expect(tendencia(viejas, 'adelante', HOY + 2001)).toBeNull();
  });

  it('sin la diferencia actual o la de hace 10 s no hay tendencia', () => {
    expect(deAdelante([10_000, null], [5000, 1500], [0, 1000])).toBeNull();
    expect(deAdelante([10_000, 2000], [5000, 1500], [0, null])).toBeNull();
  });

  it('sin vecino de ese lado no hay tendencia', () => {
    expect(tendencia(muestras([10_000, 2000], [0, 1000]), 'atras', HOY)).toBeNull();
  });
});

describe('formatearCambio', () => {
  it.each([
    [-400, '0.4'],
    [200, '0.2'],
    [1250, '1.3'],
    [-1250, '1.3'],
  ])('%i ms es %s, sin signo', (ms, texto) => {
    expect(formatearCambio(ms)).toBe(texto);
  });
});
