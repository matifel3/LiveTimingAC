# -*- coding: utf-8 -*-
"""Diagnostico de llegada: que se anota en el log, con el ac falso."""
import os
import sys
import unittest
from unittest import mock

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, 'fake_ac'))
sys.path.insert(0, os.path.join(os.path.dirname(AQUI), 'apps', 'python', 'LiveTiming'))

import ac  # noqa: E402  (el falso)
from lt import lector  # noqa: E402


class LlegadaTest(unittest.TestCase):

    def setUp(self):
        ac.configurar(n_autos=2, silencioso=True)
        self.lineas = []
        parche = mock.patch.object(lector, 'log', self.lineas.append)
        parche.start()
        self.addCleanup(parche.stop)
        self.lector = lector.Lector()
        self.addCleanup(self.lector.cerrar)

    def _anotar(self, ahora):
        del self.lineas[:]
        self.lector.diagnostico_llegada(ahora)
        return [l for l in self.lineas if ' auto=' in l]

    def test_anotaSoloElAutoQueCambiaYCadaDiezSegundosTodos(self):
        self.assertEqual(len(self._anotar(0.0)), 2)
        self.assertEqual(self._anotar(0.5), [])

        ac._sim['autos'][1]['vueltas'] += 1
        cambios = self._anotar(1.0)
        self.assertEqual(len(cambios), 1, cambios)
        self.assertIn('CAMBIO t=1.0 auto=1', cambios[0])

        self.assertEqual(len(self._anotar(10.0)), 2)

    def test_avisaSiNoExisteElCampoDeLlegada(self):
        self._anotar(0.0)
        self.assertIn('LLEGADA FALTA acsys.CS.RaceFinished', self.lineas)


if __name__ == '__main__':
    unittest.main()
