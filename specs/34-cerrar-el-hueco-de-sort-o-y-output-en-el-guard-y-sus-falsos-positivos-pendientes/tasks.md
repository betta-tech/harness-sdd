# Tasks — 34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes

> Ámbito **harness**: sin tests. Cada task se verifica con las comprobaciones de
> `design.md` §8. `.claude/hooks/guard.mjs` solo se cambia en el draft. R24, R32, R37 y
> la parte del reviewer de R36 son del `reviewer`, tras la promoción (`design.md` §8.1).

- [ ] T1 — Crear el draft del guard con `node scripts/draft_flow.mjs add 34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes .claude/hooks/guard.mjs`. Cubre: R35.
- [ ] T2 — En el draft, añadir `outputOptionTargets` y usarla en `unixCommandTargets` (parámetro `powershell`, también para `git rm|mv|checkout|restore`), `powershellWriteTargets`, `bashProtectedTargets` y `powershellProtectedTargets` (`design.md` §3.1). Cubre: R1, R2, R3, R4, R5, R6, R7.
- [ ] T3 — En el draft, aceptar en `isInertLevel` los segmentos de solo asignaciones con valores sin espacios, `<>;&|`, acentos graves ni `$(` (`design.md` §3.2). Cubre: R8, R9, R10, R11.
- [ ] T4 — En el draft, añadir `controlSegments`, devolver `inert` desde `neutralizePowerShell` y buscar en `decide()` los subcomandos de control sobre esos segmentos (`design.md` §3.3). Cubre: R12, R13, R14, R15, R16, R17.
- [ ] T5 — En el draft, evaluar `PS_NEVER_INERT` en `isInertPowerShell` sobre el texto con los literales sin subexpresión enmascarados (`design.md` §3.4). Cubre: R18, R19, R20.
- [ ] T6 — En el draft, añadir `isTextConsumer` y usarla para decidir el consumidor de cada heredoc en `neutralizeBash` (`design.md` §3.5). Cubre: R21, R22.
- [ ] T7 — En una raíz de `stage`: `./init.sh`, humo con los casos obligatorios (los de `docs/verification.md` y los de `design.md` §5.2), corpus completo (`design.md` §6 y §6 de la feature 24), comparación diferencial previa (`design.md` §8.2), `Grep` de las funciones exportadas y ejemplos de `design.md` §5.1.4; anotar todo en `process_implementer.md`. Cubre: R23, R36, R38.
- [ ] T8 — Actualizar `docs/enforcement.md` con los textos de `design.md` §5.1.1-§5.1.4, quitando los ejemplos de §5.1.4 que T7 muestre que el guard sí bloquea. Cubre: R25, R26, R27, R28, R29.
- [ ] T9 — Actualizar `docs/verification.md`: filas de `design.md` §5.2 en «Casos obligatorios del guard» y método de `design.md` §7 en «Cómo ejecutarlo sin armar rutas por partes». Cubre: R30, R31.
- [ ] T10 — Añadir a `docs/protocol.md`, «Formato del mensaje», el apartado de `design.md` §5.3 y ejecutar `git show -s --format=%B 9078fcc | grep -m1 '^Agente: '`. Cubre: R33, R34.
- [ ] T11 — Escribir la trazabilidad de `process_implementer.md` con una comprobación por `R<n>` (R1-R40) y el draft pendiente (`check` y línea de promoción). Cubre: R39.
- [ ] T12 — Ejecución de cierre, tras la promoción del humano y el `APPROVED`: `node scripts/draft_flow.mjs check <name>` en 0, borrar `specs/34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes/draft/` y `./init.sh` en 0. Cubre: R35, R40.
