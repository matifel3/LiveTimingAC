/** Lo que se elige en este navegador para ver la página (RF-1 a RF-19 de la rama 19). */
export type Tema = 'claro' | 'oscuro';
export type Idioma = 'es' | 'en';
export type Vista = 'normal' | 'compacta';

export interface Preferencias {
  tema?: Tema;
  idioma?: Idioma;
  vista?: Vista;
}

const VALIDOS = {
  tema: ['claro', 'oscuro'],
  idioma: ['es', 'en'],
  vista: ['normal', 'compacta'],
};

/** Lo que no sea JSON o no sea un valor conocido se descarta, campo por campo (RF-19). */
export function leerPreferencias(guardado: string | null): Preferencias {
  let leido: unknown;
  try {
    leido = JSON.parse(guardado ?? '');
  } catch {
    return {};
  }
  const campos = Object.entries(VALIDOS).flatMap(([campo, validos]) => {
    const valor = (leido as Record<string, unknown> | null)?.[campo];
    return validos.includes(valor as string) ? [[campo, valor]] : [];
  });
  return Object.fromEntries(campos);
}

/** Sin elección, manda el dispositivo (RF-1). */
export function temaVigente(elegido: Tema | undefined, dispositivoOscuro: boolean): Tema {
  return elegido ?? (dispositivoOscuro ? 'oscuro' : 'claro');
}

/** Sin elección, español solo si es el idioma preferido del navegador (RF-15). */
export function idiomaVigente(elegido: Idioma | undefined, delNavegador: readonly string[]): Idioma {
  return elegido ?? (/^es\b/i.test(delNavegador[0] ?? '') ? 'es' : 'en');
}
