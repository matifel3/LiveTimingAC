import { signal } from '@angular/core';

import type { Idioma } from './preferencias';

const ES = {
  sinDato: '—',
  /** El piloto que se sigue. */
  marcaSeguido: '★',
  /** Posiciones ganadas y perdidas desde la largada. */
  ganadas: (n: number) => (n === 0 ? '=' : `${n > 0 ? '▲' : '▼'}${Math.abs(n)}`),

  /** En la vista compacta, que no tiene la columna de estado. */
  marcaDesconectado: '✕\uFE0E',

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
    compacta: 'Compacta',
    pantallaCompleta: 'Pantalla completa',
    compartir: 'Compartir',
    /** El otro idioma, escrito en ese idioma. */
    idioma: 'English',
  },

  compartir: {
    qr: 'Código QR del link',
    copiar: 'Copiar',
    copiado: 'link copiado',
    sinCopiar: 'no se pudo copiar, copialo a mano',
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

export type Textos = typeof ES;

/** Sin un texto traducido, no compila. */
const EN: Textos = {
  sinDato: ES.sinDato,
  marcaSeguido: ES.marcaSeguido,
  ganadas: ES.ganadas,
  marcaDesconectado: ES.marcaDesconectado,

  linkInvalido: 'invalid link',
  cargando: 'loading',
  sinConexion: 'no connection, retrying',
  salaLlena: 'room is full',
  salaInactiva: 'room not active, waiting for data',
  sinPilotos: 'no drivers yet',

  activa: 'Live',
  finalizada: 'Finished',
  sinDatos: (segundos: number) => `no data for ${segundos} s`,

  opciones: {
    oscuro: 'Dark',
    compacta: 'Compact',
    pantallaCompleta: 'Full screen',
    compartir: 'Share',
    idioma: 'Español',
  },

  compartir: {
    qr: 'QR code of the link',
    copiar: 'Copy',
    copiado: 'link copied',
    sinCopiar: 'could not copy, copy it by hand',
  },

  tipos: { [-1]: '—', 0: 'Practice', 1: 'Qualifying', 2: 'Race' },

  columnas: {
    posicion: 'Pos',
    piloto: 'Driver',
    auto: 'Car',
    vueltas: 'Laps',
    ultima: 'Last',
    mejor: 'Best',
    ritmo: 'Pace',
    gapLider: 'Gap',
    intervalo: 'Interval',
    estado: 'Status',
    paradas: 'Stops',
  },
  marcaVueltas: 'L',
  marcaParadas: 'S',
  panel: {
    cerrar: 'Close',
    seguir: 'Follow',
    dejarDeSeguir: 'Unfollow',
    mediana: 'Median',
    boxes: 'Pits',
    marcaBoxes: 'P',
    noCuenta: 'not counted',
    sinVueltas: 'no laps yet',
    comparar: 'Compare with',
    nadie: 'nobody',
    velMaxima: 'Top speed',
    kmh: ES.panel.kmh,
    ultimaParada: 'Last stop',
    segundos: ES.panel.segundos,
    vueltasDesdeParada: 'Laps since stop',
  },
  seguido: {
    puesto: (posicion: number) => `P${posicion}`,
    esperando: (i: number) => `car ${i}, waiting`,
    lados: { adelante: 'Ahead', atras: 'Behind' },
    acerca: (segundos: string) => `closing ${segundos} s`,
    aleja: (segundos: string) => `pulling away ${segundos} s`,
    estable: () => 'steady',
  },
  feed: {
    titulo: 'Events',
    vacio: 'no events yet',
    mejor_sala: (tiempo: string) => `fastest lap ${tiempo}`,
    mejor_personal: (tiempo: string) => `improved lap ${tiempo}`,
    boxes: 'enters the pits',
    desconexion: 'disconnected',
    incidente: 'possible incident',
    gana: (posicion: number) => `moves up to P${posicion}`,
    pierde: (posicion: number) => `drops to P${posicion}`,
  },
  grafico: {
    titulo: 'Pace chart',
    sinVueltas: 'no laps to chart',
    punto: (piloto: string, vuelta: number, tiempo: string) => `${piloto}, lap ${vuelta}: ${tiempo}`,
  },
  descarga: {
    csv: 'Download CSV',
    json: 'Download JSON',
    seBorran: 'Laps are erased when the session changes',
    fallo: 'download failed, try again',
  },
  /** Los archivos se descargan en español: `exportar` usa `TEXTOS`. */
  archivo: ES.archivo,
  marcaIncidente: ES.marcaIncidente,
  incidente: 'Possible incident',
  estadosAuto: { en_pista: 'On track', boxes: 'Pits', desconectado: 'Disconnected' },
  vueltasDoblado: (vueltas: number) => `+${vueltas} ${vueltas === 1 ? 'lap' : 'laps'}`,
};

/** En español, sin importar el idioma elegido: para los archivos y los tests (RF-9, C13). */
export const TEXTOS = ES;

/** El idioma de la interfaz; lo cambia `ServicioPreferencias`. */
export const idioma = signal<Idioma>('es');

/** Los textos en el idioma vigente. Quien los lee al dibujar se redibuja si cambia (RF-17). */
export function textos(): Textos {
  return idioma() === 'en' ? EN : ES;
}
