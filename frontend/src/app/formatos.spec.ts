import { formatearGanadas, formatearGap, formatearHora, formatearTiempo } from './formatos';
import { TEXTOS } from './textos';

describe('formateaTiempos', () => {
  it.each([
    [83456, '1:23.456'],
    [723456, '12:03.456'],
    [59999, '0:59.999'],
    [60000, '1:00.000'],
    [5, '0:00.005'],
  ])('%i ms es %s', (ms, texto) => {
    expect(formatearTiempo(ms)).toBe(texto);
  });

  it.each([null, 0])('%s es sin dato', (ms) => {
    expect(formatearTiempo(ms)).toBe(TEXTOS.sinDato);
  });
});

it('formateaLaHora con dos cifras y en 24 horas', () => {
  expect(formatearHora(new Date(2026, 11, 24, 0, 5, 9))).toBe('00:05:09');
  expect(formatearHora(new Date(2026, 11, 24, 14, 13, 22))).toBe('14:13:22');
});

describe('formateaGaps', () => {
  it.each([
    [1234, '+1.2'],
    [1250, '+1.3'],
    [83400, '+83.4'],
    [0, '+0.0'],
  ])('%i ms es %s', (ms, texto) => {
    expect(formatearGap(ms)).toBe(texto);
  });

  it('sin dato', () => {
    expect(formatearGap(null)).toBe(TEXTOS.sinDato);
  });

  it.each([
    [1, '+1 vuelta'],
    [2, '+2 vueltas'],
  ])('doblado %i es %s, en lugar del tiempo', (vueltas, texto) => {
    expect(formatearGap(null, vueltas)).toBe(texto);
  });
});

it.each([
  [2, '▲2'],
  [-1, '▼1'],
  [0, '='],
  [null, '—'],
])('con %s posiciones ganadas dice «%s»', (ganadas, texto) => {
  expect(formatearGanadas(ganadas)).toBe(texto);
});
