package ac.livetiming.salas;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.InetSocketAddress;
import java.time.Duration;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.stream.IntStream;

import org.junit.jupiter.api.Test;

import ac.livetiming.publicacion.AutoEstado;
import ac.livetiming.recepcion.AutoSesion;
import ac.livetiming.recepcion.AutoTiming;
import ac.livetiming.recepcion.PaqueteSesion;
import ac.livetiming.recepcion.PaqueteTiming;
import ac.livetiming.soporte.ContadoresDiagnostico;
import ac.livetiming.soporte.RelojFalso;

/** Largada, paradas, velocidad máxima y posible incidente (RB-24 a RB-26), vistos en la foto. */
class DatosCarreraTest {

	private static final String CLAVE = "0123456789abcdeffedcba9876543210";
	private static final InetSocketAddress ORIGEN = new InetSocketAddress("203.0.113.7", 50000);
	private static final int PRACTICA = 0;
	private static final int CARRERA = 2;

	private final RelojFalso reloj = new RelojFalso(Instant.parse("2026-01-01T00:00:00Z"));
	private final RegistroSalas registro = new RegistroSalas(new ContadoresDiagnostico(), reloj);
	private String emisor = "aaaaaaaa";
	private long seq;
	/** El {@code ts} de la app avanza junto con el reloj. */
	private long ts = 1000;

	// ---------- velocidad máxima (RB-25) ----------

	@Test
	void guardaLaVelocidadMaximaEnCualquierSesion() {
		for (int tipo : new int[] { PRACTICA, 1, CARRERA }) {
			sesion(tipo, "Ana");
			timing(auto(0).vel(180.0));
			timing(auto(0).vel(247.6));
			timing(auto(0).vel(90.0));

			assertThat(foto(0).velMaxima()).as("tipo %d", tipo).isEqualTo(248);
		}
	}

	@Test
	void sinVelocidadNoHayMaxima() {
		sesion(CARRERA, "Ana");
		assertThat(foto(0).velMaxima()).as("sin timing").isNull();

		timing(auto(0).vel(null));
		assertThat(foto(0).velMaxima()).isNull();

		timing(auto(0).vel(0.0));
		timing(auto(0).vel(null));
		assertThat(foto(0).velMaxima()).as("0 es un dato").isZero();
	}

	// ---------- largada (RB-24) ----------

	@Test
	void cuentaLasPosicionesGanadasYPerdidas() {
		sesion(CARRERA, "Ana", "Beto", "Ciro");
		parrilla(3);
		timing(auto(0), auto(1), auto(2));
		assertThat(ganadas(3)).containsExactly(0, 0, 0);

		timing(auto(0).puesto(2), auto(1).puesto(3), auto(2).puesto(1));

		assertThat(ganadas(3)).containsExactly(-1, -1, 2);
	}

	@Test
	void sinLargadaVistaNoHayGanadas() {
		sesion(CARRERA, "Ana", "Beto");
		timing(auto(0).vueltas(4), auto(1).vueltas(4));
		timing(auto(0).vueltas(4).puesto(2), auto(1).vueltas(4).puesto(1));

		assertThat(ganadas(2)).containsOnlyNulls();
	}

	@Test
	void antesDeLargarNoHayGanadas() {
		sesion(CARRERA, "Ana", "Beto");
		parrilla(2);

		assertThat(ganadas(2)).containsOnlyNulls();
	}

	@Test
	void enPracticaNoHayGanadas() {
		sesion(PRACTICA, "Ana", "Beto");
		parrilla(2);
		timing(auto(0), auto(1));

		assertThat(ganadas(2)).containsOnlyNulls();
	}

	@Test
	void elQueEntraDespuesNoTienePuesto() {
		sesion(CARRERA, "Ana", "Beto");
		parrilla(2);
		timing(auto(0), auto(1));

		sesion(CARRERA, "Ana", "Beto", "Ciro");
		timing(auto(0), auto(1), auto(2));

		assertThat(ganadas(3)).containsExactly(0, 0, null);
	}

	@Test
	void unDesconectadoNoTieneGanadasYElDeAtrasGanaUna() {
		sesion(CARRERA, "Ana", "Beto");
		parrilla(2);

		timing(auto(0).desconectado(), auto(1));

		assertThat(ganadas(2)).containsExactly(null, 1);
	}

	@Test
	void a10KmhExactosHayLargada() {
		sesion(CARRERA, "Ana", "Beto");
		parrilla(2);
		timing(auto(0).vel(9.9), auto(1).vel(0.0));
		assertThat(ganadas(2)).as("a menos de 10 sigue la parrilla").containsOnlyNulls();

		timing(auto(0).vel(10.0), auto(1).vel(0.0));

		assertThat(ganadas(2)).containsExactly(0, 0);
	}

	@Test
	void sinVelocidadNoHayParrilla() {
		sesion(CARRERA, "Ana", "Beto");
		timing(auto(0).vel(0.0), auto(1).vel(null));
		timing(auto(0), auto(1));

		assertThat(ganadas(2)).containsOnlyNulls();
	}

	@Test
	void sinDatosDeUnoNoHayParrillaPeroSeConservaLaAnterior() {
		sesion(CARRERA, "Ana", "Beto");
		timing(auto(0).vel(0.0));
		timing(auto(0));
		assertThat(ganadas(2)).as("de Beto no llegó nada").containsOnlyNulls();

		timing(auto(0).vel(0.0), auto(1).vel(0.0));
		sesion(CARRERA, "Ana", "Beto", "Ciro");
		timing(auto(0).vel(0.0), auto(1).vel(0.0));
		timing(auto(0), auto(1), auto(2));

		assertThat(ganadas(3)).containsExactly(0, 0, null);
	}

	@Test
	void otraParrillaEsUnaCarreraNueva() {
		sesion(CARRERA, "Ana", "Beto");
		parrilla(2);
		timing(auto(0).vel(200.0).puesto(2), auto(1).vel(210.0).puesto(1));
		assertThat(ganadas(2)).containsExactly(-1, 1);

		timing(auto(0).vel(0.0).puesto(2), auto(1).vel(0.0).puesto(1));
		assertThat(ganadas(2)).as("todavía no largó").containsOnlyNulls();
		assertThat(foto(0).velMaxima()).isNull();
		timing(auto(0).puesto(2), auto(1).puesto(1));

		assertThat(ganadas(2)).as("contra la parrilla nueva").containsExactly(0, 0);
	}

	@Test
	void todosDetenidosConVueltasNoEsUnaParrilla() {
		sesion(CARRERA, "Ana", "Beto");
		parrilla(2);
		timing(auto(0), auto(1));

		timing(auto(0).vueltas(1).vel(0.0).puesto(2), auto(1).vueltas(1).vel(0.0).puesto(1));

		assertThat(ganadas(2)).containsExactly(-1, 1);
	}

	@Test
	void reiniciarLaSalaBorraLaLargada() {
		sesion(CARRERA, "Ana", "Beto");
		parrilla(2);
		timing(auto(0), auto(1));

		sesion(PRACTICA, "Ana", "Beto");
		sesion(CARRERA, "Ana", "Beto");
		timing(auto(0), auto(1));

		assertThat(ganadas(2)).containsOnlyNulls();
	}

	@Test
	void unaParrillaDeAntesDelReinicioNoSirve() {
		sesion(CARRERA, "Ana");
		parrilla(1);
		sesion(PRACTICA, "Ana");
		sesion(CARRERA, "Ana");
		timing(auto(0));

		assertThat(ganadas(1)).containsOnlyNulls();
	}

	@Test
	void elCambioDeEmisorConservaLosPuestos() {
		sesion(CARRERA, "Ana", "Beto");
		parrilla(2);
		timing(auto(0), auto(1));

		avanzar(5001);
		emisor = "bbbbbbbb";
		timing(auto(0).puesto(2), auto(1).puesto(1));

		assertThat(ganadas(2)).containsExactly(-1, 1);
	}

	@Test
	void elQueSeFueAntesDeLaUltimaParrillaNoTienePuesto() {
		sesion(CARRERA, "Ana", "Beto");
		parrilla(2);
		timing(auto(0).vel(0.0), auto(1).vel(0.0).desconectado());
		timing(auto(0), auto(1).vel(0.0).desconectado());

		timing(auto(0), auto(1));

		assertThat(ganadas(2)).containsExactly(0, null);
	}

	@Test
	void unDesconectadoNoImpideLaParrilla() {
		sesion(CARRERA, "Ana", "Beto");
		timing(auto(0).vel(0.0), auto(1).vel(null).desconectado());

		timing(auto(0), auto(1).vel(null).desconectado());

		assertThat(ganadas(2)).containsExactly(0, null);
	}

	@Test
	void trasReiniciarLaSalaNoQuedaLaLargadaVista() {
		largar();
		assertThat(foto(0).paradas()).isZero();

		sesion(PRACTICA, "Ana");
		sesion(CARRERA, "Ana");
		timing(auto(0).vueltas(2));

		assertThat(foto(0).paradas()).isNull();
	}

	// ---------- paradas (RB-25) ----------

	@Test
	void cuentaLaParadaAlSalir() {
		largar();
		assertThat(foto(0).paradas()).isZero();

		timing(auto(0).boxes(true).vel(60.0));
		timing(auto(0).boxes(true).vel(0.0));
		timing(auto(0).boxes(true).vel(60.0));
		assertThat(foto(0).paradas()).as("todavía adentro").isZero();
		timing(auto(0));

		assertThat(foto(0).paradas()).isEqualTo(1);
		pararEnBoxes();
		assertThat(foto(0).paradas()).isEqualTo(2);
	}

	@Test
	void unDriveThroughNoCuenta() {
		largar();

		timing(auto(0).boxes(true).vel(60.0));
		timing(auto(0).boxes(true).vel(10.0));
		timing(auto(0));

		assertThat(foto(0).paradas()).isZero();
	}

	@Test
	void boxesSinDatoNoTerminaElPaso() {
		largar();

		timing(auto(0).boxes(true).vel(0.0));
		timing(auto(0).boxes(null).vel(60.0));
		assertThat(foto(0).paradas()).isZero();
		timing(auto(0).boxes(true).vel(60.0));
		timing(auto(0));

		assertThat(foto(0).paradas()).isEqualTo(1);
	}

	@Test
	void salirDeBoxesEnLaLargadaNoCuenta() {
		sesion(CARRERA, "Ana", "Beto");
		timing(auto(0).vel(0.0), auto(1).vel(0.0).boxes(true));
		timing(auto(0), auto(1).vel(0.0).boxes(true));
		timing(auto(0), auto(1).boxes(true));
		timing(auto(0), auto(1));

		assertThat(foto(1).paradas()).isZero();
	}

	@Test
	void desconectarseEnBoxesDescartaElPaso() {
		largar();

		timing(auto(0).boxes(true).vel(0.0));
		timing(auto(0).boxes(true).vel(0.0).desconectado());
		timing(auto(0));

		assertThat(foto(0).paradas()).isZero();
	}

	@Test
	void sinLargadaNiParadasEsSinDato() {
		sesion(CARRERA, "Ana");
		timing(auto(0).vueltas(3));
		assertThat(foto(0).paradas()).isNull();

		pararEnBoxes();

		assertThat(foto(0).paradas()).as("la que se vio").isEqualTo(1);
	}

	@Test
	void enPracticaNoHayParadas() {
		sesion(PRACTICA, "Ana");
		pararEnBoxes();

		assertThat(foto(0).paradas()).isNull();
	}

	@Test
	void mideDesdeLaEntradaHastaLaSalida() {
		largar();
		assertThat(foto(0).tiempoParada()).isNull();

		timing(auto(0).boxes(true).vel(60.0));
		for (int medios = 0; medios < 50; medios++) {
			timing(auto(0).boxes(true).vel(0.0));
		}
		timing(auto(0));

		assertThat(foto(0).tiempoParada()).isEqualTo(25_500L);
		pararEnBoxes();
		assertThat(foto(0).tiempoParada()).as("la última").isEqualTo(1000L);
	}

	@Test
	void masDe5SegundosSinDatosDejaElTiempoSinDato() {
		largar();
		timing(auto(0).boxes(true).vel(0.0));
		avanzar(4500);
		timing(auto(0));
		assertThat(foto(0).tiempoParada()).as("5 s exactos").isEqualTo(5000L);

		timing(auto(0).boxes(true).vel(0.0));
		avanzar(4501);
		timing(auto(0));

		assertThat(foto(0).paradas()).isEqualTo(2);
		assertThat(foto(0).tiempoParada()).isNull();
	}

	@Test
	void sinVerLaEntradaNoHayTiempo() {
		sesion(CARRERA, "Ana");
		timing(auto(0).vueltas(3).boxes(true).vel(0.0));
		timing(auto(0).vueltas(3));
		assertThat(foto(0).paradas()).isEqualTo(1);
		assertThat(foto(0).tiempoParada()).as("ya estaba adentro").isNull();

		avanzar(5000);
		timing(auto(0).vueltas(3).boxes(true).vel(0.0));
		timing(auto(0).vueltas(3));

		assertThat(foto(0).paradas()).isEqualTo(2);
		assertThat(foto(0).tiempoParada()).as("entró durante un hueco").isNull();
	}

	@Test
	void unCambioDeEmisorEnBoxesDejaElTiempoSinDato() {
		largar();
		timing(auto(0).boxes(true).vel(0.0));
		avanzar(5001);
		emisor = "bbbbbbbb";
		ts = 0;
		timing(auto(0));

		assertThat(foto(0).paradas()).isEqualTo(1);
		assertThat(foto(0).tiempoParada()).isNull();
	}

	@Test
	void cuentaVueltasDesdeLaSalida() {
		largar();
		assertThat(foto(0).vueltasDesdeParada()).isNull();
		timing(auto(0).vueltas(4).boxes(true).vel(0.0));
		// La línea de meta está dentro de la calle de boxes.
		timing(auto(0).vueltas(5).boxes(true).vel(60.0));
		timing(auto(0).vueltas(5));
		assertThat(foto(0).vueltasDesdeParada()).isZero();

		timing(auto(0).vueltas(7));

		assertThat(foto(0).vueltasDesdeParada()).isEqualTo(2);
	}

	@Test
	void lasVueltasSonDesdeLaUltimaParada() {
		largar();
		for (int vuelta : new int[] { 2, 6 }) {
			timing(auto(0).vueltas(vuelta));
			timing(auto(0).vueltas(vuelta).boxes(true).vel(0.0));
			timing(auto(0).vueltas(vuelta));
		}

		timing(auto(0).vueltas(7));

		assertThat(foto(0).paradas()).isEqualTo(2);
		assertThat(foto(0).vueltasDesdeParada()).isEqualTo(1);
	}

	// ---------- posible incidente (RB-26) ----------

	@Test
	void enLaParrillaNoHayIncidenteAunqueAntesSeMoviera() {
		sesion(CARRERA, "Ana", "Beto");
		timing(auto(0), auto(1));

		for (int medios = 0; medios < 12; medios++) {
			parrilla(2);
		}

		assertThat(foto(0).incidente()).isFalse();
	}

	@Test
	void avisaALos5SegundosExactos() {
		largar();
		timing(auto(0).vel(9.9));
		detenido(9);
		avanzar(499);
		llega(auto(0).vel(0.0));
		assertThat(foto(0).incidente()).as("4999 ms").isFalse();

		avanzar(1);
		llega(auto(0).vel(0.0));

		assertThat(foto(0).incidente()).isTrue();
		assertThat(foto(1).incidente()).isFalse();
	}

	@Test
	void sinLargadaVistaExigeHaberseMovido() {
		sesion(CARRERA, "Ana");
		timing(auto(0).vueltas(3).vel(0.0));
		for (int medios = 0; medios < 12; medios++) {
			timing(auto(0).vueltas(3).vel(0.0));
		}
		assertThat(foto(0).incidente()).isFalse();

		timing(auto(0).vueltas(3));
		for (int medios = 0; medios < 11; medios++) {
			timing(auto(0).vueltas(3).vel(0.0));
		}

		assertThat(foto(0).incidente()).isTrue();
	}

	@Test
	void avisaDelQueNoLargo() {
		sesion(CARRERA, "Ana", "Beto");
		for (int medios = 0; medios < 20; medios++) {
			parrilla(2);
		}
		timing(auto(0).vel(0.0), auto(1));
		assertThat(foto(0).incidente()).as("en la parrilla no cuenta").isFalse();
		detenido(9);
		assertThat(foto(0).incidente()).as("4,5 s después de la largada").isFalse();

		detenido(1);

		assertThat(foto(0).incidente()).isTrue();
	}

	@Test
	void seQuitaAlMoverseEntrarABoxesODesconectarse() {
		for (Datos cambio : List.of(auto(0).vel(10.0), auto(0).vel(0.0).boxes(true), auto(0).vel(0.0).desconectado(),
				auto(0).vel(null))) {
			largar();
			detenido(11);
			assertThat(foto(0).incidente()).isTrue();

			timing(cambio);
			assertThat(foto(0).incidente()).isFalse();
			detenido(1);

			assertThat(foto(0).incidente()).as("empieza de cero").isFalse();
			timing(auto(0));
		}
	}

	@Test
	void masDe1500MsSinDatosEmpiezaDeCero() {
		largar();
		detenido(11);
		avanzar(1000);
		detenido(1);
		assertThat(foto(0).incidente()).as("1500 ms exactos").isTrue();

		avanzar(1501);
		assertThat(foto(0).viejo()).isTrue();
		assertThat(foto(0).incidente()).as("dato viejo").isFalse();
		detenido(10);
		assertThat(foto(0).incidente()).isFalse();
		detenido(1);

		assertThat(foto(0).incidente()).isTrue();
	}

	@Test
	void enPracticaNoAvisa() {
		sesion(PRACTICA, "Ana");
		timing(auto(0));
		detenido(20);

		assertThat(foto(0).incidente()).isFalse();
	}

	// ---------- borrado ----------

	@Test
	void elCambioDePilotoBorraSusDatos() {
		sesion(CARRERA, "Ana", "Beto");
		parrilla(2);
		timing(auto(0).vel(200.0), auto(1).vel(210.0));

		sesion(CARRERA, "Otro", "Beto");

		assertThat(foto(0).velMaxima()).isNull();
		assertThat(foto(1).velMaxima()).isEqualTo(210);
		timing(auto(0), auto(1));
		assertThat(ganadas(2)).containsExactly(null, 0);
	}

	@Test
	void elNombreVacioNoBorra() {
		sesion(CARRERA, "Ana");
		timing(auto(0).vel(200.0));

		sesion(CARRERA, "");
		sesion(CARRERA, "Ana");

		assertThat(foto(0).velMaxima()).isEqualTo(200);
	}

	@Test
	void laBajaDeVueltasBorraParadasYMaxima() {
		sesion(CARRERA, "Ana");
		timing(auto(0).vueltas(5).boxes(true).vel(0.0));
		timing(auto(0).vueltas(5).vel(250.0));
		assertThat(foto(0).paradas()).isEqualTo(1);

		timing(auto(0).vueltas(0).vel(50.0));
		assertThat(foto(0).velMaxima()).as("una baja suelta no borra").isEqualTo(250);
		timing(auto(0).vueltas(0).vel(60.0));

		assertThat(foto(0).velMaxima()).isEqualTo(60);
		assertThat(foto(0).paradas()).isNull();
	}

	// ---------- ayudas ----------

	private AutoEstado foto(int i) {
		return registro.porClave(CLAVE).orElseThrow().foto(reloj.instant()).autos().stream()
				.filter(auto -> auto.i() == i).findFirst().orElseThrow();
	}

	/** Recién largada. Beto queda en movimiento: si no, con Ana detenida habría otra parrilla. */
	private void largar() {
		sesion(CARRERA, "Ana", "Beto");
		parrilla(2);
		timing(auto(0), auto(1));
	}

	/** Entra, se detiene y sale: un segundo y medio. */
	private void pararEnBoxes() {
		timing(auto(0).boxes(true).vel(60.0));
		timing(auto(0).boxes(true).vel(0.0));
		timing(auto(0));
	}

	/** Ana detenida en pista, durante esa cantidad de timing. */
	private void detenido(int veces) {
		for (int n = 0; n < veces; n++) {
			timing(auto(0).vel(0.0));
		}
	}

	/** De los autos 0 a n - 1, en ese orden. */
	private List<Integer> ganadas(int n) {
		return IntStream.range(0, n).mapToObj(i -> foto(i).ganadas()).toList();
	}

	/** Todos detenidos, cada uno en el puesto de su número. */
	private void parrilla(int n) {
		timing(IntStream.range(0, n).mapToObj(i -> auto(i).vel(0.0)).toArray(Datos[]::new));
	}

	private void avanzar(long ms) {
		reloj.avanzar(Duration.ofMillis(ms));
		ts += ms;
	}

	/** Cada nombre es un auto, desde el 0. */
	private void sesion(int tipo, String... pilotos) {
		AutoSesion[] autos = new AutoSesion[pilotos.length];
		for (int i = 0; i < pilotos.length; i++) {
			autos[i] = new AutoSesion(i, pilotos[i], "tcr", "");
		}
		registro.aplicar(new PaqueteRecibido(new PaqueteSesion(CLAVE, emisor, ++seq, null, null, "monza", "gp", tipo,
				"", Arrays.asList(autos)), ORIGEN));
	}

	/** Llega medio segundo después que el anterior. */
	private void timing(Datos... autos) {
		avanzar(500);
		llega(autos);
	}

	/** Llega ahora. */
	private void llega(Datos... autos) {
		registro.aplicar(new PaqueteRecibido(new PaqueteTiming(CLAVE, emisor, ++seq, null, null, ts,
				List.of(autos).stream().map(Datos::armar).toList()), ORIGEN));
	}

	/** En pista, a 100 km/h, en la vuelta 0 y en el puesto {@code i + 1}. */
	private static Datos auto(int i) {
		return new Datos(i);
	}

	private static final class Datos {
		private final int i;
		private Integer puesto;
		private Integer vueltas = 0;
		private Double vel = 100.0;
		private Boolean boxes = false;
		private Boolean conectado = true;

		Datos(int i) {
			this.i = i;
			this.puesto = i + 1;
		}

		Datos puesto(int valor) {
			puesto = valor;
			return this;
		}

		Datos vueltas(int valor) {
			vueltas = valor;
			return this;
		}

		Datos vel(Double valor) {
			vel = valor;
			return this;
		}

		Datos boxes(Boolean valor) {
			boxes = valor;
			return this;
		}

		Datos desconectado() {
			conectado = false;
			return this;
		}

		AutoTiming armar() {
			return new AutoTiming(i, puesto, puesto, vueltas, 0.5, 0.0, 0.0, vel, 1000, 0, 0, boxes, conectado);
		}
	}
}
