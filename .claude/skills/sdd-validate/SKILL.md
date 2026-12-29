---
name: sdd-validate
description: Valida una rama terminada contra su spec, plan, tareas y constitución, y da un veredicto con evidencia. Usar cuando se pida /sdd-validate o antes de abrir el PR de una rama a developer.
argument-hint: NN-nombre
---

# Validar una rama

Rama pedida: `$ARGUMENTS`. Si no viene, usar la rama activa según `MEMORY.md`.

Se comprueba, no se arregla: los fallos se informan y se corrigen solo si el usuario lo pide. Nada se da por cumplido porque la tarea esté tildada o porque `MEMORY.md` lo diga.

## Preparar

1. Leer `Docs/constitucion.md`, `MEMORY.md`, la `spec.md`, el `plan.md` y el `tasks.md` de la rama y las reglas de la spec general que toca.
2. Ubicar el código: la rama `feature/...` o, si ya se integró, `developer` o `main`. Decir qué commit se valida y mirar su diff contra `developer`.
3. Anotar `git status`: al final tiene que quedar igual.

## Comprobar

1. **Tests.** Los de todo lo que la rama toca, con los comandos de «Test» de `CLAUDE.md` (en el frontend, `npx ng test --watch=false`). Guardar cantidades y fallos.
2. **Requisitos.** Recorrer cada RF, RNF, caso límite y criterio de finalización. Para cada uno, buscar el código y el test que lo prueba, y leer el test: tiene que fallar si la regla se rompe.
3. **Reglas rotas a propósito.** En una copia fuera del repo (carpeta temporal), romper de a una las reglas principales y correr los tests. La que nadie detecta es un hueco.
4. **Constitución.** Correr el «Se verifica» de los principios que la rama puede afectar; siempre C1, C3, C5, C8, C9, C11 y C13.
5. **Punta a punta.** Backend real con `python tests/correr_app.py` (desde `AppPython/`); si hay interfaz, en Chrome a 360 px y en escritorio, sin scroll horizontal. Cerrar después solo los procesos propios y dejar `config.ini` como estaba, sin `link.txt`.
6. **Documentos.** Todas las tareas tildadas con razón, la spec general y el plan maestro al día (C3) y sin claves de sala en el diff.

Lo que solo se puede probar en AC lo hace el usuario: queda como «sin comprobar», nunca como cumplido.

## Informe

Empezar por el veredicto: **Cumplida**, **No cumplida** o **Falta comprobar** (sin fallos, pero con algo pendiente, como la prueba en AC). Después:

- Tabla solo con lo que no cumple, no tiene test o no se pudo comprobar: requisito, qué pasa y evidencia (`archivo:línea` o salida). De los demás alcanza la cantidad.
- Tests corridos con su resultado, y cuántas reglas rotas se detectaron.

## Al terminar

1. Registrar en `MEMORY.md` `**Validación de la rama NN** (fecha)` con el veredicto y los números, y los fallos en «Pendientes».
2. Si está cumplida, ofrecer el PR (`gh pr create --base developer`). No hacer push ni abrirlo sin el sí del usuario.
