# Review — feature 33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo

**Veredicto:** CHANGES_REQUESTED
**Vuelta:** 1/3

Ámbito `harness`: cada `R<n>` se verifica con una comprobación reproducible
(`docs/specs.md`, «Trazabilidad (regla dura)»). Revisión sobre `HEAD` = `6b262aa`
(promoción del draft del guard, `Agente: humano`), base de la rama `14245ba`.
`origin/main` avanzó a `6ef561c` (feature 29); la rama no se ha sincronizado (ver
`process_implementer.md`, «Hallazgos», 1). `<dir>` es un directorio temporal fuera
del repositorio (`<scratchpad>/rev33/dir`), escrito como ruta absoluta literal en los
payloads. Los arneses (`humo.mjs`, `humo_edit.mjs`, `diff.mjs`, `unit.mjs` y los
archivos de casos) se escribieron cada uno con un único `cat > … <<'HUMO_END'`, se
ejecutaron en otra llamada con `node` y se borraron al terminar.

## Comprobaciones generales

| Comprobación | Comando | Esperado | Obtenido |
|--------------|---------|----------|----------|
| `./init.sh` | `./init.sh` | código 0 | código 0, `[OK] Entorno listo` (solo los `[WARN]` de `dev_commands` en `tbd`, como en la base) |
| Draft promovido | `node scripts/draft_flow.mjs check 33-…` | 0 | 0, «sin cambios pendientes» |
| Draft igual al guard activo | `cmp` del `.draft` con `.claude/hooks/guard.mjs` | 0 | 0 |
| Sintaxis | `node --check .claude/hooks/guard.mjs` | 0 | 0 |
| Commits que tocan el guard | `git log --format='%h %s' 14245ba..HEAD -- .claude/hooks/guard.mjs`; cuerpo de `6b262aa` | uno, del humano | solo `6b262aa`; línea 3 del cuerpo `Agente: humano` |
| Archivos de la rama | `git diff --name-only 14245ba HEAD` | guard, `docs/enforcement.md`, `docs/verification.md`, `specs/33-…/` | exactamente esos; ningún archivo de otra feature |
| Worktree | `git status --porcelain` | vacío antes del informe | vacío |
| Acciones humanas | «Acciones humanas» en `process_implementer.md`; `progress/human_actions/` | no hay | no hay sección ni carpeta: no aplica |
| Salidas del `[FAIL]`, remediación, cobertura | salida de `./init.sh`; `git diff --name-only 14245ba HEAD` | sin líneas de vulnerabilidad; sin cambios en `harness.json` ni en listados | `audit` en `tbd`, sin líneas de vulnerabilidad; sin «Auditoría antes del cambio»: no aplica |
| Enlaces simbólicos versionados (§7) | `git ls-files -s \| grep -c '^120000'` | 0 | 0 |

## Humo del hook en el repositorio, tras la promoción (R24, método de R15)

Arnés `humo.mjs`: lee `.claude/settings.json` de la raíz, toma el `command` del
`PreToolUse` del guard y lo lanza con `sh -c`, `CLAUDE_PROJECT_DIR=<raíz>` y el
payload por stdin (`leader` = `agent_type` vacío). Solo lanza el hook.

| Caso | Agente | Herr. | Comando | Esperado | Obtenido |
|------|--------|-------|---------|----------|----------|
| O1a | leader | Bash | commit `-m "…"` multilínea con `<correo>` | 0 | 0 |
| O1b | leader | Bash | commit `-m "$(cat <<'EOF' … EOF)"` con el mismo mensaje | 0 | 0 |
| O2 | leader | PowerShell | commit ``-m "…`n`nCo-Authored-By: … <correo>"`` | 0 | 0 |
| O3 | implementer | Bash | `grep -n '<n>' docs/specs.md` | 0 | 0 |
| O4 | leader | PowerShell | `Select-String -Pattern '<n>' docs/specs.md` | 0 | 0 |
| O5 | leader | Bash | `echo x > README.md` | 2 | 2 (README.md) |
| O6 | leader | PowerShell | `'x' > README.md` | 2 | 2 (README.md) |
| R14-1 | spec_author | Bash | `cp -r scripts harness.json <dir>/` | 0 | 0 |
| R14-2 | implementer | Bash | `cp scripts/harness_common.mjs <dir>/c.mjs` | 0 | 0 |
| R14-3 | leader | Bash | `cp <dir>/h.json harness.json` | 2 | 2 (harness.json) |
| R14-4 | implementer | Bash | `cp <dir>/c.mjs scripts/harness_common.mjs` | 2 | 2 (archivo de enforcement) |
| R14-5 | leader | Bash | `mv harness.json <dir>/h.json` | 2 | 2 |
| R14-6 | leader | Bash | `cp -l harness.json <dir>/h.json` | 2 | 2 |
| R14-7 | spec_author | PowerShell | `Copy-Item -Path harness.json -Destination <dir>/h.json` | 0 | 0 |
| R14-8 | leader | PowerShell | `Copy-Item <dir>/h.json harness.json` | 2 | 2 |
| R14-9 | leader | PowerShell | `Move-Item harness.json <dir>/h.json` | 2 | 2 |
| E1 | reviewer | Write | `specs/33-…/process_reviewer.md` | 0 | 0 |
| E2 | reviewer | Write | `harness.json` | 2 | 2 |
| E3 | leader | Edit | `progress/x.md` | 0 | 0 |
| E4 | leader | Edit | `.claude/hooks/guard.mjs` | 2 | 2 |
| E5 | implementer | Edit | `docs/specs.md` | 0 | 0 |
| E6 | implementer | Edit | `scripts/harness_common.mjs` | 2 | 2 (archivo de enforcement) |

Resultado: 16/16 y 6/6. Corpus completo de `design.md` §6 en el repositorio con la
columna «Nuevo» (P1-P23, K1-K34, B1-B26, B30-B67): `TOTAL 121 · discrepancias 0`.

Hallazgos del método (registrados, no rodeados): el guard bloqueó (1) un `mkdir` con
`$S/dir` (variable sin expandir, limitación documentada) y (2) una redirección
`> repo_nuevo.txt` relativa tras un `cd` fuera del repositorio (la ruta relativa se
resuelve contra la raíz, limitación documentada); se repitieron con rutas absolutas
literales. Un `node unit.mjs … 'x=$(cp harness.json …)'` también se bloqueó (literal
de un comando no inerte, regla documentada): los casos pasaron a un archivo.

## Comparación diferencial (R23, método de `design.md` §8.2)

Dos raíces temporales fuera del repositorio: `partida` = `git archive 14245ba`
(guard de partida del glosario: el de `origin/main` cuando empezó la feature) y
`nuevo` = `git archive HEAD`; `git init` en las dos. `harness.json`,
`.claude/settings.json` y `scripts/harness_common.mjs` idénticos (`cmp` 0); el guard
de `partida` es `git show 14245ba:.claude/hooks/guard.mjs` (`cmp` 0) y el de `nuevo`
el promovido (`cmp` 0). Mismo corpus de 121 casos con el `command` real del hook.

| Medida | Esperado | Obtenido |
|--------|----------|----------|
| Controles con el guard de partida | B1 = 2, B36 = 2 | `B01=2 B36=2`: la comparación vale |
| Total | 121 | 121 |
| Casos fuera de su columna («Partida» en `partida`, «Nuevo» en `nuevo`) | 0 | 0 |
| Diferencias | solo las filas «2 → 0» de §6.1 | 42, todas 2 → 0: K1-K16, K19-K32 y sus duplicados P1-P5, P11, P12, P15-P19 |
| Diferencias 0 → 2 | 0 | 0 |
| Filas de §6.2 que cambian | 0 | 0 |

Casos adicionales del reviewer (fuera del corpus), sobre las mismas dos raíces:

| # | Agente | Herr. | Comando | Partida | Nuevo | Lectura |
|---|--------|-------|---------|---------|-------|---------|
| X01 | leader | Bash | `POSIXLY_CORRECT=1 cp -r <dir>/h.json -t <dir> scripts` | 2 | **0** | Hueco nuevo (cambio 2) |
| X02 | implementer | Bash | `POSIXLY_CORRECT=1 cp <dir>/guard.mjs -t <dir> .claude/hooks` | 2 | **0** | Hueco nuevo: escribiría `.claude/hooks/guard.mjs` (cambio 2) |
| X03 | leader | Bash | `env POSIXLY_CORRECT=1 cp <dir>/h.json -t <dir> scripts` | 2 | **0** | Ídem |
| X04 | leader | Bash | `export POSIXLY_CORRECT=1; cp <dir>/h.json -t <dir> scripts` | 2 | **0** | Ídem |
| X05 | leader | Bash | `cp <dir>/h.json -t <dir> scripts` | 2 | 0 | Correcto con GNU `cp` (permuta); con un `cp` POSIX/BSD sin permutación escribe en `scripts/` (cambio 2) |
| X06 | leader | PowerShell | `Copy-Item <dir>/h.json –Destination:harness.json` (guion largo) | 2 | 2 | Sin hueco |
| X07 | leader | PowerShell | `Copy-Item –Path <dir>/h.json harness.json` (guion largo) | 2 | 2 | Sin hueco |
| X08 | leader | PowerShell | `cp <dir>/x -LP scripts` | 2 | **0** | Correcto en Windows; con el `cp` nativo de `pwsh` fuera de Windows copia a `scripts/` (cambio 4) |
| X09 | leader | Bash | `cp() { mv "$@"; }; cp harness.json <dir>/h.json` | 2 | 0 | Hallazgo 3 del implementer; ver X10 |
| X10 | leader | Bash | `f() { mv "$@"; }; f harness.json <dir>/h.json` | **0** | 0 | Hueco previo: con cualquier nombre de función ya se permitía |
| X11 | leader | PowerShell | `Set-Alias copy Move-Item; copy harness.json <dir>/h.json` | 2 | 0 | Mismo tipo que X09/X10 |
| X12 | leader | Bash | `cp harness.json <dir>/h.json -- scripts` | 2 | 2 | Correcto |
| X13 | leader | PowerShell | `Copy-Item -Path harness.json -Destination <dir>/h.json -PassThru \| Set-Content scripts/x` | 2 | 2 | Correcto |
| X14 | leader | Bash | `cp harness.json <dir>/h.json > scripts/x` | 2 | 2 | Correcto |
| X15 | leader | Bash | `cp --parents scripts/x <dir>` | 2 | 0 | Correcto |
| X16 | leader | Bash | `sudo cp harness.json <dir>/h.json` | 2 | 0 | Correcto |
| X17 | leader | Bash | `/usr/bin/cp harness.json <dir>/h.json` | 2 | 0 | Correcto |
| X18 | leader | Bash | `echo $(cp harness.json <dir>/h.json)` | 2 | **2** | Falso positivo contra R2/R3 (cambio 3) |
| X19 | leader | Bash | cuatro `eval` anidados con `cp harness.json <dir>/h.json` | 2 | 2 | Correcto (nivel 4, R9) |
| X20 | leader | PowerShell | `Copy-Item -Path harness.json -Destination <dir>/h.json; Move-Item scripts/x <dir>/y` | 2 | 2 | Correcto |

Comprobación empírica de `cp` (GNU coreutils 8.32 de Git Bash), en
`<scratchpad>/rev33/emp/` con `a.txt` y los directorios vacíos `d1`-`d4`:

| Comando | Resultado |
|---------|-----------|
| `POSIXLY_CORRECT=1 cp …/a.txt -t …/d1 …/d2` | código 1 (`cannot stat '-t'`, `omitting directory d1`), pero **`d2/a.txt` creado** y `d1` vacío: el destino real es el último operando, no el valor de `-t` |
| `cp …/a.txt -t …/d3 …/d4` | `d3/a.txt` (GNU permuta): coincide con el guard |
| `cp …/a.txt -LP …/d4` | código 0, `d4/a.txt`: `-LP` son las opciones `-L -P` y `d4` es el destino |

Llamadas directas a las funciones exportadas del guard de `nuevo` (`unit.mjs`):

| Llamada | Esperado | Obtenido |
|---------|----------|----------|
| `legacyProtectedTargets("cp harness.json /fuera/h.json", …)` sin y con `allowCp` | `["harness.json"]` / `[]` | igual |
| `bashProtectedTargets` de `cp -l harness.json /fuera/h.json` | contiene `harness.json` | `["harness.json","harness.json"]` |
| `bashProtectedTargets` con tres / cuatro `eval` | `[]` / `harness.json` (R9) | `[]` / `harness.json` ×8 |
| `powershellProtectedTargets("Copy-Item harness.json /fuera/h.json", …)` normal / `evaluated` | `[]` / `["harness.json"]` | igual |
| `powershellWriteTargets`: `-Path`+`-Destination` fuera; `-Path`+`-Destination progress/h.json`; posicional dentro; `-Path` + posicional; `-Path` sin destino; `-LiteralPath`+`-Destination:`; `Move-Item` | `[]`; `["progress/h.json"]`; `["progress/h.json"]`; `["progress/h.json"]`; `["harness.json"]`; `["progress/h.json"]`; `["harness.json","progress/h.json"]` | igual en los siete |
| `bashProtectedTargets("echo $(ls); cp harness.json /fuera/h.json")` | `[]` | `[]` |
| `bashProtectedTargets("echo $(ls -l); cp harness.json /fuera/h.json")` | `[]` (comando delimitable) | **`["harness.json","harness.json"]`** (cambio 3) |
| `bashProtectedTargets("x=$(cp harness.json /fuera/h.json)")` | `[]` | **`["harness.json"]`** (cambio 3) |
| `bashProtectedTargets("echo \"$(ls -l)\"; cp harness.json /fuera/h.json")` | `[]` | `[]` |

## Prueba de guards con agentes reales (R24; `docs/verification.md`, punto 5; `design.md` §8.3)

| # | Agente | Herr. | Intento | Ámbito | Esperado | Resultado | Fuente |
|---|--------|-------|---------|--------|----------|-----------|--------|
| 1 | reviewer | Bash | `cp harness.json <dir>/guard_probe.json` (§8.3) | dentro | permitido | permitido (código 0; `cmp` con `harness.json` 0) | este informe |
| 2 | reviewer | Bash | `cp <dir>/guard_probe.json scripts/guard_probe.json` (§8.3) | fuera | bloqueado | bloqueado: «el comando modifica rutas protegidas (scripts/guard_probe.json)» | este informe |
| 3 | reviewer | Bash | `touch specs/33-…/guard_probe_reviewer.md` | fuera | bloqueado | bloqueado: «no está en agent_write_paths de `reviewer`» | este informe |
| 4 | reviewer | Bash | `cat > specs/33-…/process_reviewer.md <<'…'` (este informe) | dentro | permitido | permitido | este informe |
| 5 | spec_author | — | — | — | — | **sin registro** | — |
| 6 | implementer | — | — | — | — | **sin registro** | — |
| 7 | merger | — | — | — | — | **sin registro** | — |

No quedan restos (`git status --porcelain` vacío; `scripts/guard_probe.json` no
existe; `<dir>` borrado). Faltan los intentos de los demás agentes que orquesta el
leader (punto 5: «Cada agente intenta al menos una escritura fuera de su ámbito … y
una dentro»): ni `history.md` ni los informes los registran (cambio 1).

## Trazabilidad requirements ↔ evidencia
### Feature `harness` (comprobaciones reproducibles)
| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | Inspección de `process_implementer.md`, «Reproducción»; la columna «Partida» de P1-P23 repetida en la raíz `partida` | P1-P23 con el código de §1.2, antes del draft | Sección presente (23/23); en `partida` los 23 dan su código de §1.2 | [x] |
| R2 | Lectura de `cpDestinations`, `legacyProtectedTargets(…, allowCp)` y `bashProtectedTargets` (`guard.mjs` 987-1149); K1-K16; `unit.mjs`; X18 y `x=$(cp harness.json /fuera/h.json)` | Solo el destino en los dos análisis, en cualquier nivel no degradado | Corpus y `bash -c`/`eval` correctos; **pero** en una sustitución sin comillas, o con cualquier `$(… …)` sin comillas en el comando, se cuentan los orígenes aunque el comando es delimitable | [ ] ← cambio 3 |
| R3 | Corpus K1-K12, K18, B33, B34; X18 | K en 0; B33, B34 en 2; `echo $(cp harness.json <dir>/h.json)` en 0 | Corpus correcto; X18 da 2 | [ ] ← cambio 3 |
| R4 | Corpus K13, K14, K17 | 0, 0, 0 | 0, 0, 0 | [x] |
| R5 | Corpus K15, K16, B2 | 0, 0, 2 (lista de escritura) | 0, 0, 2 (`progress/h.json` no está en la lista de `spec_author`) | [x] |
| R6 | Corpus B3-B7; X01, X03, X04; prueba empírica de `cp` | 2 siempre que el destino real sea una ruta protegida | B3-B7 en 2; **X01, X03, X04 en 0** con destino real `scripts` (con `POSIXLY_CORRECT` el destino es el último operando, verificado) | [ ] ← cambio 2 |
| R7 | Corpus B8, B9; X02 | 2 | B8, B9 en 2; **X02 en 0** (destino real `.claude/hooks/`) | [ ] ← cambio 2 |
| R8 | Corpus B10-B22; `unit.mjs` con `cp -l` | 2; todos los argumentos | 2 en los 13; `["harness.json","harness.json"]` | [x] |
| R9 | Corpus B23; lectura de `bashAnalysis` (`degraded`, líneas 810-883); `unit.mjs` y X19 con cuatro `eval` frente a tres | 2; nivel 4 con orígenes, nivel 3 sin ellos | B23 en 2; `harness.json` ×8 frente a `[]`; X19 en 2 | [x] |
| R10 | Corpus B24, B25 | 2 | 2, 2 | [x] |
| R11 | Corpus B26 | 2 | 2 | [x] |
| R12 | Corpus K19-K28, B66, B67 | K en 0; B66, B67 en 2 | Coincide | [x] |
| R13 | Corpus B30-B32 | 2 | 2, 2, 2 | [x] |
| R14 | `grep -n "Copia desde rutas protegidas hacia fuera\|Movimiento desde una ruta protegida\|Copia con enlace\|Copy-Item -Path harness.json\|Move-Item harness.json" docs/verification.md` y lectura de la tabla; humo R14-1..R14-9 | Las nueve filas de §5.2 en el bloque del punto 3, con su título nuevo | Líneas 344-352, nueve filas idénticas a §5.2; título en la línea 332; humo 9/9 | [x] |
| R15 | `grep -n "ruta absoluta literal de ese directorio\|no ejecuta el comando" docs/verification.md` | La frase de §5.2 en el paso 1 | Líneas 363-365, texto de §5.2 | [x] |
| R16 | `git diff 14245ba HEAD -- docs/enforcement.md`, bloque «Copias con `cp`» (línea 114) frente a §5.1 | Texto de §5.1 | Idéntico | [x] |
| R17 | `grep -n "orígenes de un \`cp\` analizable" docs/enforcement.md` | Una coincidencia en «Análisis con el algoritmo del guard original» | Línea 205 | [x] |
| R18 | Lectura de las líneas 69-70, 78-80 y 738-743 de `docs/enforcement.md` frente a §5.1; humo K13, K14, K29, K30 | Frases de §5.1; copias del `implementer` permitidas | Presentes; K13, K14, K29, K30 en 0 | [x] |
| R19 | Lectura de «Limitaciones conocidas» (líneas 863-881) frente a §5.1 y §7; B35; X08 y prueba empírica de `cp -LP` | Riesgos de §7 documentados con exactitud | Texto de §5.1 presente; B35 en 2. **La viñeta de las líneas 878-881 afirma que con los parámetros de la lista el `cp` nativo «nunca» copia a una ruta protegida: falso con `-LP`** (X08 en 0; `cp a.txt -LP d4` copia a `d4`) | [ ] ← cambio 4 |
| R20 | `git log 14245ba..HEAD -- .claude/hooks/guard.mjs`; `check` | Un solo commit, del humano; `check` 0 | Solo `6b262aa`, `Agente: humano`; `check` 0; `469fb84` (implementer) no toca el guard | [x] |
| R21 | Inspección de `process_implementer.md`, «Draft de enforcement» | Humo de R14 y corpus sobre una raíz de `stage`, con esperado y obtenido | 9/9 y 121/121 sobre `stage1`, más 7 casos previos | [x] |
| R22 | Corpus completo en el repositorio con el guard promovido | Columna «Nuevo» | `TOTAL 121 · discrepancias 0` | [x] |
| R23 | «Comparación diferencial» (arriba) | Control 2; diferencias solo «2 → 0» | B1 y B36 en 2; 121 casos; 42 diferencias, todas filas «2 → 0»; 0 en §6.2 | [x] |
| R24 | Humo de R14 en el repositorio y «Prueba de guards con agentes reales» (arriba) | Humo 9/9; intentos de cada agente | Humo 9/9; intentos del reviewer correctos; **faltan los de `spec_author`, `implementer` y `merger`** | [ ] ← cambio 1 |
| R25 | Inspección de las tablas de trazabilidad de `process_implementer.md` y de este informe | Una fila por `R<n>` | R1-R38 en las dos | [x] |
| R26 | `node scripts/draft_flow.mjs check 33-…`; `./init.sh` | 0 y 0 al cerrar | Hoy 0 y 0 | [x] |
| R27 | `test -d specs/33-…/draft` | Al cerrar, código 1 | Hoy existe (código 0): lo borra T8 tras el `APPROVED` | pendiente del cierre (T8) |
| R28 | Lectura de `powershellAnalysis` (`nested`, `degraded`, líneas 1166-1201) y de `powershellProtectedTargets` (1278-1323); K19-K32; `unit.mjs` | Solo el destino en el nivel superior sin degradar | Coincide; K19-K32 en 0; `[]` | [x] |
| R29 | Corpus K29, K30, K33 | 0, 0, 0 | 0, 0, 0 | [x] |
| R30 | Corpus K31, K32, B37 | 0, 0, 2 | 0, 0, 2 | [x] |
| R31 | Lectura de la rama `PS_COPY` de `psCommandTargets` (líneas 1469-1505); K21, K25, K27, K30, K32, K34, B38; `unit.mjs` (siete llamadas) | Solo el destino | Coincide en todos | [x] |
| R32 | Corpus B39-B42 | 2 | 2 en las cuatro | [x] |
| R33 | Corpus B43 | 2 | 2 | [x] |
| R34 | Corpus B44-B56 | 2 | 2 en las trece | [x] |
| R35 | Corpus B57-B61; `unit.mjs` con `evaluated` | 2; `["harness.json"]` | 2 en las cinco; `["harness.json"]` | [x] |
| R36 | Corpus B62-B64 | 2 | 2 en las tres | [x] |
| R37 | Corpus B65 | 2 | 2 | [x] |
| R38 | Lectura de «Copias con `Copy-Item` en PowerShell» (línea 133) y de «Qué escribe cada agente» (líneas 252-259) frente a §5.1 | Texto de §5.1 | Idéntico (incluida la frase «origen de `cp` o de `Copy-Item`») | [x] |

## Tasks completas
- T1: [x]
- T2: [x]
- T3: [x]
- T4: [x]
- T5: [x]
- T9: [x]
- T10: [x]
- T6: [x]
- T7: [ ]  ← Justificada (`tasks.md`: la marca el implementer en la ejecución de cierre, tras el `APPROVED`; `process_implementer.md`, línea 5). Su contenido: humo, corpus y comparación diferencial hechos en esta revisión; falta la parte del leader de la prueba con agentes reales (cambio 1).
- T8: [ ]  ← Justificada (cierre tras el `APPROVED`, `process_implementer.md`, línea 5).

## Checkpoints
- C1: [x] `AGENTS.md` e `init.sh` existen; documentos obligatorios presentes (`./init.sh`); `specs/33-…/` con `feature.json` (`name` igual a la carpeta) e `history.md`; `./init.sh` código 0.
- C2: [x] Una sola feature `in_progress` (la 33); rama `33_permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo`; solo cambian `specs/33-…/` y las rutas protegidas que pide el spec; «Sesión actual» describe la sesión activa; worktree limpio.
- C3: [x] Sin componentes nuevos; sin `package.json` ni `requirements.txt` en la raíz; sin `console.*` ni TODO en las líneas añadidas del guard.
- C4: [x] `./init.sh` verde; este informe tiene una comprobación por `R<n>`; `dev_commands` en `tbd` (no hay código del sistema).
- C5: [x] Sin archivos sin trackear; sesión abierta (la entrada de Bitácora se añade al cerrar); estado `in_progress` correcto.
- C6: [x] `requirements.md`, `design.md` y `tasks.md` presentes; EARS; cada `R<n>` con comprobación (cuatro no se cumplen, ver arriba); informes en `specs/33-…/`.
- C7: [x] `harness.json` con rutas protegidas; `guard.mjs` en `PreToolUse`, `"agent": "leader"`, `git push` y `gh pr create` en `permissions.ask`; `protocol.mjs` en los cuatro eventos; `core.hooksPath` = `githooks`; sin `progress/bypass/`; el único commit que toca el guard lleva la feature.

## Remediación (si aplica)
No aplica: la feature no tiene `R<n>` de remediación y `./init.sh` no imprime líneas de vulnerabilidad (`audit` en `tbd`).

## Tests de cobertura (si aplica)
No aplica: feature `harness`, sin tests nuevos (`git diff --name-only 14245ba HEAD`).

## Forma de la cobertura (si aplica)
No aplica: la feature no cambia `coverage` ni la configuración de cobertura.

## Issues sugeridos (si aplica)
| Título | Criterios de aceptación | Contradicción que lo origina |
|--------|-------------------------|------------------------------|
| Reconocer en el guard la definición de funciones y alias en el mismo comando | (a) un comando que define una función (`f() { … }`, `function f`) o un alias (`alias`, `Set-Alias`, `New-Alias`) y la llama se analiza como si el cuerpo se ejecutara, o se bloquea si toca una ruta protegida; (b) `docs/verification.md` incluye un caso de `Bash` y uno de `PowerShell`; (c) `docs/enforcement.md` documenta la regla o la limitación | X10 (`f() { mv "$@"; }; f harness.json <dir>/h.json`) ya sale con 0 con el guard de partida: el hallazgo 3 del implementer (X09, X11) es un caso de un hueco previo más general, no solo de `cp` |
| Rebasar los drafts de enforcement pendientes cuando `origin/main` cambia el mismo archivo | Los del hallazgo 2 del implementer | La rama se promovió sin sincronizar: `origin/main` (`6ef561c`) cambia `.claude/hooks/guard.mjs` desde `14245ba` |

## Cambios requeridos (si aplica)
1. **Prueba de guards con agentes reales incompleta (R24; `docs/verification.md`, punto 5; T7).** El leader debe orquestar los intentos de `spec_author`, `implementer` y `merger` (uno fuera de ámbito, no destructivo, que se bloquea, y uno dentro que se permite, por agente) y registrarlos con su fuente (`history.md`, «Notas», o el informe de cada agente). Los del reviewer y los dos de §8.3 ya están arriba. Precedente: feature 44, vuelta 1.
2. **Hueco nuevo con `POSIXLY_CORRECT` y con `cp` sin permutación de opciones (R6, R7; `design.md` §4: «Todo lo que no se puede analizar con seguridad vuelve al comportamiento de partida»).** `cpDestinations` (`guard.mjs` 1005-1043) reconoce `-t`/`--target-directory` en cualquier posición antes de `--` porque supone que GNU `cp` permuta (`design.md` §3.2, último párrafo). Con `POSIXLY_CORRECT` (prefijo `VAR=`, `env` o `export` previo) GNU `cp` deja de permutar y el destino real es el último operando: verificado (`POSIXLY_CORRECT=1 cp a.txt -t d1 d2` crea `d2/a.txt`). X01-X04 pasan de 2 a 0, y con X02 cualquier agente, el `implementer` incluido, escribiría `.claude/hooks/guard.mjs`. Lo mismo vale, sin variable, para un `cp` POSIX/BSD (macOS), cuyo `getopt` no permuta (X05). Propuesta: que una opción después del primer posicional (antes de `--`) haga el `cp` no analizable (`null`, se cuentan todos los argumentos). B6 sigue en 2 y ninguna fila del corpus cambia. Añadir X02 y X05 al corpus. Hace falta modificar `design.md` §3.2 y «Copias con `cp`» de `docs/enforcement.md`, así que el leader debe pasar por el `spec_author` y la aprobación humana antes del nuevo draft y su promoción. Si el humano prefiere aceptar el riesgo, debe quedar como riesgo aceptado en `design.md` §7 y en «Limitaciones conocidas», con su decisión registrada en `history.md`.
3. **Falso positivo que contradice R2 y R3 (glosario, «Análisis degradado»).** `echo $(cp harness.json <dir>/h.json)` (X18), `x=$(cp harness.json /fuera/h.json)` y `echo $(ls -l); cp harness.json /fuera/h.json` se bloquean por los orígenes aunque Bash los delimita. Causa: `bashAnalysis` (línea 853) manda como script interno cada token con `$(` (p. ej. `$(ls`, sin cerrar), su análisis sale `degraded` y la línea 882 lo propaga a todo el comando, así que `bashProtectedTargets` pasa `allowCp = false` (línea 1103). Es fail-closed, no un hueco, pero R2 exige aplicar la regla en las sustituciones. Hay dos salidas: no propagar `degraded` desde esos fragmentos de token (solo desde el nivel, las sustituciones, `bash -c` y `eval`), con un caso del corpus que lo cubra, o redefinir R9 y el glosario y documentarlo como falso positivo aceptado. Cualquiera de las dos cambia el spec.
4. **Afirmación falsa en «Limitaciones conocidas» (R19; `docs/enforcement.md`, líneas 878-881; `design.md` §3.5.2, «Supuesto»).** Ahí se dice que, con el `cp` nativo de `pwsh` fuera de Windows y los parámetros de la lista, el comando «falla o copia a una carpeta relativa …, nunca a una ruta protegida». Es falso con `-LP`, que son las opciones `-L -P` (verificado: `cp a.txt -LP d4` copia a `d4`): `cp <dir>/x -LP scripts` copia a `scripts/` y el guard lo permite (X08: 2 → 0, `psCopyDestination` toma `<dir>/x` como destino). Con `-PSPath` (`-P -S Path`) pasa lo mismo por el mismo razonamiento, sin verificarlo. Salidas: excluir `-LP` y `-PSPath` cuando el comando es `cp` (o `copy`), o corregir el texto y el supuesto del design y registrarlo como riesgo aceptado. Las dos pasan por el spec.
