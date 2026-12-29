# Tasks — 30-crear-una-skill-de-handoff-para-retomar-sesiones

> `<name>` = `30-crear-una-skill-de-handoff-para-retomar-sesiones`. Los archivos de
> enforcement se escriben solo en `specs/<name>/draft/` (`docs/enforcement.md`, «Draft de
> enforcement»).

- [ ] T1 — Escribir `draft/_claude/skills/handoff/SKILL.md.draft` con el texto de `design.md` §3. Cubre: R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14.
- [ ] T2 — Copiar `scripts/init.mjs` al draft con `node scripts/draft_flow.mjs add <name> scripts/init.mjs` y añadir la línea de `design.md` §4.1. Cubre: R20.
- [ ] T3 — Añadir a `README.md` la sección «Retomar en una sesión nueva» y la línea del árbol (`design.md` §4.2). Cubre: R15, R16, R17, R18.
- [ ] T4 — Añadir la fila de `.claude/skills/` a `AGENTS.md` (`design.md` §4.3). Cubre: R18.
- [ ] T5 — Añadir la entrada `/handoff` a `docs/index.md` (`design.md` §4.4). Cubre: R19.
- [ ] T6 — Crear la raíz de `stage` y el worktree de prueba y ejecutar V1-V15 y la parte de V16 en `stage` (`design.md` §6). Cubre: R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21.
- [ ] T7 — Escribir `process_implementer.md` con la tabla de trazabilidad, los destinos del draft, el `[FAIL]` esperado de `./init.sh` antes de la promoción y el pedido de la prueba real para el leader (`design.md` §6). Cubre: R14, R21.
- [ ] T8 — En el cierre, tras `APPROVED`: borrar `specs/<name>/draft/` y comprobar `./init.sh` con código 0. Cubre: R21.
