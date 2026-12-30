import { AutoEstado, EstadoSala } from './estado-sala';

/** El `tipo` de una sesión de carrera. */
export const CARRERA = 2;

/** Algo que le pasó a un piloto entre dos fotos seguidas. */
export interface Evento {
  tipo: 'mejor_sala' | 'mejor_personal' | 'boxes' | 'desconexion' | 'incidente' | 'gana' | 'pierde';
  i: number;
  piloto: string;
  hora: Date;
  /** De la mejor vuelta, en ms. */
  tiempo?: number;
  /** La nueva, al ganar o perder una. */
  posicion?: number;
}

/**
 * Lo que cambió de una foto a la siguiente. Solo cuentan los autos que están en las dos con el mismo
 * piloto y ya tenían datos en la primera; `seguido` es el `i` del auto que se sigue, que tiene además eventos propios.
 */
export function detectarEventos(
  antes: EstadoSala,
  ahora: EstadoSala,
  seguido: number | null,
  hoy: Date,
): Evento[] {
  const comunes = [...ahora.autos]
    .sort((a, b) => a.posicion - b.posicion)
    .flatMap((nuevo) => {
      const viejo = antes.autos.find((a) => a.i === nuevo.i && a.piloto === nuevo.piloto);
      // Sin `vueltas` todavía no tuvo ningún timing: su estado y su posición no son reales (RF-22).
      return viejo && viejo.vueltas !== null ? [{ viejo, nuevo }] : [];
    });
  const mejorDeAntes = Math.min(...antes.autos.map((a) => a.mejor ?? Infinity));
  const eventos: Evento[] = [];
  const agregar = (
    { i, piloto }: AutoEstado,
    tipo: Evento['tipo'],
    dato: Pick<Evento, 'tiempo' | 'posicion'> = {},
  ) => eventos.push({ tipo, i, piloto, hora: hoy, ...dato });

  for (const { viejo, nuevo } of comunes) {
    const tiempo = nuevo.mejor;
    if (tiempo !== null && tiempo < (viejo.mejor ?? Infinity)) {
      // Igualar la mejor de la sala también la marca en la tabla, pero no es mejorarla.
      if (nuevo.mejorGlobal && tiempo < mejorDeAntes) {
        agregar(nuevo, 'mejor_sala', { tiempo });
      } else if (nuevo.i === seguido) {
        agregar(nuevo, 'mejor_personal', { tiempo });
      }
    }
    if (viejo.estado === 'en_pista' && nuevo.estado === 'boxes') {
      agregar(nuevo, 'boxes');
    }
    if (viejo.estado !== 'desconectado' && nuevo.estado === 'desconectado') {
      agregar(nuevo, 'desconexion');
    }
    if (!viejo.incidente && nuevo.incidente) {
      agregar(nuevo, 'incidente');
    }
  }

  if (antes.tipo === CARRERA && ahora.tipo === CARRERA) {
    // El puesto se compara solo entre los que siguen conectados: que otro entre o se vaya no lo cambia.
    const conectados = comunes.filter(
      ({ viejo, nuevo }) => viejo.estado !== 'desconectado' && nuevo.estado !== 'desconectado',
    );
    const deAntes = [...conectados].sort((a, b) => a.viejo.posicion - b.viejo.posicion);
    conectados.forEach((auto, puesto) => {
      const puestoDeAntes = deAntes.indexOf(auto);
      const { posicion, i } = auto.nuevo;
      if (puesto < puestoDeAntes) {
        agregar(auto.nuevo, 'gana', { posicion });
      } else if (puesto > puestoDeAntes && i === seguido) {
        agregar(auto.nuevo, 'pierde', { posicion });
      }
    });
  }
  return eventos;
}
