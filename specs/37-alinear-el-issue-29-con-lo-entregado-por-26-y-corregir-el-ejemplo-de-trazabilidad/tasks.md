# Tasks — 37-alinear-el-issue-29-con-lo-entregado-por-26-y-corregir-el-ejemplo-de-trazabilidad

> `N=37-alinear-el-issue-29-con-lo-entregado-por-26-y-corregir-el-ejemplo-de-trazabilidad`.
> T1 se escribe en su sitio (`docs/specs.md` no es archivo de enforcement); T2 escribe
> **solo en el draft** de enforcement. Ninguna task edita issues de GitHub (C1 y C2
> quedan fuera por decisión del humano, `design.md` §1). La ejecución termina con
> `**Resultado:** done` y el draft pendiente de promoción por el humano.

- [ ] T1 — `docs/specs.md`, «Trazabilidad (regla dura)», bloque del formato `harness`: sustituir la fila de ejemplo por la de `design.md` §3.2 «Nuevo» (`grep -n "[T]ests verdes" docs/specs.md`), sin tocar otra línea. Comprobar V1 y V2. Cubre: R1, R2, R6.
- [ ] T2 — Draft de `.claude/agents/reviewer.md`: `node scripts/draft_flow.mjs add $N .claude/agents/reviewer.md`; en `specs/$N/draft/_claude/agents/reviewer.md.draft`, sustituir solo la fila de ejemplo de la tabla `harness` de «Formato del veredicto» por la de `design.md` §3.3 «Nuevo». Comprobar V3 y V4 sobre el draft. Cubre: R3, R4, R5, R6.
- [ ] T3 — Verificar el draft en una raíz de `stage` fuera del repositorio (`node scripts/draft_flow.mjs stage $N <dir>`): `./init.sh` con código 0 y V4 sobre `.claude/agents/reviewer.md` de esa raíz. Comprobar que `node scripts/draft_flow.mjs check $N` sale con 1 y lista solo `.claude/agents/reviewer.md (modificado)` (V5, antes). Borrar la raíz de `stage`. Registrar en `process_implementer.md` la sección «Draft de enforcement». Cubre: R4, R5, R7.
- [ ] T4 — En `process_implementer.md`, `## Trazabilidad`: una fila por `R<n>` (R1-R7) con la comprobación de `design.md` §5, el resultado esperado y el obtenido; para R3-R6 sobre el destino y R7 en el repositorio, anotar «pendiente: tras la promoción» o «pendiente: al cerrar». Terminar con `**Resultado:** done` y el draft pendiente. Cubre: R1-R7.
- [ ] T5 — Lo hacen el humano, el leader y el reviewer: el humano promueve el draft (línea de `node scripts/draft_flow.mjs command $N`); el leader comprueba V5 (después, código 0) y commitea la promoción con `Agente: humano`; el reviewer repite V1-V7 en el repositorio y las registra en `process_reviewer.md`. La marca `[x]` la pone el `implementer` en la ejecución de cierre, tras el `APPROVED`. Cubre: R2, R3, R4, R5, R6.
- [ ] T6 — Cierre: `node scripts/draft_flow.mjs check $N` con código 0; borrar `specs/$N/draft/`; `./init.sh` con código 0 (V7). Si `check` no sale con 0, no borrar nada y terminar `blocked`. Cubre: R5, R7.
