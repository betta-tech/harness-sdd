# Review de merge — feature 34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes

**Veredicto:** APPROVED

Merge de `origin/main` (`MERGE_HEAD` = `741b071`, features 30 y 55) sobre `HEAD` =
`f87763e`. Base común: `3727228`. Sin archivos en conflicto; no hay
`process_merger.md` ni `process_implementer_merge.md` del merge en curso (en
`specs/34-…/` solo están los informes de la feature y el `process_reviewer_merge.md`
de un merge anterior, que este informe sobrescribe).

## Conjunto de cambios del merge

Unión de `git diff --name-only HEAD...MERGE_HEAD` y `git diff --name-only MERGE_HEAD...HEAD`.

| Ruta | Lado (propio / fusionado / ambos) |
|------|-----------------------------------|
| `docs/enforcement.md` | ambos |
| `docs/verification.md` | ambos |
| `.claude/hooks/guard.mjs` | propio |
| `docs/protocol.md` | propio |
| `specs/34-…/design.md` | propio |
| `specs/34-…/feature.json` | propio |
| `specs/34-…/history.md` | propio |
| `specs/34-…/process_implementer.md` | propio |
| `specs/34-…/process_reviewer.md` | propio |
| `specs/34-…/process_reviewer_merge.md` | propio |
| `specs/34-…/process_spec_author.md` | propio |
| `specs/34-…/requirements.md` | propio |
| `specs/34-…/tasks.md` | propio |
| `.claude/agents/leader.md` | fusionado |
| `.claude/agents/reviewer.md` | fusionado |
| `.claude/hooks/handoff.mjs` | fusionado (nuevo) |
| `.claude/settings.json` | fusionado |
| `.claude/skills/handoff/SKILL.md` | fusionado (nuevo) |
| `AGENTS.md` | fusionado |
| `README.md` | fusionado |
| `docs/architecture.md` | fusionado |
| `docs/index.md` | fusionado |
| `docs/installation.md` | fusionado |
| `scripts/init.mjs` | fusionado |
| `specs/30-crear-una-skill-de-handoff-para-retomar-sesiones/` (9 archivos: `design.md`, `feature.json`, `history.md`, `process_implementer.md`, `process_reviewer.md`, `process_reviewer_merge.md`, `process_spec_author.md`, `requirements.md`, `tasks.md`) | fusionado (nuevos) |
| `specs/55-documentar-como-editar-y-commitear-sin-chocar-con-el-guard/` (8 archivos: `design.md`, `feature.json`, `history.md`, `process_implementer.md`, `process_reviewer.md`, `process_spec_author.md`, `requirements.md`, `tasks.md`) | fusionado (nuevos) |

Comprobaciones de que el árbol es la combinación exacta de los dos lados:

- Cada ruta solo del lado fusionado: `git diff --quiet MERGE_HEAD -- <ruta>` sale con 0
  en las 29 (árbol = `MERGE_HEAD`).
- Cada ruta solo del lado propio: `git diff --quiet HEAD -- <ruta>` sale con 0 en las
  11 (árbol = `HEAD`; en particular `.claude/hooks/guard.mjs` y `docs/protocol.md` son
  los de la feature 34 sin cambios).

## Resoluciones (conjunto de resolución)

Conjunto de resolución (intersección de `git diff --cached --name-only --no-renames` y
`git diff --cached --name-only --no-renames MERGE_HEAD`; nada sin añadir en
`git status`): `docs/enforcement.md` y `docs/verification.md`, fusionados
automáticamente por git (sin merger, así que no hay decisiones que citen documentos).

Método: `git patch-id --stable` de cada lado frente a la base `3727228` comparado con el
del árbol frente al otro lado.

| Archivo / región | ¿Solo combina? | ¿Documento citado y respalda? | ¿Contradice requirements? |
|------------------|----------------|-------------------------------|---------------------------|
| `docs/enforcement.md`, hunks de la feature 34 (líneas 52-61 «Cómo se detectan `git commit`…», 77-79 y 93 opciones de salida de `sort`/`git`, 110-111 consumidor `git commit -F -`, 123-127 destinos reales, 197-200 asignaciones, 216-220 palabras de PowerShell, 364-377 «Qué escribe cada agente», 1059-1060 y 1101-1127 «Limitaciones conocidas» con #57 y #59) | Sí: patch-id de `base..HEAD` = patch-id de `MERGE_HEAD..árbol` = `1ffca228…` (idénticos) | No aplica (fusión automática, sin decisión del merger) | No |
| `docs/enforcement.md`, hunk de `main` (líneas 626-663, sección «Hook de handoff `handoff.mjs`», feature 30) | Sí: patch-id de `base..MERGE_HEAD` = patch-id de `HEAD..árbol` = `fd5c864f…` | No aplica | No |
| `docs/verification.md`, hunks de la feature 34 (título y 9 filas de «Casos obligatorios del guard… y opciones de salida», línea 332 y 356-364; fila de scope con `sort -o`, línea 392; «Cómo ejecutarlo sin armar rutas por partes», pasos 1-2 y párrafo del `reviewer`, líneas 396-429) | Sí: patch-id `d9ecd0ca…` en ambos cálculos | No aplica | No |
| `docs/verification.md`, hunk de `main` (líneas 567-569, «Tests automáticos del harness»: añade `.claude/hooks/handoff.mjs` a los hooks sin tests) | Sí: patch-id `f0b22630…` en ambos cálculos | No aplica | No |

Coherencia de las secciones de la feature 34 tras la fusión (lo que pidió el leader):

- Reglas de `sort`/`--output`: `docs/enforcement.md` líneas 77-79, 93, 123-127 y
  364-366 intactas; «Opciones de salida de `sort`» en «Limitaciones conocidas»,
  líneas 1115-1118.
- «Limitaciones conocidas»: #57 en las líneas 1109 y 1114, #59 en la 1112; el ejemplo
  de salto de línea tras `>` usa `git tag -F -` (línea 1059) y no presenta
  `git commit -F - <<'EOF'` como falso positivo que se mantiene (R29).
- Método del humo: `docs/verification.md` líneas 396-429, con los 6 KB por archivo, el
  delimitador entrecomillado y el párrafo del `reviewer`.
- Comprobación del autor de un commit (R33): está en `docs/protocol.md` («Comprobar el
  autor de un commit», líneas 287-299), que solo cambia en el lado propio; no está en
  `docs/verification.md` (R33 la pide en `protocol.md`). R34 ejecutado:
  `git show -s --format=%B 9078fcc | grep -m1 '^Agente: '` imprime `Agente: humano`,
  código 0.
- La sección nueva de `main` («Hook de handoff») cae en «Capa 2», antes de «Capa 3 —
  chequeo en git», sin solaparse con ninguna sección de la feature 34.

## Archivos de enforcement en conflicto

ninguno

(No hay archivos en conflicto. `.claude/settings.json` cambia solo en el lado
fusionado y `.claude/hooks/guard.mjs` solo en el propio; aun así `node --check` sale con
0 para `.claude/hooks/guard.mjs` y `.claude/hooks/handoff.mjs`, y el `settings.json`
resultante conserva los `PreToolUse` de `guard.mjs` y `protocol.mjs`, `SubagentStart`,
`SubagentStop`, `PostToolUse`, los dos hooks previos de `Stop` y las 6 entradas de
`permissions.ask`; solo añade el hook `handoff.mjs` en `Stop` y 6 entradas a
`permissions.allow`, todas del lado fusionado.)

## Corrección del implementer (si es un informe del merge en curso)

No aplica: no existe `specs/34-…/process_implementer_merge.md`.

## Reglas del harness (si el merge afecta al harness)

El merge afecta al harness (`docs/`, `.claude/`, `AGENTS.md`, `README.md`,
`scripts/init.mjs`). Features con cambios: 34 (propio), 30 y 55 (fusionado), las tres
`done` y `harness`. Ninguna de las tres reemplaza requisitos de las otras.

| Documento | R<n> o regla | ¿Se cumple? | Evidencia |
|-----------|--------------|-------------|-----------|
| `specs/34-…/requirements.md` | R1-R24, R41 (comportamiento del guard) | Sí | `.claude/hooks/guard.mjs` del árbol = el de `HEAD` (`git diff --quiet HEAD`, código 0), aprobado en la revisión de la feature; `main` no toca el guard ni `scripts/harness_common.mjs`; las tablas E1-E44 del catálogo no cambian en `main` (su único hunk en `docs/enforcement.md` es el de handoff) |
| `specs/34-…/requirements.md` | R25-R29 (`docs/enforcement.md`) | Sí | Hunks de la feature idénticos tras la fusión (patch-id `1ffca228…`); líneas citadas en «Resoluciones» |
| `specs/34-…/requirements.md` | R30-R31 (`docs/verification.md`) | Sí | Hunks idénticos (patch-id `d9ecd0ca…`) |
| `specs/34-…/requirements.md` | R33-R34 (`docs/protocol.md`) | Sí | `docs/protocol.md` = `HEAD`; R34 imprime `Agente: humano` |
| `specs/34-…/requirements.md` | R35, R40 (draft y cierre) | Sí | `node scripts/draft_flow.mjs check 34-…` sale con 0; `ls -d specs/*/draft` no encuentra nada; `./init.sh` código 0 |
| `specs/34-…/requirements.md` | R24, R32, R36-R39 (registros de los informes) | Sí | `process_implementer.md` y `process_reviewer.md` de la feature no cambian en el merge |
| `specs/30-…/requirements.md` | R14, R35-R41 (hook de handoff) | Sí | `.claude/hooks/handoff.mjs` = `MERGE_HEAD`; `node --check` 0; ningún cambio del lado propio lo toca |
| `specs/30-…/requirements.md` | R18-R21, R32-R34 (documentación, `settings.json`, `init`) | Sí | `README.md`, `AGENTS.md`, `docs/index.md`, `scripts/init.mjs` y `.claude/settings.json` = `MERGE_HEAD`; sección «Hook de handoff» en `docs/enforcement.md` líneas 626-663; `./init.sh` imprime `[OK] Existe .claude/skills/handoff/SKILL.md` y `[OK] Existe .claude/hooks/handoff.mjs` |
| `specs/30-…/requirements.md` | R22-R25, R42 (`leader.md`) | Sí | `.claude/agents/leader.md` = `MERGE_HEAD` («Handoff automático») |
| `specs/55-…/requirements.md` | R1-R4, R7-R8 (`AGENTS.md`, «Reglas duras») | Sí | `AGENTS.md` líneas 60-76 = `MERGE_HEAD`. Coherentes con el guard de la feature 34: R3/R4 siguen siendo prudentes (un commit multilínea encadenado a un comando no inerte, p. ej. `&& ./init.sh`, sigue analizando sus literales, R11/R14 de la 34) y la excepción de R2 (`cat > <ruta absoluta> <<'…'` en llamada propia) es el mismo método que R31 de la 34; este informe se escribió así sin bloqueo |
| `specs/55-…/requirements.md` | R5 (lectura de `AGENTS.md` en cada agente) | Sí | `.claude/agents/reviewer.md` = `MERGE_HEAD` (paso 1 lee `AGENTS.md`); los demás agentes no cambian en el lado propio |
| `specs/55-…/requirements.md` | R6 (`README.md`, «Adoptarlo en un proyecto») | Sí | `README.md` = `MERGE_HEAD` |
| `specs/55-…/requirements.md` | R9 (alcance de la feature 55) | Sí | Se refiere al diff de la feature 55, que el merge trae tal cual |
| `docs/verification.md` | «Tests automáticos del harness» (hooks sin tests) | Sí | Lista `guard.mjs`, `protocol.mjs` y `handoff.mjs` (líneas 567-569) |
| `docs/architecture.md` | Tabla de capas (fila «Handoff») | Sí | = `MERGE_HEAD`; la fila «Enforcement» sigue con `guard.mjs` |
| `docs/installation.md` | Lugares que comprueban la versión de Node | Sí | = `MERGE_HEAD`; añade `handoff.mjs` |

Observación, sin efecto en el veredicto: `AGENTS.md` (feature 55) dice que la regla de
commits multilínea es temporal «hasta que el guard corrija ese falso positivo (issue
#41)»; la feature 34 corrige parte de esos falsos positivos (R8-R10, R18-R22) pero no el
caso de un commit encadenado a un comando no inerte, así que la regla sigue siendo
correcta. Revisar su texto cuando se cierre #41 queda fuera de este merge.

## Marcadores de conflicto

- `git diff --check` (árbol de trabajo): sin salida, código 0.
- `git diff --cached --check`: código 2 por una sola línea,
  `specs/30-crear-una-skill-de-handoff-para-retomar-sesiones/design.md:547: new blank line at EOF.`
  No es un marcador de conflicto: es un aviso de espacio en blanco del contenido de
  `main` (el archivo del índice es idéntico a `MERGE_HEAD:` de esa ruta, diff vacío) y
  `git diff --cached --check MERGE_HEAD` no informa de nada. Ningún marcador `<<<<<<<`,
  `=======` ni `>>>>>>>`.

## ./init.sh

Ejecutado por el reviewer: código 0. Termina en `[OK] Entorno listo. Puedes empezar a
trabajar.`, sin `[FAIL]`; solo los 6 `[WARN]` de `frontend/` y `backend/` con comandos
`tbd` (tests, cobertura y auditoría), igual que antes del merge. Tabla de features: 30,
34 y 55 en `done`.

## Draft de la feature

```
[OK]    draft de 34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes: sin cambios pendientes
```

`node scripts/draft_flow.mjs check 34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes`: código 0.

## Cambios requeridos (si aplica)

Ninguno.
