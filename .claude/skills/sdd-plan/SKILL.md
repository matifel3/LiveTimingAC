---
name: sdd-plan
description: Escribe el plan técnico de una rama en Docs/ramas/NN-nombre/plan.md a partir de su spec aprobada. Usar cuando se pida /sdd-plan o diseñar cómo se implementa una rama.
argument-hint: NN-nombre
---

# Plan de una rama

Rama pedida: `$ARGUMENTS`. Si no viene, usar la rama activa según `MEMORY.md`.

El plan dice **cómo** se cumple la spec. No agrega requisitos: si aparece uno, se vuelve a `/sdd-spec`.

## Antes de escribir

1. Leer `Docs/constitucion.md`, `MEMORY.md`, la `spec.md` de la rama y `Docs/plan.md` (arquitectura, modelo de datos y decisiones).
2. Si la spec no está aprobada o tiene dudas abiertas, parar y avisar.
3. Leer el código que se va a tocar. Cada archivo que el plan da por existente se comprueba.
4. Seguir en la rama de git `docs/rama-NN-nombre`.

## Escribir

Usar `Docs/ramas/12-vueltas-y-ritmo/plan.md` como modelo. Encabezado con rama, spec y enlaces, y después:

1. **Resumen** y flujo de datos.
2. **Archivos y responsabilidades**, separados en backend, frontend y app según corresponda: archivo, nuevo o cambia, responsabilidad y RF que cubre.
3. **Contratos y algoritmos:** JSON nuevo, funciones puras y pseudocódigo solo donde no sea obvio.
4. **Cómo se ve**, si hay interfaz.
5. **Decisiones:** qué, por qué, alternativa descartada y RF. La numeración `D-n` sigue desde la más alta que haya en `Docs/`.
6. **Cambios a los documentos:** filas nuevas en «Reglas del backend» de la spec general y en el plan maestro (C3).
7. **Tests:** cada RF y RNF con el nombre de su test o su comprobación a mano. Los de reglas del backend nombran la regla (C9).
8. **Riesgos**, en especial lo que solo se confirma dentro de AC.

## Comprobar antes de entregar

- Todos los RF y RNF de la spec aparecen en la tabla de tests.
- C1 y C2: sin dependencias ni módulos nuevos. C3: sin interfaces de una sola implementación ni capas de más. C5: solo el hilo escritor modifica las salas. C8: la clave no sale del backend. C11: sin hora real ni `sleep`.
- Es la solución más chica que cumple la spec y reusa lo que ya existe.

Si algo choca con la constitución, avisar y preguntar; no se resuelve por cuenta propia.

## Al terminar

1. Mostrar las decisiones principales y pedir la aprobación del usuario.
2. Con su sí, actualizar `MEMORY.md` y hacer el commit.
3. Siguiente paso: `/sdd-tasks NN-nombre`.
