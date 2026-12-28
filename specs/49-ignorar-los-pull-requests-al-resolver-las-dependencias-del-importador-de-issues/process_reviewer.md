# Review — feature 49-ignorar-los-pull-requests-al-resolver-las-dependencias-del-importador-de-issues

**Veredicto:** APPROVED
**Vuelta:** 1/3

Feature `harness`: evidencia por comprobaciones reproducibles. Todas las ejecutó el
reviewer en Git Bash desde la raíz del worktree, con HEAD en `9f8b6bc` (draft ya
promovido) y contra el `scripts/issue_import.mjs` del repositorio, salvo donde se
indica. `N` es el nombre de la feature.

## Trazabilidad requirements ↔ evidencia
### Feature `harness` (comprobaciones reproducibles)
| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | V2: `grep -n '"--json"' scripts/issue_import.mjs`; consultas a `gh` registradas por el arnés | Una sola línea, con `"number,title,body,state,url"`; una consulta por número | Solo la línea 127, con esa lista; ningún número repetido en P1-P7 (en P3, #310 se cita dos veces y se consulta una) | [x] |
| R2 | V1 P1 y P3; V3; lectura de `fetchIssue` (líneas 119-162) | Decide solo por la `url` | `isPullRequest: PR_URL_RE.test(url)`, sin leer el texto del body; P3 omite 310, 311 y 312 citados sin la palabra «PR» | [x] |
| R3 | V1 P1 y P3 | Sin carpeta para el PR (fusionado, abierto o cerrado) ni consulta de #399, citado en el body de #310 | Carpetas solo de 301 (P1) y de 304 y 305 (P3); #399 no se consulta. Con el importador de `origin/main` sí se consultaba | [x] |
| R4 | V1 P1, P2 y P3 | Código 0 y una línea `[SKIP]` por cada par issue y PR citado | Conforme: una en P1, una en P2 y cuatro en P3 (#310 para #304 y para #305), con el texto exacto | [x] |
| R5 | V1 P1 y P4 | Nada en stderr sobre el PR; no figura en «dependencias sin scope» | P1 sin errores; P4 escribe dos líneas, solo sobre #307 | [x] |
| R6 | V1 P2 | `PR #310` como única referencia: código 0, issue sin dependencias | Código 0, solo se crea 303 | [x] |
| R7 | V1 P5, P6 y P7; V3: `node scripts/issue_import.mjs import 36 --root .` con el `gh` real y `git status --short` | Código 1, solo la línea de rechazo, una consulta, nada en `specs/` | Conforme en los tres casos. V3: código 1 y solo `[harness] #36 es un pull request, no un issue: solo se importan issues`; `git status` vacío | [x] |
| R8 | V4 y lectura de `docs/specs.md` contra `design.md` §4.1 | Los tres textos, en «Formato de una user story» | Presentes: «Línea "Depende de"» (253-258), «Errores del importador» (295-296 y 304) y «Orden y dependencias» (314-317) | [x] |
| R9 | V4 y lectura de `docs/user-stories.md` contra §4.2 | Los tres textos | Presentes en «Secciones» (desde la línea 28), «Varios issues» (85) e «Importar» (112-114) | [x] |
| R10 | V4 y lectura de `docs/index.md`, entrada `lote` | Excluye los pull requests | Línea 158: «que aún no están importadas ni cerradas y no son pull requests» | [x] |
| R11 | V5 y lectura de `.claude/commands/import-issue.md` contra §4.3 | Los cuatro textos, en los pasos 1 y 3 | Presentes: líneas 12 y 16 (paso 1), 33 y 44 (paso 3) | [x] |
| R12 | V5 y lectura de `.claude/agents/leader.md`, «Importar issues», contra §4.4 | Los tres textos, en los pasos 1 y 3 | Presentes: línea 493 (paso 1), 525 y «(o, si el pedido es un pull request, que dé el número del issue)» (paso 3) | [x] |
| R13 | V6: `node scripts/draft_flow.mjs check $N`; archivos y trailer de cada commit de la rama; `git hash-object` de drafts y destinos | Código 0; los tres destinos cambian solo en el commit de promoción, con `Agente: humano` | `[OK] … sin cambios pendientes`, código 0. `9f8b6bc` (`Agente: humano`) es el único commit que toca los tres destinos, más `history.md`; `22cd20a` (implementer) solo toca sus drafts. Los tres hashes coinciden. Ver la nota 1 | [x] |
| R14 | Ejecución del arnés en `process_implementer.md` y en este informe | P1-P7 con esperado y obtenido | Las dos presentes; la del reviewer, en la sección siguiente. P1 (body con `(PR #310)`) termina con código 0 | [x] |
| R15 | V7: `./init.sh`; `ls specs/$N/draft` | Código 0; al pasar a `done`, la carpeta no existe | `./init.sh` con código 0 y sin `[FAIL]`. La carpeta existe todavía, como corresponde antes del cierre: borrarla y repetir `./init.sh` es T9 | [x] (el resto, en T9) |

## Arnés de `design.md` §6.1 (R14)

Extraído con el `awk` de §6.1 a un directorio fuera del repositorio y ejecutado con
`node <DIR>/arnes.mjs scripts/issue_import.mjs`.

| Caso | Esperado: código; consultas; carpetas | Obtenido: código; consultas; carpetas | ¿Salida como la tabla de §6.1? |
|------|---------------------------------------|---------------------------------------|--------------------------------|
| P1 `301` | 0; 301, 302, 310; 301 | 0; 301, 302, 310; 301 | [x] |
| P2 `303` | 0; 303, 310; 303 | 0; 303, 310; 303 | [x] |
| P3 `304` | 0; 304, 305, 310, 311, 312; 304 y 305 | 0; 304, 305, 310, 311, 312; 304 y 305 | [x] (`[OK]` de 305 antes que el de 304) |
| P4 `306` | 1; 306, 307, 310; ninguna | 1; 306, 307, 310; ninguna | [x] |
| P5 `310` | 1; 310; ninguna | 1; 310; ninguna | [x] |
| P6 `311 --scope app` | 1; 311; ninguna | 1; 311; ninguna | [x] |
| P7 `312` | 1; 312; ninguna | 1; 312; ninguna | [x] |

```text
== P1 import 301 | codigo 0 | gh: 301, 302, 310 | specs: 301-titulo-301
[SKIP]  #302 está cerrado: no se importa (dependencia de #301)
[SKIP]  #310 es un pull request: no se importa (dependencia de #301)
[OK]    feature specs/301-titulo-301/ creada desde el issue #301 (pending, order 10)
== P2 import 303 | codigo 0 | gh: 303, 310 | specs: 303-titulo-303
[SKIP]  #310 es un pull request: no se importa (dependencia de #303)
[OK]    feature specs/303-titulo-303/ creada desde el issue #303 (pending, order 10)
== P3 import 304 | codigo 0 | gh: 304, 305, 310, 311, 312 | specs: 304-titulo-304, 305-titulo-305
[SKIP]  #310 es un pull request: no se importa (dependencia de #304)
[SKIP]  #311 es un pull request: no se importa (dependencia de #304)
[SKIP]  #312 es un pull request: no se importa (dependencia de #304)
[SKIP]  #310 es un pull request: no se importa (dependencia de #305)
[OK]    feature specs/305-titulo-305/ creada desde el issue #305 (pending, order 10)
[OK]    feature specs/304-titulo-304/ creada desde el issue #304 (pending, order 20)
== P4 import 306 | codigo 1 | gh: 306, 307, 310 | specs: (vacio)
[harness] el issue #307 no define su scope (línea "- **Scope:** harness|app" en «Orden y dependencias»): es una dependencia del lote y --scope solo vale para el issue pedido; pregunta al humano e impórtala primero con `node scripts/issue_import.mjs import 307 --scope harness|app`
[harness] dependencias sin scope, en el orden en que se importan: #307
== P5 import 310 | codigo 1 | gh: 310 | specs: (vacio)
[harness] #310 es un pull request, no un issue: solo se importan issues
== P6 import 311 --scope app | codigo 1 | gh: 311 | specs: (vacio)
[harness] #311 es un pull request, no un issue: solo se importan issues
== P7 import 312 | codigo 1 | gh: 312 | specs: (vacio)
[harness] #312 es un pull request, no un issue: solo se importan issues
```

## Comprobaciones adicionales del reviewer

| Comprobación | Resultado |
|--------------|-----------|
| El arnés contra el importador de `origin/main` (control: el arnés detecta el fallo) | Los siete casos con código 1; de P1 a P5 consulta además #399 |
| Arnés con un `gh` simulado que no devuelve `url` (`design.md` §3); vistos P1-P3 | Código 1, `[harness] respuesta de gh no válida`, sin carpetas |
| Regresión: un issue cerrado citado por dos issues del lote, importador de `origin/main` frente al actual | Resultado idéntico (dos `[SKIP]` «está cerrado» y el mismo orden de creación) |
| `node --check scripts/issue_import.mjs`; `git diff --check origin/main...HEAD` | Código 0 en los dos |

## Tasks completas
- T1: [x]
- T2: [x]
- T3: [x]
- T4: [x]
- T5: [x]
- T6: [x]
- T7: [x]
- T8: [ ]  ← Justificada en `process_implementer.md` (inicio). Promoción, commit y esta revisión están hechos; la marca la pone el implementer en el cierre
- T9: [ ]  ← Justificada en `process_implementer.md` (inicio): es el cierre, posterior al `APPROVED`

## Archivos modificados

- Fuera de `specs/$N/` solo cambian los seis archivos de `design.md` §2; nada en
  `dev_dirs`, sin dependencias nuevas y sin tocar otra feature.
- `scripts/issue_import.mjs` sigue `design.md` §3 y `docs/conventions.md` (solo módulos
  `node:*`, errores por stderr con `[harness]`).
- Sin «Acciones humanas», remediación ni cambios de cobertura: esos apartados no aplican.

## Checkpoints
- C1: [x]
- C2: [x]
- C3: [x]
- C4: [x]
- C5: [x] (la entrada de cierre de la Bitácora y el paso a `done` son del cierre)
- C6: [x] (T8 y T9 se marcan en el cierre)
- C7: [x]

## Notas (no bloquean)

1. **Autoría de la promoción.** El repositorio muestra el trailer `Agente: humano` y la
   igualdad de bytes, pero no quién ejecutó la línea. `history.md` solo recoge la
   respuesta «Revísalo.» al pedido de promover y que la promoción estaba aplicada; R13
   se da por cumplido con eso y con lo que indicó el leader al lanzar esta revisión.
   Conviene que el leader anote en `history.md` que la ejecutó el humano.
2. **Bloqueos del guard en esta revisión.** Bloqueó dos órdenes del reviewer: una de
   solo lectura que citaba la configuración de Claude Code (se leyó con Read) y la
   primera escritura de este informe, que incluía en la misma orden un borrado de
   temporales (se repitió solo con la escritura del informe). Ninguna modificaba rutas
   protegidas.
