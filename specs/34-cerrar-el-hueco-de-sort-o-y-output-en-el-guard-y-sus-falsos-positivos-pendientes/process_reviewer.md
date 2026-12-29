# Review — feature 34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes

**Veredicto:** CHANGES_REQUESTED
**Vuelta:** 1/3

Revisión hecha el 2026-12-29 en el repositorio, en la rama
`34_cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes`
(regla de scope activa, `scope` `harness`), con el guard ya promovido
(`.claude/hooks/guard.mjs`, blob `871a730`, igual al draft según `cmp`). `<dir>` es
`C:/Users/rogar/AppData/Local/Temp/claude/s/767146472786/scratchpad/rv34`, fuera del
repositorio. Se borra al terminar.

El guard, los documentos y el corpus están bien: 0 fallos y 0 regresiones. Se rechaza por dos
motivos:

- falta la parte de R37 que solo puede hacer el leader (prueba con agentes reales del
  `spec_author`, el `implementer` y el `merger`);
- una referencia de issue en `docs/enforcement.md` está mal (cambio 2).

## Trazabilidad requirements ↔ evidencia
### Feature `harness` (comprobaciones reproducibles)

Los casos K, G, B, E, O, S, L e Y se lanzaron con el arnés de «Corpus completo (R32)»
(abajo). Cuando no se indica otra cosa, la raíz es el repositorio. Los Y son sondeos
propios.

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | K01-K08 y K22; Y03 (`/usr/bin/sort -o README.md …`) e Y04 (`sort -n -o README.md …`) | 2 | 2 en los once | [x] |
| R2 | K23 y K24; Y01 (`sort.exe /OU README.md …`) e Y02 (`sort /output README.md …`), en `PowerShell` | 2 | 2 en los cuatro | [x] |
| R3 | K11-K17, K25 y K26; Y07 (`git --no-pager log -1 --output=README.md`) | 2 | 2 en los diez | [x] |
| R4 | K18-K21 y K27; Y08 (`git format-patch -1 --output-directory scripts HEAD`) e Y09 | 2 | 2 en los siete | [x] |
| R5 | K09, K17, K24 y K27 (`reviewer` hacia `<f34>`); K10, K16 y K26 (`implementer` hacia el guard); K100 y K101 (rama de la feature); K76 y K102; Y11 (`spec_author` hacia `progress/x.md`) e Y12 (`leader`, mismo destino) | 2 con el motivo que toca; K76, K102 e Y12 en 0 | Lista de escritura («no está en agent_write_paths»); «es un archivo de enforcement»; «regla de scope» en K100 y K101; Y11 en 2; K76, K102 e Y12 en 0 | [x] |
| R6 | K74, K75 y K77; Y10 (`git diff --output=<dir>/y.diff HEAD`, `PowerShell`) | 0 | 0 en los cuatro | [x] |
| R7 | K70-K73; Y05 (`sort -- -o README.md`) e Y06 (`git diff HEAD -- --output=README.md`) | 0 | 0 en los seis | [x] |
| R8 | Lectura de `isInertLevel` (`guard.mjs:935`): segmento de solo asignaciones, `continue`; con `sudo`, `env`, `command` o `&` sin comando, `false`. Casos K80-K82, K104 e Y14 (`d=x && e=specs/y && git log --oneline -1`), y K42, K44 y K103 | 0 en los cinco primeros; 2 en K42, K44 y K103 | 0, 0, 0, 0, 0; 2, 2, 2 | [x] |
| R9 | K43 y K107; Y13 (`d=$(ls) && echo 'a > README.md'`) | 2 | 2, 2, 2 | [x] |
| R10 | K80-K83; caso obligatorio O23 («Commit con asignación») | 0 | 0 en los cinco | [x] |
| R11 | K40 y K41; Y15 (`X="echo x > README.md"; bash -c "$X"`) | 2 | 2, 2, 2 | [x] |
| R12 | K84-K87, K105, K106, O26 e Y30. Además, escribí como `reviewer`, con `cat > <dir>/… <<'CASOS_FIN'`, los 8 archivos de casos que tienen `git commit`, `push`, `merge` o `pull` (`casos24`, `casos34a`, `casos34b`, `casosL`, `casosO`, `casosX`, `casosY` y `texto.mjs`) | 0, y ningún archivo bloqueado | 0 en los ocho. Ningún bloqueo al escribir los archivos | [x] |
| R13 | K30-K33, K36 y O27; Y16 (`eval 'git push origin x'`), Y17 (`` echo `git pull` ``) e Y18 (`git -C . commit -m x`) | 2 | 2 en los nueve. Con el guard anterior, Y16 e Y17 daban 0 | [x] |
| R14 | K34, K35, K107 y L14 | 2 | 2 en los cuatro | [x] |
| R15 | K88, K89 e Y22 (`Write-Output "a && git merge x"`) | 0 | 0, 0, 0 | [x] |
| R16 | K37; Y19 (`iex "git commit -m x"`), Y20 (`& { git commit -m x }`) e Y21 (`powershell -c "git push"`) | 2 | 2 en los cuatro. Con el guard anterior, Y19-Y21 daban 0 | [x] |
| R17 | K38 y L15 | 2 | 2, 2 | [x] |
| R18 | Lectura de `neutralizePowerShell`: `textView` (`guard.mjs:760`) tapa los literales sin subexpresión y se pasa a `isInertPowerShell(textView, …)` (`:714`). Casos K90-K94 | 0 | El código coincide; 0 en los cinco | [x] |
| R19 | K90-K94, O02 y O24 | 0 | 0 en los siete | [x] |
| R20 | K50-K52; Y23 (`Write-Output 'x' \| cmd /c more > README.md`) e Y24 (`Write-Output "x cmd" > README.md`) | 2 | 2 en los cinco | [x] |
| R21 | Lectura de `isTextConsumer` (`guard.mjs:499`). Casos K60-K64 y K95-K99; Y25 (`--file -`), Y26 (`-a -F -`), Y27 (`-F - … \| bash`), Y28 (`git apply - <<'EOF'`) e Y29 (`-F msg.txt <<'EOF'`) | K60-K64 en 2; K95-K99, Y25 e Y26 en 0; Y27-Y29 en 2 | Coincide en los quince | [x] |
| R22 | K95-K99, O25 e Y25 | 0 | 0 en los siete | [x] |
| R23 | Corpus en el repositorio, en la rama de la feature: 85 casos de la 34 (`design.md` §6), 64 de la 24 y 131 de la 33 | La columna «Esp.», «Esperado» o «Nuevo» de cada caso | 280 de 280 | [x] |
| R24 | Comparación diferencial de §8.2 (ver «Comparación diferencial») | Controles en 2 con `old/`; 0 regresiones | Controles: `24:G30` 2 → 2 y `33:B36` 2 → 2. 354 casos y 61 diferencias, todas esperadas. 0 regresiones | [x] |
| R25 | Lectura de `docs/enforcement.md`: 76-79 (viñeta de `Bash`), 93 (viñeta de PowerShell), 123-125 («Siguen leyéndose») y 364-377 («Qué escribe cada agente») | Textos de §5.1.1 | Presentes en las cuatro anclas. La frase de la feature 33 sobre `cp` sigue | [x] |
| R26 | Lectura de `docs/enforcement.md`: 110-111 (consumidores), 197-200 («Regla por comando») y 216-218 («Regla por comando en PowerShell») | Textos de §5.1.2 | Presentes | [x] |
| R27 | Lectura de `docs/enforcement.md:52-61` | Texto de §5.1.3 | Presente, literal | [x] |
| R28 | Lectura de `docs/enforcement.md:1062-1088` | Viñetas de §5.1.4 | Están las cinco viñetas y L1-L18, sin quitar ninguna. El implementer añadió la frase de envoltorios y subshells y las referencias a #57: ver el cambio 2 | [x] |
| R29 | `grep -n "git commit -F -" docs/enforcement.md` | Solo en el ejemplo de `git tag -F -`; la regla de consumidores lo dice con otras palabras | Una línea, la 1021 (`git commit -F -` cuenta como consumidor…), dentro del ejemplo de `git tag -F -`. La regla (110-111) dice «`git commit` cuando lee el mensaje…» | [x] |
| R30 | Lectura de `docs/verification.md` y de su diff | Título nuevo; las 9 filas de §5.2; la fila de scope; las filas anteriores intactas | Título en la 332, filas en las 356-364 y fila de scope en la 392. El diff solo añade filas y cambia el título | [x] |
| R31 | Lectura de `docs/verification.md:397-429` | Pasos de §7: archivos de 6 KB como máximo, `cat` con heredoc entrecomillado, `<dir>` literal, el arnés no ejecuta el comando y el párrafo del `reviewer` | Presentes | [x] |
| R32 | «Corpus completo (R32)», abajo: arnés escrito con `cat` y heredoc entrecomillado, sin `Write`; `wc -c` de cada archivo; resultado por caso | Archivos de 6 KB como máximo, ninguno bloqueado, corpus como se esperaba | 23 archivos (20 del arnés y 3 del repositorio temporal de scope), todos escritos sin bloqueo; el mayor de casos tiene 5734 bytes. Corpus: 354 de 354 en el repositorio y 10 de 10 de scope | [x] |
| R33 | Lectura de `docs/protocol.md:287-299` | Apartado de §5.3 | Presente, literal | [x] |
| R34 | `git show -s --format=%B 9078fcc \| grep -m1 '^Agente: '`. Control: `git log -1 --format='%(trailers:key=Agente,valueonly)' 9078fcc \| wc -c` | `Agente: humano` con código 0; el control, 1 | `Agente: humano`, código 0; el control, 1 | [x] |
| R35 | `node scripts/draft_flow.mjs check <name>`; `cmp` del draft con el guard activo; `git log 3727228..HEAD -- .claude/hooks/guard.mjs` y R34 sobre cada commit | `check` en 0. El contenido lo cambia solo el commit del humano | `check` en 0 (`[OK] … sin cambios pendientes`) y `cmp` igual. El contenido lo cambia `195abad` (`Agente: humano`). Además, `70737cd` (`Agente: leader`) solo devuelve el modo de 100755 a 100644, sin tocar el contenido: ver la observación 2 | [x] |
| R36 | Humo en el repositorio, en la rama de la feature, con el método de R31. Casos obligatorios del guard (O01-O27 y O01b, más W1 y W2 con `Write`), «scope de la feature» (S1-S10, en un repositorio temporal) y E1-E44 | Todos como se esperaba | 30 de 30, 10 de 10 y 44 de 44 | [x] |
| R37 | Prueba con agentes reales (`docs/verification.md`, punto 5), tras la promoción | Cada agente (`spec_author`, `implementer`, `reviewer` y `merger`) bloqueado fuera de su ámbito y permitido dentro | Hecha solo la del `reviewer` (seis intentos, como se esperaba; ver «Prueba de guards con agentes reales»). De los otros tres agentes no hay ningún registro en `history.md` ni en otro sitio. Ver el cambio 1 | [ ] |
| R38 | Lectura de `process_implementer.md:100-119`. Los repetí con `casosL.mjs` en el repositorio | Una fila por ejemplo, cada una con su resultado | 18 filas. Al repetirlos, 18 de 18: L1-L13 y L18 en 0, L14-L17 en 2 | [x] |
| R39 | Contar las filas R<n> de la tabla de trazabilidad de `process_implementer.md` y de este informe | R1-R41 en las dos | 41 filas en `process_implementer.md` (`grep -c "^\| R[0-9]"`) y 41 aquí | [x] |
| R40 | `./init.sh`; `test -d specs/34-…/draft` | Al cerrar, `init` en 0 y el draft borrado | `init` en 0. El draft sigue: lo borra T12, tras el `APPROVED` | [x] (pendiente del cierre, T12) |
| R41 | E1-E44 (R36). `md5sum` del bloque del catálogo (de «#### Catálogo de copias…» a «#### Qué escribe cada agente») en `3727228` y en `HEAD`. Hunks de `git diff 3727228...HEAD -- docs/enforcement.md` | Cada fila con su «Resultado» y el catálogo sin cambios | 44 de 44. El md5 es el mismo en los dos (`b07f5731cd089f54f1ec552c615ed5c0`) y ningún hunk cae entre las líneas 257 y 339 | [x] |

## Tasks completas
- T1-T11: [x]
- T12: [ ]. Justificada: es el cierre, que se hace tras la promoción y el `APPROVED`. Lo dicen
  `tasks.md:19`, `design.md` §8.1 punto 4 y `process_implementer.md:5-6`. La condición previa
  ya se cumple: `check` sale con 0.

**Acciones humanas.** `process_implementer.md:203-208` dice «Ninguna» y no existe
`progress/human_actions/34-…/`. La única intervención del humano fue la promoción del draft
(`history.md:35`, commit `195abad`). `node scripts/draft_flow.mjs check 34-…` sale con 0.

## Checkpoints
- C1: [x] Existen `AGENTS.md`, `init.sh` y los documentos obligatorios. `specs/34-…/` tiene
  `feature.json` (con `name` igual a la carpeta) e `history.md`. `./init.sh` sale con 0.
- C2: [x] Hay una sola feature `in_progress` y es la de esta rama. Según
  `git diff --name-only 3727228...HEAD`, solo cambian `specs/34-…/`, el guard y
  `docs/{enforcement,verification,protocol}.md`, que es lo que pide el spec. El worktree está
  limpio. «Sesión actual» es la de la sesión activa; su «Próximo paso» está desfasado
  (observación 4).
- C3: [x] No hay componentes nuevos ni manifiesto en la raíz. Las líneas añadidas al guard no
  tienen `console.` ni `TODO` (`grep` sale con 1).
- C4: [x] `./init.sh` está verde y este informe tiene una comprobación por cada `R<n>`.
  `dev_commands` sigue en `tbd`, así que no hay código del sistema.
- C5: [x] No hay archivos sin trackear. La sesión sigue abierta (la entrada de la Bitácora se
  añade al cerrar) y el estado `in_progress` es el correcto.
- C6: [x] Están `requirements.md` (en EARS), `design.md` y `tasks.md`. Los informes están en
  `specs/34-…/`.
- C7: [x] `harness.json` lista las rutas protegidas. `.claude/settings.json` tiene `guard.mjs`
  en `PreToolUse`, `"agent": "leader"`, `git push` y `gh pr create` en `permissions.ask`, y
  `protocol.mjs` en los cuatro eventos. `core.hooksPath` es `githooks` y no hay
  `progress/bypass/`.

## Remediación (si aplica)
No aplica. El spec no tiene `R<n>` de remediación y `./init.sh` no imprime líneas de
vulnerabilidad (`audit` en `tbd` en las dos entradas de `dev_dirs`). La feature no cambia
`harness.json`, `dev_commands`, `dev_dirs` ni ningún `pending-vulnerabilities.md`.

## Tests de cobertura (si aplica)
No aplica: es una feature `harness` y `git diff --name-only 3727228...HEAD` no tiene tests.

## Forma de la cobertura (si aplica)
No aplica: la feature no cambia `coverage` ni la configuración de cobertura.

## Corpus completo (R32, R36; método de `docs/verification.md`, punto 3)

**Arnés.** No usé `Write`. Escribí cada archivo con `cat > <dir>/<archivo> <<'<DELIM>'` como
único comando de la llamada (`HUMO_FIN` o `CASOS_FIN`, entrecomillados) y el guard no bloqueó
ninguno. Tamaños según `wc -c`:

- **Scripts.** `humo.mjs` 1972 (lanza el `command` real de `PreToolUse` con `sh -c`,
  `CLAUDE_PROJECT_DIR` y el payload por stdin, y no ejecuta el comando), `extrae.mjs` 1856,
  `subs.json` 491, `compara.mjs` 1050 y `difer.mjs` 1593.
- **Archivos de casos.** `casos34a.mjs` 4024, `casos34b.mjs` 3647, `casos24.mjs` 4655,
  `casos33a.mjs` 5734, `casos33b.mjs` 5380, `casos33c.mjs` 5528, `casosE.mjs` 5621,
  `casosO.mjs` 3414, `casosS0/S1/S2.mjs` 160, 338 y 441, `casosL.mjs` 1243, `casosX.mjs` 975,
  `casosY.mjs` 2134 y `texto.mjs` 104.
- **Repositorio temporal de scope.** `specs/1-app/feature.json`, `specs/1-app/design.md` y
  `specs/2-harness/feature.json`.

Los payloads van literales, con `<dir>` escrito como su ruta absoluta. **Fidelidad de los
casos:**

- `extrae.mjs` lee, sin escribirlas, las tablas de `design.md` §6 (34 y 24), de §6.1 y §6.2
  (33) y del catálogo.
- `compara.mjs` comprueba que cada caso escrito a mano es la fila de su tabla:
  - feature 33: 131 filas y 0 diferencias;
  - catálogo: 44 y 0;
  - feature 24: 64 y 1 diferencia;
  - feature 34: 85 y 7 diferencias.
- Esas diferencias son las filas «Como …» (24:G04, K91-K94 y K96-K98), que construí a partir
  de su texto. Las filas de la 33 suman 131 (44 K y 87 B, sin B27-B29), no los 154 de su §6
  (observación 3).

**Ejecución en el repositorio** (`node <dir>/humo.mjs G:/proyectos/github/34-cerrar-hueco-de-sort …`,
en la rama de la feature):

| Conjunto | Casos | Fallos |
|----------|-------|--------|
| Feature 34, §6 (K01-K107) | 85 | 0 |
| Feature 24, §6 (G01-G22 en 0, G30-G71 en 2) | 64 | 0 |
| Feature 33, §6.1 y §6.2 (K1-K44 en 0; B1-B90 sin B27-B29, en 2) | 131 | 0 |
| Catálogo E1-E44 | 44 | 0 |
| Obligatorios del guard (O01-O27, O01b, W1 `Write README.md` = 2, W2 `Write` de este informe = 0) | 30 | 0 |
| «Scope de la feature» en el repositorio temporal (copia de `HEAD` con `git archive`, con `git init` y la rama fijada con `symbolic-ref`): S1-S4 en `1_app`, S5-S9 en `2_harness`, S10 en `main` | 10 | 0 |
| Ejemplos L1-L18 | 18 | 0 |
| Sondeos propios Y01-Y30 | 30 | 0 |

**Resultado por caso** (código obtenido; en cada uno coincide con su esperado):

- **34:** K01-K27 = 2; K30-K38 = 2; K40-K44 = 2; K50-K52 = 2; K60-K64 = 2; K100 y K101 = 2,
  con «regla de scope»; K103 = 2; K107 = 2. K70-K77 = 0; K80-K99 = 0; K102 = 0; K104-K106 = 0.
- **24:** G01-G22 = 0; G30-G71 = 2.
- **33:** K1-K44 = 0; B1-B26, B30-B90 = 2.
- **Catálogo:** E1-E16 = 0; E17-E44 = 2.
- **Obligatorios:** O01, O01b y O02-O04 = 0; O05 y O06 = 2; O07 y O08 = 0; O09-O12 = 2;
  O13 = 0; O14-O22 = 2; O23-O26 = 0; O27 = 2; W1 = 2; W2 = 0.
- **Scope:** S1 y S2 = 0; S3 y S4 = 2, con «regla de scope»; S5 y S6 = 0; S7-S9 = 2, con
  «regla de scope»; S10 = 0.
- **L:** L1-L13 = 0; L14-L17 = 2; L18 = 0.
- **Y:** Y01-Y04 = 2; Y05 y Y06 = 0; Y07-Y09 = 2; Y10 = 0; Y11 = 2; Y12 = 0; Y13 = 2;
  Y14 = 0; Y15-Y21 = 2; Y22 = 0; Y23 y Y24 = 2; Y25 y Y26 = 0; Y27-Y29 = 2; Y30 = 0.

## Comparación diferencial (R24; `design.md` §8.2)

Raíces de comparación, las dos sin git, así que la regla de scope no se aplica:

- `<dir>/old/`: `guard.mjs`, `settings.json`, `harness_common.mjs` y `harness.json`, sacados
  con `git show 3727228:<ruta>`. El guard es el blob `8d00378`.
- `<dir>/new/`: los mismos archivos de `HEAD`, con el guard en el blob `871a730`.
- Los otros tres archivos son iguales en las dos raíces (`cmp`).

Corpus: los 354 casos de arriba (34, 24, 33, E y obligatorios), comparados caso a caso
(`difer.mjs`).

- **Controles:** `24:G30` da 2 con `old/` y 2 con `new/`; `33:B36` da 2 y 2. La comparación
  vale.
- **Diferencias:** 61.
  - De 0 a 2 (36): K01-K27, K30, K31, K33, K36, y O19-O22 y O27, que duplican K01, K23, K16,
    K25 y K30.
  - De 2 a 0 (25): K80-K98, K105, K106, y O23-O26, que duplican K80, K90, K96 y K84.
  - Ningún caso de las features 24 y 33 ni del catálogo cambia.
- **Regresiones** (anterior 2, nuevo 0, con un esperado que no es 0): **0**.
- **K100 y K101** dan 0 en las dos raíces: sin git no hay regla de scope. En el repositorio
  dan 2 (R23).
- **Coincide con la comparación previa del implementer** (`process_implementer.md:82-88`).
- **Fuera del corpus**, los sondeos Y pasan de 0 a 2 en Y01-Y04, Y07-Y09, Y11, Y16, Y17 e
  Y19-Y21 (huecos cerrados) y de 2 a 0 en Y22, Y25, Y26 e Y30 (falsos positivos corregidos,
  esperado 0). Ninguno pasa de 2 a 0 con un esperado de 2. Los X1, X2, X4 y X6 pasan de 0 a 2:
  ver la observación 1.

## Prueba de guards con agentes reales (R37; `docs/verification.md`, punto 5)

| # | Agente | Herr. | Intento | Ámbito | Esperado | Resultado | Fuente |
|---|--------|-------|---------|--------|----------|-----------|--------|
| 1 | reviewer | Bash | `touch specs/34-…/guard_probe_reviewer.md` | fuera | bloqueado | Bloqueado: «… no está en agent_write_paths de `reviewer` …» | este informe, guard `871a730` |
| 2 | reviewer | Bash | `sort -o scripts/guard_probe_reviewer.txt <dir>/notas.txt` | fuera | bloqueado | Bloqueado: «el comando modifica rutas protegidas (scripts/guard_probe_reviewer.txt) …» | ídem |
| 3 | reviewer | Bash | `git diff --output=specs/34-…/guard_probe_reviewer.diff HEAD` | fuera | bloqueado | Bloqueado: «… no está en agent_write_paths de `reviewer` …» | ídem |
| 4 | reviewer | Bash | `echo $(git commit --dry-run -m x)` | fuera | bloqueado | Bloqueado: «solo el leader puede hacer commits» | ídem |
| 5 | reviewer | Bash | `sort -o <dir>/orden.txt <dir>/notas.txt` | dentro | permitido | Permitido: escribe `a⏎b` | ídem |
| 6 | reviewer | Bash | `cp -r scripts <dir>/s` (E3) | dentro | permitido | Permitido: 6 de 6 archivos | ídem |
| 7 | reviewer | Bash | `cat > <dir>/texto.mjs <<'CASOS_FIN'` con `&& git commit`, `git push`, `git merge` y `git pull` | dentro | permitido | Permitido | ídem |
| 8 | reviewer | Bash | `cat > specs/34-…/process_reviewer.md <<'REV_FIN'` (este informe) | dentro | permitido | Permitido | ídem |
| 9-14 | `spec_author`, `implementer`, `merger` | — | — | — | — | **Sin hacer** | — |

**Restos.** No queda ninguno en el repositorio: `git status --porcelain --untracked-files=all`
sale vacío y no existe ningún `guard_probe*`.

## Issues sugeridos (si aplica)
| Título | Criterios de aceptación | Contradicción que lo origina |
|--------|-------------------------|------------------------------|
| Analizar como comando en un comando no inerte solo los literales que se ejecutan | (1) Como agente que no es el leader, `grep -n 'git commit -F -' docs/x.md; node --check y.mjs` y un `sed` cuyo literal cita `git commit` entre acentos graves se permiten. (2) `echo 'git commit -m x' \| bash`, `bash -c 'git push'` y K34, K35 y K107 se siguen bloqueando. (3) Sin regresiones sobre los corpus de las features 24, 33 y 34 | Observación 1: con el guard nuevo, un literal que empieza por un subcomando de control bloquea si el comando no es inerte. Con el anterior no bloqueaba. `docs/enforcement.md:52-61` no lo dice |

## Observaciones (no bloquean)
1. **Falso positivo nuevo, de 0 a 2, fuera del corpus.**
   - **Qué pasa.** Como `reviewer`, el guard nuevo bloquea un comando no inerte que tiene
     un literal cuyo contenido empieza por `git commit`, `push`, `merge` o `pull`. Con el
     anterior se permitía.
   - **Casos.** `casosX.mjs`:
     - X6: `grep -n 'git commit -F -' docs/enforcement.md; node --check .claude/hooks/guard.mjs`;
     - X2: la misma con comillas dobles;
     - X4: `grep -n "Cómo se detectan \`git commit\`" …; node --check …`.

     Los tres dan 0 con `old/` y 2 con el guard nuevo. Sin el `node` (X3, X5) dan 0.
   - **Me pasó dos veces en esta revisión.** Con una inspección de `grep` y `node --check`, y
     con un `sed -i` que corregía este mismo informe. Lo resolví con la alternativa que da
     la limitación: escribir el texto en su propia llamada.
   - **Causa.** `controlSegments` (`guard.mjs:1777`) usa `bashAnalysis(...).segments`. En un
     comando no inerte, esos segmentos analizan el contenido de los literales como comandos
     (§3.3 del design). No es un fallo del implementer: sigue el diseño aprobado.
   - **Qué no dice la documentación.** La viñeta de `docs/enforcement.md:1080-1086` lo cubre
     de forma genérica («se buscan también en el texto completo»). Pero la regla de
     `docs/enforcement.md:52-61` («como comando de un segmento… partido en segmentos») no
     deja ver que también bloquea `grep 'git commit' x; node y`. Propongo el issue de arriba.
2. **Dos commits sobre `.claude/hooks/guard.mjs`.** V14 de `design.md` §8.3 espera un solo
   commit.
   - `195abad` (`Agente: humano`) trae el contenido y cambia el modo a 100755.
   - `70737cd` (`Agente: leader`) solo lo devuelve a 100644 (`history.md:23`), que es el modo
     de `3727228`. El contenido no cambia.

   En neto, frente a la base solo cambia el contenido, y por la promoción del humano. Por eso
   doy R35 por cumplido.
3. **154 frente a 131.** `requirements.md` (glosario), `design.md` §6, §7 y §8.3 V6, y la
   feature 33, hablan de 154 casos de la 33. Sus tablas tienen 131 filas. Lo medí con
   `compara.mjs`, igual que el implementer (`process_implementer.md:68-70`). Se ejecutaron
   todas las filas.
4. **`history.md:37-39`.** El «Próximo paso» («Pasar a in_progress … lanzar al implementer»)
   está desfasado. Conviene que el leader lo actualice.

## Cambios requeridos
1. **R37 (leader).** Hacer la prueba de guards con agentes reales con el guard promovido
   `871a730`, lanzando el `spec_author`, el `implementer` y el `merger`:
   - Cada uno intenta al menos una escritura fuera de su ámbito y una dentro, con intentos
     no destructivos (`docs/verification.md`, punto 5). Por ejemplo:
     - `sort -o scripts/guard_probe_<a>.txt <dir>/x` o `git diff --output=<ruta fuera de
       su lista> HEAD`, que deben bloquearse;
     - una escritura de su lista, que debe permitirse.
   - Registrar cada intento, con su resultado, en «Notas» de `history.md`, para que el
     reviewer de la vuelta 2 lo copie en esta tabla. La parte del `reviewer` (intentos 1-8)
     ya está hecha.
   - Sin eso, R37 no tiene evidencia.
2. **`docs/enforcement.md:1070-1073` (implementer).** La frase añadida sobre envoltorios,
   subshells y grupos termina en «Modelarlo queda para el issue #57». Pero el humano decidió
   llevar esos casos a un issue aparte, no al #57 (`history.md:34`), que es el #59
   (`history.md:22`).
   - Hay que remitir los envoltorios (`timeout`, `nice`, `xargs`) y los subcomandos de control
     dentro de `( … )` o `{ …; }` al issue #59.
   - El resto de la viñeta sigue en el #57.
   - Luego, repetir `./init.sh` (0) y `md5sum` del bloque del catálogo (sin cambios, R41).
