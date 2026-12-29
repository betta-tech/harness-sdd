# Tasks — 49-ignorar-los-pull-requests-al-resolver-las-dependencias-del-importador-de-issues

> `N=49-ignorar-los-pull-requests-al-resolver-las-dependencias-del-importador-de-issues`.
> T1-T3 se escriben **solo en el draft** de enforcement; T4 y T5, en su sitio. La primera
> ejecución del `implementer` termina con `**Resultado:** done` y el draft pendiente de
> promoción por el humano.

- [x] T1 — Draft de `scripts/issue_import.mjs` (`node scripts/draft_flow.mjs add $N scripts/issue_import.mjs`): `PR_URL_RE`, `url` e `isPullRequest` en `fetchIssue`, `skipLine`, `omitted` y el rechazo de `<id>` en `importIssue`, según `design.md` §3. Cubre: R1, R2, R3, R4, R5, R6, R7, R13.
- [x] T2 — Draft de `.claude/commands/import-issue.md` con los textos de `design.md` §4.3. Cubre: R11, R13.
- [x] T3 — Draft de `.claude/agents/leader.md` con los textos de `design.md` §4.4. Cubre: R12, R13.
- [x] T4 — `docs/specs.md` y `docs/user-stories.md` con los textos de `design.md` §4.1 y §4.2. Cubre: R8, R9.
- [x] T5 — `docs/index.md`, entrada `lote`, con el texto de `design.md` §4.5. Cubre: R10.
- [x] T6 — Verificar en una raíz de `stage` fuera del repositorio (`node scripts/draft_flow.mjs stage $N <dir>`): V1, V2, V3 y V5 contra esa raíz, y `./init.sh` en ella con código 0. En el repositorio: V4 y V6 (antes). Borrar los directorios temporales. Cubre: R1-R13.
- [x] T7 — `process_implementer.md`: sección «Draft de enforcement» y `## Trazabilidad` con una fila por `R<n>`, el resultado de cada caso `P1`-`P7` y «pendiente» en lo que depende de la promoción o del cierre. Cubre: R14.
- [x] T8 — La hacen el humano, el leader y el reviewer: el humano promueve el draft (línea de `node scripts/draft_flow.mjs command $N`), el leader comprueba V6 (después) y commitea con `Agente: humano`, y el reviewer repite V1-V7 sobre el repositorio y las registra en `process_reviewer.md`. La marca `[x]` la pone el `implementer` en la ejecución de cierre, tras el `APPROVED`. Cubre: R13, R14.
- [x] T9 — Cierre: `node scripts/draft_flow.mjs check $N` con código 0, borrar `specs/$N/draft/` y `./init.sh` con código 0 (V7). Si `check` no sale con 0, no borrar nada y terminar `blocked`. Cubre: R13, R15.
