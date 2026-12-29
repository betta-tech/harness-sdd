# Tasks — 34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes

> Ámbito **harness**: sin tests. Cada task se verifica con las comprobaciones de
> `design.md` §8. `.claude/hooks/guard.mjs` solo se cambia en el draft, partiendo del
> guard actual (con los cambios de las features 29 y 33). R24, R32, R37 y la parte del
> reviewer de R36 y R41 son del `reviewer`, tras la promoción (`design.md` §8.1).

- [ ] T1 — Crear el draft del guard con `node scripts/draft_flow.mjs add 34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes .claude/hooks/guard.mjs`. Cubre: R35.
- [ ] T2 — En el draft, añadir `outputOptionTargets` y usarla en `unixCommandTargets` (parámetro `powershell`, también para `git rm|mv|checkout|restore`), `powershellWriteTargets`, `bashProtectedTargets` y `powershellProtectedTargets`, en un paso propio que no dependa de `allowCp` ni de la rama de copias (`design.md` §3.1). Cubre: R1, R2, R3, R4, R5, R6, R7.
- [ ] T3 — En el draft, aceptar en `isInertLevel` los segmentos de solo asignaciones con valores sin espacios, `<>;&|`, acentos graves ni `$(` (`design.md` §3.2). Cubre: R8, R9, R10, R11.
- [ ] T4 — En el draft, añadir `controlSegments` (con el texto crudo si el comando no es inerte, no se puede delimitar o su análisis está `degraded`), devolver `inert` desde `neutralizePowerShell` y buscar en `decide()` los subcomandos de control sobre esos segmentos (`design.md` §3.3). Cubre: R12, R13, R14, R15, R16, R17.
- [ ] T5 — En el draft, evaluar `PS_NEVER_INERT` en `isInertPowerShell` sobre el texto con los literales sin subexpresión enmascarados (`design.md` §3.4). Cubre: R18, R19, R20.
- [ ] T6 — En el draft, añadir `isTextConsumer` y usarla para decidir el consumidor de cada heredoc en `neutralizeBash` (`design.md` §3.5). Cubre: R21, R22.
- [ ] T7 — En una raíz de `stage` con la rama de la feature activa (`git -C <dir> switch -c 34_cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes`): `./init.sh`; humo con los casos obligatorios (los de `docs/verification.md`, los de «scope de la feature» en su repositorio temporal y los de `design.md` §5.2) y las filas E1-E44 del «Catálogo de copias»; corpus completo (`design.md` §6 y §6 de las features 24 y 33); comparación diferencial previa (`design.md` §8.2); `Grep` de las funciones exportadas y ejemplos L1-L18 de `design.md` §5.1.4; anotar todo en `process_implementer.md`. Si una fila del catálogo no da su resultado, corregir el draft (no el catálogo). Cubre: R23, R36, R38, R41.
- [ ] T8 — Actualizar `docs/enforcement.md` con los textos de `design.md` §5.1.1-§5.1.4, sin quitar nada de los textos de las features 29 y 33 ni tocar las tablas del «Catálogo de copias», quitando los ejemplos de §5.1.4 que T7 muestre que el guard sí bloquea. Cubre: R25, R26, R27, R28, R29, R41.
- [ ] T9 — Actualizar `docs/verification.md`: título y filas de `design.md` §5.2 en las dos tablas de casos obligatorios del guard, y método de `design.md` §7 en «Cómo ejecutarlo sin armar rutas por partes», con las frases de `<dir>` literal y de que el arnés no ejecuta el comando. Cubre: R30, R31.
- [ ] T10 — Añadir a `docs/protocol.md`, «Formato del mensaje», el apartado de `design.md` §5.3 y ejecutar `git show -s --format=%B 9078fcc | grep -m1 '^Agente: '`. Cubre: R33, R34.
- [ ] T11 — Escribir la trazabilidad de `process_implementer.md` con una comprobación por `R<n>` (R1-R41) y el draft pendiente (`check` y línea de promoción). Cubre: R39.
- [ ] T12 — Ejecución de cierre, tras la promoción del humano y el `APPROVED`: `node scripts/draft_flow.mjs check <name>` en 0, borrar `specs/34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes/draft/` y `./init.sh` en 0. Cubre: R35, R40.
