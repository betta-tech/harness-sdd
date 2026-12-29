# Historia — 34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes

> Bitácora de la feature `34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** leader
- **Inicio:** 2026-12-27

### Plan

_—_

### Notas

- 2026-12-27 — leader: rama create 34_cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes; origin/main 14245ba
- 2026-12-29 — leader: rama resume 34_cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes; origin/main 3727228

### Intervenciones del humano

- 2026-12-27 — decisión — agente: leader — el humano pide desarrollar el issue 34 con scope harness
- 2026-12-27 — pedido de cambio — agente: leader — el humano pide esperar otro desarrollo y detener al spec_author (no se pudo detener; terminó solo en spec_ready). No se avanza a la aprobación hasta nuevo aviso
- 2026-12-29 — pedido de cambio — agente: leader — el humano pide sincronizar la rama con origin/main (/sync-main), que ya integra el issue 33 (origin/main 3727228)
- 2026-12-29 — pedido de cambio — agente: leader — el humano pide cambios al spec: que el spec_author reanalice lo que escribió contra lo nuevo de origin/main (issue 33 y demás cambios integrados en el merge 238709e)

### Próximo paso

Relanzar al spec_author para reanalizar el spec contra el origin/main integrado; después, puerta de aprobación humana.

## Bitácora

### 2026-12-27 — 34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes (importada del issue #34)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #34.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-27 — 34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes (spec)
- **Agente:** spec_author.
- **Cambios:**
  - `requirements.md`: R1-R40 en EARS. Cubren las opciones de salida de `sort` y `git` (Bash y PowerShell), los segmentos de solo asignaciones, la detección de `git commit|push|merge|pull` (cierra además cuatro huecos: sustituciones, `bash -c` y heredocs con `$(…)`), las palabras de evaluación de PowerShell en literales, `git commit -F -`, la ausencia de regresiones, la documentación, el método del humo para el reviewer y la comprobación del autor de un commit. Reemplaza en parte 24 R4, R5, R9 y R23 y 3 R96.
  - `design.md`: estado de partida medido con el guard actual (77 casos), diseño del guard (§3), textos de `docs/enforcement.md`, `docs/verification.md` y `docs/protocol.md`, corpus K01-K99, método del humo, verificación V1-V19, alternativas A1-A8 y riesgos.
  - `tasks.md`: T1-T12.
  - `status` → `spec_ready`.
- **Preguntas abiertas:** Q1-Q7 en `process_spec_author.md`. El spec sigue la propuesta por defecto de cada una.
- **Próximo:** puerta de aprobación humana.

### 2026-12-29 — 34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes (merge de origin/main)
- **origin/main:** 3727228
- **Archivos en conflicto:** ninguno
- **Archivos de enforcement promovidos:** ninguno
- **Drafts desfasados borrados:** ninguno
- **Informes:** [process_reviewer_merge.md](process_reviewer_merge.md)
