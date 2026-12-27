# Historia — 33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo

> Bitácora de la feature `33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** leader
- **Inicio:** 2026-12-27

### Plan

_—_

### Notas

- 2026-12-27 — leader: create 33_permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo; origin/main 14245ba
- 2026-12-27 — leader: terminó spec_author — specs/33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo/process_spec_author.md

### Intervenciones del humano

- 2026-12-27 — decisión — agente: leader — comenzar el desarrollo del issue 33 con scope harness
- 2026-12-27 — pedido de cambio — agente: leader — cambios al spec: Q2 entra en esta feature (Copy-Item/cp/copy de PowerShell desde ruta protegida hacia fuera del repo se permite; hacia ruta protegida y Move-Item desde ruta protegida se siguen bloqueando); Q4 aceptada; Q1 y Q3 aceptadas con la propuesta por defecto; Q5 aceptada: crear el issue «Reconocer en el guard las rutas de Git Bash del propio repositorio»
- 2026-12-27 — aclaración — agente: leader — el humano dice «si no hay más dudas, queda aprobado el spec» tras pedir los cambios; se interpreta como aprobación condicionada a que los cambios pedidos queden incorporados: el leader presentará el spec revisado y pedirá confirmar antes de pasar a in_progress

### Próximo paso

_—_

## Bitácora

### 2026-12-27 — 33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo (importada del issue #33)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #33.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-27 — 33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo (spec)
- **Agente:** spec_author.
- **Cambios:** reproducción del bloqueo (un `cp -r scripts harness.json` a la carpeta temporal de la sesión, bloqueado, y 16 casos con el `command` real del hook, `design.md` §1); `requirements.md` (R1-R27), `design.md` y `tasks.md` (T1-T8); `status` a `spec_ready`. Reemplaza parcialmente la feature 3 R96.
- **Próximo:** el leader pide al humano la aprobación del spec y las respuestas a Q1-Q3 de `process_spec_author.md`.
