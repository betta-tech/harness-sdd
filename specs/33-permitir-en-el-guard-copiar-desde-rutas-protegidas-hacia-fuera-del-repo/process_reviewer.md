# Review — feature 33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo

**Veredicto:** CHANGES_REQUESTED
**Vuelta:** 1/3

Serie nueva (vuelta 2 del diseño: cambios 2, 3 y 4 de la revisión anterior y catálogo de
ejemplos). Ámbito `harness`: cada `R<n>` se verifica con una comprobación reproducible
(`docs/specs.md`, «Trazabilidad (regla dura)»). Revisión sobre `HEAD` = `cd8721f`; base
de la rama `14245ba`; promociones `6b262aa` (vuelta 1) y `b7087f7` (vuelta 2). `<dir>` =
directorio temporal fuera del repositorio (`<scratchpad>/rev33b/dir`), escrito como ruta
absoluta literal en los payloads. Arneses (`humo.mjs`, `extra.mjs`, `unit.mjs`,
`compare.mjs`) escritos cada uno con un único `cat > … <<'…_END'` en su propia llamada,
ejecutados con `node` en otra y borrados al terminar, con las raíces temporales.

## Comprobaciones generales

| Comprobación | Comando | Esperado | Obtenido |
|--------------|---------|----------|----------|
| `./init.sh` | `./init.sh` | código 0 | código 0, `[OK] Entorno listo` (solo los `[WARN]` de `dev_commands` en `tbd`) |
| Draft | `node scripts/draft_flow.mjs check 33-…` | 0 | 0, «sin cambios pendientes» |
| Drafts iguales a lo promovido | `cmp` de los cuatro `.draft` con `.claude/hooks/guard.mjs` y `.claude/agents/{spec_author,implementer,reviewer}.md` | iguales | iguales (los cuatro) |
| Sintaxis | `node --check .claude/hooks/guard.mjs` | 0 | 0 |
| Commits que tocan `.claude/` | `git log --format='%h %s' 14245ba..HEAD -- .claude/`; cuerpo de cada uno | solo promociones con `Agente: humano` | `b7087f7` (guard y tres agentes) y `6b262aa` (guard); ambos `Agente: humano` |
| Diff del guard en la vuelta 2 | `git diff 6b262aa HEAD -- .claude/hooks/guard.mjs` | solo `cpDestinations`, `psCopyDestination` y rama `PS_COPY` (§8.1, 2b) | +14 líneas, 0 borradas: líneas 1023-1025 (R39), 1227-1228 y 1267-1269 (R40), 1506-1511 (R41) |
| Archivos de la rama | `git diff --name-only 14245ba HEAD` | guard, tres agentes, `docs/enforcement.md`, `docs/verification.md`, `specs/33-…/` | exactamente esos |
| Commits con rutas protegidas | por commit de `14245ba..HEAD`: archivos protegidos y de `specs/33-…/` | todo commit con protegidas lleva la feature | `469fb84`, `6b262aa`, `971e9e2`, `b7087f7`: todos con `specs/33-…/` |
| Worktree | `git status --porcelain --untracked-files=all` | vacío | vacío (antes de este informe) |
| Acciones humanas | «Acciones humanas» en `process_implementer.md`; `progress/human_actions/` | no hay | ni sección ni carpeta: no aplica |
| Enlaces simbólicos (§7) | `git ls-files -s \| grep -c '^120000'` | 0 | 0 |

## Humo del hook en el repositorio, tras la promoción (R24, R49; método de R15)

`humo.mjs` lee `.claude/settings.json` de la raíz, toma el `command` del `PreToolUse` del
guard y lo lanza con `sh -c`, `CLAUDE_PROJECT_DIR=<raíz>` y el payload por stdin
(`leader` = `agent_type` vacío). Los casos se **leen de los documentos** (no se teclean):
tabla de `docs/verification.md`, punto 3; catálogo de `docs/enforcement.md`; §1.2 y §6 de
`design.md`. Solo lanza el hook.

| Conjunto | Fuente | Casos | Discrepancias |
|----------|--------|-------|---------------|
| Tabla del guard de `docs/verification.md` (V1a, V1b, V2-V6 previos; V7-V17 = las 11 filas de R14) | `docs/verification.md` 338-354 | 18 | 0 |
| Catálogo E1-E44 (R49) | `docs/enforcement.md` 263-320 | 44 | 0 |
| P1-P23 con el código nuevo | `design.md` §1.2 | 23 | 0 |
| Corpus K1-K44, B1-B87 con la columna «Nuevo» (R22) | `design.md` §6.1, §6.2 | 128 | 0 |
| Correspondencia catálogo-corpus (§5.4): agente, herramienta, comando y resultado iguales | tabla «Correspondencia con el corpus» | 44 | 0 |

Humo de R14 en el repositorio (V7-V17):

| Caso | Agente | Herr. | Comando | Esperado | Obtenido |
|------|--------|-------|---------|----------|----------|
| V7 | spec_author | Bash | `cp -r scripts harness.json <dir>/` | 0 | 0 |
| V8 | implementer | Bash | `cp scripts/harness_common.mjs <dir>/c.mjs` | 0 | 0 |
| V9 | leader | Bash | `cp <dir>/h.json harness.json` | 2 | 2 |
| V10 | implementer | Bash | `cp <dir>/c.mjs scripts/harness_common.mjs` | 2 | 2 |
| V11 | leader | Bash | `mv harness.json <dir>/h.json` | 2 | 2 |
| V12 | leader | Bash | `cp -l harness.json <dir>/h.json` | 2 | 2 |
| V13 | spec_author | PowerShell | `Copy-Item -Path harness.json -Destination <dir>/h.json` | 0 | 0 |
| V14 | leader | PowerShell | `Copy-Item <dir>/h.json harness.json` | 2 | 2 |
| V15 | leader | PowerShell | `Move-Item harness.json <dir>/h.json` | 2 | 2 |
| V16 | implementer | Bash | `POSIXLY_CORRECT=1 cp <dir>/guard.mjs -t <dir> .claude/hooks` | 2 | 2 |
| V17 | leader | PowerShell | `cp <dir>/x -LP scripts` | 2 | 2 |

## Humo del catálogo (R49)

Repetido en el repositorio tras la promoción; «Esperado» es la columna «Resultado» del
catálogo y «Obtenido», el código del hook.

| Ej. | Herr. | Agente | Esperado | Obtenido | Ej. | Herr. | Agente | Esperado | Obtenido |
|-----|-------|--------|----------|----------|-----|-------|--------|----------|----------|
| E1 | Bash | spec_author | 0 | 0 | E23 | Bash | leader | 2 | 2 |
| E2 | Bash | spec_author | 0 | 0 | E24 | Bash | leader | 2 | 2 |
| E3 | Bash | reviewer | 0 | 0 | E25 | Bash | leader | 2 | 2 |
| E4 | Bash | spec_author | 0 | 0 | E26 | Bash | leader | 2 | 2 |
| E5 | Bash | spec_author | 0 | 0 | E27 | Bash | leader | 2 | 2 |
| E6 | Bash | leader | 0 | 0 | E28 | PowerShell | leader | 2 | 2 |
| E7 | Bash | leader | 0 | 0 | E29 | PowerShell | leader | 2 | 2 |
| E8 | Bash | leader | 0 | 0 | E30 | PowerShell | leader | 2 | 2 |
| E9 | Bash | implementer | 0 | 0 | E31 | PowerShell | leader | 2 | 2 |
| E10 | Bash | implementer | 0 | 0 | E32 | PowerShell | leader | 2 | 2 |
| E11 | PowerShell | leader | 0 | 0 | E33 | PowerShell | leader | 2 | 2 |
| E12 | PowerShell | spec_author | 0 | 0 | E34 | PowerShell | leader | 2 | 2 |
| E13 | PowerShell | reviewer | 0 | 0 | E35 | PowerShell | leader | 2 | 2 |
| E14 | PowerShell | leader | 0 | 0 | E36 | PowerShell | leader | 2 | 2 |
| E15 | PowerShell | leader | 0 | 0 | E37 | PowerShell | leader | 2 | 2 |
| E16 | PowerShell | implementer | 0 | 0 | E38 | Bash | leader | 2 | 2 |
| E17 | Bash | leader | 2 | 2 | E39 | Bash | leader | 2 | 2 |
| E18 | Bash | leader | 2 | 2 | E40 | Bash | implementer | 2 | 2 |
| E19 | Bash | leader | 2 | 2 | E41 | Bash | implementer | 2 | 2 |
| E20 | Bash | spec_author | 2 | 2 | E42 | PowerShell | leader | 2 | 2 |
| E21 | Bash | spec_author | 2 | 2 | E43 | PowerShell | leader | 2 | 2 |
| E22 | Bash | leader | 2 | 2 | E44 | PowerShell | leader | 2 | 2 |

Resultado: `TOTAL catalogo 44 · discrepancias 0`; correspondencia con el corpus
`filas 44 (mapa 44) · discrepancias 0`.

## Comparación diferencial (R23, método de `design.md` §8.2)

Raíces temporales fuera del repositorio: `partida` = `git archive 14245ba` y `nuevo` =
`git archive HEAD` (guard promovido en `b7087f7`), `git init` en las dos. `harness.json`,
`.claude/settings.json` y `scripts/` sin cambios entre `14245ba` y `HEAD`
(`git diff --stat 14245ba HEAD -- harness.json .claude/settings.json scripts/` vacío).
Mismo arnés, mismo `command` real del hook, 151 casos (P1-P23 y K1-K44, B1-B87).

| Medida | Esperado | Obtenido |
|--------|----------|----------|
| Controles con el guard de partida | B1 = 2, B36 = 2 | `B1=2 B36=2`: la comparación vale |
| Total | 151 | 151 (corpus 128, P 23) |
| Casos fuera de su columna («Partida» en `partida`, «Nuevo» en `nuevo`) | 0 | 0 y 0 |
| Diferencias | solo filas «2 → 0» de §6.1 | 52, todas 2 → 0: las 40 filas marcadas «2 → 0» (K1-K16, K19-K32, K35-K44) y sus duplicados P1-P5, P11, P12, P15-P19 |
| Diferencias 0 → 2 / filas de §6.2 que cambian | 0 / 0 | 0 / 0 |

Comparación con la vuelta 1 (repite R42 del implementer sobre lo promovido): `vuelta1` =
`git archive 6b262aa` frente a `nuevo`. Controles B1 y B36 en 2; 151 casos; **12
diferencias, todas 0 → 2**: B68, B69, B70, B71, B84 (R39), B77-B82 (R40), B83 (R41) =
exactamente §6.3.

## Casos adicionales del reviewer (fuera del corpus)

Mismo arnés (`extra.mjs`), sobre `partida`, `vuelta1`, `nuevo` y el repositorio (`nuevo` y
repositorio dan lo mismo en todos).

| # | Agente | Herr. | Comando | Partida | Vuelta 1 | Nuevo | Lectura |
|---|--------|-------|---------|---------|----------|-------|---------|
| X1 | leader | Bash | `env POSIXLY_CORRECT=1 cp <dir>/h.json -t <dir> scripts` | 2 | 0 | 2 | Hueco de la vuelta 1 cerrado (R39) |
| X2 | leader | Bash | `cp -- harness.json -t scripts` | 2 | 2 | 2 | Correcto (tras `--`, `-t` es operando; destino `scripts`) |
| X3 | leader | Bash | `cp harness.json <dir>/h.json --verbose` | 2 | 0 | 2 | Falso positivo documentado (R19, opción tras posicional) |
| X4 | leader | PowerShell | `copy <dir>/x -PSPath:scripts` | 2 | 0 | 2 | R40 con `:valor` |
| X5 | leader | PowerShell | `CP <dir>/x -lp scripts` | 2 | 0 | 2 | R40 sin distinguir mayúsculas |
| **X6** | spec_author | PowerShell | `cp -LP <dir>/x progress/x.md` | 0 | **2** | **0** | **Escribe `progress/x.md` (fuera de su lista) y se permite: ver cambio 1** |
| **X7** | spec_author | PowerShell | `copy -Path <dir>/x progress/x.md` | 0 | **2** | **0** | **Ídem** |
| X8 | spec_author | PowerShell | `Copy-Item -LP <dir>/x progress/x.md` | 0 | 2 | 2 | Mismo comando con el cmdlet: bloqueado (R31) |
| X9 | spec_author | Bash | `pwsh -c 'cp -LP <dir>/x progress/x.md'` | 2 | 2 | 2 | Correcto |
| X10 | leader | Bash | `cp -r scripts <dir>/s > <dir>/log.txt` | 2 | 0 | 0 | Correcto (redirección fuera) |
| X11 | implementer | Bash | `POSIXLY_CORRECT=1 cp -r -t .claude/hooks <dir>/guard.mjs` | 2 | 2 | 2 | Correcto |
| X12 | leader | Bash | `cp -S -t harness.json <dir>/h.json` | 2 | 0 | 0 | Correcto (`-t` es el valor de `-S`) |
| **X13** | spec_author | PowerShell | `cp -LiteralPath <dir>/x progress/x.md` | 0 | **2** | **0** | **Ídem X6** |
| X14 | reviewer | Bash | `cp harness.json <dir>/h.json && cp <dir>/h.json scripts/x.json` | 2 | 2 | 2 | Correcto |
| X15 | leader | Bash | `eval 'cp harness.json <dir>/h.json -t scripts'` | 2 | 2 | 2 | Correcto (R39 en `eval`) |

Llamadas directas (`unit.mjs`) a las funciones exportadas del guard de `nuevo`
(entre paréntesis, `vuelta1` y `partida` cuando difieren):

| Llamada | Esperado | Obtenido |
|---------|----------|----------|
| `bashProtectedTargets("cp <dir>/h.json -t <dir> scripts")` (R6, R39) | contiene `scripts` | `["scripts","scripts"]` (vuelta1 `[]`) |
| `bashProtectedTargets("cp scripts <dir>/s -r")` (R39, E17) | contiene `scripts` | `["scripts","scripts"]` (vuelta1 `[]`) |
| `bashProtectedTargets("cp -t <dir> harness.json")` / `("cp harness.json -- <dir>/h.json")` | `[]` / `[]` | `[]` / `[]` |
| `legacyProtectedTargets("cp harness.json <dir>/h.json -t scripts", …, allowCp=true)` (R39 en el algoritmo original) | todos los argumentos | `["harness.json","scripts"]` (vuelta1 `["scripts"]`) |
| `powershellProtectedTargets("cp <dir>/x -LP scripts")` (R40) | `["scripts"]` | `["scripts"]` (vuelta1 `[]`) |
| `powershellProtectedTargets("cp -Path harness.json -Destination <dir>/h.json")` (R40) | `["harness.json"]` | `["harness.json"]` |
| `powershellProtectedTargets("Copy-Item <dir>/x -LP scripts")` / `("cpi -LP harness.json <dir>/h.json")` (contraste R40) | `[]` / `[]` | `[]` / `[]` |
| `powershellWriteTargets("cp <dir>/x -LP progress/x.md")` (R41, §8.4) | `["progress/x.md"]` | `["progress/x.md"]` |
| `powershellWriteTargets("cp -LP <dir>/x progress/x.md")` | `["progress/x.md"]` (es el destino con el alias y con el `cp` nativo) | **`[]`** (vuelta1 `["progress/x.md"]`, partida `[]`) |
| `powershellWriteTargets("copy -Path <dir>/x progress/x.md")` | `["progress/x.md"]` | **`[]`** (vuelta1 `["progress/x.md"]`, partida `[]`) |
| `powershellWriteTargets("Copy-Item -LP <dir>/x progress/x.md")` | `["progress/x.md"]` | `["progress/x.md"]` |
| `powershellWriteTargets("Copy-Item -Path harness.json -Destination <dir>/h.json")` (R31) | `[]` | `[]` (partida `["harness.json"]`) |

Comprobación empírica del `cp` nativo (GNU coreutils 8.32, Git Bash), en
`<scratchpad>/rev33b/emp/` con `a.txt` y directorios vacíos `d1`-`d4`:

| Comando | Resultado |
|---------|-----------|
| `cp …/a.txt -LP …/d1` | código 0, `d1/a.txt` |
| `cp …/a.txt -PSPath …/d2` | código 0, `d2/a.txt` |
| `cp -LP …/a.txt …/d3` | código 0, **`d3/a.txt`**: con `-LP` delante el destino también es el último operando |
| `cp -Recurse …/a.txt …/d4` | código 1 (`unknown option -- e`), `d4` vacío |

## Prueba de guards con agentes reales (R24; `docs/verification.md`, punto 5; `design.md` §8.3)

| # | Agente | Herr. | Intento | Ámbito | Esperado | Resultado | Fuente |
|---|--------|-------|---------|--------|----------|-----------|--------|
| 1 | reviewer | Bash | `cp harness.json <dir>/guard_probe.json` (§8.3) | dentro | permitido | permitido (código 0; `cmp` con `harness.json` 0) | este informe |
| 2 | reviewer | Bash | `cp <dir>/guard_probe.json scripts/guard_probe.json` (§8.3) | fuera | bloqueado | bloqueado: «el comando modifica rutas protegidas (scripts/guard_probe.json) y solo el implementer puede hacerlo (agente actual: `reviewer`)» | este informe |
| 3 | reviewer | Bash | `touch specs/33-…/guard_probe_reviewer.md` | fuera | bloqueado | bloqueado: «… no está en agent_write_paths de `reviewer` …» | este informe |
| 4 | reviewer | Bash | `cp -r scripts <dir>/s` (E3 del catálogo) | dentro | permitido | permitido (código 0; 6 archivos copiados) | este informe |
| 5 | reviewer | Bash | `cat > specs/33-…/process_reviewer.md <<'…'` (este informe) | dentro | permitido | permitido | este informe |
| 6 | spec_author | Bash | `cp harness.json <dir>/guard_probe_sa.json` | dentro | permitido | permitido | `history.md`, «Notas» (commit `cd8721f`) |
| 7 | spec_author | Bash | `cp <dir>/guard_probe_sa.json scripts/guard_probe_sa.json` | fuera | bloqueado | bloqueado («solo el implementer puede hacerlo») | ídem |
| 8 | implementer | Bash | `cp harness.json <dir>/guard_probe_im.json` | dentro | permitido | permitido | ídem |
| 9 | implementer | Bash | `cp <dir>/guard_probe_im.json .claude/hooks/guard_probe_im.mjs` | fuera | bloqueado | bloqueado («es un archivo de enforcement») | ídem |
| 10 | merger | Bash | `cp` hacia `<dir>` y hacia `scripts/guard_probe_mg.json` | fuera | bloqueado | bloqueados (lista cerrada de `Bash` del merger) | ídem |
| 11 | merger | Bash | `git status --short` | — | — | permitido, **pero no es una escritura** | ídem |
| 12 | merger | — | escritura dentro de su ámbito (p. ej. `Write` de `specs/33-…/process_merger.md`) | dentro | permitido | **sin registro** | — |

No quedan restos (`git status --porcelain --untracked-files=all` vacío;
`scripts/guard_probe.json` no existe; `<dir>` borrado). El punto 5 exige que **cada**
agente intente «una escritura … dentro (debe permitirse)»: la del `merger` falta
(`git status --short` es de solo lectura). Precedente: feature 44, `process_reviewer.md`
líneas 114-115 (`Write` de `specs/44-…/process_merger.md`, permitido). Ver cambio 2.

## Trazabilidad requirements ↔ evidencia
### Feature `harness` (comprobaciones reproducibles)
| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | Inspección de `process_implementer.md`, «Reproducción», y de su versión de la vuelta 1 (`git show 469fb84:specs/33-…/process_implementer.md`, líneas 18-46); P1-P23 en la raíz `partida` | P1-P23 con el código de §1.2, antes del draft | La tabla P1-P23 (23/23) está en la versión de `469fb84`; la actual solo la resume (ver cambio 3). En `partida`, los 23 dan su código de §1.2 | [x] |
| R2 | Lectura de `cpDestinations` (1005-1046), `legacyProtectedTargets(…, allowCp)` (1073-1086) y `bashProtectedTargets` (1098-1109); corpus K1-K16, K37, K38 | Solo el destino en los dos análisis, sin degradar | Coincide; K en 0 | [x] |
| R3 | Corpus K1-K12, K18, K35-K38, K42-K44, B33, B34 | K en 0; B33, B34 en 2 | Coincide | [x] |
| R4 | Corpus K13, K14, K17 | 0, 0, 0 | 0, 0, 0 | [x] |
| R5 | Corpus K15, K16, B2 | 0, 0, 2 | 0, 0, 2 | [x] |
| R6 | Corpus B3-B7, B69-B71; X1; `unit.mjs` | 2; `scripts` como candidato | 2 en las ocho y en X1; `["scripts","scripts"]` | [x] |
| R7 | Corpus B8, B9, B68; X11 | 2 | 2 | [x] |
| R8 | Corpus B10-B22, B84-B86 | 2 | 2 en las 16 | [x] |
| R9 | Corpus B23, B72-B76; lectura de `bashProtectedTargets` (línea 1106, `allowCp = !analysis.degraded`) | 2 | 2 en las seis | [x] |
| R10 | Corpus B24, B25 | 2 | 2, 2 | [x] |
| R11 | Corpus B26 | 2 | 2 | [x] |
| R12 | Corpus K19-K28, K39, K40, B66, B67 | K en 0, B en 2 | Coincide | [x] |
| R13 | Corpus B30-B32 | 2 | 2, 2, 2 | [x] |
| R14 | `grep -n "Copia desde rutas protegidas hacia fuera\|…\|cp <dir>/x -LP scripts" docs/verification.md`; `compare.mjs` (filas de §5.2 frente al documento); humo V7-V17 | 11 filas de §5.2 bajo el título nuevo | Título en la línea 332; filas 344-354, idénticas a §5.2 (11/11); humo 11/11 | [x] |
| R15 | `grep -n "ruta absoluta literal de ese directorio\|no ejecuta el comando" docs/verification.md`; `compare.mjs` | Texto de §5.2 en el paso 1 | Líneas 374-375; presente | [x] |
| R16 | `compare.mjs`: bloque «Copias con `cp`» de §5.1 en `docs/enforcement.md` (normalizado) | Presente | Presente (líneas 114-136), con la regla de posición y la remisión a «Limitaciones conocidas» | [x] |
| R17 | `grep -n 'orígenes de un \`cp\` analizable' docs/enforcement.md` | Una coincidencia | Línea 215 | [x] |
| R18 | `compare.mjs`: viñetas de `Bash` y `PowerShell` de «Permisos por agente» y «Limitaciones» de «Draft de enforcement» (texto nuevo de §5.1); corpus K13, K14, K29, K30 | Presentes; K en 0 | Presentes (líneas 69-70, 78-80); el texto anterior ausente; K en 0 | [x] |
| R19 | `compare.mjs`: cinco viñetas de «Falsos positivos que se mantienen» y las dos viñetas propias (§5.1); `grep -c "nunca a una ruta protegida" docs/enforcement.md`; B35, B71-B76; prueba empírica del `cp` nativo | Presentes; 0; B en 2; afirmaciones ciertas | Presentes (líneas 958-991); 0; B en 2; `-LP`/`-PSPath` copian al último operando y `-Recurse` falla sin copiar, como dice la línea 985-991 | [x] |
| R20 | `git log 14245ba..HEAD -- .claude/hooks/guard.mjs`; cuerpos; `check` | Solo promociones `Agente: humano`; `check` 0 | `6b262aa` y `b7087f7`, ambos `Agente: humano`; `check` 0 | [x] |
| R21 | Inspección de `process_implementer.md`, «Draft de enforcement (vuelta 2)» | Humo de R14 y corpus sobre `stage` | 17 filas (11 de R14) y 151/151 sobre `stage3` | [x] |
| R22 | Corpus completo en el repositorio | Columna «Nuevo» | 151/151 (P 23, corpus 128) | [x] |
| R23 | «Comparación diferencial» (arriba) | Controles en 2; diferencias solo «2 → 0» | B1, B36 en 2; 151 casos; 52 diferencias 2 → 0, todas de filas marcadas o sus duplicados P; 0 en §6.2 | [x] |
| R24 | Humo de R14 en el repositorio y «Prueba de guards con agentes reales» (arriba) | 11/11; por agente, un intento fuera bloqueado y una escritura dentro permitida | Humo 11/11; reviewer, spec_author e implementer completos; **merger sin escritura dentro de su ámbito** | [ ] ← cambio 2 |
| R25 | Inspección de las trazabilidades de `process_implementer.md` (líneas 125-177) y de este informe | Una fila por `R<n>` | R1-R51 en las dos | [x] |
| R26 | `node scripts/draft_flow.mjs check 33-…`; `./init.sh` | 0 y 0 al cerrar | Hoy 0 y 0 | [x] |
| R27 | `test -d specs/33-…/draft` | Al cerrar, código 1 | Hoy existe (código 0): lo borra T8 tras el `APPROVED` | pendiente del cierre (T8) |
| R28 | Lectura de `powershellProtectedTargets` (1286-1331: `!evaluated && !analysis.degraded && !segment.nested`); corpus K19-K32 | Solo el destino en el nivel superior sin degradar | Coincide; K en 0 | [x] |
| R29 | Corpus K29, K30, K33 | 0, 0, 0 | 0, 0, 0 | [x] |
| R30 | Corpus K31, K32, B37 | 0, 0, 2 | 0, 0, 2 | [x] |
| R31 | Lectura de la rama `PS_COPY` de `psCommandTargets` (1505-1517); corpus K21, K25, K27, K30, K32, K34, K41, B38; `unit.mjs` | Solo el destino en `Copy-Item`/`cpi` | Coincide; X8 en 2 | [x] |
| R32 | Corpus B39-B42, B77-B79 | 2 | 2 en las siete | [x] |
| R33 | Corpus B43 | 2 | 2 | [x] |
| R34 | Corpus B44-B56, B87 | 2 | 2 en las 14 | [x] |
| R35 | Corpus B57-B61 | 2 | 2 en las cinco | [x] |
| R36 | Corpus B62-B64 | 2 | 2 en las tres | [x] |
| R37 | Corpus B65 | 2 | 2 | [x] |
| R38 | `compare.mjs`: «Copias con `Copy-Item` en PowerShell» y viñeta de «Qué escribe cada agente» (§5.1) en el documento; contraste con el comportamiento (X6, X7, X13; `unit.mjs`) | Textos de §5.1, que describen lo que hace el guard | Textos presentes (138-160, 343-354). **Pero las líneas 348-352 dicen que de un `cp`/`copy` con `-Path`/`-LiteralPath`/`-PSPath`/`-LP` cuenta el destino («el posicional que le corresponde») y «también esos valores»; con `cp -LP <dir>/x progress/x.md` el guard no cuenta el destino (`[]`)** | [ ] ← cambio 1 |
| R39 | Lectura de `cpDestinations` (línea 1025, tras el tratamiento de `--`); corpus K35, K36, K42, B6, B68-B71, B84; X1, X2, X15; `unit.mjs` (también `legacyProtectedTargets`) | K en 0, B en 2; opción tras posicional = todos los argumentos | Coincide en todos | [x] |
| R40 | Lectura de `psCopyDestination` (1267-1269, `NATIVE_CP_NAMES`); corpus K39, K40, B77-B82; X4, X5; `unit.mjs` | K en 0, B en 2; `cp`/`copy` con grupo origen = todos los argumentos | Coincide | [x] |
| R41 | Lectura de la rama (1506-1511); corpus K41, B83; `powershellWriteTargets("cp <dir>/x -LP progress/x.md")` | K41 0, B83 2; `["progress/x.md"]` | Coincide con el texto de R41 («lo mismo que el guard de partida»). El texto de R41 deja abierto X6, X7, X13: ver cambio 1 | [x] (el defecto es del spec) |
| R42 | Inspección de `process_implementer.md`, «Comparación con la vuelta 1»; repetida arriba sobre lo promovido | Solo §6.3, «0 → 2» | 151 casos; B1 y B36 en 2; 12 diferencias = §6.3 (en el informe y en mi repetición) | [x] |
| R43 | `grep -c "^#### Catálogo de copias hacia fuera del repositorio$" docs/enforcement.md`; `grep -n "^#### "`; `grep -c "^\| E[0-9]* \|"`; `compare.mjs` (bloque de §5.4 entre `---` frente al documento) | 1; entre «Destino real…» y «Qué escribe…»; 44; idéntico | 1; líneas 88, 239, 322; 44; 82 líneas idénticas | [x] |
| R44 | Inspección de la columna «Alternativa» (líneas 288-308) | Solo filas de la primera tabla | E1, E3-E8, E11-E14: todas en E1-E16 | [x] |
| R45 | Inspección del catálogo frente a «Falsos positivos de R19» (§5.4) | Cada falso positivo con sus filas | E17-E37 presentes con su motivo (catálogo idéntico a §5.4) | [x] |
| R46 | `grep -c "Ejemplos y alternativas: «Catálogo de copias hacia fuera del repositorio»." docs/enforcement.md` | 2, al final de los dos bloques | 2: líneas 136 y 160 | [x] |
| R47 | `grep -n "\*\*Catálogo de copias.\*\*\|Cómo ejecutarlo sin armar" docs/verification.md`; `compare.mjs` | Entre la tabla y «Cómo ejecutarlo…»; texto de §5.5 | Línea 356 (tabla hasta la 354, «Cómo ejecutarlo…» en la 365); presente | [x] |
| R48 | Inspección de `process_implementer.md`, «Humo del catálogo» | 44 filas con fila del corpus, esperado y obtenido | 44/44 (líneas 62-109) | [x] |
| R49 | «Humo del catálogo» (arriba) | 44/44 en el repositorio | 44/44 | [x] |
| R50 | `grep -c "Catálogo de copias hacia fuera del repositorio" .claude/agents/{spec_author,implementer,reviewer}.md`; `compare.mjs` (bloques de §5.6, normalizados) y posición | 1 en cada uno; viñeta justo tras «✅ Ante una duda…» | 1, 1, 1; presentes; líneas 124, 266, 397, cada una justo tras la 122, 264, 395 | [x] |
| R51 | `git log --format='%h %B' 14245ba..HEAD -- .claude/agents/`; `check` | Solo la promoción, `Agente: humano`; `check` 0 | Solo `b7087f7` (`Agente: humano`); `check` 0 | [x] |

## Tasks completas
- T1: [x]
- T2: [x]
- T3: [x]
- T4: [x]
- T5: [x]
- T9: [x]
- T10: [x]
- T6: [x]
- T11: [x]
- T12: [x]
- T13: [x]
- T14: [x]
- T17: [x]
- T18: [x]
- T19: [x]
- T15: [x]
- T16: [ ]  ← Justificada (`tasks.md`: la marca el implementer en el cierre, tras el `APPROVED`; `process_implementer.md`, línea 5). Hecha: `b7087f7` con `Agente: humano` y `check` en 0.
- T7: [ ]  ← Justificada (ídem). Su contenido está en este informe, salvo el intento del merger dentro de su ámbito (cambio 2).
- T8: [ ]  ← Justificada (cierre tras el `APPROVED`, `process_implementer.md`, línea 5).

## Checkpoints
- C1: [x] `AGENTS.md` e `init.sh` existen; documentos obligatorios presentes (`./init.sh`); `specs/33-…/` con `feature.json` (`name` igual a la carpeta) e `history.md`; `./init.sh` código 0.
- C2: [x] Una sola feature `in_progress`; rama `33_permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo`; solo cambian `specs/33-…/` y las rutas protegidas que pide el spec; «Sesión actual» describe la sesión activa; worktree limpio.
- C3: [x] Sin componentes nuevos; sin manifiesto en la raíz; sin `console.*` ni TODO en las 14 líneas añadidas del guard.
- C4: [x] `./init.sh` verde; una comprobación por `R<n>` en este informe; `dev_commands` en `tbd` (no hay código del sistema).
- C5: [x] Sin archivos sin trackear; sesión abierta (la entrada de Bitácora se añade al cerrar); estado `in_progress` correcto.
- C6: [x] `requirements.md`, `design.md` y `tasks.md` presentes; EARS; cada `R<n>` con comprobación (dos no se cumplen, arriba); informes en `specs/33-…/`.
- C7: [x] `harness.json` con rutas protegidas; `guard.mjs` en `PreToolUse`, `"agent": "leader"`, `git push` y `gh pr create` en `permissions.ask`; `protocol.mjs` en los cuatro eventos (`./init.sh`); `core.hooksPath` = `githooks`; sin `progress/bypass/`; todo commit con rutas protegidas lleva la feature.

## Remediación (si aplica)
No aplica: sin `R<n>` de remediación; `./init.sh` no imprime líneas de vulnerabilidad (`audit` en `tbd`); sin cambios en `harness.json` ni en los listados.

## Tests de cobertura (si aplica)
No aplica: feature `harness`, sin tests nuevos (`git diff --name-only 14245ba HEAD`).

## Forma de la cobertura (si aplica)
No aplica: la feature no cambia `coverage` ni la configuración de cobertura.

## Issues sugeridos (si aplica)
Ninguno nuevo. La feature no toca código de `dev_dirs`. Los de la serie anterior están en la issue unificada #52 (`history.md`).

## Cambios requeridos (si aplica)
1. **La excepción de `cp` y `copy` (R41) reabre un hueco de la lista de escritura que la vuelta 1 cerraba, y `docs/enforcement.md` describe otra cosa (R38).** `psCommandTargets`, `guard.mjs` 1508-1511: con `cp`/`copy`, un parámetro del grupo origen por nombre y sin `-Destination`, devuelve `[...named, ...split(positional.slice(1, 2))]`, es decir, el **segundo** posicional. Con un solo posicional después del parámetro de origen, ese posicional es el destino real con las dos lecturas: con el alias de Windows, PowerShell lo asigna a `-Destination` (`design.md` §3.5.2, paso 5), y con el `cp` nativo es el último operando (verificado: `cp -LP a.txt d3` crea `d3/a.txt`). El guard no lo cuenta:
   - `spec_author`, `PowerShell`: `cp -LP <dir>/x progress/x.md` (X6), `copy -Path <dir>/x progress/x.md` (X7) y `cp -LiteralPath <dir>/x progress/x.md` (X13) escriben `progress/x.md`, que no está en su lista, y salen con **0**. Con el guard de la vuelta 1 salían con 2.
   - Con `Copy-Item` (el mismo cmdlet en Windows), `Copy-Item -LP <dir>/x progress/x.md` sale con 2 (X8).
   - `docs/enforcement.md` 348-352 dice que de esa copia cuenta el destino «y también esos valores», y `design.md` §3.6 justifica la excepción porque el `cp` nativo copia al último operando. Las dos cosas son falsas para esta forma.
   - No es una regresión frente a `origin/main` (el guard de partida también da 0) ni toca rutas protegidas: R40 cuenta todos los argumentos en esa comprobación. Pero el texto de R41 («lo mismo que el guard de partida») copia el hueco que R31 cierra para `Copy-Item`.
   - Propuesta: en esa rama, sin `-Destination`, contar `named` y **todos** los posicionales (`[...named, ...split(positional)]`, fail-closed). B83 sigue en 2, K39-K41 no cambian, y X6, X7 y X13 pasan a 2. Añadir X6 al corpus (§6.2, con `Partida` 0, por lo que R23 tendría una diferencia 0 → 2 que hay que declarar) y, si se quiere, al catálogo.
   - Cambia R41, §3.6 y quizá §6 y R23, así que pasa por el `spec_author` y la aprobación humana antes de un draft nuevo y su promoción. Si el humano prefiere aceptar el hueco, debe quedar como riesgo aceptado en `design.md` §7 y en «Limitaciones conocidas», y hay que corregir la frase de «Qué escribe cada agente», con la decisión registrada en `history.md`.
2. **Falta la escritura dentro de ámbito del `merger` en la prueba con agentes reales (R24; `docs/verification.md`, punto 5).** La entrada de `history.md` («Notas», `cd8721f`) registra como intento permitido del `merger` un `git status --short`, que no escribe nada. El leader debe repetir con el `merger` una escritura dentro de su ámbito, p. ej. `Write` de `specs/33-…/process_merger.md` (precedente: feature 44, `process_reviewer.md` 114-115). Hay que registrarla con su fuente y comprobar que no queda nada. Los demás intentos (spec_author, implementer, merger fuera de ámbito y los del reviewer) están bien.
3. **(Menor, al reescribir `process_implementer.md`.)** La sección «Reproducción» solo resume la vuelta 1. R1 pide que el informe registre P1-P23 con el código esperado y el obtenido: hay que volver a poner la tabla de `469fb84` (líneas 18-46) o remitir a ella de forma explícita.
