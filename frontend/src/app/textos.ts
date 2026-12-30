/** Todos los textos de la interfaz (RF-9, C13). */
export const TEXTOS = {
  sinDato: '—',
  /** El piloto que se sigue. */
  marcaSeguido: '★',
  /** Posiciones ganadas y perdidas desde la largada. */
  ganadas: (n: number) => (n === 0 ? '=' : `${n > 0 ? '▲' : '▼'}${Math.abs(n)}`),

  linkInvalido: 'link inválido',
  cargando: 'cargando',
  sinConexion: 'sin conexión, reintentando',
  salaLlena: 'sala llena',
  salaInactiva: 'sala no activa, esperando datos',
  sinPilotos: 'sin pilotos todavía',

  activa: 'Activa',
  finalizada: 'Finalizada',
  sinDatos: (segundos: number) => `sin datos hace ${segundos} s`,

  opciones: {
    oscuro: 'Oscuro',
  },

  tipos: { [-1]: '—', 0: 'Práctica', 1: 'Qualy', 2: 'Carrera' } as Record<number, string>,

  columnas: {
    posicion: 'Pos',
    piloto: 'Piloto',
    auto: 'Auto',
    vueltas: 'Vueltas',
    ultima: 'Última',
    mejor: 'Mejor',
    ritmo: 'Ritmo',
    gapLider: 'Gap',
    intervalo: 'Intervalo',
    estado: 'Estado',
    paradas: 'Paradas',
  },
  /** Con poco lugar: los títulos y, pegada al número de paradas, la unidad. */
  marcaVueltas: 'V',
  marcaParadas: 'P',
  panel: {
    cerrar: 'Cerrar',
    seguir: 'Seguir',
    dejarDeSeguir: 'Dejar de seguir',
    mediana: 'Mediana',
    boxes: 'Boxes',
    marcaBoxes: 'B',
    noCuenta: 'no cuenta',
    sinVueltas: 'sin vueltas todavía',
    comparar: 'Comparar con',
    nadie: 'nadie',
    velMaxima: 'Velocidad máxima',
    kmh: (velocidad: number) => `${velocidad} km/h`,
    ultimaParada: 'Última parada',
    segundos: (segundos: string) => `${segundos} s`,
    vueltasDesdeParada: 'Vueltas desde la parada',
  },
  seguido: {
    puesto: (posicion: number) => `${posicion}.º`,
    esperando: (i: number) => `auto ${i}, esperando`,
    lados: { adelante: 'Adelante', atras: 'Atrás' },
    acerca: (segundos: string) => `se acerca ${segundos} s`,
    aleja: (segundos: string) => `se aleja ${segundos} s`,
    estable: () => 'estable',
  },
  feed: {
    titulo: 'Eventos',
    vacio: 'sin eventos todavía',
    mejor_sala: (tiempo: string) => `mejor vuelta de la sala ${tiempo}`,
    mejor_personal: (tiempo: string) => `mejoró su vuelta ${tiempo}`,
    boxes: 'entra a boxes',
    desconexion: 'se desconectó',
    incidente: 'posible incidente',
    gana: (posicion: number) => `pasa al ${posicion}.º`,
    pierde: (posicion: number) => `cae al ${posicion}.º`,
  },
  grafico: {
    titulo: 'Gráfico de ritmo',
    sinVueltas: 'sin vueltas para graficar',
    punto: (piloto: string, vuelta: number, tiempo: string) => `${piloto}, vuelta ${vuelta}: ${tiempo}`,
  },
  descarga: {
    csv: 'Descargar CSV',
    json: 'Descargar JSON',
    seBorran: 'Las vueltas se borran al cambiar de sesión',
    fallo: 'la descarga falló, probá de nuevo',
  },
  /** Lo que se escribe dentro de los archivos que se descargan. */
  archivo: {
    pista: 'Pista',
    layout: 'Layout',
    tipo: 'Tipo',
    descarga: 'Descarga',
    columnas: ['Piloto', 'Auto', 'Vuelta', 'Tiempo (ms)', 'Boxes', 'Cuenta'],
    si: 'sí',
    no: 'no',
    prefijo: 'vueltas',
    sinPista: 'sala',
    sinTipo: 'sesion',
  },
  /** Detenido en pista, en carrera. El selector evita que se dibuje como emoji. */
  marcaIncidente: '⚠\uFE0E',
  incidente: 'Posible incidente',
  estadosAuto: { en_pista: 'En pista', boxes: 'Boxes', desconectado: 'Desconectado' },
  vueltasDoblado: (vueltas: number) => `+${vueltas} ${vueltas === 1 ? 'vuelta' : 'vueltas'}`,
};
