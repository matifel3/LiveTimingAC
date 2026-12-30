import { TestBed } from '@angular/core/testing';

import { BarraOpciones } from './barra-opciones';
import { VENTANA } from './preferencias';
import { ventanaFalsa } from './ventana-falsa';

describe('barra de opciones: pantalla completa', () => {
  function abrir({ soporte = true, rechaza = false } = {}) {
    const { ventana } = ventanaFalsa();
    const documento = ventana.document;
    let completa: Element | null = null;
    const cambiar = (elemento: Element | null) => {
      completa = elemento;
      documento.dispatchEvent(new Event('fullscreenchange'));
      return Promise.resolve();
    };
    Object.defineProperties(documento, {
      fullscreenEnabled: { value: soporte },
      fullscreenElement: { get: () => completa },
      exitFullscreen: { value: () => cambiar(null) },
    });
    documento.documentElement.requestFullscreen = () =>
      rechaza ? Promise.reject(new Error('no')) : cambiar(documento.documentElement);
    TestBed.configureTestingModule({ providers: [{ provide: VENTANA, useValue: ventana }] });
    const fixture = TestBed.createComponent(BarraOpciones);
    fixture.componentRef.setInput('haySala', false);
    fixture.detectChanges();
    const boton = () => fixture.nativeElement.querySelector('button.completa') as HTMLButtonElement;
    const marcado = () => {
      fixture.detectChanges();
      return boton().getAttribute('aria-pressed');
    };
    return { boton, marcado, salirPorFuera: () => cambiar(null) };
  }

  it('entra y sale, también cuando se sale sin el botón', () => {
    const { boton, marcado, salirPorFuera } = abrir();
    expect(marcado()).toBe('false');

    boton().click();
    expect(marcado()).toBe('true');
    boton().click();
    expect(marcado()).toBe('false');
    boton().click();
    salirPorFuera();
    expect(marcado()).toBe('false');
  });

  it('si el navegador lo rechaza queda como estaba', () => {
    const { boton, marcado } = abrir({ rechaza: true });

    boton().click();

    expect(marcado()).toBe('false');
  });

  it('sin soporte no hay botón', () => {
    expect(abrir({ soporte: false }).boton()).toBeNull();
  });
});
