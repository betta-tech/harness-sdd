# Review de merge — feature 33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo

**Veredicto:** APPROVED

Merge en curso, sin commitear, de `origin/main` (`MERGE_HEAD` = `648fb49`) en la rama
`33_permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo`
(`HEAD` = `d7e02d6`). Merge-base: `14245ba`. Ronda 1. Ningún archivo en conflicto.
No hay informes del merger ni del implementer en modo merge: `git status --porcelain` de
`process_merger.md` y `process_implementer_merge.md` no imprime nada (no existen).

## Conjunto de cambios del merge

Unión de `git diff --name-only HEAD...MERGE_HEAD` (60 rutas) y
`git diff --name-only MERGE_HEAD...HEAD` (14 rutas): 68 rutas, 6 de ellas en ambos lados.

| Ruta | Lado (propio / fusionado / ambos) |
|------|-----------------------------------|
| `.claude/hooks/guard.mjs` | ambos |
| `.claude/agents/implementer.md` | ambos |
| `.claude/agents/reviewer.md` | ambos |
| `.claude/agents/spec_author.md` | ambos |
| `docs/enforcement.md` | ambos |
| `docs/verification.md` | ambos |
| `specs/33-…/design.md` | propio |
| `specs/33-…/feature.json` | propio |
| `specs/33-…/history.md` | propio |
| `specs/33-…/process_implementer.md` | propio |
| `specs/33-…/process_reviewer.md` | propio |
| `specs/33-…/process_spec_author.md` | propio |
| `specs/33-…/requirements.md` | propio |
| `specs/33-…/tasks.md` | propio |
| `.claude/agents/leader.md` | fusionado |
| `.claude/commands/import-issue.md` | fusionado |
| `AGENTS.md` | fusionado |
| `CHECKPOINTS.md` | fusionado |
| `docs/conventions.md` | fusionado |
| `docs/index.md` | fusionado |
| `docs/specs.md` | fusionado |
| `docs/user-stories.md` | fusionado |
| `scripts/harness_common.mjs` | fusionado |
| `scripts/harness_gate.mjs` | fusionado |
| `scripts/init.mjs` | fusionado |
| `scripts/issue_import.mjs` | fusionado |
| `specs/{3,4,5,6,7,9,10,11,12,13,24,25,27,28,202612051440,202612051515,202612052042}-…/feature.json` (17 archivos: migración del campo `scope` de la feature 29) | fusionado |
| `specs/29-separar-features-del-harness-y-de-la-app-con-un-scope/` (`design.md`, `feature.json`, `history.md`, `process_implementer.md`, `process_merger.md`, `process_reviewer.md`, `process_spec_author.md`, `requirements.md`, `tasks.md`) | fusionado |
| `specs/37-alinear-el-issue-29-con-lo-entregado-por-26-y-corregir-el-ejemplo-de-trazabilidad/` (`design.md`, `feature.json`, `history.md`, `process_implementer.md`, `process_reviewer.md`, `process_spec_author.md`, `requirements.md`, `tasks.md`) | fusionado |
| `specs/49-ignorar-los-pull-requests-al-resolver-las-dependencias-del-importador-de-issues/` (`design.md`, `feature.json`, `history.md`, `process_implementer.md`, `process_reviewer.md`, `process_spec_author.md`, `requirements.md`, `tasks.md`) | fusionado |

`specs/33-…` = `specs/33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo`.

## Resoluciones (conjunto de resolución)

Conjunto de resolución (intersección de `git diff --cached --name-only --no-renames` y
`git diff --cached --name-only --no-renames MERGE_HEAD`): los 6 archivos de «ambos». Fuera
del índice solo queda `specs/33-…/history.md` (nota del leader en `### Notas` que registra
este sync; la escribe el leader y no forma parte de la resolución).

Comprobación global: `git merge-tree --write-tree HEAD MERGE_HEAD` (código 0, árbol
`5b20e0f`) y `git diff --cached --stat 5b20e0f` vacío: **el índice es exactamente la fusión
automática limpia de git**, sin ediciones manuales. `git ls-files -u` vacío.

Comprobación por archivo, línea a línea: las líneas `+`/`-` de `git diff -U0 14245ba HEAD`
(cambio propio) son idénticas a las de `git diff -U0 --cached MERGE_HEAD` (lo que el
resultado añade a `main`), y las de `git diff -U0 14245ba MERGE_HEAD` (cambio de `main`) son
idénticas a las de `git diff -U0 --cached HEAD` (lo que el resultado añade a la rama).

| Archivo / región | ¿Solo combina? | ¿Documento citado y respalda? | ¿Contradice requirements? |
|------------------|----------------|-------------------------------|---------------------------|
| `.claude/hooks/guard.mjs` (propio +203/−12: `cpDestinations`, `allowCp`, `psCopyDestination`, `degraded`/`nested`, `psCommandTargets`; `main` +47/−4: cabecera, imports, `readTextOrNull`, `scopeRule`, regla de scope en `decide`) | Sí: diffs por lado idénticos; regiones disjuntas | No aplica (auto-merge, sin `process_merger.md`) | No: humo con 62/62 casos de copias y 9/9 de scope (abajo) |
| `.claude/agents/implementer.md` (propio +11: regla del catálogo de copias; `main` +8: «Regla de scope») | Sí | No aplica | No |
| `.claude/agents/reviewer.md` (propio +8: regla del catálogo; `main` +1/−1: ejemplo `[T]ests verdes`, feature 37) | Sí | No aplica | No |
| `.claude/agents/spec_author.md` (propio +8: regla del catálogo; `main` +4/−3: formato de la tabla de `## Documentación que se corrige`, R34 de la 29) | Sí | No aplica | No |
| `docs/enforcement.md` (propio +195/−13: copias con `cp`/`Copy-Item`, catálogo E1-E44, limitaciones; `main` +48/−1: «Regla de scope», capa 3, limitaciones) | Sí | No aplica | No |
| `docs/verification.md` (propio +26/−2: filas de copias y «Catálogo de copias» del punto 3; `main` +37: tabla de scope del punto 3 y punto 8) | Sí | No aplica | No |

## Archivos de enforcement en conflicto

ninguno

(Los 6 archivos de «ambos» son de enforcement o documentos del harness, pero ninguno quedó
en conflicto: git los fusionó solo. Aun así se comprobó el guard fusionado; ver «Reglas del
harness».)

## Corrección del implementer (si es un informe del merge en curso)

No aplica: no hay `process_implementer_merge.md` del merge en curso.

## Reglas del harness (si el merge afecta al harness)

El merge afecta al harness (guard, agentes, `docs/`, `scripts/`, `AGENTS.md`,
`CHECKPOINTS.md`). Humo del hook (`docs/verification.md`, punto 3) con el `command` real de
`PreToolUse` de `.claude/settings.json` (`sh -c`, `CLAUDE_PROJECT_DIR=<raíz>`, sin
`HARNESS_BYPASS`, payload por stdin; `leader` = `agent_type` vacío). Raíces temporales fuera
del repositorio (carpeta temporal de la sesión), con `git init` y las features `specs/1-app/`
(`scope` `app`, `` `docs/architecture.md` `` en `## Documentación que se corrige`) y
`specs/2-harness/` (`scope` `harness`); la rama se fija con `git symbolic-ref`:

- `fusionado`: `git archive 5b20e0f` (árbol del merge; su `guard.mjs` es idéntico, por `cmp`,
  al del árbol de trabajo);
- `propio`: `git archive HEAD` (control);
- `main`: `git archive MERGE_HEAD` (control).

Los casos se leyeron de los documentos del árbol fusionado (no se teclearon): tabla «texto
citado, redirección real y copias» (V1-V18), catálogo E1-E44 de `docs/enforcement.md` y tabla
«scope de la feature» (S1-S9). `<dir>` = carpeta fuera del repositorio, ruta absoluta literal.
Arnés escrito con un único `cat` con heredoc de delimitador entrecomillado y ejecutado con
`node` en otra llamada; raíces y arnés borrados al terminar.

| Raíz | Copias V1-V18 + E1-E44 (62) en `main`, `33_…`, `1_app`, `2_harness` | Scope S1-S9 |
|------|---------------------------------------------------------------------|-------------|
| `fusionado` | 0 discrepancias en las 4 ramas | 9/9 (S3, S4, S7, S8: 2 con `[harness] Bloqueado: regla de scope:`; resto 0) |
| `propio` (control) | 0 discrepancias en las 4 ramas | 4 discrepancias (S3, S4, S7, S8 dan 0: no tiene la regla de scope) |
| `main` (control) | 20 discrepancias (V7, V8, V13, E1-E16 dan 2; V18 da 0: no tiene la feature 33) | 9/9 |

Los controles muestran que el arnés distingue cada comportamiento y que el fusionado tiene los
dos. Las copias hacia fuera dan lo mismo en ramas `app` y `harness`: su destino está fuera del
repositorio y no entra en los destinos que mira la regla de scope.

| Documento | R<n> o regla | ¿Se cumple? | Evidencia |
|-----------|--------------|-------------|-----------|
| `docs/verification.md` punto 3, tabla de copias (feature 33, R14) | V7-V18 con su resultado | Sí | Raíz `fusionado`: 18/18 en las 4 ramas |
| `docs/enforcement.md`, «Catálogo de copias hacia fuera del repositorio» (feature 33, R49) | E1-E44 con su resultado | Sí | Raíz `fusionado`: 44/44 en las 4 ramas |
| `docs/enforcement.md`, «Copias con `cp`» y «Copias con `Copy-Item`» (feature 33, R2, R8, R9, R28, R31, R34, R35, R39-R41) | Solo cuenta el destino de una copia analizable; fail-closed en lo demás | Sí | Código de `cpDestinations`, `allowCp`, `psCopyDestination` y `psCommandTargets` igual al de `HEAD` (diff por lado idéntico); E17-E37 y V16-V18 dan 2 |
| `docs/verification.md` punto 3, tabla de scope (feature 29, R49) | S1-S9 | Sí | Raíz `fusionado`: 9/9 |
| Feature 29, R16-R20 | Regla de scope en el guard para `harness` y `app` | Sí | S1-S8 en `fusionado` |
| Feature 29, R22 | Sin feature de la rama o con merge en curso no se aplica | Sí | S9 da 0; `scopeRule` devuelve `null` con `mergeInProgress(root)` (`.claude/hooks/guard.mjs`, igual que en `MERGE_HEAD`) |
| Feature 29, R23 | Las comprobaciones vigentes bloquean con su mensaje | Sí | V5, V6, V9-V12, V14-V17, E17-E44: mensajes de rutas protegidas, enforcement o `agent_write_paths`, no de scope |
| Feature 29, R24-R32, R35-R39, R58 (capa 3) | Regla de scope y cambio de solo scope en `harness_gate.mjs` | Sí | La rama no cambia `scripts/`, `githooks/`, `harness.json`, `.claude/settings.json` ni `.github/`: `git diff --cached --stat MERGE_HEAD` sobre esas rutas vacío (son los de `main`) |
| Feature 29, R34 | `spec_author.md` pide la tabla con formato de R57 | Sí | Línea de `main` presente en el resultado (diff por lado idéntico) |
| Feature 29, R40, R41, R59 | Secciones de scope en `docs/enforcement.md` | Sí | Presentes (diff por lado idéntico) |
| Feature 29, R42 | Regla de scope en `implementer.md` | Sí | Presente |
| Feature 29, R43, R44, R45, R60 | `AGENTS.md`, `CHECKPOINTS.md`, `docs/index.md` | Sí | Solo cambian en `main`; el resultado es el de `main` |
| Feature 29, regla de scope sobre esta rama (pre-commit y CI) | Archivos de la rama dentro del `scope` `harness` de la feature 33 | Sí | `specs/33-…/feature.json` tiene `"scope": "harness"`; `git diff --name-only MERGE_HEAD...HEAD -- frontend backend` vacío |
| Feature 37, ejemplo de trazabilidad | `reviewer.md` con `[T]ests verdes` | Sí | Línea de `main` presente |
| Feature 49 | `scripts/issue_import.mjs`, `docs/user-stories.md`, `.claude/commands/import-issue.md` | Sí | Solo cambian en `main`; resultado igual a `main` |
| Agentes (feature 33, regla del catálogo) | `implementer.md`, `reviewer.md` y `spec_author.md` remiten al «Catálogo de copias» | Sí | `.claude/agents/reviewer.md:397`, `.claude/agents/implementer.md:266`, `.claude/agents/spec_author.md:124` |
| Sintaxis | `node --check` del guard y de `scripts/harness_common.mjs` | Sí | Código 0 en ambos |

Ningún `R<n>` deja de cumplirse: no hizo falta aplicar «Requisitos reemplazados».

El hook de protocolo (`protocol.mjs`) y su configuración no cambian en ningún lado; el
`scripts/harness_common.mjs` que importa es el de `main`, y el guard fusionado carga y responde
en esta misma sesión (bloqueó varios comandos con `[harness] Bloqueado: …` durante la revisión).

## Marcadores de conflicto

- `git diff --check`: código 0, sin salida.
- `git diff --cached --check`: código 0, sin salida.
- `git ls-files -u`: vacío.

## ./init.sh

`./init.sh` sobre el árbol de trabajo fusionado: código 0, última línea
`[OK]    Entorno listo. Puedes empezar a trabajar.` Sin `[FAIL]` ni líneas de vulnerabilidad;
solo los `[WARN]` de `dev_commands` en `tbd` de `frontend/` y `backend/`. Las features 29 y 33
figuran como `done`.

## Draft de la feature

`node scripts/draft_flow.mjs check 33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo`:

```
[OK]    draft de 33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo: sin cambios pendientes
```

Código 0. `specs/33-…/draft/` no existe.

## Cambios requeridos (si aplica)

Ninguno.
