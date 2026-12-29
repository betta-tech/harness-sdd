# Review de merge — feature 34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes

**Veredicto:** APPROVED

Merge de `origin/main` (`MERGE_HEAD` = `3727228`, PR #56) sobre `HEAD` = `e0ff143`.
Base común: `14245ba`. Ronda 1. Sin archivos en conflicto (`git diff --name-only --diff-filter=U`
vacío). No hay `process_merger.md` ni `process_implementer_merge.md` del merge en curso
(no existen en `specs/34-…/`).

## Conjunto de cambios del merge

Los dos lados son disjuntos: ninguna ruta aparece en ambos.

| Ruta | Lado (propio / fusionado / ambos) |
|------|-----------------------------------|
| `specs/34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes/design.md` | propio |
| `specs/34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes/feature.json` | propio |
| `specs/34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes/history.md` | propio |
| `specs/34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes/process_spec_author.md` | propio |
| `specs/34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes/requirements.md` | propio |
| `specs/34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes/tasks.md` | propio |
| `.claude/agents/implementer.md` | fusionado |
| `.claude/agents/leader.md` | fusionado |
| `.claude/agents/reviewer.md` | fusionado |
| `.claude/agents/spec_author.md` | fusionado |
| `.claude/commands/import-issue.md` | fusionado |
| `.claude/hooks/guard.mjs` | fusionado |
| `AGENTS.md` | fusionado |
| `CHECKPOINTS.md` | fusionado |
| `backend/docs/architecture.md` | fusionado |
| `docs/architecture.md` | fusionado |
| `docs/conventions.md` | fusionado |
| `docs/enforcement.md` | fusionado |
| `docs/index.md` | fusionado |
| `docs/specs.md` | fusionado |
| `docs/user-stories.md` | fusionado |
| `docs/verification.md` | fusionado |
| `frontend/docs/architecture.md` | fusionado |
| `scripts/harness_common.mjs` | fusionado |
| `scripts/harness_gate.mjs` | fusionado |
| `scripts/init.mjs` | fusionado |
| `scripts/issue_import.mjs` | fusionado |
| `specs/29-separar-features-del-harness-y-de-la-app-con-un-scope/` (9 archivos, nuevos) | fusionado |
| `specs/33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo/` (9 archivos, nuevos) | fusionado |
| `specs/37-alinear-el-issue-29-con-lo-entregado-por-26-y-corregir-el-ejemplo-de-trazabilidad/` (8 archivos, nuevos) | fusionado |
| `specs/46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas/` (8 archivos, nuevos) | fusionado |
| `specs/49-ignorar-los-pull-requests-al-resolver-las-dependencias-del-importador-de-issues/` (8 archivos, nuevos) | fusionado |
| `specs/{3,4,5,6,7,9,10,11,12,13,24,25,27,28,202612051440-…,202612051515-…,202612052042-…}-*/feature.json` (17 archivos) | fusionado |

Los 17 `feature.json` de features anteriores solo añaden la línea `"scope": "harness",`
(comprobado con el diff de `HEAD` a `MERGE_HEAD` de cada uno: única línea `+`, ninguna `-`);
es la migración de la feature 29 (`docs/specs.md`, «Scope de una feature», «Obligatorio»).

## Resoluciones (conjunto de resolución)

Conjunto de resolución vacío: la intersección de `git diff --cached --name-only --no-renames`
(solo las 6 rutas de `specs/34-…/`) y `git diff --cached --name-only --no-renames MERGE_HEAD`
(las mismas 6 rutas) aparece solo para rutas del lado propio, cuyo contenido en el índice es
idéntico a `HEAD` (`git diff --cached --name-only HEAD -- specs/34-…/` vacío). Las rutas del lado
fusionado están en el índice idénticas a `MERGE_HEAD` (`git diff --cached --name-only MERGE_HEAD`
fuera de `specs/34-…/` vacío). No hay cambios del árbol de trabajo sin añadir
(`git diff --name-only` y archivos sin trackear vacíos). No hubo merger.

| Archivo / región | ¿Solo combina? | ¿Documento citado y respalda? | ¿Contradice requirements? |
|------------------|----------------|-------------------------------|---------------------------|
| (ninguno: merge sin conflictos, cada ruta toma su único lado) | Sí | No aplica (sin `process_merger.md`) | No |

**Contraste con `requirements.md` (paso 7).** Features con cambios: propio, 34 (`spec_ready`);
fusionado, 29, 33, 37, 46 y 49 (`done`) y las 17 con solo `scope`.

- 34 frente a lo fusionado: ningún `R<n>` de 34 está implementado aún (spec sin aprobar), y nada
  de `main` hace imposible ni contradice R1-R40. La regla de scope de 29 admite todo lo que 34
  planea tocar: con `scope` `harness`, `scopeAllows` da `true` para
  `specs/34-x/draft/_claude/hooks/guard.mjs.draft`, `docs/enforcement.md`,
  `docs/verification.md`, `docs/protocol.md` y `backend/docs/x.md`, y `false` para
  `backend/src/a.js` (script de comprobación fuera del repo, sobre el `scripts/harness_common.mjs`
  fusionado). `draftPathFor` sigue dando `…/draft/_claude/hooks/guard.mjs.draft` (R35).
- Los cambios de 33 en `guard.mjs` (`cpDestinations`, `psCopyDestination`, `allowCp`, `degraded`)
  y la regla de scope de 29 no tocan `sort`, opciones `--output`, asignaciones, subcomandos de
  control, palabras de PowerShell ni `git commit -F -` (los hallazgos de 34).
- Las tablas de requisitos reemplazados de 29 y 33 no reemplazan ningún `R<n>` de 34, y 34 no
  reemplaza ninguno de 29, 33, 37, 46 ni 49. Los reemplazos de 34 sobre la feature 24 (R4, R5,
  R9, R23) y la 3 (R96) no chocan con los de 33 sobre la 3 (R96, otra parte: los `cp`
  analizables), porque cada uno acota su parte con «(solo …)».

## Archivos de enforcement en conflicto

ninguno

## Corrección del implementer (si es un informe del merge en curso)

No aplica: `specs/34-…/process_implementer_merge.md` no existe.

## Reglas del harness (si el merge afecta al harness)

El merge afecta al harness (`docs/*.md`, `.claude/`, `scripts/`, `CHECKPOINTS.md`, `AGENTS.md`).
Como los lados son disjuntos y las rutas del harness quedan en el árbol fusionado byte a byte
como en `MERGE_HEAD` (ya revisado y aprobado en sus features), lo que hay que comprobar es que
añadir `specs/34-…/` no rompe ninguna regla.

| Documento | R<n> o regla | ¿Se cumple? | Evidencia |
|-----------|--------------|-------------|-----------|
| `docs/specs.md` | `scope` obligatorio en toda feature (29 R1-R5) | Sí | `specs/34-…/feature.json` tiene `"scope": "harness"`; `./init.sh` código 0 |
| `docs/specs.md` | Migración de features anteriores con `scope: "harness"` (29 R4, R8) | Sí | Los 17 `feature.json` solo añaden `scope` |
| `docs/enforcement.md` / `CHECKPOINTS.md` C2, C6 | Regla de scope (29 R16-R26): una feature `harness` no modifica código de `dev_dirs` | Sí | Lado propio solo con `specs/34-…/`; `scopeAllows` sobre las rutas que planea 34 (ver arriba) |
| `scripts/harness_gate.mjs` | Con merge en curso, el pre-commit va a `checkStagedMerge` antes de la regla de scope | Sí | `scripts/harness_gate.mjs:253` (`if (mergeHead(root)) return checkStagedMerge(...)`), antes de `scopeRuleErrors` (l. 263) |
| `scripts/harness_gate.mjs` | El commit del merge exige `process_reviewer_merge.md` APPROVED en exactamente una feature y el draft sin pendientes | Sí | Este informe; `draft_flow.mjs check` código 0 |
| `docs/verification.md` | Anclas que cita 34: punto 3 «Humo del hook», «Casos obligatorios del guard», «Cómo ejecutarlo sin armar rutas por partes», punto 5 «Prueba de guards con agentes reales» (R30, R31, R36, R37) | Sí | `docs/verification.md` l. 304, 332, 385, 414: siguen ahí con la misma numeración |
| `docs/protocol.md` | «Formato del mensaje» (R33) | Sí | `docs/protocol.md:264` |
| `docs/enforcement.md` | Viñeta de `git commit -F - <<'EOF'` en «Limitaciones conocidas» (R29 de 34, aún sin aplicar) | Sí | Sigue en `docs/enforcement.md:999`; 34 la corregirá al implementarse |
| Repositorio | R34 de 34: existe el commit `9078fcc` | Sí | `git cat-file -t 9078fcc` → `commit` |
| `CHECKPOINTS.md` C2 | Excepción de cambios traídos por el merge de `origin/main` y de los cambios de solo scope de un `feature.json` | Sí | Los cambios ajenos a `specs/34-…/` vienen todos de `MERGE_HEAD` |

## Marcadores de conflicto

`git diff --check` (árbol de trabajo): sin salida, código 0.
`git diff --cached --check` (índice): sin salida, código 0.

## ./init.sh

Ejecutado por el reviewer sobre el árbol fusionado: código 0, `[OK]    Entorno listo. Puedes
empezar a trabajar.`, sin líneas `[FAIL]`. Solo los `[WARN]` habituales de `frontend/` y
`backend/` con comandos `tbd`.

## Draft de la feature

```
[OK]    draft de 34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes: sin cambios pendientes
```

Código de salida 0. No existe `specs/34-…/draft/`.

## Observaciones para el leader (no bloquean el merge)

El spec de 34 está en `spec_ready`, pendiente de que el humano lo apruebe, y se redactó sobre el
guard de `14245ba`. Con lo que entra de `main` hay tres detalles a tener en cuenta antes o durante
esa aprobación. Ninguno es una contradicción con un `R<n>`:

1. `design.md` §5.2 (l. 315-316) fija el título del sub-bloque como «texto citado, redirección
   real y opciones de salida», pero `main` (feature 33) ya lo cambió a «texto citado, redirección
   real y copias» (`docs/verification.md:332`). Si se aplica tal cual, se pierde «copias». Conviene
   que el título sea «texto citado, redirección real, copias y opciones de salida». R30 solo exige
   añadir filas, así que no lo contradice.
2. `docs/verification.md` exige ahora, a toda feature que cambia `.claude/hooks/guard.mjs`, el
   humo del «Catálogo de copias hacia fuera del repositorio» (l. 357-364) y los casos de «scope de
   la feature» (l. 366-383). R36 de 34 ya los incluye por remisión («todos los casos
   obligatorios… de `docs/verification.md`»), pero `design.md` §7/§8 no los mencionan.
3. El «Estado de partida» de `requirements.md` y `design.md` §1 y la columna «Hoy» de §6 se
   midieron sobre el guard de `14245ba`. Tras el merge, el «guard anterior» del glosario
   (`git merge-base origin/main HEAD`) pasa a ser el de `3727228`, que incluye los cambios de `cp`
   y `Copy-Item` de la feature 33. R23 y R24 siguen teniendo sentido (la comparación diferencial
   se hará contra el guard fusionado), pero algunas cifras «Hoy» pueden haber cambiado.

## Cambios requeridos (si aplica)

Ninguno.
