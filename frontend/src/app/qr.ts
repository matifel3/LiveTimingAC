import qrcode from 'qrcode-generator';

/** Módulos en blanco alrededor que pide la norma para que la cámara lo encuentre. */
const MARGEN = 4;

/** La sala y, si hay, el piloto seguido: nada más de la barra de direcciones (RF-10, RF-11). */
export function linkDeLaVista(origen: string, codigo: string, seguido: number | null): string {
  return `${origen}/s/${codigo}${seguido === null ? '' : `?piloto=${seguido}`}`;
}

/** Los módulos oscuros como el `d` de un camino SVG, en un cuadro de `lado` × `lado`. */
export function dibujarQr(texto: string): { lado: number; trazo: string } {
  const qr = qrcode(0, 'M');
  qr.addData(texto);
  qr.make();
  const modulos = qr.getModuleCount();
  let trazo = '';
  for (let fila = 0; fila < modulos; fila++) {
    for (let columna = 0; columna < modulos; columna++) {
      if (qr.isDark(fila, columna)) {
        trazo += `M${columna + MARGEN} ${fila + MARGEN}h1v1h-1z`;
      }
    }
  }
  return { lado: modulos + 2 * MARGEN, trazo };
}
