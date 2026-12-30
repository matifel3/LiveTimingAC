package ac.livetiming.salas;

import java.time.Duration;
import java.time.Instant;

import ac.livetiming.recepcion.AutoTiming;

/** Lo que se deduce de los timing de un auto durante la sesión (RB-24 a RB-26). Solo lo toca el hilo escritor (C5). */
class DatosCarrera {

	/** A menos de esto, en km/h, el auto está detenido; desde esto, en movimiento. */
	private static final double EN_MOVIMIENTO = 10;

	/** Posición en la última parrilla formada antes de la largada; null si no se conoce. */
	private Integer puesto;
	/** La mayor {@code vel} recibida, en km/h; null si no hubo ninguna. */
	private Double velMaxima;

	/** Con más que esto sin datos no se sabe cuánto duró la parada. */
	private static final Duration HUECO = Duration.ofSeconds(5);

	/** Detenido en pista desde hace esto o más, es un posible incidente (RB-26). */
	private static final Duration POSIBLE_INCIDENTE = Duration.ofSeconds(5);
	/** Con más que esto entre dos timing, la cuenta empieza de nuevo. */
	private static final Duration CORTE = Duration.ofMillis(1500);

	/** Un paso por boxes en curso. */
	private static final class Paso {
		/** El {@code ts} en que entró. */
		private final long entrada;
		/** No se vio la entrada, o en el medio faltaron datos. */
		private boolean sinTiempo;
		private boolean detenido;
		/** Empezó antes de la largada: no es una parada. */
		private boolean anulado;

		Paso(long entrada) {
			this.entrada = entrada;
		}
	}

	/** null si el auto no está en boxes. */
	private Paso paso;
	private int paradas;
	/** De la última parada, en ms; null si no hubo o no se pudo medir. */
	private Long tiempoParada;
	private Integer vueltasAlSalir;
	/** Último {@code boxes} con dato; null si no hubo. */
	private Boolean ultimoBoxes;
	/** Se lo vio en movimiento en esta carrera. */
	private boolean seMovio;
	/** El último timing lo dio conectado, fuera de boxes y detenido. */
	private boolean paradoEnPista;
	/** Desde cuándo se cuenta para el posible incidente; null si no corre. */
	private Instant paradoDesde;
	private boolean incidente;
	/** Cuándo llegó el timing anterior del auto. */
	private Instant anteriorEn;

	/** Procesa un timing ya aplicado al auto. {@code vueltas} son las contadas por su historial. */
	void aplicar(AutoTiming datos, Integer vueltas, long ts, Instant ahora, boolean enCarrera, boolean largadaVista) {
		if (enCarrera) {
			Duration sinDatos = anteriorEn == null ? Duration.ZERO : Duration.between(anteriorEn, ahora);
			contarParadas(datos, vueltas, ts, sinDatos.compareTo(HUECO) > 0);
			if (sinDatos.compareTo(CORTE) > 0) {
				paradoDesde = null;
			}
			vigilar(datos, ahora, largadaVista);
		}
		if (datos.boxes() != null) {
			ultimoBoxes = datos.boxes();
		}
		anteriorEn = ahora;
		if (datos.vel() != null && (velMaxima == null || datos.vel() > velMaxima)) {
			velMaxima = datos.vel();
		}
	}

	/** Una parada cuenta al salir de boxes, y solo si el auto se detuvo. Un {@code boxes} null no dice nada (RB-25). */
	private void contarParadas(AutoTiming datos, Integer vueltas, long ts, boolean hueco) {
		if (paso != null && hueco) {
			paso.sinTiempo = true;
		}
		if (Boolean.FALSE.equals(datos.conectado())) {
			paso = null;
		} else if (Boolean.TRUE.equals(datos.boxes())) {
			if (paso == null) {
				paso = new Paso(ts);
				paso.sinTiempo = hueco || !Boolean.FALSE.equals(ultimoBoxes);
			}
			paso.detenido |= detenido(datos);
		} else if (Boolean.FALSE.equals(datos.boxes()) && paso != null) {
			if (paso.detenido && !paso.anulado) {
				paradas++;
				tiempoParada = paso.sinTiempo ? null : (Long) (ts - paso.entrada);
				vueltasAlSalir = vueltas;
			}
			paso = null;
		}
	}

	/** Sin haber visto la largada solo cuenta uno que antes se movió: si no, puede estar esperando largar. */
	private void vigilar(AutoTiming datos, Instant ahora, boolean largadaVista) {
		seMovio |= enMovimiento(datos);
		paradoEnPista = !Boolean.FALSE.equals(datos.conectado()) && !Boolean.TRUE.equals(datos.boxes()) && detenido(datos);
		if (!paradoEnPista || !largadaVista && !seMovio) {
			paradoDesde = null;
		} else if (paradoDesde == null) {
			paradoDesde = ahora;
		}
		incidente = paradoDesde != null && Duration.between(paradoDesde, ahora).compareTo(POSIBLE_INCIDENTE) >= 0;
	}

	/** Alguien se movió después de la parrilla. */
	void largar(Instant ahora) {
		if (paradoEnPista) {
			paradoDesde = ahora;
		}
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
		dejarDeVigilar();
	}

	private void dejarDeVigilar() {
		seMovio = false;
		paradoDesde = null;
		incidente = false;
	}

	/** Deja todo como en un auto nuevo. */
	void borrar() {
		puesto = null;
		ultimoBoxes = null;
		dejarDeVigilar();
		paradoEnPista = false;
		anteriorEn = null;
		borrarParadasYMaxima();
	}

	void borrarParadasYMaxima() {
		paso = null;
		paradas = 0;
		tiempoParada = null;
		vueltasAlSalir = null;
		velMaxima = null;
	}

	int paradas() {
		return paradas;
	}

	/** Según el último timing: si es viejo, ya no vale. */
	boolean incidente() {
		return incidente;
	}

	Long tiempoParada() {
		return tiempoParada;
	}

	/** Las completadas desde que salió de la última parada; null si no hubo ninguna. */
	Integer vueltasDesdeParada(Integer vueltas) {
		return vueltas == null || vueltasAlSalir == null ? null : (Integer) (vueltas - vueltasAlSalir);
	}

	Integer puesto() {
		return puesto;
	}

	/** Redondeada al entero. El float evita que un valor absurdo desborde. */
	Integer velMaxima() {
		return velMaxima == null ? null : (Integer) Math.round(velMaxima.floatValue());
	}
}
