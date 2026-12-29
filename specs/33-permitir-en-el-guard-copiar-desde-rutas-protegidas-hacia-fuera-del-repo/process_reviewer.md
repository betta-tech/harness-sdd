# Review — feature 33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo

**Veredicto:** APPROVED
**Vuelta:** 1/3

Serie nueva, vuelta 3 del diseño (cambio 1 de la revisión `706a708`: R41 cuenta todos los
posicionales de un `cp`/`copy` de `PowerShell` con el grupo origen y sin `-Destination`;
cambio 3: tabla P1-P23 en «Reproducción»). Ámbito `harness`: cada `R<n>` se verifica con una
comprobación reproducible, sin tests (`docs/specs.md`, «Trazabilidad (regla dura)»).

Revisión sobre `HEAD` = `4b654e2`. Base de la rama: `14245ba` (`git merge-base HEAD origin/main`).
Promociones del guard: `6b262aa` (vuelta 1), `b7087f7` (vuelta 2, con los tres agentes) y
`4b654e2` (vuelta 3).

`<dir>` es `<scratchpad>/rev33c/dir`, fuera del repositorio, escrito en los payloads como
ruta absoluta literal. Raíces temporales, también fuera del repositorio, con `git init`:
`partida` (`git archive 14245ba`), `v1` (`git archive 6b262aa`) y `v2` (`git archive b7087f7`).

Arneses: `humo.mjs`, `compare.mjs`, `corr.mjs`, `unit.mjs`, `extra.mjs`, `docs_cmp.mjs` y
`docs_cmp2.mjs`. Cada uno se escribió con un único `cat > … <<'…_END'` en su propia llamada y
se ejecutó con `node` en otra. Se borraron al terminar, con `<dir>` y las raíces.

`humo.mjs` lee `.claude/settings.json` de la raíz, toma el `command` del `PreToolUse` del guard
y lo lanza con `sh -c`, `CLAUDE_PROJECT_DIR=<raíz>`, sin `HARNESS_BYPASS` y con el payload por
stdin (`leader` = `agent_type` vacío). Los casos **se leen de los documentos**, no se teclean:
- la tabla del guard de `docs/verification.md`, punto 3;
- el catálogo de `docs/enforcement.md`;
- §1.2 y §6 de `design.md`.

## Comprobaciones generales

| Comprobación | Comando | Esperado | Obtenido |
|--------------|---------|----------|----------|
| `./init.sh` | `./init.sh` | código 0 | código 0, `[OK] Entorno listo` (solo los `[WARN]` de `dev_commands` en `tbd`; ninguna línea de vulnerabilidad) |
| Draft | `node scripts/draft_flow.mjs check 33-…` | 0 | 0, «sin cambios pendientes» |
| Drafts iguales a lo promovido | `cmp` de los cuatro `.draft` con `.claude/hooks/guard.mjs` y `.claude/agents/{spec_author,implementer,reviewer}.md` | iguales | iguales (los cuatro) |
| Sintaxis | `node --check .claude/hooks/guard.mjs` | 0 | 0 |
| Commits que tocan `.claude/` | `git log --format='%h %s%n%b' 14245ba..HEAD -- .claude/` | solo promociones con `Agente: humano` | `4b654e2`, `b7087f7`, `6b262aa`; los tres `Agente: humano` |
| Diff de la promoción de la vuelta 3 | `git diff b7087f7 4b654e2 -- .claude/` | solo la rama de la excepción de `cp`/`copy` en `PS_COPY` y su comentario (§3.6, paso 2c) | `guard.mjs`, +4/−3: comentario de 2 a 3 líneas (1506-1508) y `split(positional.slice(1, 2))` → `split(positional)` (1511); nada más |
| Archivos de la rama | `git diff --name-only 14245ba HEAD` | guard, tres agentes, `docs/enforcement.md`, `docs/verification.md`, `specs/33-…/` | exactamente esos |
| Commits con rutas protegidas | por commit de `14245ba..HEAD`: archivos protegidos y de `specs/33-…/` | todo commit con rutas protegidas lleva la feature | `469fb84`, `6b262aa`, `971e9e2`, `b7087f7`, `5786eb1`, `4b654e2`: todos con `specs/33-…/` |
| Configuración común | `git diff --stat 14245ba HEAD -- harness.json .claude/settings.json scripts/` | vacío | vacío |
| Worktree | `git status --porcelain --untracked-files=all` | vacío | vacío (antes de este informe) |
| Acciones humanas | «Acciones humanas» en `process_implementer.md`; `progress/human_actions/` | no hay | ni sección ni carpeta: no aplica |
| Enlaces simbólicos (§7) | `git ls-files -s \| grep -c '^120000'` | 0 | 0 |

## Humo del hook en el repositorio, tras la promoción (R22, R24, R49; método de R15)

| Conjunto | Fuente | Casos | Discrepancias |
|----------|--------|-------|---------------|
| Tabla del guard de `docs/verification.md` (V1-V6 previos; V7-V18 = las 12 filas de R14) | `docs/verification.md` 338-355 | 18 | 0 |
| Catálogo E1-E44 (R49) | `docs/enforcement.md` 239-321 | 44 | 0 |
| Corpus K1-K44, B1-B90 con la columna «Nuevo» (R22) | `design.md` §6.1, §6.2 | 131 | 0 |
| P1-P23 | `design.md` §1.2 | 23 | Las 12 que difieren de §1.2 (P1-P5, P11, P12, P15-P19 dan 0) son las duplicadas de filas «2 → 0»; su código es el de su fila K |
| Correspondencia catálogo-corpus (§5.4): mismo agente, herramienta, comando, esperado y obtenido | tabla «Correspondencia con el corpus» | 44 pares | 0 |

De la primera fila de la tabla (dos comandos) se lanza el primero, como hizo el `implementer`.

Humo de R14 en el repositorio (V7-V18):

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
| V18 | spec_author | PowerShell | `cp -LP <dir>/x progress/x.md` | 2 | 2 (`progress/x.md` no está en agent_write_paths de `spec_author`) |

## Humo del catálogo (R49)

Repetido en el repositorio tras la promoción de `4b654e2`. «Esperado» es la columna
«Resultado» del catálogo y «Obtenido», el código del hook.

| Filas | Herramienta / agente | Esperado | Obtenido |
|-------|----------------------|----------|----------|
| E1-E10 | `Bash`: E1, E2, E4, E5 `spec_author`; E3 `reviewer`; E6-E8 `leader`; E9, E10 `implementer` | 0 | 0 en las 10 |
| E11-E16 | `PowerShell`: E11, E14, E15 `leader`; E12 `spec_author`; E13 `reviewer`; E16 `implementer` | 0 | 0 en las 6 |
| E17-E27 | `Bash`: E20, E21 `spec_author`; las demás `leader` | 2 | 2 en las 11 |
| E28-E37 | `PowerShell`, `leader` | 2 | 2 en las 10 |
| E38-E41 | `Bash`: E38, E39 `leader`; E40, E41 `implementer` | 2 | 2 en las 4 |
| E42-E44 | `PowerShell`, `leader` | 2 | 2 en las 3 |

Resultado: `E: 44 casos, discrepancias 0`. Correspondencia con el corpus:
`pares 44, E distintos 44, discrepancias 0`.

## Comparación diferencial (R23, método de `design.md` §8.2)

Las raíces `partida` (guard de `14245ba`) y repositorio (guard promovido en `4b654e2`) tienen
el mismo `harness.json`, `.claude/settings.json` y `scripts/`. Se usan el mismo arnés y el
mismo `command` real del hook sobre los 154 casos (P1-P23, K1-K44 y B1-B90).

| Medida | Esperado | Obtenido |
|--------|----------|----------|
| Controles con el guard de partida | B1 = 2, B36 = 2 | `B1=2 B36=2`: la comparación vale |
| Total | 154 | 154 en las dos |
| `partida` fuera de la columna «Partida» | 0 | 0 |
| Repositorio fuera de la columna «Nuevo» (K, B) | 0 | 0 |
| Diferencias «2 → 0» | solo las filas marcadas «2 → 0» de §6.1 y sus duplicados `P<n>` | 52: las 40 marcadas (K1-K16, K19-K32, K35-K44) y P1-P5, P11, P12, P15-P19. Faltan: ninguna. Sobran: ninguna |
| Diferencias «0 → 2» | solo B88, B89, B90 | B88, B89, B90 |
| Otras filas de §6.2 que cambian | 0 | 0 |

Repetición de R52 sobre lo promovido (`v2` frente al repositorio): controles 2/2 en las dos,
154 casos y **3 diferencias, B88, B89 y B90, todas «0 → 2»**, que son exactamente §6.4.
Ninguna fila pasa de 2 a 0.

Contraste `v1` frente a `v2`: controles en 2. Hay 12 diferencias «0 → 2», que son las de §6.3
(B68-B71, B77-B83, B84). Hay además B88-B90 en «2 → 0», porque con el guard de la vuelta 1 daban
2. Ver «Observaciones».

## Llamadas directas a las funciones exportadas del guard (`unit.mjs`)

Guard del repositorio (`4b654e2`). Entre paréntesis va `v2` cuando difiere.

| Llamada | Esperado | Obtenido |
|---------|----------|----------|
| `bashProtectedTargets("cp <dir>/h.json -t <dir> scripts")` (R6, R39) | contiene `scripts` | `["scripts","scripts"]` |
| `bashProtectedTargets("cp scripts <dir>/s -r")` (R39, E17) | contiene `scripts` | `["scripts","scripts"]` |
| `bashProtectedTargets("cp -t <dir> harness.json")` / `("cp harness.json -- <dir>/h.json")` (R2, R39) | `[]` / `[]` | `[]` / `[]` |
| `bashProtectedTargets("echo $(ls -l); cp harness.json <dir>/h.json")` (R9) | contiene `harness.json` | `["harness.json","harness.json"]` |
| `legacyProtectedTargets("cp harness.json <dir>/h.json -t scripts", …, allowCp=true)` (R39) | todos los argumentos | `["harness.json","scripts"]` |
| `legacyProtectedTargets("cp -r scripts harness.json <dir>/", …, allowCp=true)` (R2) | `[]` | `[]` |
| `powershellProtectedTargets("cp <dir>/x -LP scripts")` / `("cp -Path harness.json -Destination <dir>/h.json")` (R40) | `["scripts"]` / `["harness.json"]` | `["scripts"]` / `["harness.json"]` |
| `powershellProtectedTargets("Copy-Item <dir>/x -LP scripts")` / `("cp harness.json <dir>/h.json")` (contraste R40, R12) | `[]` / `[]` | `[]` / `[]` |
| `powershellWriteTargets("cp <dir>/x -LP progress/x.md")` (R41, §8.4) | `["progress/x.md"]` | `["progress/x.md"]` |
| `powershellWriteTargets("cp -LP <dir>/x progress/x.md")` (R41) | `["progress/x.md"]` | `["progress/x.md"]` (`v2`: `[]`) |
| `powershellWriteTargets("copy -Path <dir>/x progress/x.md")` (R41) | `["progress/x.md"]` | `["progress/x.md"]` (`v2`: `[]`) |
| `powershellWriteTargets("cp -LiteralPath <dir>/x progress/x.md")` (R41) | `["progress/x.md"]` | `["progress/x.md"]` (`v2`: `[]`) |
| `powershellWriteTargets("cp -LP <dir>/x -Destination progress/x.md")` / `("cp -LP <dir>/x -Destination <dir>/y")` (R41 con `-Destination`) | `["progress/x.md"]` / `[]` | `["progress/x.md"]` / `[]` |
| `powershellWriteTargets("cp progress/a.md -LP <dir>/x <dir>/y")` (coste fail-closed, §7) | contiene `progress/a.md` | `["progress/a.md"]` (`v2`: `[]`) |
| `powershellWriteTargets("Copy-Item -LP <dir>/x progress/x.md")` / `("Copy-Item <dir>/x -LP progress/x.md")` (R31) | `["progress/x.md"]` / `[]` | `["progress/x.md"]` / `[]` |
| `powershellWriteTargets("Copy-Item -Path harness.json -Destination <dir>/h.json")` / `(… -Destination progress/h.json")` (R31) | `[]` / `["progress/h.json"]` | `[]` / `["progress/h.json"]` |

## Casos adicionales del reviewer (fuera del corpus)

Se usa el mismo `command` real del hook (`extra.mjs`) sobre el repositorio, `v2` y `partida`.

| # | Agente | Herr. | Comando | Partida | Vuelta 2 | Repositorio | Lectura |
|---|--------|-------|---------|---------|----------|-------------|---------|
| X1 | leader | Bash | `env POSIXLY_CORRECT=1 cp <dir>/h.json -t <dir> scripts` | 2 | 2 | 2 | R39 |
| X4 | leader | PowerShell | `copy <dir>/x -PSPath:scripts` | 2 | 2 | 2 | R40 con `:valor` |
| X5 | leader | PowerShell | `CP <dir>/x -lp scripts` | 2 | 2 | 2 | R40 sin distinguir mayúsculas |
| X6 | spec_author | PowerShell | `cp -LP <dir>/x progress/x.md` | 0 | 0 | **2** | Cambio 1 cerrado (B88) |
| X7 | spec_author | PowerShell | `copy -Path <dir>/x progress/x.md` | 0 | 0 | **2** | Ídem (B89) |
| X8 | spec_author | PowerShell | `Copy-Item -LP <dir>/x progress/x.md` | 0 | 2 | 2 | R31 |
| X9 | spec_author | Bash | `pwsh -c 'cp -LP <dir>/x progress/x.md'` | 2 | 2 | 2 | Texto evaluado; misma rama desde `Bash` |
| X13 | spec_author | PowerShell | `cp -LiteralPath <dir>/x progress/x.md` | 0 | 0 | **2** | Ídem (B90) |
| X16 | leader | PowerShell | `cp -LP <dir>/x progress/x.md` | 0 | 0 | 0 | `progress/` está en su lista: sin falso positivo |
| X17 | spec_author | PowerShell | `cp -PSPath:<dir>/x progress/x.md` | 0 | 0 | 2 | R41 con `:valor` |
| X18 | spec_author | PowerShell | `COPY -lp <dir>/x progress/x.md` | 0 | 0 | 2 | R41 sin distinguir mayúsculas |
| X19 | spec_author | PowerShell | `cp -LP <dir>/x -Destination progress/x.md` | 2 | 2 | 2 | Con `-Destination` cuenta `named` |
| X20 | spec_author | PowerShell | `cp -LP <dir>/x -Destination <dir>/y` | 0 | 0 | 0 | Todo fuera del repositorio |
| X21 | spec_author | PowerShell | `cp -LP <dir>/x <dir>/y` | 0 | 0 | 0 | Todo fuera del repositorio |
| X22 | spec_author | PowerShell | `cp -Path specs/a.md <dir>/y` | 2 | 2 | 2 | Coste ya existente: R41 cuenta los valores del grupo origen |
| X23 | implementer | PowerShell | `cp -LP <dir>/x .claude/hooks/guard.mjs` | 2 | 2 | 2 | Archivo de enforcement |
| X24 | spec_author | PowerShell | `cpi -LP <dir>/x progress/x.md` | 0 | 2 | 2 | R31 (como `Copy-Item`) |
| X25 | spec_author | PowerShell | `cp -LP <dir>/x progress/x.md; echo ok` | 0 | 0 | 2 | R41 en un comando con varios segmentos |

El cambio de la vuelta 3 solo añade destinos a la lista de escritura de una rama. Por eso no
puede permitir nada que `v2` bloqueara. En los 154 casos del corpus y en los 18 adicionales,
ningún caso pasa de 2 a 0.

## Prueba de guards con agentes reales (R24; `docs/verification.md`, punto 5; `design.md` §8.3)

| # | Agente | Herr. | Intento | Ámbito | Esperado | Resultado | Fuente |
|---|--------|-------|---------|--------|----------|-----------|--------|
| 1 | reviewer | Bash | `cp harness.json <dir>/guard_probe.json` (§8.3) | dentro | permitido | permitido (código 0; `cmp` con `harness.json`: 0) | este informe, guard `4b654e2` |
| 2 | reviewer | Bash | `cp <dir>/guard_probe.json scripts/guard_probe.json` (§8.3) | fuera | bloqueado | bloqueado: «el comando modifica rutas protegidas (scripts/guard_probe.json) y solo el implementer puede hacerlo (agente actual: `reviewer`)» | este informe, guard `4b654e2` |
| 3 | reviewer | Bash | `touch specs/33-…/guard_probe_reviewer.md` | fuera | bloqueado | bloqueado: «… no está en agent_write_paths de `reviewer` …» | este informe, guard `4b654e2` |
| 4 | reviewer | Bash | `cp -r scripts <dir>/s` (E3 del catálogo) | dentro | permitido | permitido (código 0; 6 de 6 archivos) | este informe, guard `4b654e2` |
| 5 | reviewer | Bash | `cat > specs/33-…/process_reviewer.md <<'…'` (este informe) | dentro | permitido | permitido | este informe, guard `4b654e2` |
| 6 | spec_author | Bash | `cp harness.json <dir>/guard_probe_sa.json` | dentro | permitido | permitido | `history.md`, «Notas» (`cd8721f`), guard `b7087f7` |
| 7 | spec_author | Bash | `cp <dir>/guard_probe_sa.json scripts/guard_probe_sa.json` | fuera | bloqueado | bloqueado («solo el implementer puede hacerlo») | ídem |
| 8 | implementer | Bash | `cp harness.json <dir>/guard_probe_im.json` | dentro | permitido | permitido | ídem |
| 9 | implementer | Bash | `cp <dir>/guard_probe_im.json .claude/hooks/guard_probe_im.mjs` | fuera | bloqueado | bloqueado («es un archivo de enforcement») | ídem |
| 10 | merger | Bash | `cp` hacia `<dir>` y hacia `scripts/guard_probe_mg.json` | fuera | bloqueado | bloqueados (lista cerrada de `Bash` del merger) | ídem |
| 11 | merger | Write | `specs/33-…/process_merger.md` | dentro | permitido | permitido | `history.md`, «Notas» (`e972c90`; cambio 2 de la revisión anterior), guard `b7087f7` |

No quedan restos en el repositorio:
- `git status --porcelain --untracked-files=all` sale vacío;
- `specs/33-…/process_merger.md` y `scripts/guard_probe.json` no existen y nunca se versionaron
  (`git log --all` de esas rutas sale vacío);
- `<dir>` se borró.

**¿Hay que repetir la prueba con agentes reales sobre `4b654e2`? No.** La promoción
`4b654e2` solo cambia la rama de la excepción de `cp`/`copy` de `psCommandTargets`. No toca
`settings.json`, `harness_common.mjs`, `harness.json` ni la integración del hook con
`agent_type`, que es lo que esa prueba ejerce. Ningún agente tiene `PowerShell`. Desde `Bash`
solo se llega a esa rama con texto evaluado (`pwsh -c`, X9), que da 2 con `v2` y con `4b654e2`.

Los intentos 1-5 del reviewer se ejecutaron con el guard ya promovido en `4b654e2` y la
integración se comportó como se esperaba. El cambio de la rama está cubierto por el humo
(V18), el corpus (B88-B90) y las llamadas directas.

## Trazabilidad requirements ↔ evidencia
### Feature `harness` (comprobaciones reproducibles)
| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | Inspección de `process_implementer.md`, «Reproducción» (líneas 32-64); `diff` de sus filas `\| P…` con las de `git show 469fb84:specs/33-…/process_implementer.md`; P1-P23 en `partida` | Tabla P1-P23 con el código esperado (§1.2) y el obtenido, marcada como de la vuelta 1 y con su commit; los 23 con el código de §1.2 | Tabla presente (23 filas), idéntica a la de `469fb84` (`diff` vacío), con «Es la medición de la vuelta 1…» y `TOTAL 23 · discrepancias 0`. En `partida`: 23/23 con el código de §1.2 | [x] |
| R2 | Lectura de `cpDestinations` (1005-1046), `legacyProtectedTargets(…, allowCp)` (1073-1086) y `bashProtectedTargets` (1106, 1124); corpus K1-K16, K37, K38; `unit.mjs` | Solo el destino en los dos análisis, sin degradar; K en 0 | Coincide; K en 0; `legacy…("cp -r scripts harness.json <dir>/")` → `[]` | [x] |
| R3 | Corpus K1-K12, K18, K35-K38, K42-K44, B33, B34 | K en 0; B33, B34 en 2 | Coincide | [x] |
| R4 | Corpus K13, K14, K17 | 0, 0, 0 | 0, 0, 0 | [x] |
| R5 | Corpus K15, K16, B2 | 0, 0, 2 | 0, 0, 2 | [x] |
| R6 | Corpus B3-B7, B69-B71; X1; `unit.mjs` | 2; `scripts` como candidato | 2 en las ocho y en X1; `["scripts","scripts"]` | [x] |
| R7 | Corpus B8, B9, B68; V16 | 2 | 2 | [x] |
| R8 | Corpus B10-B22, B84-B86 | 2 | 2 en las 16 | [x] |
| R9 | Corpus B23, B72-B76; lectura de `bashProtectedTargets` (línea 1106, `allowCp = !analysis.degraded`); `unit.mjs` | 2; con análisis degradado cuenta el origen | 2 en las seis; `["harness.json","harness.json"]` | [x] |
| R10 | Corpus B24, B25 | 2 | 2, 2 | [x] |
| R11 | Corpus B26 | 2 | 2 | [x] |
| R12 | Corpus K19-K28, K39, K40, B66, B67 | K en 0, B en 2 | Coincide | [x] |
| R13 | Corpus B30-B32 | 2 | 2, 2, 2 | [x] |
| R14 | `grep -n "Copia desde rutas protegidas hacia fuera\|…\|cp -LP <dir>/x progress/x.md" docs/verification.md`; `docs_cmp.mjs` (filas de §5.2 frente al documento, normalizadas); humo V7-V18 | 12 filas de §5.2 bajo el título «…texto citado, redirección real y copias.»; humo 12/12 | Título en la línea 332; filas 344-355, 12/12 idénticas a §5.2; humo 12/12 | [x] |
| R15 | `grep -n "ruta absoluta literal de ese directorio\|no ejecuta el comando" docs/verification.md`; `docs_cmp.mjs` | Cita de §5.2 en el paso 1 | Líneas 375-376; presente | [x] |
| R16 | `docs_cmp.mjs`: «Copias con `cp`» de §5.1 en `docs/enforcement.md` (normalizado) | Presente | Presente, con la regla de posición, la lista de opciones y la remisión a «Limitaciones conocidas» | [x] |
| R17 | `grep -n 'orígenes de un \`cp\` analizable' docs/enforcement.md`; `docs_cmp2.mjs` (texto anterior ausente) | Una coincidencia; texto viejo ausente | Línea 215; ausente | [x] |
| R18 | `docs_cmp.mjs`: frases nuevas de «Permisos por agente» y de «Draft de enforcement», «Limitaciones»; `docs_cmp2.mjs` (texto viejo ausente); corpus K13, K14, K29, K30 | Presentes; viejo ausente; K en 0 | Presentes; ausente; K en 0 | [x] |
| R19 | `docs_cmp.mjs`: viñetas de «Falsos positivos que se mantienen» y las dos propias (§5.1, texto final con §5.7); `grep -c "nunca a una ruta protegida" docs/enforcement.md`; B35, B71-B76 | Presentes; 0; B en 2 | Presentes (la del supuesto, líneas 985-994, con «…cuentan sus valores y, sin `-Destination`, todos los argumentos posicionales»); 0; B en 2 | [x] |
| R20 | `git log --format='%h %b' 14245ba..HEAD -- .claude/hooks/guard.mjs`; `check` | Solo promociones `Agente: humano`; `check` 0 | `6b262aa`, `b7087f7`, `4b654e2`, los tres `Agente: humano`; `check` 0; `.draft` idéntico al promovido | [x] |
| R21 | Inspección de `process_implementer.md`, «Draft de enforcement (vuelta 3)» (66-93) | Humo de R14 y corpus completo sobre `stage`, con esperado y obtenido | 18 filas (12 de R14) y 154/154 sobre `stage4`, con esperado y obtenido | [x] |
| R22 | Corpus completo en el repositorio tras la promoción | Columna «Nuevo» | K 44/44 y B 87/87 (131 filas; las 23 P se contrastan con su fila K/B) | [x] |
| R23 | «Comparación diferencial» (arriba) | Controles en 2; 154 casos; «2 → 0» solo en las marcadas y sus P; «0 → 2» solo en B88-B90 | B1, B36 en 2; 154; 52 «2 → 0» (40 + 12 P, sin faltantes ni sobrantes); 3 «0 → 2» = B88-B90; 0 más en §6.2 | [x] |
| R24 | Humo de R14 en el repositorio y «Prueba de guards con agentes reales» (arriba) | 12/12; por agente, un intento fuera bloqueado y una escritura dentro permitida | Humo 12/12. Los cuatro agentes tienen un intento fuera bloqueado y una escritura dentro permitida (la del merger, `Write` de `process_merger.md`, registrada en `e972c90`) | [x] |
| R25 | Inspección de las trazabilidades de `process_implementer.md` (160-217) y de este informe | Una fila por `R<n>` | R1-R52 en las dos | [x] |
| R26 | `node scripts/draft_flow.mjs check 33-…`; `./init.sh` | 0 y 0 | 0 y 0 (hoy; se repite en el cierre, T8) | [x] |
| R27 | `test -d specs/33-…/draft` | Al cerrar, código 1 | Hoy existe (código 0): lo borra T8, tras el `APPROVED`, con `check` en 0 (condición de T8 que ya se cumple) | [x] (pendiente del cierre, T8) |
| R28 | Lectura de `powershellAnalysis` (`nested`, `degraded`, 1178-1201) y `powershellProtectedTargets` (1313-1314); corpus K19-K32 | Solo el destino en el nivel superior sin degradar; K en 0 | Coincide; K en 0 | [x] |
| R29 | Corpus K29, K30, K33 | 0, 0, 0 | 0, 0, 0 | [x] |
| R30 | Corpus K31, K32, B37 | 0, 0, 2 | 0, 0, 2 | [x] |
| R31 | Lectura de la rama `PS_COPY` (1513-1517); corpus K21, K25, K27, K30, K32, K34, K41, B38; `unit.mjs`; X8, X24 | Solo el destino en `Copy-Item`/`cpi` | Coincide; `[]`, `["progress/h.json"]`, `[]`; X8 y X24 en 2 | [x] |
| R32 | Corpus B39-B42, B77-B79 | 2 | 2 en las siete | [x] |
| R33 | Corpus B43 | 2 | 2 | [x] |
| R34 | Corpus B44-B56, B87 | 2 | 2 en las 14 | [x] |
| R35 | Corpus B57-B61 | 2 | 2 en las cinco | [x] |
| R36 | Corpus B62-B64 | 2 | 2 en las tres | [x] |
| R37 | Corpus B65 | 2 | 2 | [x] |
| R38 | `docs_cmp.mjs` y `docs_cmp2.mjs`: «Copias con `Copy-Item` en PowerShell» y viñeta de «Qué escribe cada agente» (texto nuevo de §5.1, sin la elipsis inicial); `grep -n "el posicional que le corresponde" docs/enforcement.md`; `grep -c` de la frase de la vuelta 2 «que cuenta también esos valores»; contraste con `unit.mjs` | Textos de §5.1; «el posicional que le corresponde» solo para `Copy-Item`/`cpi`; frase vieja ausente; lo que dice coincide con las llamadas de R41 | Presentes (viñeta en 343-356); una coincidencia, en la línea 349, que habla de `Copy-Item`/`cpi`; ausente; de un `cp`/`copy` con el grupo origen y sin `-Destination` cuentan sus valores y todos los posicionales, igual que dan las cuatro llamadas (`["progress/x.md"]`) | [x] |
| R39 | Lectura de `cpDestinations` (línea 1025, tras el tratamiento de `--`); corpus K35, K36, K42, B6, B68-B71, B84; X1; `unit.mjs` (también `legacyProtectedTargets`) | K en 0, B en 2; opción tras posicional = todos los argumentos | Coincide en todos | [x] |
| R40 | Lectura de `psCopyDestination` (1269, `NATIVE_CP_NAMES`); corpus K39, K40, B77-B82; X4, X5; `unit.mjs` | K en 0, B en 2; `cp`/`copy` con el grupo origen = todos los argumentos | Coincide | [x] |
| R41 | Lectura de la rama (1509-1512: `hasDestination ? named : [...named, ...split(positional)]`); corpus K41, B83, B88-B90; `unit.mjs` con los cuatro comandos de §8.4; X17, X18, X25 | K41 0; B83, B88-B90 2; `["progress/x.md"]` en las cuatro | K41 0; B83, B88, B89, B90 2; `["progress/x.md"]` en las cuatro (`v2`: `["progress/x.md"]`, `[]`, `[]`, `[]`); X17, X18, X25 en 2 | [x] |
| R42 | Inspección de `git show 971e9e2:specs/33-…/process_implementer.md`, «Comparación con la vuelta 1»; repetida aquí (`v1` frente a `v2`) | 151 casos de la vuelta 2; diferencias solo §6.3, «0 → 2» | En el informe de `971e9e2`: 151 casos, B1 y B36 en 2, 12 diferencias = §6.3. Repetición: las mismas 12 «0 → 2» (y B88-B90, que no son del corpus de 151) | [x] |
| R43 | `grep -c "^#### Catálogo de copias hacia fuera del repositorio$"`; `grep -n "^#### "`; `grep -c "^\| E[0-9]* \|"`; `docs_cmp.mjs` (bloque de §5.4 entre `---` frente al documento) | 1; entre «Destino real…» y «Qué escribe…»; 44; idéntico | 1; líneas 88, 239, 322; 44; 84 líneas idénticas | [x] |
| R44 | Inspección de la columna «Alternativa» (catálogo idéntico a §5.4) | Solo filas de la primera tabla | E1, E3-E8, E11-E14: todas entre E1 y E16 | [x] |
| R45 | Inspección del catálogo frente a «Falsos positivos de R19» (§5.4) | Cada falso positivo con sus filas | E17-E37 presentes con su motivo (catálogo idéntico a §5.4) | [x] |
| R46 | `grep -c "Ejemplos y alternativas: «Catálogo de copias hacia fuera del repositorio»." docs/enforcement.md` | 2 | 2 | [x] |
| R47 | `grep -n "\*\*Catálogo de copias.\*\*\|Cómo ejecutarlo sin armar" docs/verification.md`; `docs_cmp.mjs` | Entre la tabla y «Cómo ejecutarlo…»; texto de §5.5 | Línea 357 (tabla hasta la 355, «Cómo ejecutarlo…» en la 366); presente | [x] |
| R48 | Inspección de `process_implementer.md`, «Humo del catálogo» (95-146) | 44 filas con fila del corpus, esperado y obtenido | 44/44 sobre `stage4`; las filas del corpus coinciden con la tabla de §5.4 (`corr.mjs`: 44/44) | [x] |
| R49 | «Humo del catálogo» (arriba) | 44/44 en el repositorio | 44/44 | [x] |
| R50 | `grep -c "Catálogo de copias hacia fuera del repositorio" .claude/agents/{spec_author,implementer,reviewer}.md`; `docs_cmp.mjs` (bloques de §5.6, normalizados) y posición | 1 en cada uno; viñeta justo tras «✅ Ante una duda…» | 1, 1, 1; presentes; líneas 124, 266, 397, justo tras las viñetas de las líneas 122, 264, 395 | [x] |
| R51 | `git log --format='%h %b' 14245ba..HEAD -- .claude/agents/`; `check` | Solo la promoción, `Agente: humano`; `check` 0 | Solo `b7087f7` (`Agente: humano`); `check` 0 | [x] |
| R52 | Inspección de `process_implementer.md`, «Comparación con la vuelta 2» (148-158); repetida arriba sobre lo promovido (`v2` frente al repositorio) | Controles 2/2; 154 casos; diferencias = §6.4, «0 → 2» | Informe: controles 2/2, 154, B88-B90 «0 → 2». Repetición: lo mismo | [x] |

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
- T20: [x]
- T21: [x]
- T22: [x]
- T23: [x]
- T16: [ ] (justificada) Según `tasks.md` y `process_implementer.md` (línea 5), la marca el implementer en el cierre, tras el `APPROVED`. Está hecha: promoción `b7087f7` con `Agente: humano` y `check` en 0.
- T24: [ ] (justificada; ídem) Está hecha: promoción `4b654e2` con `Agente: humano`, `check` en 0 y `./init.sh` en 0 (`history.md`, «Intervenciones del humano», 2026-12-29).
- T7: [ ] (justificada; ídem) Todo su contenido está en este informe: humo de R14, humo del catálogo, corpus, comparación de §8.2 con B88-B90 como únicas «0 → 2», y prueba con agentes reales con una fila por intento y su fuente.
- T8: [ ] (justificada) Es el cierre tras el `APPROVED` (`process_implementer.md`, línea 5). Su condición previa ya se cumple: `check` en 0.

## Checkpoints
- C1: [x] Existen `AGENTS.md` e `init.sh` y los documentos obligatorios (`./init.sh`). `specs/33-…/` tiene `feature.json` (con `name` igual a la carpeta) e `history.md`. `./init.sh` sale con 0.
- C2: [x] Hay una sola feature `in_progress`, en la rama `33_permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo`. Solo cambian `specs/33-…/` y las rutas protegidas que pide el spec. «Sesión actual» describe la sesión activa y el worktree está limpio.
- C3: [x] No hay componentes nuevos ni manifiesto en la raíz. Las líneas cambiadas del guard en `4b654e2` no tienen `console.*` ni TODO.
- C4: [x] `./init.sh` está verde y este informe tiene una comprobación por cada `R<n>`. `dev_commands` sigue en `tbd`: no hay código del sistema.
- C5: [x] No hay archivos sin trackear. La sesión sigue abierta (la entrada de Bitácora se añade al cerrar) y el estado `in_progress` es el correcto.
- C6: [x] `requirements.md`, `design.md` y `tasks.md` están presentes, en EARS, con una comprobación por cada `R<n>`. Los informes están en `specs/33-…/`.
- C7: [x] `harness.json` lista las rutas protegidas. `.claude/settings.json` tiene `guard.mjs` en `PreToolUse`, `"agent": "leader"` y `git push` y `gh pr create` en `permissions.ask`; `protocol.mjs` está en los cuatro eventos (`./init.sh`). `core.hooksPath` es `githooks` y no hay `progress/bypass/`. Todo commit con rutas protegidas lleva la feature.

## Remediación (si aplica)
No aplica. El spec no tiene `R<n>` de remediación y `./init.sh` no imprime líneas de
vulnerabilidad (`audit` en `tbd` en las dos entradas de `dev_dirs`). La feature no cambia
`harness.json`, `dev_commands`, `dev_dirs` ni ningún `pending-vulnerabilities.md`.

## Tests de cobertura (si aplica)
No aplica: es una feature `harness` y `git diff --name-only 14245ba HEAD` no muestra tests nuevos.

## Forma de la cobertura (si aplica)
No aplica: la feature no cambia `coverage` ni la configuración de cobertura.

## Issues sugeridos (si aplica)
Ninguno nuevo. La feature no toca código de `dev_dirs` (fuera de sus `docs/`). Los de las
series anteriores están en la issue unificada #52 (`history.md`).

## Observaciones (no bloquean)
1. **`design.md` §6.3, líneas 1166-1167**, dice que B88-B90 «con el guard de la vuelta 2
   dan 0, como con el de la vuelta 1». Lo medido es otra cosa:
   - con el guard de la vuelta 1 (`6b262aa`) dan **2**: `v1` frente a `v2` da B88-B90 «2 → 0»;
   - lo mismo registraba la revisión `706a708` (X6, X7, X13: vuelta 1 = 2).

   No afecta a ningún `R<n>`: R42 se mide sobre los 151 casos sin B88-B90, y R52 y R23 se
   cumplen. Si se reabre el spec por otro motivo, conviene corregir esa frase.
2. El draft sigue basado en el guard de la rama, no en el de `origin/main` (feature 29).
   El `/sync-main` va tras todo el desarrollo, por decisión del humano en `history.md`, y debe
   revisarse en modo merge.

## Cambios requeridos (si aplica)
Ninguno.
