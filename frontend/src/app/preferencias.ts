import { DestroyRef, Injectable, InjectionToken, computed, inject, signal } from '@angular/core';

import { idioma as idiomaDeTextos } from './textos';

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

export const CLAVE = 'livetiming.preferencias';

/** Lo que se usa de la ventana del navegador; los tests la reemplazan. */
export type Ventana = Pick<Window, 'document' | 'navigator' | 'location'> & {
  readonly localStorage: Pick<Storage, 'getItem' | 'setItem'>;
  matchMedia?: Window['matchMedia'];
};

export const VENTANA = new InjectionToken<Ventana>('VENTANA', {
  providedIn: 'root',
  factory: () => window,
});

const consultaOscuro = (ventana: Ventana) => ventana.matchMedia?.('(prefers-color-scheme: dark)');

/** Con el almacenamiento bloqueado, hasta leerlo falla (RF-19). */
function leerGuardado(ventana: Ventana): Preferencias {
  try {
    return leerPreferencias(ventana.localStorage.getItem(CLAVE));
  } catch {
    return {};
  }
}

function aplicar({ document }: Ventana, tema: Tema, idioma: Idioma): void {
  document.documentElement.dataset['tema'] = tema;
  document.documentElement.lang = idioma;
  idiomaDeTextos.set(idioma);
}

/** Antes de arrancar Angular, para que la página no se dibuje con otro tema. */
export function aplicarAlDocumento(ventana: Ventana): void {
  const { tema, idioma } = leerGuardado(ventana);
  aplicar(
    ventana,
    temaVigente(tema, !!consultaOscuro(ventana)?.matches),
    idiomaVigente(idioma, ventana.navigator.languages),
  );
}

/** El tema, el idioma y la vista vigentes. Solo guarda lo que el usuario elige (RNF-4). */
@Injectable({ providedIn: 'root' })
export class ServicioPreferencias {
  private readonly ventana = inject(VENTANA);
  private readonly elegidas = signal(leerGuardado(this.ventana));
  private readonly dispositivoOscuro = signal(false);

  readonly tema = computed(() => temaVigente(this.elegidas().tema, this.dispositivoOscuro()));
  readonly idioma = computed(() =>
    idiomaVigente(this.elegidas().idioma, this.ventana.navigator.languages),
  );
  readonly vista = computed<Vista>(() => this.elegidas().vista ?? 'normal');

  constructor() {
    const consulta = consultaOscuro(this.ventana);
    this.dispositivoOscuro.set(!!consulta?.matches);
    const alCambiar = (cambio: { matches: boolean }) => {
      this.dispositivoOscuro.set(cambio.matches);
      this.aplicar();
    };
    consulta?.addEventListener('change', alCambiar);
    inject(DestroyRef).onDestroy(() => consulta?.removeEventListener('change', alCambiar));
    this.aplicar();
  }

  elegir<C extends keyof Preferencias>(campo: C, valor: NonNullable<Preferencias[C]>): void {
    this.elegidas.update((elegidas) => ({ ...elegidas, [campo]: valor }));
    try {
      this.ventana.localStorage.setItem(CLAVE, JSON.stringify(this.elegidas()));
    } catch {
      // Sin almacenamiento vale hasta recargar, sin avisar (RF-19).
    }
    this.aplicar();
  }

  private aplicar(): void {
    aplicar(this.ventana, this.tema(), this.idioma());
  }
}
