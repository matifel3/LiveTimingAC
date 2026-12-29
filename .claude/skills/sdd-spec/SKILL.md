---
name: sdd-spec
description: Escribe o clarifica la spec de una rama en Docs/ramas/NN-nombre/spec.md. Usar cuando se pida /sdd-spec, armar la spec de una rama nueva o revisar sus dudas antes del plan.
argument-hint: NN-nombre [qué tiene que entrar]
---

# Spec de una rama

Rama pedida: `$ARGUMENTS`. Si no viene, proponer la siguiente sin spec de `Docs/task.md` y confirmarla.

La spec dice **qué** hace el sistema y cómo se comprueba. Clases, rutas, librerías y algoritmos van en el plan.

## Antes de escribir

1. Leer `Docs/constitucion.md`, `MEMORY.md` («Cómo trabajar» y «Pendientes»), la fila de la rama en `Docs/task.md` y las partes de la spec general (`Spec Live timing para Assetto Corsa.md`) que toca.
2. Buscar trabajo previo de esa rama: la carpeta en `Docs/ramas/` y ramas de git, también remotas (`git branch -a`). Si ya hay una spec, se continúa esa; no se empieza otra.
3. Mirar en el código qué existe hoy de lo que se pide.
4. Trabajar en la rama de git `docs/rama-NN-nombre`, creada desde `developer` actualizada. Si hay cambios sin commitear, avisar antes de cambiar de rama.

## Escribir

Usar `Docs/ramas/12-vueltas-y-ritmo/spec.md` como modelo, con estas secciones: Contexto y objetivo, Usuarios, Historias de usuario, Definiciones, Requisitos funcionales, Requisitos no funcionales, Casos límite, Fuera de alcance, Criterios de finalización y Dudas abiertas. Arriba, `Estado: borrador`.

- Requisitos numerados (`RF-1`, `RNF-1`) y en formato EARS: `CUANDO…`, `MIENTRAS…`, `SI… ENTONCES…`, `EL SISTEMA…`.
- Cada requisito dice una sola cosa y se puede comprobar. Los límites llevan número y unidad, y aclaran qué pasa en el valor exacto.
- `null` es «sin dato» y 0 ms es «sin tiempo» (C7).
- Lo que no se sabe va a «Dudas abiertas». No se inventa.

## Clarificar

Revisar el borrador como QA y buscar: términos sin definir, contradicciones con la spec general o la constitución, y qué pasa sin datos, con la sala inactiva, sin conexión, al reiniciar la sala, al desconectarse un piloto y con 0, 1 y el máximo de elementos.

- Lo que ya responden los documentos o el código se resuelve solo.
- Lo que es decisión del usuario se le pregunta, con una opción recomendada. Las respuestas se vuelcan en los requisitos.

## Límites

- Si el pedido contradice la constitución, cambia el protocolo UDP, toca la app de Python o suma dependencias, avisar y preguntar antes de escribirlo.
- La spec general prevalece. Si hay que cambiarla, decir qué y dónde; se edita con la spec de la rama ya aprobada.

## Al terminar

1. Pedir la aprobación del usuario. Recién con su sí poner `Estado: aprobada`, que exige «Dudas abiertas: Ninguna».
2. Con la spec aprobada, enlazar la rama en `Docs/task.md`, actualizar `MEMORY.md` y hacer el commit.
3. Siguiente paso: `/sdd-plan NN-nombre`.
