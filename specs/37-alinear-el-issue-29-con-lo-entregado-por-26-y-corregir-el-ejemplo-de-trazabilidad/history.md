# Historia — 37-alinear-el-issue-29-con-lo-entregado-por-26-y-corregir-el-ejemplo-de-trazabilidad

> Bitácora de la feature `37-alinear-el-issue-29-con-lo-entregado-por-26-y-corregir-el-ejemplo-de-trazabilidad`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** leader
- **Inicio:** 2026-12-27

### Plan

_—_

### Notas

- 2026-12-27 — leader: rama `create` `37_alinear-el-issue-29-con-lo-entregado-por-26-y-corregir-el-ejemplo-de-trazabilidad`, origin/main `6ef561c`.
- 2026-12-27 — leader: la importación falló porque `(PR #36)` en «Depende de» se leyó como dependencia; se editó el body del issue #37 con `gh issue edit` (`(PR #36)` → `(PR 36)`, dos líneas) y se reintentó con éxito.

- 2026-12-27 — leader: creado el issue #49 (importador debe ignorar PRs en «Depende de»), pedido por el humano.
- 2026-12-27 — leader: terminó spec_author — specs/37-alinear-el-issue-29-con-lo-entregado-por-26-y-corregir-el-ejemplo-de-trazabilidad/process_spec_author.md

### Intervenciones del humano

- 2026-12-27 — decisión — agente: leader — pide importar el issue 37 con scope `harness`.
- 2026-12-27 — aclaración — agente: leader — el #36 es un PR, no un issue; no debe tratarse como dependencia.
- 2026-12-27 — decisión — agente: leader — autoriza editar el body del issue #37 con `gh issue edit` y pide subir un issue para que el importador no intente importar PRs.
- 2026-12-27 — aclaración — agente: leader — Q1: los issues cerrados no deben modificarse.
- 2026-12-27 — aclaración — agente: leader — Q2: mantener la excepción de `docs/` y remediación en el criterio `harness`.
- 2026-12-27 — aclaración — agente: leader — Q3: no se modifica el issue #29; solo se trabaja lo que dice el #37.
- 2026-12-27 — pedido de cambio — agente: leader — cambios al spec: no reescribir el body del #29 (quitar C1/C2, R1-R10 y la edición en GitHub); conservar solo el ejemplo de trazabilidad (C3-C5) y el cierre.

### Próximo paso

Relanzar al `spec_author` con los cambios pedidos.

## Bitácora

### 2026-12-27 — 37-alinear-el-issue-29-con-lo-entregado-por-26-y-corregir-el-ejemplo-de-trazabilidad (importada del issue #37)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #37.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-27 — 37-alinear-el-issue-29-con-lo-entregado-por-26-y-corregir-el-ejemplo-de-trazabilidad (spec)
- **Agente:** spec_author.
- **Cambios:** `requirements.md` (R1-R17: texto nuevo del body del issue #29, su publicación en GitHub tras la aprobación sin cambiar título ni estado, ejemplo de trazabilidad con `grep -n "[T]ests verdes" docs/specs.md` en `docs/specs.md` y en la plantilla de `reviewer.md` por el draft, cierre; no reemplaza requisitos), `design.md` (estado de partida: el #29 ya está cerrado y su feature en `done`; body nuevo literal del #29 en §3.2; ejemplo y motivo del patrón `[T]`; publicación por tubería con `gh issue edit 29 --body-file -`; V1-V12; alternativas y riesgos) y `tasks.md` (T1-T7); `status` → `spec_ready`.
- **Preguntas abiertas:** Q1-Q3 en `process_spec_author.md` (reescribir el #29 cerrado o quitar C1-C2, excepciones del criterio `harness`, quién edita el issue).
- **Próximo:** el leader presenta el spec al humano en la puerta de aprobación.
