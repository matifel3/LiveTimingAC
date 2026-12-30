import { idioma } from './app/textos';

/** Los tests miran la página en español y sin preferencias de una corrida anterior (C11). */
Object.defineProperty(window.navigator, 'languages', { get: () => ['es-AR'], configurable: true });

afterEach(() => {
  window.localStorage?.clear();
  idioma.set('es');
});
