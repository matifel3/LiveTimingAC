import { textos } from './textos';

/** `m:ss.mmm`; los minutos crecen sin tope. null y 0 son sin dato (RF-9). */
export function formatearTiempo(ms: number | null): string {
  if (!ms) {
    return textos().sinDato;
  }
  const minutos = Math.floor(ms / 60_000);
  const segundos = ((ms % 60_000) / 1000).toFixed(3).padStart(6, '0');
  return `${minutos}:${segundos}`;
}

/** Segundos con un decimal (`+1.2`). Un auto doblado muestra las vueltas en lugar del tiempo (RF-9, RF-3). */
export function formatearGap(ms: number | null, vueltasDoblado: number | null = null): string {
  if (vueltasDoblado !== null) {
    return textos().vueltasDoblado(vueltasDoblado);
  }
  // Se redondea en décimas enteras: (1250 / 1000).toFixed(1) daría 1.3, pero 1150 daría 1.1.
  return ms === null ? textos().sinDato : `+${(Math.round(ms / 100) / 10).toFixed(1)}`;
}

/** `HH:mm:ss`, en la hora del navegador. */
export function formatearHora(fecha: Date): string {
  return [fecha.getHours(), fecha.getMinutes(), fecha.getSeconds()]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}

/** Cuánto cambió una diferencia, en segundos con un decimal y sin signo: el sentido lo dice el texto. */
export function formatearCambio(ms: number): string {
  return (Math.round(Math.abs(ms) / 100) / 10).toFixed(1);
}

/** `▲2`, `▼1` o `=`; null es sin dato. */
export function formatearGanadas(ganadas: number | null): string {
  return ganadas === null ? textos().sinDato : textos().ganadas(ganadas);
}
