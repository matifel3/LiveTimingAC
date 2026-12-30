package ac.livetiming.salas;

import ac.livetiming.recepcion.AutoTiming;

/** Lo que se deduce de los timing de un auto durante la sesión (RB-24 a RB-26). Solo lo toca el hilo escritor (C5). */
class DatosCarrera {

	/** La mayor {@code vel} recibida, en km/h; null si no hubo ninguna. */
	private Double velMaxima;

	/** Procesa un timing ya aplicado al auto. */
	void aplicar(AutoTiming datos) {
		if (datos.vel() != null && (velMaxima == null || datos.vel() > velMaxima)) {
			velMaxima = datos.vel();
		}
	}

	/** Deja todo como en un auto nuevo. */
	void borrar() {
		borrarParadasYMaxima();
	}

	void borrarParadasYMaxima() {
		velMaxima = null;
	}

	/** Redondeada al entero. El float evita que un valor absurdo desborde. */
	Integer velMaxima() {
		return velMaxima == null ? null : (Integer) Math.round(velMaxima.floatValue());
	}
}
