---
name: sdd-tasks
description: Divide el plan de una rama en tareas T-NN de menos de 30 minutos en Docs/ramas/NN-nombre/tasks.md. Usar cuando se pida /sdd-tasks o armar las tareas de una rama.
argument-hint: NN-nombre
---

# Tareas de una rama

Rama pedida: `$ARGUMENTS`. Si no viene, usar la rama activa según `MEMORY.md`.

## Antes de escribir

1. Leer `Docs/constitucion.md`, `MEMORY.md` y la `spec.md` y el `plan.md` de la rama.
2. Si la spec no está aprobada o falta el plan, parar y avisar.
3. Buscar el número de tarea más alto en `Docs/` y `MEMORY.md`, y también en las ramas `docs/rama-*` sin integrar. La numeración es única en todo el proyecto y sigue desde ahí.
4. Seguir en la rama de git `docs/rama-NN-nombre`.

## Escribir

Usar `Docs/ramas/12-vueltas-y-ritmo/tasks.md` como modelo: encabezado con rama, dependencias, rango de tareas, qué cubre y enlaces; después las tareas, agrupadas por parte (Backend, Frontend, App, Comprobación).

```
- [ ] **T-NN** Qué se hace, en una frase.
  *Cubre:* RF-n, C-n. *Hecho cuando:* condición que se puede comprobar.
```

- Menos de 30 minutos cada una, y el proyecto queda en verde al terminarla.
- Van en orden de dependencia. Los tests van en la misma tarea que el código que prueban.
- «Hecho cuando» nombra tests, un comando con su resultado o algo que se ve. «Funciona bien» no sirve.
- Una tarea vuelca lo nuevo en la spec general y el plan maestro, si el plan lo pide.
- Las últimas son la prueba de punta a punta con el simulador y, si hace falta, la prueba en AC, marcada «(la hace el usuario)».

## Comprobar antes de entregar

- Cada RF y RNF de la spec está en el «Cubre» de alguna tarea.
- Cada archivo y cada test del plan entra en alguna tarea.
- Ninguna tarea hace algo que no esté en la spec o el plan.

## Al terminar

1. Actualizar la fila de la rama en `Docs/task.md` y el «Siguiente paso» de `MEMORY.md`, y hacer el commit.
2. Mostrar la lista y ofrecer el PR de los documentos a `developer` (`gh pr create --base developer`). No hacer push ni abrirlo sin el sí del usuario.
3. Siguiente paso, con los documentos en `developer`: `/sdd-implements NN-nombre T-NN`.
