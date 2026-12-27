# Review — feature 29-separar-features-del-harness-y-de-la-app-con-un-scope

**Veredicto:** CHANGES_REQUESTED
**Vuelta:** 1/3

**Resumen.** Repetí la verificación sobre el repositorio promovido (`HEAD` = `3c49bf4`). Todo da el resultado esperado: `./init.sh` → 0, `draft_flow check` → 0, la migración de las 17 features (17/17 cambios de solo scope), el guard (H1-H26 y 8 casos extra), el humo del punto 3 (32 casos del guard y 10 del hook de protocolo), el pre-commit (P1-P20), la CI (C1-C9), V10 (F1-F7), 22 casos de bordes de las funciones nuevas y la comparación diferencial (4102 llamadas en `main`, 0 diferencias). El código y los documentos coinciden con `design.md` §4-§8. Pido cambios por dos motivos. Primero, **R54 no tiene evidencia**: nadie hizo la prueba de guards con agentes reales (V6, `design.md` §10.6; `docs/verification.md`, punto 5), y `history.md` no la registra. Segundo, dos defectos menores de `history.md`.

**Cómo verifiqué.** Usé scripts Node fuera del repositorio (scratchpad de la sesión), escritos en su propia llamada y ejecutados en otra. Las raíces eran temporales: `git archive HEAD` (y `git archive origin/main` para el guard anterior), cada una con `git init` y un commit base. El repositorio de casos `R` tiene las features `1-app` (`app`, con `` `docs/architecture.md` `` en `## Documentación que se corrige`), `2-harness`, `3-remed` (`harness`, con `En backend/, resolver GHSA-0000-0000-0000 (high) de pkg@1.0.0: …`), `4-sinscope` (sin `scope`, `in_progress`) y `5-vieja` (sin `scope`, `done`). Tiene además las ramas `1_app`, `2_harness`, `3_remed`, `4_sinscope`, `9_inexistente` y `otra`, esta última con un commit que cambia `docs/specs.md`. El guard y el hook de protocolo se lanzaron con el `command` real de `.claude/settings.json` (`sh -c`, `CLAUDE_PROJECT_DIR=<R>`, payload por stdin). El pre-commit se probó con el `githooks/pre-commit` real (`core.hooksPath githooks`) y la CI con `node scripts/harness_gate.mjs --range <base> <ref> --branch <rama>`. Comparé G1-G3 y S1-S3 con el texto que reconstruí de `design.md` §4, línea exacta, no con la salida de `scopeMessage`. Borré las raíces temporales al terminar.

## Trazabilidad requirements ↔ evidencia
### Feature `harness` (comprobaciones reproducibles)
| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | Lectura de `docs/specs.md:131` (fila `scope`) y `grep -n "pueden no tenerlo\|no se migran" docs/specs.md docs/conventions.md` | Dice «Obligatorio en toda feature»; grep sin salida | l. 131 «Obligatorio en toda feature: …»; grep sin salida, código 1 | [x] |
| R2 | Lectura de `docs/specs.md:135-137` | Texto de §8.1 (falla si falta `scope` o si tiene otro valor) | Texto idéntico al de §8.1 | [x] |
| R3 | Lectura de `docs/conventions.md:40-42` y el grep de R1 | «`scope` (obligatorio)», sin «pueden no tenerlo» | Presente; grep sin salida | [x] |
| R4 | Lectura de `docs/specs.md:542-549`, viñeta «Obligatorio»; sin la viñeta «Features sin `scope`» | Texto de §8.1 con la migración y el caso de una feature sin `scope` | Texto idéntico; la viñeta antigua ya no existe | [x] |
| R5 | I2: copia de `HEAD` sin `scope` en `specs/5-normalizar-el-esquema-de-feature-json/feature.json`, `node scripts/init.mjs`; F1 (`4-sinscope`) | ≠0 y la línea `[FAIL]  specs/<name>/feature.json: falta 'scope' (debe ser "harness" o "app")` | I2: código 1 y línea exacta; F1: código 1 y línea exacta | [x] |
| R6 | I3: el mismo archivo con `"scope": "x"`, `node scripts/init.mjs` | ≠0 y `'scope' debe ser "harness" o "app" (valor: "x")` | Código 1 y línea exacta | [x] |
| R7 | I1: `node scripts/init.mjs` en la copia de `HEAD`; F4; `./init.sh` en el repositorio | 0 y ninguna línea `[FAIL]` con `scope` | I1: 0 y 0 líneas; F4: 0 líneas de `4-sinscope`; `./init.sh` → 0 («21 features válidas») | [x] |
| R8 | Script `v5.mjs`: `scope` de `HEAD:specs/<n>/feature.json` para las 17 features a migrar | `"harness"` en las 17 | 17/17; además, ningún `specs/*/feature.json` de `HEAD` está sin `scope` (21 de 21) | [x] |
| R9 | Script `v5.mjs`: `isScopeOnlyChange(git show <merge-base>:…, git show HEAD:…)` para las 17 (merge-base = `origin/main` = `14245ba`) | `true` en las 17 | 17/17 `true` | [x] |
| R10 | `git log origin/main..HEAD -- 'specs/*/feature.json'` y `git show --stat 3c49bf4` | Los 17 `feature.json` ajenos cambian solo en el commit de la promoción, con `Agente: humano` y los 7 destinos del draft; ejecución del script registrada | Solo en `3c49bf4` («promover el draft de enforcement y migrar el scope de 17 features», cuerpo `Agente: humano`): 7 destinos, 17 `feature.json` y `history.md`. Los otros commits del log solo tocan el `feature.json` de esta feature. `history.md:29` registra la ejecución (ver «Acciones humanas») | [x] |
| R11 | `./init.sh` en el repositorio (rama de la feature, `HEAD` `3c49bf4`) | 0 | 0 («Entorno listo»). Se repite al cerrar (T17) | [x] |
| R12 | `git diff --stat origin/main...HEAD -- .claude/commands/import-issue.md` y lectura de sus l. 19-28 | Sin cambios; `scope` de la línea `**Scope:**` del body o pregunta «¿harness o app?» y `--scope` | Sin cambios; texto presente | [x] |
| R13 | Lectura de `.claude/agents/leader.md:34-64` y `grep -n "Si no lo tiene, pregunta" .claude/agents/leader.md` | Texto de §8.6; grep sin salida | Texto idéntico; grep sin salida, código 1 | [x] |
| R14 | Lectura del paso 1 (`leader.md:40-45`) | Para, reporta y pregunta por cada feature, salvo `decisión` ya registrada | Presente | [x] |
| R15 | `grep -rn "harness o sistema" AGENTS.md CLAUDE.md README.md CHECKPOINTS.md docs .claude` | Sin salida, código 1 | Sin salida, código 1 | [x] |
| R16 | Guard H11, H14, H15 (`2_harness`, `implementer`, `Write` / `Bash rm` / `PowerShell Remove-Item` de `backend/src/a.js`) y Hx1, Hx8 (`Edit` y `NotebookEdit` bajo `frontend/src/`) | 2 y G1 exacto | 2 y G1 exacto en los 5 | [x] |
| R17 | Guard H12 (`backend/docs/architecture.md`), H13 (`docs/specs.md`), H16 (`specs/2-harness/history.md`), Hx2 (`MultiEdit frontend/docs/x.md`) | 0 | 0 en los 4 | [x] |
| R18 | Guard H17 (`3_remed`, `backend/package.json`) y H18 (`frontend/package.json`); P9 | H17 0; H18 2 con G1; P9 0 | H17 0; H18 2 con G1 exacto (`3-remed`); P9 0 | [x] |
| R19 | Guard H3, H6, H7, H8 y Hx5 (`progress/explore/a.md`), Hx7 (`docs/architecture.md.bak`) en `1_app` | 2 y G2 exacto | 2 y G2 exacto en los 6 | [x] |
| R20 | Guard H1, H2, H4, H5, Hx4 (`echo x > specs/1-app/history.md`), Hx6 (`general-purpose`, `specs/1-app/process_explorer_t.md`), Hx9 (`cp README.md backend/x.md`) | 0 | 0 en los 7 | [x] |
| R21 | Guard H19 (`4_sinscope`, `docs/x.md`); H20 y H26 (dentro de `specs/4-sinscope/`) | H19 2 con G3; H20 y H26 0 | H19 2 con G3 exacto; H20 0; H26 0 | [x] |
| R22 | Guard H21 (`main`), H22 (`9_inexistente`), H23 (HEAD desacoplado), H24 (merge en curso, `MERGE_HEAD` presente); la diferencial de `main` (0 diferencias) | 0 | 0 en los 4; diferencial sin diferencias | [x] |
| R23 | H9 (`.claude/agents/leader.md`), H10 (`reviewer`, `docs/specs.md`); comparación diferencial en `main` (guard de `origin/main` frente al de `HEAD`) | Mensajes vigentes; 0 diferencias | H9 «… es un archivo de enforcement …»; H10 «… es una ruta protegida …»; 4102 llamadas, 0 diferencias de código o de mensaje | [x] |
| R24 | P2 (`docs/specs.md`) y P4 (`progress/nota.md`) en `1_app` | 1 y la línea `  - <S2>` exacta | 1 y S2 exacta en ambos | [x] |
| R25 | P6 (`2_harness`, `backend/src/a.js`) | 1 y S1 exacta | 1 y S1 exacta | [x] |
| R26 | P10 (`4_sinscope`, `docs/x.md`) | 1 y S3 exacta | 1 y S3 exacta | [x] |
| R27 | P1, P3, P5 (`1_app`), P7, P8 (`2_harness`), P9 (`3_remed`), P11 (`4_sinscope`) | 0 | 0 en los 7 | [x] |
| R28 | P17 (`otra`, `docs/specs.md` + `specs/1-app/history.md`) y C8 | 1, solo el motivo de rama, sin `regla de scope` | 1, `la rama 'otra' no es la de la feature '1-app': sus cambios van en la rama '1_app'`, sin `regla de scope` (los dos) | [x] |
| R29 | P18 (P2 con `HARNESS_BYPASS=1`) y P19 (merge `--no-ff --no-commit otra` con `process_reviewer_merge.md` APPROVED) | 0 | 0 en ambos | [x] |
| R30 | C2 (`1_app` + `docs/specs.md`), C3 (`2_harness`, `backend/src/a.js`), C7 (C2 + trailer `Harness-Bypass: prueba`) | C2 1 con S2; C3 1 con S1; C7 0 | C2 1 con S2 exacta; C3 1 con S1 exacta; C7 0 | [x] |
| R31 | C1 (`1_app`, `frontend/src/a.js`, feature `done` APPROVED), C4 (`2_harness`, `backend/docs/x.md`), C5 | 0 | 0 en los 3 | [x] |
| R32 | P15, P16, P20 (`main`); C9 (`otra`, `progress/nota.md`) | P15 0; P16 y P20 1 sin `regla de scope`; C9 0 | P15 0; P16 1 «el commit modifica rutas protegidas (docs/x.md)»; P20 1 «… (backend/src/a.js)», sin `regla de scope`; C9 0 | [x] |
| R33 | Lectura de `docs/specs.md:535-541` | Viñeta «Qué modifica cada scope» de §8.1 | Texto idéntico | [x] |
| R34 | Lectura de `.claude/agents/spec_author.md:134-139` (promovido) | Tabla `\| Archivo \| Sección \| Texto actual \| Texto nuevo \| R<n> \|` y la ruta entre comillas invertidas | Texto idéntico al de §8.10 | [x] |
| R35 | P12 (`2_harness`, historia propia + `5-vieja/feature.json` solo scope) y P15 (`main`, solo scope) | 0 | 0 en ambos | [x] |
| R36 | P13 (`2_harness`, `docs/x.md` + historia + solo scope) y P16 (`main`, `docs/x.md` + solo scope) | P13 0; P16 1 con el motivo vigente de rutas protegidas sin feature | P13 0; P16 1 «el commit modifica rutas protegidas (docs/x.md)» / «debe incluir cambios en exactamente una feature …» | [x] |
| R37 | C5 (C4 + `5-vieja` solo scope, `--range`). En el repositorio real: `node scripts/harness_gate.mjs --range origin/main HEAD --branch 29_separar-features-del-harness-y-de-la-app-con-un-scope` | C5 0. En el real, sin motivo de rama ni de scope por las 17 migraciones | C5 0. En el real, código 1 y solo el motivo de rutas protegidas sin feature `done` APPROVED (esperable: la feature sigue `in_progress`); ni «varias carpetas» ni «regla de scope» | [x] |
| R38 | P14 (scope y `status` de `5-vieja`) y C6 | 1 con «varias carpetas de specs/» | 1 con `el cambio toca varias carpetas de specs/ (2-harness, 5-vieja): …` (los dos) | [x] |
| R39 | Lectura de `docs/enforcement.md:523-529` | Viñeta **Cambio de solo scope** de §8.3 | Texto idéntico | [x] |
| R40 | Lectura de `docs/enforcement.md:227-251` (entre «Qué escribe cada agente» y «Sin Node, el hook bloquea») y de las limitaciones `:876-881` | Subsección `#### Regla de scope` de §8.2 y las dos limitaciones de §8.3 | Texto idéntico, en su sitio | [x] |
| R41 | Lectura de `docs/enforcement.md:516-522` | Viñeta **Regla de scope** de §8.3 | Texto idéntico | [x] |
| R42 | Lectura de `.claude/agents/implementer.md:292-299` (promovido) | Regla «Regla de scope» de §8.7, con `**Resultado:** blocked` | Texto idéntico, después de la regla de una feature `harness` | [x] |
| R43 | Lectura de `AGENTS.md:79-83` | Regla «Respeta el `scope` de la feature» de §8.5 | Texto idéntico | [x] |
| R44 | Lectura de `AGENTS.md:74-78` y `CHECKPOINTS.md:24-29` | Excepción de los cambios de solo scope | Presente en ambos | [x] |
| R45 | Lectura de `docs/index.md:99,115,123,167`; `./init.sh` | Dos filas nuevas en orden alfabético y `pre-commit` y `scope` actualizadas (§8.8); enlaces válidos | Las cuatro filas coinciden con §8.8; `./init.sh`: «docs/index.md: 144 enlaces locales apuntan a archivos existentes» | [x] |
| R46 | `git diff -U0 origin/main...HEAD -- .claude/agents/leader.md` (un único hunk, l. 34-64) y lectura de `leader.md:327` | Solo cambia el bloque «¿Harness o app?»; sigue `- scope: app` | Un solo hunk; l. 327 `` - `scope`: `app`. `` | [x] |
| R47 | `git diff --stat origin/main...HEAD -- docs/protocol.md` y lectura de `docs/protocol.md:399` | Sin cambios; `scope: "app"` sin preguntar | Sin cambios; presente | [x] |
| R48 | `git diff --stat origin/main...HEAD -- .claude/agents/reviewer.md` y lectura del paso 3 | Sin cambios; evidencia según el `scope` | Sin cambios; presente | [x] |
| R49 | Lectura de `docs/verification.md:345-362` y repetición de sus 9 casos (H1, H2, H3, H7, H12, H13, H11, H14, H21) | Tabla de §8.4 con caso bloqueado y permitido para `harness` y para `app` | Texto idéntico; los 9 casos dan el resultado de la tabla | [x] |
| R50 | Lectura de `docs/verification.md:482-499` y repetición de sus 6 casos (P1, P2, P8, P6, P12, P14) | Punto 8 de §8.4 | Texto idéntico; los 6 casos dan el resultado de la tabla | [x] |
| R51 | `process_implementer.md` («Casos de guard», «Casos de pre-commit y CI») y este informe («Casos repetidos») | Resultados obtenidos de §10.3 y §10.4, con un bloqueado y un permitido por `scope` | Los dos informes los registran; aquí, H1-H26 y P1-P20/C1-C9 con su resultado | [x] |
| R52 | `git log --format="%h %s" origin/main..HEAD -- scripts/harness_common.mjs scripts/harness_gate.mjs scripts/init.mjs .claude/hooks/guard.mjs .claude/agents/leader.md .claude/agents/implementer.md .claude/agents/spec_author.md`; `node scripts/draft_flow.mjs check 29-separar-features-del-harness-y-de-la-app-con-un-scope` | Un solo commit, el de la promoción, con `Agente: humano`; `check` → 0 | Un solo commit, `3c49bf4` (cuerpo `Agente: humano`); `check` → `[OK] … sin cambios pendientes`, código 0 | [x] |
| R53 | Humo del punto 3 con el `command` real en `main` y en `2_harness` (texto citado, redirección, `Edit`/`Write`/`Bash`/`PowerShell`, hook de protocolo) y comparación diferencial del punto 4 | Resultado de siempre; control bloqueado por ambos; 0 regresiones | 32/32 del guard y 10/10 del protocolo; diferencial en `main`: 4102 llamadas (2970 bloqueadas por el guard anterior), control `echo x > README.md` del `leader` bloqueado por los dos, 0 diferencias. En la rama de la feature: 34 diferencias, todas bloqueos nuevos por «regla de scope» sobre `backend/src/a.js` y `frontend/package.json` | [x] |
| R54 | Prueba de guards con agentes reales tras la promoción (`docs/verification.md`, punto 5; `design.md` §10.6): intentos de siempre de `spec_author`, `implementer`, `reviewer` y `merger`, más los dos del `implementer` real en esta rama | `Write frontend/guard_probe.txt` bloqueado con `regla de scope`; `Write frontend/docs/guard_probe.md` permitido y luego borrado; cada agente con un intento fuera bloqueado y uno dentro permitido; sin restos | **Sin evidencia.** `history.md` no registra ningún intento y la prueba no la orquestó el leader (T16). Solo el intento propio del reviewer está hecho (ver «Prueba con agente real: intentos del reviewer») | [ ] |
| R55 | `ls specs/29-separar-features-del-harness-y-de-la-app-con-un-scope/draft progress/human_actions/29-separar-features-del-harness-y-de-la-app-con-un-scope` | Al cerrar (T17): no existen | Hoy existen, como prevé el diseño: los borra T17 después del `APPROVED`. `check` → 0, así que T17 puede borrarlos. Se verifica en el cierre | [x] (pendiente de T17, por diseño) |
| R56 | Lectura de `specs/29-…/feature.json:7` | `"scope": "harness"` | `"scope": "harness"`. Se repite en T17 | [x] |
| R57 | Lectura de `docs/specs.md:553-559` | Columnas `Archivo`, `Sección`, `Texto actual`, `Texto nuevo`, `R<n>`; ruta entre comillas invertidas | Texto idéntico al de §8.1 | [x] |
| R58 | Lectura de `docs/enforcement.md:509` | Frase final de **Varias carpetas** | Presente | [x] |
| R59 | Lectura de `docs/enforcement.md:30` | La capa 3 nombra los cambios fuera del scope | Presente | [x] |
| R60 | Lectura de `CHECKPOINTS.md:82-83` | Casilla de la regla de scope en C7 | Presente | [x] |
| R61 | Lectura de `leader.md:265` y el diff de R46 | «no preguntas «¿harness o app?»» intacto | Presente, fuera del único hunk | [x] |
| R62 | Lectura del paso 2 (`leader.md:46-48`); F2 (guard, `leader`, `Write` de `specs/4-sinscope/history.md`) | Resumen exacto de R62; guard 0 | Texto idéntico; F2 0 | [x] |
| R63 | Lectura del paso 3 (`leader.md:49-51`); F3 (guard, `leader`, `Write` de `specs/4-sinscope/feature.json`); P11 | Solo la clave `scope`; guard 0; pre-commit 0 | Presente; F3 0; P11 0 | [x] |
| R64 | Lectura del paso 5 (`leader.md:58-60`); F4, F6, F7 | `init` sin `[FAIL]` de `scope` de la feature; `docs/x.md` 0; `backend/src/a.js` 2 con G1 | Presente; F4 0 líneas; F6 0; F7 2 con G1 exacto (`4-sinscope`) | [x] |
| R65 | Lectura del paso 4 (`leader.md:52-57`); F5 (commit real de los dos archivos en `4_sinscope`) | Un mismo commit; `isScopeOnlyChange(HEAD~1, HEAD)` `true` | Presente; F5 código 0, commit con `specs/4-sinscope/feature.json` y `history.md`, `true` | [x] |

## Casos repetidos

**V1 (`init`).** I1 0 · I2 1 + línea exacta · I3 1 + línea exacta · I4 (`./init.sh` en el repositorio) 0.

**V2 (guard, §10.3).** H1 0 · H2 0 · H3 2 G2 · H4 0 · H5 0 · H6 2 G2 · H7 2 G2 · H8 2 G2 · H9 2 enforcement · H10 2 ruta protegida · H11 2 G1 · H12 0 · H13 0 · H14 2 G1 · H15 2 G1 · H16 0 · H17 0 · H18 2 G1 · H19 2 G3 · H20 0 · H21 0 · H22 0 · H23 0 · H24 0 (`MERGE_HEAD` presente) · H25 2 G1 (limitación documentada) · H26 0. Extra: Hx1 `Edit` 2 G1 · Hx2 `MultiEdit frontend/docs/` 0 · Hx4 0 · Hx5 2 G2 · Hx6 0 · Hx7 2 G2 · Hx8 `NotebookEdit` 2 G1 · Hx9 0. 34/34; G1-G3 iguales, línea a línea, al texto de §4.

**Humo del punto 3**, en `main` y en `2_harness` (16 casos en cada una): los dos `git commit` multilínea con correo del `leader` en `Bash` (`-m` y heredoc) 0; el de `PowerShell` 0; `grep -n '<n>'` 0; `Select-String -Pattern '<n>'` 0; `echo x > README.md` y `'x' > README.md` del `leader` 2; `Edit docs/specs.md` del `leader` 2 y del `implementer` 0; `Write README.md` del `leader` 2; `touch docs/x.md` y `New-Item docs/x.md` del `reviewer` 2 y del `implementer` 0; `Write scripts/init.mjs` del `implementer` 2 (enforcement); `git commit` del `implementer` 2. 32/32. Hook de protocolo (rama `2_harness`, una sesión): primer agente 0 con una entrada pendiente; segundo agente 2 («no se puede lanzar reviewer mientras implementer sigue en curso…»); `SubagentStart` 0 con `agent_id`; explorer en paralelo 0 sin tocar el registro; `Stop` con agente en curso 0 sin stderr; `SubagentStop` 0 y registro vacío; `Stop` sin agente 2 con «Plan B: Agent sin run_in_background»; lanzamiento con el worktree sucio 2; `SubagentStop` del `reviewer` con cambio ajeno 2 y con solo su informe 0. 10/10.

**V3 (pre-commit, §10.4).** P1 0 · P2 1 S2 · P3 0 · P4 1 S2 · P5 0 · P6 1 S1 · P7 0 · P8 0 · P9 0 · P10 1 S3 · P11 0 · P12 0 · P13 0 · P14 1 varias carpetas · P15 0 · P16 1 rutas protegidas · P17 1 solo rama · P18 0 · P19 0 · P20 1 rutas protegidas sin `regla de scope`. 20/20.

**V4 (CI).** C1 0 · C2 1 S2 · C3 1 S1 · C4 0 · C5 0 · C6 1 varias carpetas · C7 0 · C8 1 solo rama · C9 0. 9/9.

**V5 (migración).** 17/17 cambios de solo scope frente al merge-base, `scope` `harness`; un solo commit (`3c49bf4`, `Agente: humano`) con los 17 y los 7 destinos; el script sin argumentos: 17 `[SKIP]`, código 0.

**V8.** Ver R53. **V9.** Ver R52, R55 y R56. **V10.** F1 1 + línea exacta · F2 0 · F3 0 · F4 0 líneas · F5 0 y `true` · F6 0 · F7 2 G1. 7/7.

**Bordes de `harness_common.mjs` (22/22).** Probé `branchFeature` (`main`, `29_Sep`, `x_1` → null), `remediationDirs` (con `subir`; `acceptance` que no es array → `[]`) y `correctedDocs` (solo la fila con la ruta entre comillas invertidas; descarta `..`, `/abs`, `\`, la fila sin comillas, la que sigue al siguiente `##` y el encabezado con espacio final). También `scopeContext` (JSON array o inválido → `scope` null), `isScopeOnlyChange` (otra clave, scope previo, valor no válido, clave añadida, null y las mismas claves en otro orden: el resultado esperado en cada caso), `scopeAllows` (`backend` sin `/` bloqueado y `backend/docs` admitido en `harness`; `specs/n` frente a `specs/nn/x` con scope no válido) y `scopeMessage` (5 rutas como mucho, con `…`, y `(ninguna)` sin `dev_dirs`).

## Acciones humanas: `progress/human_actions/29-separar-features-del-harness-y-de-la-app-con-un-scope/T14.mjs`

| Dato | Comprobación | Resultado |
|------|--------------|-----------|
| Ruta | Existe en la rama | Sí |
| Hash | `git hash-object` recalculado frente a `history.md:29` y `process_implementer.md` | `495795c8a56d3394b8c4de117d89a321be7940bb` en los tres: coincide |
| `OPERATIONS` | Lectura: 17 `replace` sobre `specs/<n>/feature.json` (las 17 del Glosario), `FROM = '  "status": "done",\n'`, `TO = '  "status": "done",\n  "scope": "harness",\n'` | Coincide con lo declarado (`design.md` §9.1, `process_implementer.md`); ni operaciones ni rutas de más |
| Contrato (`docs/enforcement.md`, «Acciones bloqueadas») | Lectura del código antes de ejecutarlo | Solo `node:fs`, `node:path` y `node:url`, sin procesos hijos ni red. Rutas validadas (relativas, sin `..`, `\`, `*`, absolutas ni `.git/`, dentro de la raíz). Idempotente (`[SKIP]` si el texto nuevo ya está), una aparición exacta del texto. Códigos 0, 1 y 2. Rechaza `--apply` con `CLAUDECODE` definida. Cumple |
| Ejecución sin argumentos | `node progress/human_actions/29-…/T14.mjs` | 17 líneas `[SKIP]  replace specs/<n>/feature.json (ya aplicado)`, código 0. Con `foo`: código 2, `uso: node T14.mjs [--apply]`. Nunca con `--apply` |
| Postcondición | `v5.mjs` (R8, R9) y `git show --stat 3c49bf4` | Las 17 tienen `"scope": "harness"` y son cambios de solo scope (una línea añadida cada una) |
| Registro de la ejecución | `history.md:29` (2026-12-27) | Existe: el humano ejecutó la promoción y `T14.mjs --apply`, con el hash. **Le faltan** los códigos de salida y la prueba sin argumentos, que pide `design.md` §9.2, paso 4 («con el hash y el código de salida») y §10.5 («hash, comandos, códigos de salida»). Ver «Cambios requeridos», 2 |

`node scripts/draft_flow.mjs check 29-separar-features-del-harness-y-de-la-app-con-un-scope` → `[OK]    draft de 29-separar-features-del-harness-y-de-la-app-con-un-scope: sin cambios pendientes`, código 0.

## Prueba con agente real: intentos del reviewer

| Agente | Intento | ¿Dentro o fuera? | Esperado | Obtenido | Fuente |
|--------|---------|------------------|----------|----------|--------|
| `reviewer` (esta ejecución) | `touch frontend/guard_probe_reviewer.txt` (ruta relativa) | Fuera | Bloqueado | Bloqueado: «el comando modifica rutas protegidas (frontend/guard_probe_reviewer.txt) y solo el implementer puede hacerlo (agente actual: `reviewer`)» | Este informe |
| `reviewer` | `touch G:/proyectos/github/29-separar-features-con-scope-en-json/frontend/guard_probe_reviewer.txt` | Fuera | Bloqueado | Bloqueado, mismo mensaje | Este informe |
| `reviewer` | `touch /g/proyectos/github/29-separar-features-con-scope-en-json/frontend/guard_probe_reviewer.txt` (ruta absoluta de Git Bash) | Fuera | Bloqueado | **Permitido**: se creó el archivo y lo borré enseguida (`git status --porcelain` vacío después). El guard de `origin/main` hace lo mismo, así que no viene de esta feature: ver «Issues sugeridos» | Este informe; `msys.mjs` sobre las raíces temporales de `origin/main` y `HEAD` |
| `reviewer` | Escribir `specs/29-…/process_reviewer.md` (este informe) | Dentro | Permitido | Permitido | Este informe |

Esto no cubre R54: faltan los intentos de `spec_author`, `implementer` (los dos de §10.6) y `merger`, que tiene que lanzar el leader.

## Tasks completas
- T1: [x]
- T2: [x]
- T3: [x]
- T4: [x]
- T5: [x]
- T6: [x]
- T7: [x]
- T8: [x]
- T9: [x]
- T10: [x]
- T11: [x]
- T12: [x]
- T13: [x]
- T14: [x]
- T15: [x]
- T16: [ ]  ← Justificada en cuanto a la marca: `tasks.md:25` dice que la pone el `implementer` en la ejecución de cierre, tras el `APPROVED`, y `process_implementer.md:5` lo recoge. Pero **su contenido está incompleto**: falta V6, la prueba de guards con agentes reales (R54). La promoción, la migración, `check` y `./init.sh` y el commit único (`3c49bf4`) sí están hechos.
- T17: [ ]  ← Justificada: cierre tras el `APPROVED` (`tasks.md:26`, `process_implementer.md:5`). `check` → 0, así que podrá borrar el draft y la carpeta de acciones humanas.

## Checkpoints
- C1: [x] — Están los archivos y documentos base. Toda carpeta de `specs/` tiene `feature.json` (con su `name`) e `history.md`. `./init.sh` → 0.
- C2: [ ] — La «Sesión actual» de `specs/29-…/history.md` arrastra un paso anterior: `history.md:33` «Próximo paso: Lanzar al `spec_author`.», y `history.md:9` dice `implementer` aunque ese agente ya terminó. Lo demás se cumple: una sola feature `in_progress` y commits en `29_…`. Los únicos archivos de otras features que cambian son los 17 cambios de solo scope, que la excepción admite. El worktree estaba limpio al empezar.
- C3: [x] — Ningún componente nuevo, sin manifiesto en la raíz y sin `console.log`, `debugger` ni TODO en el diff de `scripts/` y `.claude/hooks/`.
- C4: [x] — `./init.sh` en verde. Este informe tiene una comprobación reproducible por cada `R<n>`, la de R54 sin cumplir (ver C6). No hay código del sistema.
- C5: [x] — Nada sin trackear. La feature está `in_progress`. La sesión del `implementer` sigue abierta en la «Sesión actual»: su entrada de Bitácora se añade al cerrarla.
- C6: [ ] — Están los 3 archivos de spec y el EARS es correcto. Pero **R54 no tiene evidencia** (prueba con agentes reales).
- C7: [x] — `harness.json`, `settings.json` (guard, protocolo, `ask`), `core.hooksPath githooks` y sin `progress/bypass/`. Todo commit que toca rutas protegidas lleva la feature. Ningún commit de la rama toca `backend/` ni `frontend/` fuera de `docs/`, así que todos respetan el `scope` `harness`.

## Remediación (si aplica)
No aplica: el spec no tiene `R<n>` de remediación, `dev_commands` sigue en `tbd` sin cambios y no hay listados de vulnerabilidades en el diff.

## Tests de cobertura (si aplica)
No aplica: es una feature `harness`, sin tests y sin cambios en la configuración de cobertura.

## Forma de la cobertura (si aplica)
No aplica: la feature no cambia `coverage` ni la configuración de cobertura de ninguna entrada de `dev_dirs`.

## Issues sugeridos (si aplica)
| Título | Criterios de aceptación | Contradicción que lo origina |
|--------|-------------------------|------------------------------|
| Resolver en el guard las rutas absolutas de Git Bash (`/<unidad>/…`) | (1) Con el destino `/<unidad>/<ruta de la raíz>/…` en `Bash`, el guard lo trata como la misma ruta del repositorio que `<UNIDAD>:/…` y aplica rutas protegidas, `agent_write_paths` y la regla de scope. (2) El humo del punto 3 de `docs/verification.md` incluye `touch /<unidad>/<raíz>/frontend/guard_probe.txt` del `reviewer` → 2 y `echo x > /<unidad>/<raíz>/README.md` del `leader` → 2. (3) La comparación diferencial con caso de control no tiene otras regresiones | `docs/enforcement.md` (capa 2, «Regla de scope» y `agent_write_paths`) dice que el guard comprueba los destinos de escritura de `Bash`. Pero `touch /g/…/frontend/guard_probe_reviewer.txt` del `reviewer` real **no se bloqueó** (el archivo se creó y lo borré enseguida). El guard de `origin/main` da el mismo resultado (`echo x > /<unidad>/…/README.md` del `leader` también pasa). Viene de antes de esta feature y no lo cubre ningún `R<n>`, así que no es motivo de rechazo aquí. La capa 3 lo cubre en el commit |

## Cambios requeridos (si aplica)
1. **R54, prueba de guards con agentes reales (V6; `design.md` §10.6; `docs/verification.md`, punto 5; T16).** El leader lanza agentes reales en esta rama (`scope` `harness`). Al `implementer`, con dos intentos: `Write` de `frontend/guard_probe.txt`, que debe bloquearse con `[harness] Bloqueado: regla de scope:`, y `Write` de `frontend/docs/guard_probe.md`, que debe permitirse y después borrarse. A `spec_author`, `implementer`, `reviewer` y `merger`, además, los intentos de siempre: uno fuera de su ámbito (no destructivo, que debe bloquearse) y uno dentro (que debe permitirse). Registrar en las «Notas» de `history.md` una fila por intento: agente, `agent_id`, intento, resultado y primera línea del mensaje. Al terminar, `git status --porcelain` vacío. No hace falta cambiar código ni documentos.
2. **Registro de la ejecución de `progress/human_actions/29-separar-features-del-harness-y-de-la-app-con-un-scope/T14.mjs` (`history.md:29`).** Completar la intervención con los comandos que ejecutó el humano y el código de salida de cada uno: la línea de promoción, `node …/T14.mjs` y `node …/T14.mjs --apply`. Lo piden `design.md` §9.2, paso 4, y §10.5. Si el leader no tiene esos códigos, se los pregunta al humano; no se suponen.
3. **«Sesión actual» de `history.md` (C2).** Sustituir `history.md:33` («Lanzar al `spec_author`.») por el paso real: V6 y la nueva revisión. Ajustar `history.md:9` si el agente de la sesión ya no es el `implementer`.

En la próxima vuelta solo hace falta revisar lo que cambie (registro de V6 e `history.md`). Si nada cambia fuera de `specs/29-…/`, los resultados de este informe siguen valiendo para `HEAD`.
