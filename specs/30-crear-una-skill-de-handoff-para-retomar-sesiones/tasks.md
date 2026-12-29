# Tasks — 30-crear-una-skill-de-handoff-para-retomar-sesiones

> `<name>` = `30-crear-una-skill-de-handoff-para-retomar-sesiones`. Los archivos de
> enforcement se escriben solo en `specs/<name>/draft/` (`docs/enforcement.md`, «Draft de
> enforcement»); los que ya existen se copian antes con
> `node scripts/draft_flow.mjs add <name> <ruta>`.

- [x] T1 — Escribir `draft/_claude/skills/handoff/SKILL.md.draft` con el texto de `design.md` §3. Cubre: R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14.
- [x] T2 — Escribir `draft/_claude/hooks/handoff.mjs.draft` (`design.md` §4.6). Cubre: R14, R35, R36, R37, R38, R39, R40, R41.
- [x] T3 — Añadir al draft de `.claude/agents/leader.md` la sección «Handoff automático» (`design.md` §4.5). Cubre: R22, R23, R24, R25, R42.
- [x] T4 — Añadir al draft de `.claude/settings.json` el hook y los permisos (`design.md` §4.7). Cubre: R32.
- [x] T5 — Añadir al draft de `scripts/init.mjs` las dos líneas de `design.md` §4.1. Cubre: R20, R33.
- [x] T6 — Añadir a `README.md` la sección «Retomar en una sesión nueva» y las líneas del árbol (`design.md` §4.2). Cubre: R15, R16, R17, R18, R34.
- [x] T7 — Añadir la fila de `.claude/skills/` a `AGENTS.md` (`design.md` §4.3). Cubre: R18.
- [x] T8 — Añadir las dos entradas a `docs/index.md` (`design.md` §4.4) y la sección del hook a `docs/enforcement.md` (`design.md` §4.8). Cubre: R19, R34.
- [x] T9 — Crear la raíz de `stage` y el worktree de prueba y ejecutar V1-V15, la parte de V16 en `stage` y V17-V26 (`design.md` §6). Cubre: R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R32, R33, R34, R35, R36, R37, R38, R39, R40, R41, R42.
- [x] T10 — Escribir `process_implementer.md` con la tabla de trazabilidad, los destinos del draft, el `[FAIL]` esperado de `./init.sh` antes de la promoción y el pedido de las dos pruebas reales para el leader (`design.md` §6). Cubre: R14, R21, R35.
- [ ] T11 — En el cierre, tras `APPROVED`: borrar `specs/<name>/draft/` y comprobar `./init.sh` con código 0. Cubre: R21.
