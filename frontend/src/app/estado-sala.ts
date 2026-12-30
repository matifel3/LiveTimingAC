/** La foto de una sala que existe, como la mandan REST y STOMP (RC). Los tiempos van en ms; null es sin dato. */
export interface EstadoSala {
  codigo: string;
  estado: 'activa' | 'sin_datos' | 'finalizada';
  /** null con la sala activa; si no, los ms desde el último paquete aceptado. */
  sinDatosMs: number | null;
  pista: string | null;
  layout: string | null;
  /** -1 desconocido, 0 práctica, 1 qualy, 2 carrera. */
  tipo: number;
  /** Cuántas veces se borró el plantel: si cambia, las vueltas ya no son las mismas. */
  reinicios: number;
  autos: AutoEstado[];
}

/** Una fila de la tabla (RC). */
export interface AutoEstado {
  i: number;
  posicion: number;
  piloto: string;
  auto: string | null;
  vueltas: number | null;
  ultima: number | null;
  mejor: number | null;
  gapLider: number | null;
  intervalo: number | null;
  vueltasDoblado: number | null;
  estado: 'en_pista' | 'boxes' | 'desconectado';
  viejo: boolean;
  mejorGlobal: boolean;
  mejorPersonal: boolean;
  /** El ritmo en ms (RB-22); null sin ninguna vuelta que cuente. */
  ritmo: number | null;
  /** Cambia cuando cambian las vueltas guardadas del auto. */
  versionVueltas: number;
  /** La mayor velocidad que informó, en km/h. */
  velMaxima: number | null;
  /** Posiciones ganadas desde la largada; negativo si perdió. null si no se conoce su puesto. */
  ganadas: number | null;
  paradas: number | null;
  /** De la última parada, en ms: el paso completo por boxes. */
  tiempoParada: number | null;
  vueltasDesdeParada: number | null;
  /** Detenido en pista desde hace 5 s o más, en carrera. */
  incidente: boolean;
  /** Parte de la vuelta recorrida, de 0 a 1. */
  spline: number | null;
}

/** De una sala que no existe solo llega el estado. */
export type RespuestaSala = EstadoSala | { estado: 'inactiva' };
