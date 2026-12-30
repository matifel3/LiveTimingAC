import { TestBed } from '@angular/core/testing';

import { CLAVE, ServicioPreferencias } from './preferencias';
import { auto, mostrar, sala } from './pantalla-falsa';
import { idioma } from './textos';

describe('idioma', () => {
  // Los archivos de test comparten los módulos: el idioma no puede quedar cambiado.
  afterEach(() => idioma.set('es'));

  const autos = [
    auto({ i: 0, posicion: 1, piloto: 'Lucía Pérez' }),
    auto({ i: 1, posicion: 2, piloto: 'Beto', estado: 'boxes' }),
  ];

  /** La pantalla con el seguido, el panel abierto y un evento en el feed. */
  async function abrir() {
    const pantalla = await mostrar(sala({ autos }), '?piloto=0');
    const { dom, stomp, actualizar } = pantalla;
    stomp.clientes[0].conectar();
    stomp.clientes[0].mandar(sala({ autos: [autos[0], { ...autos[1], estado: 'desconectado' }] }));
    actualizar();
    dom.querySelector<HTMLElement>('tbody tr')!.click();
    actualizar();
    const aIngles = () => {
      TestBed.inject(ServicioPreferencias).elegir('idioma', 'en');
      actualizar();
    };
    return { ...pantalla, aIngles };
  }

  it('cambia sin recargar toda la pantalla, también el panel y el feed ya cargado', async () => {
    const { dom, texto, aIngles } = await abrir();
    expect(texto('app-feed li')[0]).toContain('se desconectó');

    aIngles();

    expect(texto('thead th')).toContain('Driver');
    expect(texto('app-feed li')[0]).toContain('disconnected');
    expect(texto('app-franja-seguido .quien')[0]).toBe('★ Lucía Pérez · P1');
    expect(texto('app-panel-piloto button.cerrar')).toEqual(['Close']);
    const visible = dom.textContent!.replace('Español', '');
    expect(visible).not.toMatch(/Piloto|Última|Cerrar|Eventos|Adelante|Atrás|Descargar|vueltas|Activa/);
    expect(visible).not.toMatch(/Carrera|Desconectado|Seguir|Mediana|Velocidad|parada/i);
  });

  it('el botón cambia, se recuerda y conserva seguido, panel y feed', async () => {
    const { dom, texto, actualizar } = await abrir();
    const boton = () => dom.querySelector<HTMLButtonElement>('button.idioma')!;

    boton().click();
    actualizar();

    expect(texto('button.idioma')).toEqual(['Español']);
    expect(localStorage.getItem(CLAVE)).toContain('"idioma":"en"');
    expect(dom.querySelector('app-panel-piloto')).not.toBeNull();
    expect(texto('app-feed li').length).toBe(1);
    expect(texto('app-franja-seguido .quien')[0]).toContain('Lucía Pérez');
    boton().click();
    actualizar();
    expect(texto('button.idioma')).toEqual(['English']);
  });

  it('los nombres se muestran tal como llegan', async () => {
    const { texto, aIngles } = await abrir();

    aIngles();

    expect(texto('tbody td.piloto button')[0]).toBe('★ Lucía Pérez');
    expect(texto('header .pista')).toEqual(['monza']);
  });
});
