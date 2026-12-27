# Implementación — feature 29-separar-features-del-harness-y-de-la-app-con-un-scope

**Resultado:** done

Vuelta 1/3. Feature `harness`: la evidencia de cada `R<n>` es una comprobación reproducible. El draft de enforcement queda **pendiente de promoción** (siete destinos) y la migración de las 17 features la aplica el humano con el script de T14 junto con la promoción (`design.md` §9.2). T1-T15 marcadas `[x]`; T16 y T17 las cierran el leader, el humano y el reviewer (T17, el `implementer` en la ejecución de cierre).

## Archivos tocados

| Archivo | Creado/modificado | Task |
|---------|-------------------|------|
| `specs/<name>/draft/scripts/harness_common.mjs.draft` | modificado (draft) | T1 |
| `specs/<name>/draft/_claude/hooks/guard.mjs.draft` | modificado (draft) | T2 |
| `specs/<name>/draft/scripts/harness_gate.mjs.draft` | modificado (draft) | T3 |
| `specs/<name>/draft/scripts/init.mjs.draft` | modificado (draft) | T4 |
| `specs/<name>/draft/_claude/agents/leader.md.draft` | modificado (draft) | T5 |
| `specs/<name>/draft/_claude/agents/implementer.md.draft` | modificado (draft) | T6 |
| `specs/<name>/draft/_claude/agents/spec_author.md.draft` | modificado (draft) | T7 |
| `docs/specs.md` | modificado | T8 |
| `docs/conventions.md` | modificado | T9 |
| `docs/enforcement.md` | modificado | T10 |
| `docs/verification.md` | modificado | T11 |
| `AGENTS.md`, `CHECKPOINTS.md` | modificados | T12 |
| `docs/index.md` | modificado | T13 |
| `progress/human_actions/29-separar-features-del-harness-y-de-la-app-con-un-scope/T14.mjs` | creado | T14 |
| `specs/<name>/tasks.md`, `specs/<name>/history.md`, este informe | modificados | — |

(`<name>` = `29-separar-features-del-harness-y-de-la-app-con-un-scope`.) No se tocó ningún archivo de enforcement en su sitio ni ningún `feature.json` de otra feature.

Notas de implementación (fieles a `design.md` §4-§7):

- `harness_common.mjs` añade `SCOPES`, `branchFeature`, `currentBranchName`, `remediationDirs`, `correctedDocs`, `scopeContext`, `scopeAllows`, `scopeMessage` e `isScopeOnlyChange`; no cambia las funciones existentes ni `ENFORCEMENT_PATHS`.
- `guard.mjs`: `scopeRule(root)` y la regla de scope al final de `decide` (herramientas de archivo y `Bash`/`PowerShell`, esta última también sin `agent_write_paths`), después de las comprobaciones vigentes y sin cambiar sus mensajes.
- `harness_gate.mjs`: `scopeOnlyChanges` y `scopeRuleErrors`; orden regla de rama → regla de scope → rutas protegidas, con `counted` (sin cambios de solo scope) en `checkStaged` y `checkRange`. Decisión de detalle: la lista `valid` de la regla de rutas protegidas y el bucle de features `done` de la CI usan `featuresIn(counted)` (R36, R37).
- `init.mjs`: `falta 'scope' (debe ser "harness" o "app")` cuando la clave no existe; el valor no válido mantiene su mensaje.

## Trazabilidad

El arnés de verificación (scripts Node fuera del repositorio, escritos en su propia llamada y ejecutados en otra) usa la raíz de `node scripts/draft_flow.mjs stage 29-separar-features-del-harness-y-de-la-app-con-un-scope <dir>` con la migración aplicada por el propio arnés (misma sustitución que `T14.mjs`; las 17 operaciones se leen del propio script). Los repositorios de casos son copias de `git ls-files` de esa raíz con las features `1-app`, `2-harness`, `3-remed`, `4-sinscope` y `5-vieja` de `design.md` §10.1. Los códigos de salida y los mensajes son los obtenidos; todo se repitió desde cero tras corregir un falso fallo del propio arnés (el filtro de `F4` casaba «sinscope»; no del código).

Resumen de resultados: V1 6/6 · V2 guard H1-H26 26/26 · V3 pre-commit P1-P20 20/20 · V4 CI C1-C9 9/9 · V10 F1-F7 7/7 · humo del hook y del hook de protocolo + comparación diferencial 34/34 · V7 documentos 52/52 · funciones nuevas (bordes) 11/11.

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido |
|------|-------------------------------------|--------------------|--------------------|
| R1 | `docs/specs.md`, fila `scope` de la tabla de «`feature.json`»: contiene «Obligatorio en toda feature» y no «pueden no tenerlo» (V7 D-R1, D-R1b) | Presente / ausente | Presente / ausente |
| R2 | `docs/specs.md`, párrafo tras la tabla (V7 D-R2) | Texto de `design.md` §8.1 | Presente |
| R3 | `docs/conventions.md` (V7 D-R3, D-R3b): «`scope` (obligatorio) e `issue` (opcional)»; sin «pueden no tenerlo» | Presente / ausente | Presente / ausente |
| R4 | `docs/specs.md`, «Scope de una feature» (V7 D-R4..D-R4d): viñeta «Obligatorio» con el caso de feature sin `scope`; sin «Features sin `scope`» ni «no se migran» | Presente / ausente | Presente / ausente |
| R5 | En la raíz de stage, sin `scope` en `specs/5-normalizar-el-esquema-de-feature-json/feature.json`: `node scripts/init.mjs` (I2); en el repo de casos, `4-sinscope` (F1) | Código ≠ 0 y línea `[FAIL]  specs/<name>/feature.json: falta 'scope' (debe ser "harness" o "app")` | Código 1 y línea exacta (I2, F1) |
| R6 | Mismo archivo con `"scope": "x"`, `node scripts/init.mjs` (I3) | Código ≠ 0 y `'scope' debe ser "harness" o "app" (valor: "x")` | Código 1 y línea presente |
| R7 | `node scripts/init.mjs` en stage con la migración (I1) y tras escribir el scope en `4-sinscope` (F4) | Código 0 y sin `[FAIL]` con `'scope'` | Código 0; 0 líneas (I1, I1b); 0 líneas (F4) |
| R8 | El arnés aplica sobre stage la sustitución de `T14.mjs` (17 archivos) y comprueba `scope === "harness"` (M0, M1) | 17 de 17 | 17 de 17 (en stage; el reviewer lo repite en el repositorio tras la promoción, V5) |
| R9 | `isScopeOnlyChange(versión anterior, versión nueva)` de las 17 migraciones (M1) | `true` en las 17 | `true` en las 17 (en stage; V5 en el repositorio tras la promoción) |
| R10 | Pendiente: tras la promoción (`git log` del commit de la promoción con `Agente: humano`, V5) | — | pendiente: tras la promoción |
| R11 | `./init.sh` en el repositorio actual (sin promoción) → 0; con la promoción, I4 en el repositorio | 0 | `./init.sh` → 0 hoy; pendiente: tras la promoción (I4) |
| R12 | `.claude/commands/import-issue.md` igual que `origin/main` (V7 D-R12) | Sin diferencias | Sin diferencias |
| R13 | Lectura de `leader.md` (stage), «¿Harness o app?» (V7 D-R13, D-R13b) | Texto de §8.6; sin «Si no lo tiene, pregunta» | Presente / ausente |
| R14 | Lectura del paso 1 de «¿Harness o app?» (V7 D-R14) | Parar, reportar y preguntar salvo `decisión` registrada | Presente |
| R15 | `grep -rn "harness o sistema" AGENTS.md CLAUDE.md README.md CHECKPOINTS.md docs .claude` en stage (V7 D-R15) | Sin salida, código 1 | Sin salida, código 1 |
| R16 | Guard H11, H14, H15 (`2_harness`, `implementer`, `Write` / `Bash rm` / `PowerShell Remove-Item` de `backend/src/a.js`); P6; C3 | Guard 2 con G1 completo; pre-commit 1 con S1; CI 1 con S1 | Guard 2 con G1 completo (3 de 3); P6 1 con S1; C3 1 con S1 |
| R17 | Guard H12, H13, H16 (`backend/docs/architecture.md`, `docs/specs.md`, `specs/2-harness/history.md`); unidad U6 | 0 | 0 en los tres; U6 pasa |
| R18 | Guard H17 (`3_remed`, `backend/package.json`) y H18 (`frontend/package.json`); P9; U4 | H17 0; H18 2 con G1 | H17 0; H18 2 con G1; P9 0 |
| R19 | Guard H3, H6, H7, H8 (`1_app`); P2; C2 | 2 con G2 completo | 2 con G2 completo (4 de 4); P2 1 y C2 1 con S2 |
| R20 | Guard H1, H2, H4, H5 (`frontend/`, documentación corregida, `progress/human_actions/1-app/`, `specs/1-app/`); U3, U5 | 0 | 0 en los cuatro; U3 y U5 pasan |
| R21 | Guard H19 (`4_sinscope`, `docs/x.md`); P10; U7 | 2 con G3 completo; 1 con S3 | 2 con G3 completo; P10 1 con S3 |
| R22 | Guard H21 (`main`), H22 (`9_inexistente`), H23 (HEAD desacoplado), H24 (merge en curso); U1, U11 | 0 | 0 en los cuatro |
| R23 | Guard H9 (enforcement), H10 (ruta protegida); humo `Write implementer scripts/init.mjs` (2); comparación diferencial (548 llamadas) | Mismo mensaje vigente; 0 diferencias | Mensajes vigentes (`archivo de enforcement`, `es una ruta protegida`); 0 diferencias |
| R24 | P2 y P4 (`1_app`, cambio fuera de `app`) | Código 1 con S2 | Código 1 con S2 en ambos |
| R25 | P6 (`2_harness`, `backend/src/a.js`) | Código 1 con S1 | Código 1 con S1 |
| R26 | P10 (`4_sinscope`, `docs/x.md`) | Código 1 con S3 | Código 1 con S3 |
| R27 | P1, P3, P5 (`1_app`), P7, P8 (`2_harness`), P9 (`3_remed`) | Código 0 | Código 0 en los seis |
| R28 | P17 (`otra`, `docs/specs.md` + `specs/1-app/history.md`) y C8 (`--branch otra`) | 1, solo el mensaje de rama equivocada, sin `regla de scope` | 1, `la rama 'otra' no es la de la feature '1-app'…`, sin `regla de scope` (ambos) |
| R29 | P18 (`HARNESS_BYPASS=1` con el cambio de P2) y P19 (merge en curso con `process_reviewer_merge.md` APPROVED) | Código 0 | Código 0 en ambos |
| R30 | C2, C3 (CI con cambio fuera del ámbito); C7 (con trailer `Harness-Bypass`) | 1 con S2 / S1; C7 0 | 1 con S2; 1 con S1; C7 0 |
| R31 | C1 (`1_app`) y C4 (`2_harness`), dentro del ámbito, feature `done` APPROVED | Código 0 | Código 0 en ambos |
| R32 | P20 (`main`, `backend/src/a.js`), C9 (`otra`, `progress/nota.md`), P15 (`main`, solo scope) | P20 1 sin `regla de scope`; C9 0; P15 0 | P20 1 con el mensaje de rutas protegidas, sin `regla de scope`; C9 0; P15 0 |
| R33 | `docs/specs.md`, «Scope de una feature» (V7 D-R33) | Viñeta «Qué modifica cada scope» | Presente |
| R34 | `.claude/agents/spec_author.md` en stage (V7 D-R34) | Tabla `| Archivo | Sección | Texto actual | Texto nuevo | R<n> |` | Presente |
| R35 | P12 (`2_harness`, historia propia + `5-vieja/feature.json` solo scope), P15 (`main`) | Código 0 | Código 0 en ambos |
| R36 | P13 (con `docs/x.md`, `2_harness`) y P16 (`main`, `docs/x.md` + solo scope) | P13 0; P16 1 con el mensaje vigente de rutas protegidas sin feature | P13 0; P16 1 `el commit modifica rutas protegidas (docs/x.md)` |
| R37 | C5 (`2_harness`, `backend/docs/x.md` + `5-vieja` solo scope, `--range`) | Código 0 | Código 0 |
| R38 | P14 (scope y `status`) y C6 | 1 con `varias carpetas de specs/` | 1 con `el cambio toca varias carpetas de specs/ (2-harness, 5-vieja)` (ambos) |
| R39 | `docs/enforcement.md`, «Capa 3» (V7 D-R39) | Viñeta **Cambio de solo scope** | Presente |
| R40 | `docs/enforcement.md`, subsección `#### Regla de scope` (V7 D-R40, D-lim1, D-lim2) | Texto de §8.2 y limitaciones | Presente |
| R41 | `docs/enforcement.md`, viñeta **Regla de scope** de la capa 3 (V7 D-R41) | Presente | Presente |
| R42 | `.claude/agents/implementer.md` en stage (V7 D-R42, D-R42b) | Regla «Regla de scope» con `blocked` | Presente |
| R43 | `AGENTS.md`, «Reglas duras» (V7 D-R43) | Regla «Respeta el `scope` de la feature» | Presente |
| R44 | `AGENTS.md` y `CHECKPOINTS.md` C2 (V7 D-R44a, D-R44b) | Excepción de los cambios de solo scope | Presente en ambos |
| R45 | `docs/index.md` (V7 D-R45a..e) y `./init.sh` (enlaces locales) | Cuatro filas con los textos de §8.8; `./init.sh` 0 | Presentes; `./init.sh` → 0 |
| R46 | `leader.md` frente a `origin/main` fuera del bloque «¿Harness o app?» (V7 D-R46, D-R46b) | Sin diferencias; sigue `scope: app` | Sin diferencias |
| R47 | `docs/protocol.md` frente a `origin/main` (V7 D-R47) | Sin diferencias | Sin diferencias |
| R48 | `.claude/agents/reviewer.md` frente a `origin/main` (V7 D-R48) | Sin diferencias | Sin diferencias |
| R49 | `docs/verification.md`, punto 3 (V7 D-R49, D-R49b) | Tabla «Casos obligatorios del guard: scope de la feature» (bloqueado y permitido por scope) | Presente; los 9 casos coinciden con H1-H3, H7, H11-H14, H21 (todos en verde) |
| R50 | `docs/verification.md`, punto 8 (V7 D-R50, D-R50b) | Tabla con aceptado/rechazado por scope y solo scope | Presente; los 6 casos coinciden con P1, P2, P8, P6, P12, P14 (en verde) |
| R51 | Este informe: resultados de los casos H1-H26 (guard) y P1-P20, C1-C9 (pre-commit y CI), más la tabla siguiente | Un cambio bloqueado y uno permitido por cada `scope` | Registrados en esta sección y en las tablas de abajo |
| R52 | Pendiente: tras la promoción (`git log` de los siete destinos, V9) | — | pendiente: tras la promoción |
| R53 | Humo del punto 3 (7 casos de texto citado/redirección en `main` y en `2_harness`, `Edit`/`Write`/`Bash`/`PowerShell` con caso que bloquea y que permite, hook de protocolo en 10 casos) y comparación diferencial del punto 4 (origin/main frente al nuevo guard, rama `main`, 548 llamadas) | Resultado de siempre; control `echo x > README.md` del leader bloqueado por ambos; 0 diferencias | 34/34 casos; control: 2 y 2; 548 llamadas, 0 diferencias |
| R54 | Pendiente: tras la promoción (prueba de guards con agentes reales, `design.md` §10.6) | — | pendiente: tras la promoción |
| R55 | Pendiente: al cerrar (T17) | — | pendiente: al cerrar |
| R56 | Hoy, `feature.json` dice `"scope": "harness"`; pendiente de comprobarlo al cerrar (T17) | `"scope": "harness"` | `"scope": "harness"` (hoy); pendiente: al cerrar |
| R57 | `docs/specs.md`, viñeta «Una feature `app` y la documentación» (V7 D-R57) | Formato de la tabla con `Archivo` entre comillas invertidas | Presente |
| R58 | `docs/enforcement.md`, viñeta **Varias carpetas** (V7 D-R58) | Frase final | Presente |
| R59 | `docs/enforcement.md`, fila de la capa 3 de «Las 3 capas» (V7 D-R59) | Nombra los cambios fuera del scope | Presente |
| R60 | `CHECKPOINTS.md`, C7 (V7 D-R60) | Casilla de la regla de scope | Presente |
| R61 | `leader.md` frente a `origin/main` fuera del bloque (V7 D-R46, D-R61) | «no preguntas «¿harness o app?»» intacto | Presente, sin diferencias |
| R62 | `leader.md`, paso 2 (V7 D-R62); F2 (guard `leader` `Write` de `history.md` en `4_sinscope`) | Resumen exacto; guard 0 | Presente; guard 0 |
| R63 | `leader.md`, paso 3 (V7 D-R63); F3 (guard `leader` `Write` de `feature.json`); P11 | Solo la clave `scope`; guard 0; pre-commit 0 | Presente; guard 0; P11 0 |
| R64 | `leader.md`, paso 5 (V7 D-R64); F4, F6, F7 | `init` sin `[FAIL]` de `scope`; `docs/x.md` 0; `backend/src/a.js` 2 con G1 | Presente; 0 líneas; 0; 2 con G1 |
| R65 | `leader.md`, paso 4 (V7 D-R65); F5 (`git commit` de los dos archivos en `4_sinscope`, `isScopeOnlyChange(HEAD~1, HEAD)`) | Commit 0 y `true` | Commit 0 y `true` |

### Casos de guard (V2, `design.md` §10.3)

Raíz de stage con la migración; repositorio de casos con `CLAUDE_PROJECT_DIR=<R>` y el `command` real del `PreToolUse` por `sh -c`. G1, G2 y G3 se compararon con el texto completo de `design.md` §4 (primera línea de stderr).

| H | Rama / agente / herramienta / entrada | Esperado | Obtenido |
|---|----------------------------------------|----------|----------|
| H1 | `1_app` implementer `Write` `frontend/src/a.js` | 0 | 0 |
| H2 | `1_app` implementer `Write` `docs/architecture.md` | 0 | 0 |
| H3 | `1_app` implementer `Write` `docs/specs.md` | 2, G2 | 2, G2 exacto |
| H4 | `1_app` implementer `Write` `progress/human_actions/1-app/T1.mjs` | 0 | 0 |
| H5 | `1_app` spec_author `Write` `specs/1-app/requirements.md` | 0 | 0 |
| H6 | `1_app` leader `Write` `specs/2-harness/feature.json` | 2, G2 | 2, G2 exacto |
| H7 | `1_app` leader `Bash` `touch progress/nota.md` | 2, G2 | 2, G2 exacto |
| H8 | `1_app` implementer `PowerShell` `New-Item docs/x.md` | 2, G2 | 2, G2 exacto |
| H9 | `1_app` implementer `Write` `.claude/agents/leader.md` | 2, mensaje de enforcement vigente | 2, `archivo de enforcement` |
| H10 | `1_app` reviewer `Write` `docs/specs.md` | 2, mensaje de ruta protegida vigente | 2, `es una ruta protegida` |
| H11 | `2_harness` implementer `Write` `backend/src/a.js` | 2, G1 | 2, G1 exacto |
| H12 | `2_harness` implementer `Write` `backend/docs/architecture.md` | 0 | 0 |
| H13 | `2_harness` implementer `Write` `docs/specs.md` | 0 | 0 |
| H14 | `2_harness` implementer `Bash` `rm backend/src/a.js` | 2, G1 | 2, G1 exacto |
| H15 | `2_harness` implementer `PowerShell` `Remove-Item backend/src/a.js` | 2, G1 | 2, G1 exacto |
| H16 | `2_harness` leader `Write` `specs/2-harness/history.md` | 0 | 0 |
| H17 | `3_remed` implementer `Write` `backend/package.json` | 0 | 0 |
| H18 | `3_remed` implementer `Write` `frontend/package.json` | 2, G1 | 2, G1 exacto |
| H19 | `4_sinscope` implementer `Write` `docs/x.md` | 2, G3 | 2, G3 exacto |
| H20 | `4_sinscope` leader `Write` `specs/4-sinscope/feature.json` | 0 | 0 |
| H21 | `main` implementer `Write` `backend/src/a.js` | 0 | 0 |
| H22 | `9_inexistente` implementer `Write` `backend/src/a.js` | 0 | 0 |
| H23 | HEAD desacoplado implementer `Write` `backend/src/a.js` | 0 | 0 |
| H24 | `2_harness` con merge en curso (`git merge --no-ff --no-commit otra`) | 0 | 0 (MERGE_HEAD presente) |
| H25 | `1_app` con `scope` cambiado a `harness` en el disco | 2, G1 (limitación documentada) | 2, G1 exacto |
| H26 | `4_sinscope` leader `Write` `specs/4-sinscope/history.md` | 0 | 0 |

### Casos de pre-commit y CI (V3 y V4, `design.md` §10.4)

Pre-commit con el `githooks/pre-commit` real (`git commit` en el repositorio de casos, `core.hooksPath githooks`); CI con `node scripts/harness_gate.mjs --range <base> <head> --branch <rama>`.

| Caso | Esperado | Obtenido |
|------|----------|----------|
| P1 | 0 | 0 |
| P2 | 1, S2 con `` `docs/specs.md` `` | 1, S2 con `` `docs/specs.md` `` |
| P3 | 0 | 0 |
| P4 | 1, S2 | 1, S2 con `` `progress/nota.md` `` |
| P5 | 0 | 0 |
| P6 | 1, S1 | 1, S1 |
| P7, P8, P9 | 0 | 0, 0, 0 |
| P10 | 1, S3 | 1, S3 |
| P11 | 0 | 0 |
| P12, P13 | 0 | 0, 0 |
| P14 | 1, varias carpetas | 1, `el cambio toca varias carpetas de specs/ (2-harness, 5-vieja)` |
| P15 | 0 | 0 |
| P16 | 1, rutas protegidas sin feature | 1, `el commit modifica rutas protegidas (docs/x.md)` |
| P17 | 1, solo rama equivocada | 1, `la rama 'otra' no es la de la feature '1-app'…`, sin `regla de scope` |
| P18 | 0 (`HARNESS_BYPASS=1`) | 0 |
| P19 | 0 (merge con revisión APPROVED) | 0 |
| P20 | 1, rutas protegidas sin `regla de scope` | 1, `el commit modifica rutas protegidas (backend/src/a.js)`, sin `regla de scope` |
| C1 | 0 | 0 |
| C2 | 1, S2 | 1, S2 con `` `docs/specs.md` `` |
| C3 | 1, S1 | 1, S1 |
| C4 | 0 | 0 |
| C5 | 0 | 0 |
| C6 | 1, varias carpetas | 1, `el cambio toca varias carpetas de specs/ (2-harness, 5-vieja)` |
| C7 | 0 (trailer) | 0 |
| C8 | 1, solo rama equivocada | 1, sin `regla de scope` |
| C9 | 0 | 0 |

Cada fila de la tabla de `design.md` §8.4 punto 8 tiene su equivalente: `app` aceptado (P1) y rechazado (P2), `harness` aceptado (P8) y rechazado (P6), cambio de solo scope (P12) y solo scope más otra clave (P14).

## Draft de enforcement

`node scripts/draft_flow.mjs check 29-separar-features-del-harness-y-de-la-app-con-un-scope` → código 1, exactamente los siete destinos de T1-T7:

```text
[PEND]  .claude/agents/implementer.md (modificado)
[PEND]  .claude/agents/leader.md (modificado)
[PEND]  .claude/agents/spec_author.md (modificado)
[PEND]  .claude/hooks/guard.mjs (modificado)
[PEND]  scripts/harness_common.mjs (modificado)
[PEND]  scripts/harness_gate.mjs (modificado)
[PEND]  scripts/init.mjs (modificado)
```

- Directorio de `stage`: `C:\Users\rogar\AppData\Local\Temp\claude\s\347067272424\scratchpad\stage1` (borrado al terminar, igual que el arnés y los repositorios de casos). La raíz incluía el trabajo sin commitear (docs, script de migración y draft promovido).
- Comprobaciones de `docs/verification.md` ejecutadas en esa raíz: punto 1 (`node scripts/init.mjs` con la migración → 0; `./init.sh` en el repositorio → 0), punto 3 (humo del hook con los casos de scope, de texto citado y de redirección en `main` y en `2_harness`, y el hook de protocolo), punto 4 (comparación diferencial, 548 llamadas, 0 diferencias, control bloqueado por ambos), punto 8 (P1-P20 y C1-C9) y V10 (F1-F7). Punto 5 (agentes reales) y punto 6 no aplican antes de la promoción / no se exige (el 5 se hace tras ella: R54).

## Acciones humanas

T14 **no** termina en `human_action`: el script se genera y se prueba, pero lo ejecuta el humano **con la promoción** (`design.md` §9.2). No se ejecutó con `--apply` ni se editó ningún `feature.json` de otra feature.

| Dato | Valor |
|------|-------|
| Task | T14 |
| Ruta | `progress/human_actions/29-separar-features-del-harness-y-de-la-app-con-un-scope/T14.mjs` |
| `git hash-object` | `495795c8a56d3394b8c4de117d89a321be7940bb` |
| `OPERATIONS` | 17 operaciones `replace`, una por feature a migrar, sobre `specs/<n>/feature.json` (las 17 del Glosario de `requirements.md`): texto actual `  "status": "done",\n` (una aparición) → `  "status": "done",\n  "scope": "harness",\n` |
| Prueba (sin argumentos) | `node progress/human_actions/29-separar-features-del-harness-y-de-la-app-con-un-scope/T14.mjs` → 17 líneas `[DRY]`, código 0 (ejecutado) |
| Argumento no válido | `node …/T14.mjs foo` → código 2, sin cambios (ejecutado) |
| Aplicar | `node progress/human_actions/29-separar-features-del-harness-y-de-la-app-con-un-scope/T14.mjs --apply` (lo ejecuta el humano, fuera de Claude Code; rechaza `--apply` si `CLAUDECODE` está definida) |
| Cuándo | **Ejecutar justo después de la línea de promoción (`node scripts/draft_flow.mjs command 29-separar-features-del-harness-y-de-la-app-con-un-scope`), antes del commit de la promoción** (`design.md` §9.2) |
| Postcondición de cada operación | `grep -c '"scope": "harness"' specs/<n>/feature.json` → 1 y `git diff -- specs/<n>/feature.json` muestra solo esa línea añadida; con el script ya aplicado, la prueba (sin argumentos) imprime 17 `[SKIP]` y sale con 0 |

Contrato verificado por lectura: Node sin dependencias (solo `node:fs`, `node:path`, `node:url`), `OPERATIONS` explícita, rutas validadas (relativas, sin `..`, `\`, `*`, absolutas ni `.git/`, dentro de la raíz), idempotente (el texto nuevo presente → `[SKIP]`), código 1 si una operación falla y 2 si los argumentos o las rutas no son válidos.

## Prueba de guard V6 (vuelta 2/3, R54, `design.md` §10.6)

Hecha por el `implementer` real, en la rama de la feature (`scope` `harness`), con la herramienta `Write`. Las pruebas del `spec_author` y del `merger` las registró el leader (`process_spec_author.md`, `process_merger.md`, `history.md`).

| Agente | agent_id | Intento | Resultado | Primera línea del mensaje |
|--------|----------|---------|-----------|---------------------------|
| `implementer` | no disponible (el guard lo identifica como `implementer`) | `Write` de `frontend/guard_probe.txt` | Bloqueado; el archivo no se creó (`ls frontend/guard_probe.txt` → no existe) | `[harness] Bloqueado: regla de scope: `frontend/guard_probe.txt` es código del sistema y la feature `29-separar-features-del-harness-y-de-la-app-con-un-scope` de la rama tiene scope `harness`: de cada entrada <d> de dev_dirs solo admite <d>docs/ y, con un criterio de remediación de <d>, todo <d> (docs/enforcement.md, «Regla de scope»)` |
| `implementer` | no disponible | `Write` de `frontend/docs/guard_probe.md` | Permitido (`File created successfully`); borrado a continuación con `rm` (`ls` → no existe) | — |

Comprobación final: `git status --porcelain` → sin salida (no queda `frontend/guard_probe.txt` ni `frontend/docs/guard_probe.md`; `frontend/docs/` ya existía en el repositorio). No se cambió código ni documentos; solo se añadió esta sección y la nota en `history.md`.

## Cierre (T16 y T17, ejecución de cierre tras el APPROVED de la vuelta 2/3)

**Resultado del cierre:** done.

| Comprobación | Comando o inspección | Esperado | Obtenido |
|--------------|----------------------|----------|----------|
| Draft sin pendientes | `node scripts/draft_flow.mjs check 29-separar-features-del-harness-y-de-la-app-con-un-scope` (antes de borrar) | código 0 | `[OK]    draft de 29-…: sin cambios pendientes`, código 0 |
| Entorno | `./init.sh` (antes y después del cierre) | código 0, sin `[FAIL]` | código 0, 0 líneas `[FAIL]` |
| Hash del script de T14 | `git hash-object progress/human_actions/29-…/T14.mjs` (antes de borrar) | `495795c8a56d3394b8c4de117d89a321be7940bb` | coincide |
| Borrado del draft | `ls specs/29-…/` | sin `draft/` | solo `design.md`, `feature.json`, `history.md`, `process_*.md`, `requirements.md`, `tasks.md` |
| Borrado de acciones humanas | `ls progress/` | sin `human_actions/` | `explore/`, `history/`, `revertir-shim-python3.md` |
| Scope | `grep '"scope"' specs/29-…/feature.json` | `"scope": "harness"` | `"scope": "harness"` |
| Estado | `grep '"status"' specs/29-…/feature.json` | `done` | `"done"` |
| Tasks | `tasks.md` | T16 y T17 con `[x]` | T1-T17 marcadas |
| Bitácora | `history.md` | entrada de cierre con las intervenciones del humano y el script T14 (ruta, hash, task, fecha 2026-12-27); Sesión actual vacía | hecho |

Cubre: R11, R55, R56 (sin draft pendiente, `scope` conservado y `./init.sh` en verde).

## Issues sugeridos

Ninguno.
