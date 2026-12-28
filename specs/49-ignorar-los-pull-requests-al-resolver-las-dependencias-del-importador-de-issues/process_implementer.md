# Implementación — feature 49-ignorar-los-pull-requests-al-resolver-las-dependencias-del-importador-de-issues

**Resultado:** done

Vuelta 1/3, `APPROVED` por el reviewer. T1-T9 hechas; cierre ejecutado y `status` en
`done` (sección «Cierre»).

En lo que sigue,
`N=49-ignorar-los-pull-requests-al-resolver-las-dependencias-del-importador-de-issues`.

## Archivos

| Archivo | Cambio | Cómo | R<n> |
|---------|--------|------|------|
| `specs/$N/draft/scripts/issue_import.mjs.draft` | `PR_URL_RE`; `url` e `isPullRequest` en `fetchIssue`; `skipLine`; mapa `omitted` y rechazo de `<id>` PR en `importIssue` | Draft | R1-R7, R13 |
| `specs/$N/draft/_claude/commands/import-issue.md.draft` | Pasos 1 y 3 (`design.md` §4.3) | Draft | R11, R13 |
| `specs/$N/draft/_claude/agents/leader.md.draft` | «Importar issues», pasos 1 y 3 (§4.4) | Draft | R12, R13 |
| `docs/specs.md` | «Formato de una user story» (§4.1) | En su sitio | R8 |
| `docs/user-stories.md` | «Secciones», «Varios issues» e «Importar» (§4.2) | En su sitio | R9 |
| `docs/index.md` | Entrada `lote` (§4.5) | En su sitio | R10 |
| `specs/$N/tasks.md`, `specs/$N/history.md`, este informe | Marcas y notas | En su sitio | — |

## Draft de enforcement

`node scripts/draft_flow.mjs check $N` (código 1, antes de la promoción):

```text
[PEND]  .claude/agents/leader.md (modificado)
[PEND]  .claude/commands/import-issue.md (modificado)
[PEND]  scripts/issue_import.mjs (modificado)
```

Raíz de `stage`:
`C:\Users\rogar\AppData\Local\Temp\claude\s\824943613833\scratchpad\stage49`
(creada con código 0 y borrada al terminar).

| V | Comprobación (`<IMP>` = `scripts/issue_import.mjs` de la raíz de `stage`) | Resultado obtenido |
|---|--------------|--------------------|
| V1 | Arnés de `design.md` §6.1 contra `<IMP>` | Los siete casos como la tabla (salida abajo) |
| V2 | `grep -n '"--json"' <IMP>` | Una sola línea (127), con `"number,title,body,state,url"` |
| V3 | Desde la raíz del repositorio, `node <IMP> import 36 --root .` con el `gh` real; `git status --short specs/` | Código 1 y solo `[harness] #36 es un pull request, no un issue: solo se importan issues`; en `specs/` solo cambios de esta feature (`history.md` y `draft/`), nada nuevo de la importación |
| V4 | `grep -n "pull request" docs/specs.md docs/user-stories.md docs/index.md` | `specs.md` 254, 295, 304, 314-316; `user-stories.md` 28, 85, 112, 114; `index.md` 158: textos de §4.1, §4.2 y §4.5 en sus secciones |
| V5 | `grep -n "pull request"` en los dos `.md` de la raíz de `stage` y lectura de `leader.md`, «Importar issues» | `import-issue.md` 12, 16, 33, 44; `leader.md` 493, 525 y, en el paso 3, «si el pedido es un pull request, que dé el número del issue» (partido en dos líneas, no lo ve el `grep`) |
| V6 (antes) | `node scripts/draft_flow.mjs check $N` | Código 1 y solo los tres archivos de R13 |
| — | `./init.sh` en la raíz de `stage` | Código 0, `[OK] Entorno listo` |
| — | `./init.sh` en el repositorio | Código 0, `[OK] Entorno listo` |

Salida de V1:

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

## Trazabilidad

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido |
|------|-------------------------------------|--------------------|--------------------|
| R1 | V2 y V3 contra la raíz de `stage` | Una sola llamada con `number,title,body,state,url` | Línea única; una consulta por número en los siete casos de V1 |
| R2 | V1 P1 y P3; inspección de `PR_URL_RE` en `fetchIssue` | Decide solo por `url` | P3 omite 310-312 citados sin la palabra «PR»; `isPullRequest: PR_URL_RE.test(url)` |
| R3 | V1 P1 y P3 | No crea feature del PR ni sigue su body (nunca consulta #399) | Conforme: PRs fusionado, abierto y cerrado sin carpeta; #399 no se consulta |
| R4 | V1 P1, P2 y P3 | Una línea `[SKIP]` por cada par issue y PR citado | Conforme (P3: cuatro líneas, #310 dos veces) |
| R5 | V1 P1 y P4 | Sin errores de formato ni de scope sobre el PR; no figura en «dependencias sin scope» | P4: solo #307 en las dos líneas |
| R6 | V1 P2 | Código 0 e issue sin dependencias | P2: código 0, solo 303 creado |
| R7 | V1 P5, P6 y P7; V3 | Código 1, una línea, nada en `specs/`, ningún otro número | Conforme en los cuatro |
| R8 | V4; lectura de `docs/specs.md`, «Formato de una user story» | Textos de §4.1 | Presentes: «Línea "Depende de"», «Errores del importador» y «Orden y dependencias» |
| R9 | V4; lectura de `docs/user-stories.md` | Textos de §4.2 | Presentes en «Secciones», «Varios issues» e «Importar» |
| R10 | V4; `docs/index.md`, entrada `lote` | Excluye los pull requests | «… ni cerradas y no son pull requests» |
| R11 | V5 sobre `import-issue.md` de la raíz de `stage` y, tras la promoción, del repositorio | Textos de §4.3 en los pasos 1 y 3 | Presentes en el destino (`process_reviewer.md`, R11: líneas 12, 16, 33 y 44) |
| R12 | V5 sobre `leader.md` de la raíz de `stage` y, tras la promoción, del repositorio | Textos de §4.4 en los pasos 1 y 3 | Presentes en el destino (`process_reviewer.md`, R12) |
| R13 | V6 (antes y después) y commit con `Agente: humano` | Antes, código 1 y tres archivos; después, código 0 | Antes: conforme. Después: código 0, repetido en el cierre. Commit `9f8b6bc` con `Agente: humano` |
| R14 | Este informe y `process_reviewer.md` incluyen la ejecución del arnés | Cada caso con esperado (`design.md` §6.1) y obtenido | P1-P7 conformes en los dos informes (P1: body con `(PR #310)` importado con código 0) |
| R15 | `./init.sh`; `ls specs/$N/draft` al cerrar | Código 0 y carpeta inexistente | `draft/` inexistente (`ls`: `No such file or directory`) y `./init.sh` con código 0 |

Resultado de cada caso del arnés contra la tabla de `design.md` §6.1:

| Caso | Esperado (código, consultas, carpetas) | Obtenido |
|------|----------------------------------------|----------|
| P1 | 0; 301, 302, 310; 301 | Conforme |
| P2 | 0; 303, 310; 303 | Conforme |
| P3 | 0; 304, 305, 310, 311, 312; 304 y 305 | Conforme |
| P4 | 1; 306, 307, 310; ninguna | Conforme |
| P5 | 1; 310; ninguna | Conforme |
| P6 | 1; 311; ninguna | Conforme |
| P7 | 1; 312; ninguna | Conforme |

## Cierre

| Paso | Resultado |
|------|-----------|
| `node scripts/draft_flow.mjs check $N` | `[OK] draft de $N: sin cambios pendientes`, código 0 |
| Borrado de `specs/$N/draft/` | Hecho |
| `./init.sh` sin el draft y con `status` en `done` (V7) | Código 0, `[OK] Entorno listo`; `$N` en `done` y sin `[FAIL]` |
| `progress/human_actions/$N/` | No existe: no hubo scripts que borrar |

## Notas

- El guard bloqueó una vez una orden de Bash que escribía en el scratchpad un script
  auxiliar para editar el draft (`[harness] Bloqueado: `{` no está en
  agent_write_paths de `implementer``): leyó un `=>` del heredoc como redirección. El
  destino real (el draft) está en mi lista, así que repetí los cambios con Edit sobre la
  ruta literal; no se usó ningún rodeo.
