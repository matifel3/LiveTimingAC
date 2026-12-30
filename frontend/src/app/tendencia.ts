import { AutoEstado } from './estado-sala';

/** La tendencia compara la diferencia actual con la de este tiempo antes. */
export const VENTANA_MS = 10_000;
/** Cuánto más vieja puede ser la muestra de comparación: si las fotos se frenaron, ya no son 10 s. */
const MARGEN_MS = 2_000;
/** Un cambio menor es «estable». */
const UMBRAL_MS = 200;

export type Lado = 'adelante' | 'atras';

export interface Vecino {
  /** El auto y su piloto: si cambia cualquiera de los dos, es otro vecino. */
  quien: string;
  diferencia: number | null;
}

/** Un lado sin vecino no viene. */
export type Vecinos = Partial<Record<Lado, Vecino>>;

export type Muestra = Vecinos & { instante: number };

export interface Tendencia {
  sentido: 'acerca' | 'aleja' | 'estable';
  /** En ms; negativo si la diferencia bajó. */
  cambio: number;
}

/** Las filas anterior y posterior a la del auto `i`, con la diferencia que muestra la tabla. */
export function vecinos(filas: AutoEstado[], i: number): Vecinos {
  const orden = [...filas].sort((a, b) => a.posicion - b.posicion);
  const lugar = orden.findIndex((fila) => fila.i === i);
  if (lugar < 0) {
    return {};
  }
  const vecino = ({ i, piloto }: AutoEstado, diferencia: number | null) => ({
    quien: `${i} ${piloto}`,
    diferencia,
  });
  const [anterior, propia, posterior] = [orden[lugar - 1], orden[lugar], orden[lugar + 1]];
  return {
    ...(anterior && { adelante: vecino(anterior, propia.intervalo) }),
    ...(posterior && { atras: vecino(posterior, posterior.intervalo) }),
  };
}

/** null si falta algún dato para saberlo: nunca se estima (RF-11). */
export function tendencia(muestras: Muestra[], lado: Lado, hoy: number): Tendencia | null {
  // Vienen en orden: es la última de hace 10 s o más.
  const referencia = muestras.filter((m) => m.instante <= hoy - VENTANA_MS).length - 1;
  if (referencia < 0 || muestras[referencia].instante < hoy - VENTANA_MS - MARGEN_MS) {
    return null;
  }
  const ventana = muestras.slice(referencia).map((m) => m[lado]);
  const [antes, ahora] = [ventana[0], ventana.at(-1)];
  if (
    antes?.diferencia == null ||
    ahora?.diferencia == null ||
    ventana.some((v) => v?.quien !== antes.quien) ||
    // Sin ningún cambio en la ventana, la diferencia no se actualizó.
    ventana.every((v) => v?.diferencia === antes.diferencia)
  ) {
    return null;
  }
  const cambio = ahora.diferencia - antes.diferencia;
  const sentido = cambio <= -UMBRAL_MS ? 'acerca' : cambio >= UMBRAL_MS ? 'aleja' : 'estable';
  return { sentido, cambio };
}
