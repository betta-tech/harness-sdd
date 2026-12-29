# Review — feature 37-alinear-el-issue-29-con-lo-entregado-por-26-y-corregir-el-ejemplo-de-trazabilidad

**Veredicto:** APPROVED
**Vuelta:** 1/3

Feature `harness`: evidencia por comprobaciones reproducibles (`docs/specs.md`,
«Trazabilidad (regla dura)»). Todas repetidas por el reviewer en Git Bash desde la
raíz del worktree, con HEAD en `6874d22` (draft ya promovido). C1 y C2 del
`acceptance` quedan fuera por decisión del humano (`history.md`, «Intervenciones del
humano», Q1, Q3, pedido de cambio y aprobación del spec; `requirements.md`, tabla de
cobertura; `design.md` §1): no tienen `R<n>` y no se exigen.

## Trazabilidad requirements ↔ evidencia
### Feature `harness` (comprobaciones reproducibles)
| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | V1: `grep -nF 'grep -n "[T]ests verdes" docs/specs.md' docs/specs.md`; inspección de `docs/specs.md` 574-622 | Una línea, en «Trazabilidad (regla dura)», bloque del formato `harness`, con «Sin salida, código 1» como esperado y obtenido | `618:` `| R1 | ``grep -n "[T]ests verdes" docs/specs.md`` | Sin salida, código 1 | Sin salida, código 1 |`, dentro del bloque «**Feature `harness`:**» de «## Trazabilidad (regla dura)» (línea 574); `rc=0` | [x] |
| R2 | V2: `grep -n "[T]ests verdes" docs/specs.md; echo "rc=$?"` | Solo `rc=1` | Solo `rc=1`. Control: `printf 'Tests verdes\n' \| grep -c "[T]ests verdes"` imprime `1` (el patrón sí encuentra el texto) | [x] |
| R3 | V3: `grep -nF 'grep -n "[T]ests verdes" docs/specs.md' .claude/agents/reviewer.md` | Una línea, en la tabla `harness` de «Formato del veredicto» | `164:` `| R3 | ``grep -n "[T]ests verdes" docs/specs.md`` | Sin salida, código 1 | Sin salida, código 1 | [x] |`, bajo «### Feature `harness` (comprobaciones reproducibles)» (161) de «## Formato del veredicto» (145) | [x] |
| R4 | V4: `grep -n "[T]ests verdes" .claude/agents/reviewer.md; echo "rc=$?"` | Solo `rc=1` | Solo `rc=1` | [x] |
| R5 | V5: `node scripts/draft_flow.mjs check 37-alinear-el-issue-29-con-lo-entregado-por-26-y-corregir-el-ejemplo-de-trazabilidad`; `git show --stat 6874d22` y `git show --stat cc5128e`; `cmp` del draft con el destino | `check` con código 0; promoción en un commit con `Agente: humano`; el commit del implementer no toca el destino | `[OK] draft de 37-…: sin cambios pendientes`, `rc=0`. `6874d22` («promover el draft de reviewer.md», trailer `Agente: humano`) toca solo `.claude/agents/reviewer.md` (2 +-) y `history.md`; `cc5128e` (implementer) toca `docs/specs.md`, el `.draft`, `history.md`, `process_implementer.md` y `tasks.md`, no el destino. `cmp` draft/destino: `0`. `history.md` registra la aprobación de la promoción por el humano | [x] |
| R6 | V6: `git diff --numstat origin/main...HEAD -- docs/specs.md .claude/agents/reviewer.md`; `git diff origin/main...HEAD` de ambos | `1	1` en cada archivo, solo las filas de R1 y R3 | `1	1	.claude/agents/reviewer.md` y `1	1	docs/specs.md`; el diff solo cambia `"Tests verdes"` por `"[T]ests verdes"` en la línea 164 y en la 618 | [x] |
| R7 | V7: `./init.sh; echo "rc=$?"` en el repositorio | `rc=0` | `rc=0`, sin `[FAIL]`; solo `[WARN]` por los comandos `tbd` de `frontend/` y `backend/`; termina con «Entorno listo». La repetición al pasar a `done` la hace T6 | [x] |

Comprobación adicional: `grep -rn "Tests verdes" --exclude-dir=specs --exclude-dir=node_modules --exclude-dir=.git .` → sin salida, `rc=1` (no queda ninguna aparición literal fuera de `specs/`).

## Tasks completas
- T1: [x]
- T2: [x]
- T3: [x]
- T4: [x]
- T5: [ ]  ← justificada: `tasks.md` (T5) fija que la marca la pone el `implementer` en la ejecución de cierre tras el `APPROVED`, y `process_implementer.md` («Resultado: done», draft pendiente, filas «pendiente: tras la promoción»). Sus partes previas al cierre están hechas: promoción por el humano (`6874d22`, `Agente: humano`), V5 después con código 0 y V1-V7 repetidas en este informe.
- T6: [ ]  ← justificada: es la ejecución de cierre tras el `APPROVED` (`docs/protocol.md`, línea 356; `process_implementer.md`, R7 «pendiente: al cerrar»). Precondición comprobada: `draft_flow.mjs check` sale con 0.

## Checkpoints
- C1: [x] — `AGENTS.md`, `init.sh` y documentos presentes; `./init.sh` `rc=0` (valida `feature.json`/`history.md` de cada `specs/<name>/`).
- C2: [x] — una sola feature `in_progress` (esta); rama `37_alinear-el-issue-29-con-lo-entregado-por-26-y-corregir-el-ejemplo-de-trazabilidad`; fuera de `specs/37-…/` el diff solo toca `docs/specs.md` y `.claude/agents/reviewer.md`, que pide el spec; worktree limpio antes de este informe.
- C3: [x] — sin componentes nuevos, sin manifiesto en la raíz, sin cambios en `backend/` ni `frontend/`.
- C4: [x] — `./init.sh` verde; este informe tiene una comprobación reproducible por cada `R<n>` (R1-R7); sin código del sistema afectado.
- C5: [x] — sin archivos sin trackear sospechosos; la Bitácora tiene entrada de la última sesión cerrada (spec, pedido de cambio); la feature está en `in_progress`, su estado correcto en esta fase.
- C6: [x] — `requirements.md`, `design.md` y `tasks.md` presentes; EARS (R1-R6 ubicuos con DEBE, R7 con CUANDO); cada `R<n>` con comprobación; informes en `specs/<name>/`.
- C7: [x] — hook `guard.mjs` en `PreToolUse`, `"agent": "leader"`, `git push` y `gh pr create` en `permissions.ask`; `protocol.mjs` en `PreToolUse`, `SubagentStart`, `SubagentStop` y `Stop`; `core.hooksPath` = `githooks`; `progress/bypass/` vacío; la feature no toca enforcement fuera del draft promovido.

## Observaciones (no bloquean)
- `history.md`, «Sesión actual», «Próximo paso» sigue diciendo «Relanzar al `spec_author` con los cambios pedidos», que ya no es el paso actual. Lo puede actualizar el leader (ruta suya) antes del cierre.

## Remediación (si aplica)
No aplica: el spec no tiene `R<n>` de remediación, las auditorías de `backend/` y `frontend/` son `tbd` (`./init.sh` no imprime líneas de vulnerabilidad) y el diff no toca `dev_commands`, `dev_dirs` ni `pending-vulnerabilities.md`.

## Tests de cobertura (si aplica)
No aplica: la feature no añade tests ni exclusiones de cobertura.

## Forma de la cobertura (si aplica)
No aplica: la feature no cambia `coverage` ni la configuración de cobertura de ninguna entrada de `dev_dirs`.
