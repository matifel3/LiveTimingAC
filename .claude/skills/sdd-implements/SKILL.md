---
name: sdd-implements
description: Implementa una tarea T-NN de una rama con sus tests, la tilda, actualiza MEMORY.md y hace el commit. Usar cuando se pida /sdd-implements o hacer una tarea de Docs/ramas.
argument-hint: NN-nombre T-NN
---

# Implementar una tarea

Pedido: `$ARGUMENTS`. Si falta la tarea, tomar la primera sin tildar de la rama y decir cuál es.

Se hace **una tarea por vez**. Al terminarla se para, salvo que el usuario haya pedido varias; en ese caso va un commit por cada una.

## Antes de tocar código

1. Leer `Docs/constitucion.md`, `MEMORY.md` y la `spec.md`, el `plan.md` y el `tasks.md` de la rama.
2. Comprobar que las tareas de las que depende estén tildadas.
3. Trabajar en la rama de git que dice el `tasks.md` (`feature/...`), creada desde `developer` actualizada si todavía no existe. Nunca en `main` ni en `developer`. Si hay cambios ajenos sin commitear, avisar.
4. Si la tarea la hace el usuario (prueba en AC), explicarle los pasos y qué anotar, y parar.
5. Si la tarea contradice la spec, la constitución o el código real, avisar y preguntar.

## Implementar

- Solo lo que pide la tarea, con el cambio más chico que la cumple. Lo que se descubra de paso va a «Pendientes» de `MEMORY.md`.
- Los tests van junto con el código, con los nombres del plan. Un bug se arregla empezando por un test que falla (C10).
- Todo en español, salvo los términos del framework y los campos del protocolo (C13).
- Sin preguntar no se tocan el protocolo UDP, la app de Python, los binarios ni las dependencias.

## Verificar

Correr lo del lado que se tocó:

| Se tocó | Comandos |
| --- | --- |
| Backend | `cd backend && ./mvnw -B clean test` |
| Frontend | `cd frontend && npx ng test --watch=false` (antes `npm ci` si falta `node_modules`) |
| App de Python | `cd AppPython && python -m unittest discover -s tests && python tests/check_py33.py`, más `tests/listener.py` junto con `tests/correr_app.py`: sin pérdidas ni inválidos |

- Comprobar el «Hecho cuando» punto por punto. Si pide «falla al agregar temporalmente…», meter la violación, ver el test en rojo y revertir solo eso.
- La interfaz se mira además en Chrome, a 360 px y en escritorio.
- Después de correr la app, `config.ini` tiene que quedar como estaba y sin `link.txt`: no se sube ninguna clave de sala.

Si algo falla o no se puede ejecutar, la tarea **no se tilda**: informar qué pasó, con la salida.

## Al terminar

1. Tildar la tarea en el `tasks.md`.
2. En `MEMORY.md`, sumar a «Hecho» `**Rama NN, T-NN** (fecha)` con qué se hizo, lo que no se ve en el código y el resultado real de los tests. Actualizar «Pendientes» y el «Siguiente paso».
3. Commit en la rama, solo con los archivos de la tarea: `T-NN: descripción`. No hacer push sin que lo pidan.
4. Informar qué se corrió y con qué resultado, si el cambio altera algo de la spec general y cuál es la tarea siguiente. Si era la última, sigue `/sdd-validate NN-nombre`.
