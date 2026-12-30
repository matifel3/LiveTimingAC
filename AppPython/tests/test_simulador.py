# -*- coding: utf-8 -*-
"""El ac falso con carrera=True: lo que hace falta para probar la rama 14 de punta a punta."""
import os
import sys
import unittest

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, 'fake_ac'))

import ac  # noqa: E402
from acsys import CS  # noqa: E402

PASO = 0.1


class SimuladorTest(unittest.TestCase):

    def setUp(self):
        self.addCleanup(ac.configurar)

    def correr(self, segundos, **opciones):
        """Por auto, una muestra (velocidad, en boxes, vueltas) cada 0,1 s."""
        ac.configurar(n_autos=5, **opciones)
        muestras = [[] for _ in range(5)]
        for _ in range(int(segundos / PASO)):
            ac.avanzar(PASO)
            for i, lista in enumerate(muestras):
                lista.append((ac.getCarState(i, CS.SpeedKMH), ac.isCarInPitline(i), ac.getCarState(i, CS.LapCount)))
        return muestras

    def test_laParrillaEsperaDetenidaOchoSegundos(self):
        for lista in self.correr(12, carrera=True):
            self.assertTrue(all(m == (0.0, 0, 0) for m in lista[:79]))
            self.assertGreater(lista[-1][0], 10)

    def test_hayUnaParadaUnDriveThroughYUnAutoDetenidoEnPista(self):
        autos = self.correr(150, carrera=True)
        # Despues de largar.
        parados = [[m for m in lista[90:] if m[0] < 10] for lista in autos]

        self.assertAlmostEqual(len(parados[0]) * PASO, ac.PARADA, delta=1)
        self.assertTrue(all(m[1] for m in parados[0]), 'el 0 se detiene en boxes')
        self.assertTrue(any(m[1] for m in autos[1]), 'el 1 pasa por boxes')
        self.assertEqual(parados[1], [])
        self.assertAlmostEqual(len(parados[4]) * PASO, ac.INCIDENTE, delta=1)
        self.assertFalse(any(m[1] for m in parados[4]), 'el ultimo se detiene en pista')
        for lista in autos[:2]:
            self.assertEqual(lista[-1][1:], (0, 2), 'salieron de boxes')

    def test_sinLaOpcionLarganEnMovimiento(self):
        for lista in self.correr(3):
            self.assertGreater(lista[4][0], 10)


if __name__ == '__main__':
    unittest.main()
