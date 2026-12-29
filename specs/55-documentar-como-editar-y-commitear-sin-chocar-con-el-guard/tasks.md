# Tasks — 55-documentar-como-editar-y-commitear-sin-chocar-con-el-guard

> `N=55-documentar-como-editar-y-commitear-sin-chocar-con-el-guard`.
> La primera ejecución del `implementer` hace T1-T4 y termina con `**Resultado:** done` y
> el draft pendiente de promoción por el humano.

- [x] T1 — `AGENTS.md`: añadir las tres reglas con el texto y en el lugar de `design.md` §3. Cubre: R1, R2, R3, R4, R7, R8.
- [x] T2 — Draft de `.claude/agents/reviewer.md` (`node scripts/draft_flow.mjs add $N .claude/agents/reviewer.md`) con el cambio de `design.md` §4. Cubre: R5.
- [x] T3 — Verificar: V1-V4 y V6 en el repositorio; V5 y `./init.sh` (código 0) en una raíz de `stage` fuera del repositorio (`node scripts/draft_flow.mjs stage $N <dir>`). Borrar después el directorio temporal, con su ruta absoluta. Cubre: R1, R2, R3, R4, R5, R6, R7, R8.
- [x] T4 — `process_implementer.md`: sección «Draft de enforcement» y `## Trazabilidad` con una fila por `R<n>`, con «pendiente» en lo que depende de la promoción (V7, V8). Cubre: R1, R2, R3, R4, R5, R6, R7, R8, R9.
- [x] T5 — La hacen el humano, el leader y el reviewer: el humano promueve el draft (línea de `node scripts/draft_flow.mjs command $N`), el leader lo commitea con `Agente: humano` y el reviewer repite V1-V8 sobre el repositorio. La marca `[x]` la pone el `implementer` en la ejecución de cierre, tras el `APPROVED`. Cubre: R5, R9.
- [x] T6 — Cierre: `node scripts/draft_flow.mjs check $N` con código 0, borrar `specs/$N/draft/` y `./init.sh` con código 0. Si `check` no sale con 0, no borrar nada y terminar `blocked`. Cubre: R5, R9.
