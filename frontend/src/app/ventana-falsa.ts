import { CLAVE, Ventana } from './preferencias';

/** Una ventana de navegador de mentira: almacenamiento, dispositivo e idiomas a elección. */
export function ventanaFalsa({
  guardado = null as string | null,
  oscuro = false,
  idiomas = ['es-AR'],
  sinAlmacenamiento = false,
} = {}) {
  const datos = new Map<string, string>(guardado === null ? [] : [[CLAVE, guardado]]);
  const oyentes = new Set<(cambio: { matches: boolean }) => void>();
  const fallar = () => {
    throw new Error('bloqueado');
  };
  const ventana = {
    document: document.implementation.createHTMLDocument(),
    navigator: { languages: idiomas },
    location: { origin: 'https://ejemplo.test' },
    localStorage: sinAlmacenamiento
      ? { getItem: fallar, setItem: fallar }
      : {
          getItem: (clave: string) => datos.get(clave) ?? null,
          setItem: (clave: string, valor: string) => void datos.set(clave, valor),
        },
    matchMedia: () => ({
      matches: oscuro,
      addEventListener: (_: string, oyente: (c: { matches: boolean }) => void) => oyentes.add(oyente),
      removeEventListener: (_: string, oyente: (c: { matches: boolean }) => void) =>
        oyentes.delete(oyente),
    }),
  };
  return {
    ventana: ventana as unknown as Ventana,
    datos,
    cambiarDispositivo: (matches: boolean) => oyentes.forEach((oyente) => oyente({ matches })),
  };
}
