package ac.livetiming.salas;

import ac.livetiming.recepcion.AutoTiming;

/** Lo que se deduce de los timing de un auto durante la sesión (RB-24 a RB-26). Solo lo toca el hilo escritor (C5). */
class DatosCarrera {

	/** A menos de esto, en km/h, el auto está detenido; desde esto, en movimiento. */
	private static final double EN_MOVIMIENTO = 10;

	/** Posición en la última parrilla formada antes de la largada; null si no se conoce. */
	private Integer puesto;
	/** La mayor {@code vel} recibida, en km/h; null si no hubo ninguna. */
	private Double velMaxima;

	/** Un paso por boxes en curso. */
	private static final class Paso {
		private boolean detenido;
		/** Empezó antes de la largada: no es una parada. */
		private boolean anulado;
	}

	/** null si el auto no está en boxes. */
	private Paso paso;
	private int paradas;

	/** Procesa un timing ya aplicado al auto. */
	void aplicar(AutoTiming datos, boolean enCarrera) {
		if (enCarrera) {
			contarParadas(datos);
		}
		if (datos.vel() != null && (velMaxima == null || datos.vel() > velMaxima)) {
			velMaxima = datos.vel();
		}
	}

	/** Una parada cuenta al salir de boxes, y solo si el auto se detuvo. Un {@code boxes} null no dice nada (RB-25). */
	private void contarParadas(AutoTiming datos) {
		if (Boolean.FALSE.equals(datos.conectado())) {
			paso = null;
		} else if (Boolean.TRUE.equals(datos.boxes())) {
			if (paso == null) {
				paso = new Paso();
			}
			paso.detenido |= detenido(datos);
		} else if (Boolean.FALSE.equals(datos.boxes()) && paso != null) {
			if (paso.detenido && !paso.anulado) {
				paradas++;
			}
			paso = null;
		}
	}

	/** Alguien se movió después de la parrilla. */
	void largar() {
		if (paso != null) {
			paso.anulado = true;
		}
	}

	/** Sin velocidad no está ni detenido ni en movimiento. */
	static boolean detenido(AutoTiming datos) {
		return datos.vel() != null && datos.vel() < EN_MOVIMIENTO;
	}

	static boolean enMovimiento(AutoTiming datos) {
		return datos.vel() != null && datos.vel() >= EN_MOVIMIENTO;
	}

	/** Con la parrilla formada; null para el que no está en ella. */
	void enParrilla(Integer posicion) {
		puesto = posicion;
	}

	/** Deja todo como en un auto nuevo. */
	void borrar() {
		puesto = null;
		borrarParadasYMaxima();
	}

	void borrarParadasYMaxima() {
		paso = null;
		paradas = 0;
		velMaxima = null;
	}

	int paradas() {
		return paradas;
	}

	Integer puesto() {
		return puesto;
	}

	/** Redondeada al entero. El float evita que un valor absurdo desborde. */
	Integer velMaxima() {
		return velMaxima == null ? null : (Integer) Math.round(velMaxima.floatValue());
	}
}
