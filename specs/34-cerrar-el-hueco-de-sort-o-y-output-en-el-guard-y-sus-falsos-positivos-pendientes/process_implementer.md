# Implementación — feature 34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes

**Resultado:** done

Vuelta 1/3. Tasks T1-T11 hechas y marcadas; T12 (cierre) queda para tras la promoción del
humano y el `APPROVED`. El guard nuevo vive solo en el draft: el humano debe promoverlo
(ver «Draft de enforcement»).

## Cierre (T12, tras el APPROVED de la vuelta 3/3)

| Comprobación | Esperado | Obtenido |
|--------------|----------|----------|
| `node scripts/draft_flow.mjs check <name>` antes de borrar | Código 0 | 0 (`sin cambios pendientes`) |
| Borrado de `specs/<name>/draft/` (único archivo: `_claude/hooks/guard.mjs.draft`, versionado) | El directorio ya no existe | `ls` falla; `git status --porcelain` solo muestra ese archivo borrado |
| `progress/human_actions/<name>/` | No existe, nada que borrar | No existe |
| `status` de `feature.json` | `done` | `done` |
| `[x] T12` en `tasks.md` | Marcada | Marcada |
| «Sesión actual» de `history.md` | En su plantilla; resumen en la Bitácora con las intervenciones del humano copiadas literalmente | Hecho (entrada «implementación y cierre») |
| `./init.sh` | Código 0 | 0 (`[OK] Entorno listo`) |

No toqué `.claude/hooks/guard.mjs`. Nota para el leader: el guard bloqueó (falso positivo) dos
comandos de solo lectura/borrado que usaban una variable de shell (`$D`, `$F`) como ruta y un
`grep` que citaba el archivo de enforcement del flujo de drafts; se repitieron con rutas literales.

## Vuelta 3/3 (sin cambios)

El único cambio requerido de la vuelta 2/3 (`process_reviewer.md`, «Cambios requeridos») era del
leader (mg8, ya registrado en `history.md`, «Notas»). No hay nada que corregir en código ni
documentos: no toqué ningún archivo (ni el guard ni su draft). T12 (cierre) queda para tras el
`APPROVED`.

| Comprobación | Esperado | Obtenido |
|--------------|----------|----------|
| `./init.sh` | Código 0 | 0 (`[OK] Entorno listo`) |
| `node scripts/draft_flow.mjs check 34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes` | Código 0 | 0 (`draft … sin cambios pendientes`) |

## Vuelta 2/3 (cambio 2 del reviewer)

`docs/enforcement.md`, viñeta «Escrituras que el guard no ve» (líneas 1069-1074): la frase de
envoltorios (`timeout`, `nice`, `xargs`) y de subcomandos de control dentro de `( … )` o
`{ …; }` ahora remite al issue #59; la parte anterior de la viñeta sigue en el #57. No toqué
el guard ni otros archivos de enforcement. Cambio 1 (R37) y observación 4: del leader.

| Comprobación | Esperado | Obtenido |
|--------------|----------|----------|
| `./init.sh` | 0 | 0 (`[OK] Entorno listo`) |
| `md5sum` del bloque del catálogo (de «#### Catálogo de copias…» a «#### Qué escribe cada agente») en el árbol de trabajo y en `3727228` (R41) | Iguales | `b07f5731cd089f54f1ec552c615ed5c0` en los dos |
| Lectura de `docs/enforcement.md:1062-1075` | #57 para las escrituras; #59 para envoltorios y subshells | Así |

## Archivos tocados

| Archivo | Cambio | Task | R |
|---------|--------|------|---|
| `specs/34-…/draft/_claude/hooks/guard.mjs.draft` | Creado con `node scripts/draft_flow.mjs add` (copia del guard de `HEAD`) y editado: `outputOptionTargets`, `longOutputOption`, `commandWriteTargets` (el cuerpo anterior de `unixCommandTargets`), `outputOptionHits`, `controlSegments`, `isTextConsumer`; cambios en `unixCommandTargets`, `powershellWriteTargets`, `bashProtectedTargets`, `powershellProtectedTargets`, `isInertLevel`, `isInertPowerShell`, `neutralizePowerShell`, `powershellAnalysis`, `neutralizeBash` y `decide` | T1-T6 | R1-R23, R35, R41 |
| `docs/enforcement.md` | §5.1.1-§5.1.4 de `design.md`; el «Catálogo de copias» no se toca | T8 | R25-R29, R41 |
| `docs/verification.md` | Título y filas de §5.2 en las dos tablas de casos obligatorios; método de §7 en «Cómo ejecutarlo sin armar rutas por partes» | T9 | R30, R31 |
| `docs/protocol.md` | «Comprobar el autor de un commit» al final de «Formato del mensaje» | T10 | R33, R34 |
| `specs/34-…/tasks.md` | T1-T11 marcadas | — | — |
| `specs/34-…/history.md` | Sesión actual: agente, inicio, plan y nota | — | — |
| `specs/34-…/process_implementer.md` | Este informe | T11 | R39 |

No se tocó `.claude/hooks/guard.mjs` en su sitio (`git diff -- .claude/hooks/guard.mjs` vacío),
ni `scripts/`, ni `harness.json`, ni `.claude/settings.json`, ni ninguna entrada de `dev_dirs`.
El único cambio sobre lo que dice `design.md` es una frase más en «Escrituras que el guard no
ve» (envoltorios y subshells, medidos en Y01-Y07; ver «Observaciones»).

## Draft de enforcement

Salida de `node scripts/draft_flow.mjs check 34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes`
(código 1, el draft está pendiente de promoción):

| Destino | Tipo | Resultado de `check` |
|---------|------|----------------------|
| `.claude/hooks/guard.mjs` | modificado | `[PEND]  .claude/hooks/guard.mjs (modificado)` |

Raíz de verificación: `node scripts/draft_flow.mjs stage <name> <dir>` con
`<dir>` = `C:/Users/rogar/AppData/Local/Temp/claude/s/767146472786/scratchpad/stage2` (la
primera, `stage`, se rehízo tras terminar los documentos). En ella, `git switch -c
34_cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes` (regla de
scope activa) y `cmp` entre el draft y `stage2/.claude/hooks/guard.mjs`: iguales.
`./init.sh` en esa raíz: código 0 (`[OK]    Entorno listo`).

Línea de promoción (`node scripts/draft_flow.mjs command <name>`, la ejecuta el humano en Git Bash):

```sh
mkdir -p -- '.claude/hooks' && cp -- 'specs/34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes/draft/_claude/hooks/guard.mjs.draft' '.claude/hooks/guard.mjs' && node scripts/draft_flow.mjs check '34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes'
```

### Comprobaciones en la raíz `stage2` (R23, R36, R41)

Método: arnés fuera del repositorio (`humo.mjs`): lanza el `command` real de `PreToolUse` con
`sh -c`, `CLAUDE_PROJECT_DIR=<stage2>` y el payload por stdin; no ejecuta el comando. Casos
extraídos de las tablas de los `design.md` por un script (no se versiona).

| Conjunto | Casos | Fallos |
|----------|-------|--------|
| Corpus de esta feature (`design.md` §6: K01-K107, con K91-K94 y K96-K98 de las filas «Como …»), con K100 y K101 en la rama de la feature | 85 | 0 |
| Corpus de la feature 24 (§6: G01-G22 → 0, G30-G71 → 2; 22 × 0 y 42 × 2) | 64 | 0 |
| Corpus de la feature 33 (§6.1 y §6.2: K1-K44 y B1-B90 salvo B27-B29, columna «Nuevo») | 131 | 0 |
| Filas E1-E44 del «Catálogo de copias» (leídas de `docs/enforcement.md`) | 44 | 0 |
| Casos obligatorios del guard de `docs/verification.md` (los de antes y las 9 filas nuevas de §5.2) | 28 | 0 |
| Casos obligatorios «scope de la feature» (repositorio temporal con `1_app` y `2_harness`, más 3 filas de `sort`/`git --output`) | 12 | 0 |
| Ejemplos L1-L18 | 18 | 0 |

Resultado por caso de esta feature (código obtenido): K01-K27 = 2 (K10, K16, K26 con el mensaje de
archivo de enforcement), K30-K38 = 2 (K34-K35 por el texto crudo), K40-K44 = 2, K50-K52 = 2,
K60-K64 = 2, K100 y K101 = 2 con `regla de scope`, K103 = 2, K107 = 2; K70-K77 = 0, K80-K90 = 0,
K91-K99 = 0, K102 = 0, K104-K106 = 0. Catálogo: E1-E16 = 0 y E17-E44 = 2, como su columna
«Resultado». El corpus de la 33 tiene 131 filas en sus tablas (44 K + 87 B); la cifra de 154
casos que citan `requirements.md` y `design.md` §6/§8.3 no coincide con las tablas (la 33 suma
dos veces las filas de la vuelta 2): se ejecutaron todas las filas de las tablas.

Los K100/K101 solo dan 2 en una raíz git con la rama de la feature; con el guard anterior en la
misma rama dan 0 (medido).

### Comparación diferencial previa (R24, `design.md` §8.2)

Raíz fuera del repositorio con `old/` (guard de `git merge-base origin/main HEAD` = `3727228`,
`git show`) y `new/` (el draft, `cmp` igual), mismo `harness.json`, `scripts/harness_common.mjs` y
`.claude/settings.json`; sin git, así que la regla de scope no se aplica en ninguna de las dos
(K100 y K101 dan 0 en las dos).

- Controles: `24:G30` anterior = 2, nuevo = 2; `33:B36` anterior = 2, nuevo = 2.
- Corpus: 352 casos (24: 64; 33: 131; esta feature: 85; E1-E44: 44; obligatorios: 28).
- Diferencias (anterior → nuevo): 61, todas las esperadas.
  - 0 → 2 (36): K01-K27, K30, K31, K33, K36, N01-N04, N09. Sin K100 y K101 (iguales en las dos).
  - 2 → 0 (25): K80-K89, K90-K94, K95-K98, K105, K106, N05-N08.
  - Ninguna diferencia en los casos de las features 24 y 33.
- Regresiones (anterior 2, nuevo 0) fuera de los casos con esperado 0: **0**.
- Con variantes por agente (`leader`, `implementer`, `reviewer`, `spec_author` sobre cada caso: 1408
  llamadas): 157 diferencias; las 18 variantes que pasan de 2 a 0 son de casos cuyo esperado base es
  0 (K84-K89, K105, K106 y N08 como `implementer`/`spec_author`/`reviewer`).
- Casos del corpus con nuevo ≠ esperado: solo K100 y K101 (esperado 2 con la regla de scope, que
  `old/`/`new/` no aplican); los comprueba R23 en `stage2`.

### Ejemplos de las limitaciones nuevas (R38, `design.md` §5.1.4)

Agente `leader`, `Bash`, rama de la feature, `stage2`, salvo indicación. Los esperados son los de la
tabla; ningún ejemplo de esperado 0 dio 2, así que ninguno se quitó de las viñetas.

| L | Comando | Esperado | Obtenido |
|---|---------|----------|----------|
| L1 | `uniq notas.txt README.md` | 0 | 0 |
| L2 | `less -o README.md notas.txt` | 0 | 0 |
| L3 | `git config --file README.md a.b c` | 0 | 0 |
| L4 | `git init docs/x` | 0 | 0 |
| L5 | `git clone . docs/x` | 0 | 0 |
| L6 | `git worktree add docs/x` | 0 | 0 |
| L7 | `git bundle create README.md HEAD` | 0 | 0 |
| L8 | `git checkout-index -f -a --prefix=docs/x/` | 0 | 0 |
| L9 | `git stash` | 0 | 0 |
| L10 | `git reset --hard` | 0 | 0 |
| L11 | `git restore --pathspec-from-file=lista.txt` | 0 | 0 |
| L12 | `GIT_TRACE=<raíz de stage2>/README.md git status` | 0 | 0 |
| L13 | `git grep -O'sh -c "echo x > README.md"' x` | 0 | 0 |
| L14 | `node <tmp>/x.mjs "a && git commit -m x"` (`implementer`) | 2 (K35) | 2 |
| L15 | `Set-Content <tmp>/x.txt -Value @'⏎git commit -m x⏎'@` (`reviewer`, `PowerShell`) | 2 (K38) | 2 |
| L16 | `git tag -F - <<'EOF'⏎a <b@c>⏎README.md⏎EOF` | 2 (K64) | 2 |
| L17 | `sort -to README.md notas.txt` | 2 (fail-closed) | 2 |
| L18 | `uniq notas.txt backend/src/a.js` (`implementer`) | 0 | 0 |

`Grep` de las funciones exportadas del guard (`splitSegments`, `tokenize`, `gitSubcommand`,
`findHeredocs`, `neutralizeInertText`, `isInertCommand`, `legacyProtectedTargets`,
`bashProtectedTargets`, `powershellProtectedTargets`, `bashWriteTargets`,
`powershellWriteTargets`, `decide`, `main`): solo las usa `.claude/hooks/guard.mjs`; ningún
`scripts/*.mjs`, `githooks/` ni `.github/` las importa (`guard.mjs` solo aparece en
`.claude/settings.json` y en `scripts/init.mjs`, que lo cita por nombre). Nombres y contratos
intactos.

### Sondeos propios (no forman parte del corpus)

85 casos adicionales (`X01`-`X85`: variantes de `bash -c`, `eval`, heredocs a shells, `git -C`,
subcomandos de control en PowerShell, `sort` con `--`, `-o=`, rutas absolutas, `git archive`,
`git format-patch`, asignaciones con `$(`/espacios, palabras de PowerShell fuera y dentro de literales
y heredocs de `git commit -F -` con `$(`, `| bash` o `git apply`): 0 regresiones (anterior 2, nuevo 0)
fuera de esperado 0. De mis expectativas iniciales, tres no se cumplían y las dos primeras son
correctas: `sort -o=README.md` escribe un archivo llamado `=README.md` (bloqueado por la lista de
escritura, no por ser protegido), y `Write-Output "$(iex 'x > README.md')"` da 0 con los dos guards
(comillas anidadas que `scanPowerShell` no delimita; igual que antes). La tercera, `(git commit -m x)`,
se trata abajo.

## Observaciones (fuera del alcance del spec)

- **Envoltorios y subshells.** Medido con los dos guards (Y01-Y07, ningún cambio): `timeout 5 rm
  README.md`, `timeout 5 sort -o README.md x`, `nice sort -o README.md x`, `xargs sort -o …`,
  `find … -exec sort -o …` se permiten (el guard mira solo el primer comando del segmento), y
  `(git commit -m x)` o `{ git commit -m x; }` de un agente que no es el leader también (el
  token es `(git`). Ya pasaba antes. Se añadió una frase a la viñeta «Escrituras que el guard no
  ve» de `docs/enforcement.md` y la remito al issue #59 (ver «Issues sugeridos»; corregido en la
  vuelta 2: antes decía #57).
- Con R8 un segmento de solo asignaciones deja de impedir la inercia (`PATH=. ; ls …`, `IFS=…`):
  es lo que pide el spec (A5) y solo cambia qué literales se enmascaran; queda dentro de «el guard
  es heurístico» (la capa 3 cubre lo que llegue a un commit).

## Trazabilidad

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido |
|------|-------------------------------------|--------------------|--------------------|
| R1 | Humo en `stage2` (rama de la feature): K01-K08 (`sort -o`, `-oREADME.md`, `-ro`, `--output=`, `--output 'README.md'`, `--ou=`, en tubería y en `"$(…)"`) | 2 | 2 en las ocho; sondeos con ruta al comando (`/usr/bin/sort`), `-n -o` y `FOO=1 sort -o` también 2 |
| R2 | Humo: K23 (`sort.exe /o README.md notas.txt`, `PowerShell`), K24 (`sort.exe /OUTPUT <f34>`, `reviewer`) | 2 | 2, 2 |
| R3 | Humo: K11-K17, K25, K26 (`git diff --output=`, `git log --output`, `--output 'README.md'`, `git -C . diff --output=`, `--outp=`, en Bash y PowerShell) | 2 | 2 en las nueve |
| R4 | Humo: K18-K21, K27 (`git archive -o`, `-oREADME.md`, `git format-patch -o`, `--output-directory=`, `git archive -o <f34>` en PowerShell) | 2 | 2 en las cinco |
| R5 | Humo: K09, K17, K24, K27 (`reviewer` hacia `<f34>`) y K10, K16, K26 (`implementer` hacia `.claude/hooks/guard.mjs`): 2; K76 (`leader` hacia `specs/x/history.md`) 0; K100, K101 (`implementer`, rama de la feature) 2 con `regla de scope`; K102 (`backend/docs/x.md`) 0 | Según columna «Esp.» | K09, K10, K16, K17, K24, K26, K27 = 2; K76 = 0; K100 y K101 = 2 con `regla de scope`; K102 = 0 |
| R6 | Humo: K74, K75, K77 (destino en `<tmp>`) | 0 | 0, 0, 0 |
| R7 | Humo: K70-K73 (`sort notas.txt`, `sort -k2 -t, … \| head`, `git log --oneline -3`, `git diff --output-indicator-new=+ HEAD`); sondeos `sort -- -o README.md` y `git diff HEAD -- --output=README.md` | 0 | 0 en los seis |
| R8 | Humo: K80-K82, K104 (`d=x && cp harness.json <tmp>/h.json`), K42 y K44 (la asignación no oculta la redirección real) | K80-K82 y K104: 0; K42, K44, K103: 2 | 0, 0, 0, 0; 2, 2, 2 |
| R9 | Humo: K43 (`d='a b' && git commit …`), K107 (`x=$(ls -l) && echo 'a && git commit -m x'`); sondeos `d=$(ls) && echo 'a > README.md'` y `d=a;b && …` | 2 | 2, 2 y 2, 2 |
| R10 | Humo: K80 (`d=specs/x && git commit -m "<msg>"`), K81 (`cd . && d=… && git add … && git commit -m "…$(basename $d)…"`), K82 (línea `scripts/init.mjs: y` tras el correo), K83 (asignación después); caso obligatorio de `docs/verification.md` «Commit con asignación» | 0 | 0, 0, 0, 0, 0 |
| R11 | Humo: K40 (`X='echo x > README.md'; eval "$X"`), K41 (`X='rm README.md' && $X`); sondeo `X="echo x > README.md"; bash -c "$X"` | 2 | 2, 2, 2 |
| R12 | Humo: K84 y K105 (`reviewer`, `cat > <tmp>/casos.mjs <<'HUMO_FIN'` con `&& git commit`, `; git push`, `\|\| git pull`), K85, K86, K87, K106 | 0 | 0 en las seis; con `implementer` y `spec_author` también 0 (variantes de la comparación) |
| R13 | Humo: K30 (`echo $(git commit -m x)`), K31 (`echo "$(git merge origin/main)"`), K32, K33 (`bash -c 'git push origin x'`), K36 (`cat <<EOF⏎$(git pull)⏎EOF`); sondeos X01-X06 y X10-X12 (`bash -c`, `eval`, `bash <<'EOF'`, `\| sh`, `git -C . commit`, `git --no-pager merge`, acentos graves y heredoc con `$(`) | 2 | 2 en los cinco y en los nueve sondeos |
| R14 | Humo: K34 (`cat <<'EOF' \| timeout 5 bash⏎git commit -m x⏎EOF`), K35 (`node <tmp>/x.mjs "a && git commit -m x"`), K107 | 2 | 2, 2, 2 |
| R15 | Humo: K88 (`Write-Output 'a; git commit -m x'`), K89 (here-string con `a && git push` hacia `<tmp>/x.txt`) | 0 | 0, 0 |
| R16 | Humo: K37 (`Write-Output 'x'; git commit -m x`); sondeos `iex "git commit -m x"`, `powershell -c "git push"`, `& { git commit -m x }`, `… \| ForEach-Object { git pull }`, `git commit -m x` y `Write-Output 'a'; git merge x` | 2 | 2 en K37 y en los seis sondeos |
| R17 | Humo: K38 (`Set-Content <tmp>/x.txt -Value @'⏎git commit -m x⏎'@`, `reviewer`, `PowerShell`) | 2 | 2 |
| R18 | Inspección del draft: `isInertPowerShell(textView, masked, source)` evalúa `PS_NEVER_INERT` sobre `textView` (literales sin `$(` tapados); humo K90-K94 | K90-K94 = 0 | 0 en las cinco (`cmd`, `pwsh`, `iex`, `powershell`, `Invoke-Expression` en el mensaje) |
| R19 | Humo: K90-K94 (`leader`, `PowerShell`, ``git commit -m "fix <palabra>`n`nCo-Authored-By: C <n@a.com>"``); caso obligatorio «Commit con `cmd` en el mensaje» | 0 | 0 en los seis |
| R20 | Humo: K50 (`git commit -m "fix cmd" ; cmd /c "echo x > README.md"`), K51 (`Write-Output 'x > README.md' "$(iex y)"`), K52 (`… \| iex`); sondeos `Write-Output "x cmd" > README.md` y `Write-Output 'x' \| cmd /c more` | 2 | 2 en los cinco |
| R21 | Humo: K60-K63 (redirección tras el heredoc, comando posterior, cuerpo con `$(`, `&& bash -c`), K64 (`git tag -F -`, limitación), K95; sondeos `-a -F -`, `<<EOF` sin entrecomillar sin `$(`, `-F msg.txt <<'EOF'`, `git apply - <<'EOF'`, `\| bash` | K60-K64 = 2; K95 = 0; sondeos según su esperado | K60-K64 = 2; K95 = 0; sondeos como esperado (3 × 0 y 5 × 2) |
| R22 | Humo: K95 (línea `scripts/init.mjs: y`), K96 (`README.md y`), K97 (`--file=-`), K98 (`-F-`), K99 (`git add -- … && git commit -F - <<'EOF'`); caso obligatorio «Commit desde stdin» | 0 | 0 en los cinco y en el caso obligatorio |
| R23 | Humo de los 85 casos de `design.md` §6 + 64 de la 24 + 131 de la 33 en `stage2` (rama de la feature) | Columna «Esp.»/«Esperado»/«Nuevo» de cada caso | 280 de 280 como se esperaba (0 fallos) |
| R24 | Comparación diferencial de §8.2 (ver arriba): controles `24:G30` y `33:B36`, total, diferencias, regresiones | Controles en 2 con `old/`; 0 regresiones | Controles 2 y 2; 352 casos; 61 diferencias esperadas; 0 regresiones. **Pendiente de repetirla el reviewer tras la promoción** |
| R25 | Inspección de `docs/enforcement.md`: «Permisos por agente» (viñetas de `Bash` y `PowerShell`), «Destino real de escritura vs. texto citado» («Siguen leyéndose como destino real») y «Qué escribe cada agente»; `git diff docs/enforcement.md` | Textos de `design.md` §5.1.1 | Presentes en las cuatro anclas (`sort -o\|--output`, `/o\|/output`, `git … --output`, `git archive -o`, `git format-patch -o\|--output-directory`, «`--output-indicator-new`») |
| R26 | Inspección de `docs/enforcement.md`: lista de texto inerte (consumidores), «Regla por comando» y «Regla por comando en PowerShell» | Textos de §5.1.2 | Presentes: `git commit` con `-F -`, `-F-`, `--file=-`, `--file -`; asignaciones sin espacios, `<>;&\|`, acentos graves ni `$(`; palabras de PowerShell fuera de los literales simples y de los dobles sin `$(` |
| R27 | Inspección de `docs/enforcement.md`, «Permisos por agente», viñeta «Cómo se detectan `git commit`, `git push`, `git merge` y `git pull`» (tras la de `git merge`) | Texto de §5.1.3 | Presente, línea 52 |
| R28 | Inspección de `docs/enforcement.md`, «Limitaciones conocidas»: viñetas «Escrituras que el guard no ve», «Programas que ejecutan texto en un comando inerte», «Opciones de salida de `sort`», «Subcomandos de control en un comando no inerte…» y «Asignaciones con espacios o `<>;&\|`»; tabla L1-L18 | Texto de §5.1.4 | Presentes (L1-L18 sin ningún ejemplo quitado); la primera y la segunda citan el issue #57; los envoltorios y subshells, el #59 (vuelta 2) |
| R29 | `grep -n "git commit -F -" docs/enforcement.md` | Solo en la regla de consumidores y en el ejemplo de `git tag -F -` | Una línea (1021): «`git commit -F -` cuenta como consumidor de solo texto», dentro del ejemplo de `git tag -F -`; la regla de consumidores usa «`git commit` cuando lee el mensaje… (`-F -`, …)» |
| R30 | Inspección de `docs/verification.md`, punto 3 | Título «texto citado, redirección real, copias y opciones de salida», las 9 filas de §5.2 y la fila de scope, filas de las features 24, 29 y 33 intactas | Presentes (líneas 332, 356-364, 392); `git diff` solo añade filas y cambia el título |
| R31 | Inspección de `docs/verification.md`, «Cómo ejecutarlo sin armar rutas por partes» | Pasos de §7 con las frases de `<dir>` literal y de que el arnés no ejecuta el comando; 6 KB, `cat` con heredoc entrecomillado | Presentes en los pasos 1 y 2 (líneas 397-416) y el párrafo del `reviewer` tras el paso 5 |
| R32 | **Del reviewer** (corpus completo con el método de §7 sin `Write`, archivos ≤ 6 KB) | — | Pendiente del reviewer. El caso «Texto con `&& git commit`» (K84/K105/N08) da 0 como `reviewer` |
| R33 | Inspección de `docs/protocol.md`, «Formato del mensaje» | Apartado «Comprobar el autor de un commit» de §5.3 | Presente (línea 287) |
| R34 | `git show -s --format=%B 9078fcc \| grep -m1 '^Agente: '`; control: `git log -1 --format='%(trailers:key=Agente,valueonly)' 9078fcc \| wc -c` | `Agente: humano`, código 0; el control, 1 (solo el salto de línea) | `Agente: humano`, código 0; control 1 |
| R35 | `git diff --stat -- .claude/hooks/guard.mjs` (vacío); `node scripts/draft_flow.mjs check <name>` | Guard sin tocar; `check` 1 antes de la promoción y 0 tras ella | Sin cambios; `check` 1 (`[PEND]  .claude/hooks/guard.mjs (modificado)`). **El 0 tras la promoción lo comprueban el leader y el reviewer** |
| R36 | Humo en `stage2` (rama de la feature): casos obligatorios de `docs/verification.md` («texto citado, redirección real, copias y opciones de salida», con las filas de R30), «scope de la feature» (repositorio temporal) y E1-E44 | Todos como se esperaba | 28 de 28, 12 de 12 y 44 de 44. **El reviewer repite el humo en el repositorio tras la promoción** |
| R37 | **Del reviewer** (prueba de guards con agentes reales, punto 5, tras la promoción) | — | Pendiente del reviewer |
| R38 | Tabla L1-L18 de «Ejemplos de las limitaciones nuevas» | Una fila por ejemplo con su resultado | 18 filas; todas como se esperaba |
| R39 | Esta tabla | Una fila por `R<n>` (R1-R41) | 41 filas |
| R40 | `./init.sh` en el repositorio y existencia de `specs/34-…/draft/` | 0 y, al cerrar, el draft no existe | `./init.sh` 0 ahora; el draft existe (lo borra T12 tras la promoción y el `APPROVED`). **Pendiente de T12** |
| R41 | Humo de E1-E44 en `stage2`; `md5sum` del bloque del catálogo (de `**Se permiten.**` a `#### Qué escribe cada agente`) en `HEAD` y en el árbol de trabajo; `git diff -U0 docs/enforcement.md` | Cada fila con su «Resultado»; el catálogo sin cambios | 44 de 44; mismo md5 (`9e8952b7023c82159d328d7ad8f1b4e8`) antes y después; ningún hunk dentro del catálogo |

## Tests de cobertura, remediación, forma de la cobertura

No aplican: feature `harness` sin remediación ni cambios de `coverage`.

## Acciones humanas

Ninguna: el guard no bloqueó ninguna ruta de mi lista (el draft está en `specs/*/draft/`).
Los únicos bloqueos fueron de mis propios comandos de verificación (variables sin expandir en un
destino de `cp`, `sed -i` o redirección, y `=>` en un `node -` con heredoc), que reescribí con
rutas literales y con archivos escritos con `Write`, como pide el catálogo.

## Para el humano: promoción del draft

Ejecuta en Git Bash, desde la raíz, la línea de «Draft de enforcement». Después el leader
comprueba `node scripts/draft_flow.mjs check <name>` (0) y `./init.sh`, y commitea con
`Agente: humano`; el reviewer repite el humo, la comparación diferencial y la prueba de guards
con agentes reales sobre el guard ya promovido.

## Issues sugeridos

1. **Cubrir envoltorios, subshells y grupos en el guard** (es el issue #59, creado por decisión
   del humano; el #57 recoge las demás escrituras y ejecuciones que el guard no ve).
   - Criterios de aceptación:
     - [ ] Un comando precedido por un envoltorio (`timeout`, `nice`, `nohup`, `time`, `xargs`,
       `find -exec`) se analiza como el comando que envuelve: `timeout 5 rm README.md` y
       `nice sort -o README.md x` se bloquean.
     - [ ] Un `git commit`, `push`, `merge` o `pull` dentro de `( … )` o de `{ …; }` de un agente
       que no es el leader se bloquea.
     - [ ] Sin regresiones sobre el corpus de las features 24, 33 y 34.
