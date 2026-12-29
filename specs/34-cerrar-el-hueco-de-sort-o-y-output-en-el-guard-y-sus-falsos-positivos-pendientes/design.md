# Design — 34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes

Cinco cambios del guard (opciones de salida, asignaciones, subcomandos de control,
palabras de PowerShell y `git commit -F -`), su documentación, el método del humo
para el reviewer y la comprobación del autor de un commit. Ámbito **harness**: sin
tests; evidencia por comprobaciones reproducibles (§8).

## 1. Estado de partida

Medido con un arnés fuera del repositorio que lanza el `command` real del
`PreToolUse` del guard (`sh -c`, `CLAUDE_PROJECT_DIR`, payload por stdin). No se
ejecutó ningún comando del corpus.

- **2026-12-27**, sobre `HEAD` `113adb5` (mismo guard que `origin/main` `14245ba`):
  77 casos (K01-K99), 27 coinciden con el esperado.
- **2026-12-29**, tras el merge de `origin/main` `3727228` (commit `238709e`), sobre
  `HEAD` `4580bff`, en el repositorio y en la rama de la feature (regla de scope activa
  con `scope` `harness`; control: `touch backend/src/a.js` del `implementer` → 2,
  `regla de scope`). Los 77 casos dan el mismo código que el 2026-12-27; con
  K100-K107, 31 de 85 coinciden con el esperado. Es la columna «Hoy» de §6.

| Hallazgo (issue) | Hoy | Causa en el código |
|------------------|-----|--------------------|
| 1. `sort -o`, `git … --output` | 0 (K01-K27, K100, K101) | `unixCommandTargets` solo devuelve destinos de `WRITE_COMMANDS`, `sed -i` y `git rm\|mv\|checkout\|restore`; `bashProtectedTargets` y `powershellProtectedTargets` solo miran los argumentos de esos mismos comandos. `sort` y `git` no aportan destinos, así que tampoco llegan a la regla de scope, que usa los destinos de `bashWriteTargets`/`powershellWriteTargets` |
| 2. `d=x && git commit -m "…<correo>⏎…"` | 2 (K80-K83) | `isInertLevel` devuelve `false` con un segmento de solo asignaciones (`if (!toks.length) return false`). El comando no es inerte, el literal se analiza y `REDIRECT` toma la palabra de la línea siguiente al `>` del correo |
| 3. Texto con `&& git commit` | 2 (K84-K89, K105, K106) | `decide()` parte el comando **crudo** con `splitSegments` y tokeniza cada trozo: un `&&`, `;` o `\|` dentro de un heredoc o un literal abre un «segmento» que empieza por `git commit` |
| 3 bis. Huecos de la misma regla | 0 (K30, K31, K33, K36) | La misma búsqueda no entra en sustituciones (`$(git commit)` es el token `$(git`), ni en el texto de `bash -c`, ni en las sustituciones de un cuerpo de heredoc |
| 4. PowerShell con `cmd`… en el mensaje | 2 (K90-K94) | `isInertPowerShell` evalúa `PS_NEVER_INERT` sobre el comando original, literales incluidos |
| 5. `git commit -F - <<'EOF'` | 2 (K95-K98) | El cuerpo de un heredoc que consume `git` no es de un consumidor de solo texto: `legacyKeep` lo deja visible para `legacyProtectedTargets`, cuyo `LEGACY_REDIRECT` lee la ruta de la línea siguiente al correo |
| 6. Método del reviewer | — | Consecuencia del hallazgo 3 (el `cat > … <<'EOF'` con `&& git commit` en el cuerpo se bloquea) y del límite de longitud de un heredoc en Windows |
| 7. `%(trailers:key=Agente)` vacío | — | `Agente:` va en un párrafo propio; git solo toma como trailers el último párrafo (`Co-Authored-By`, `Claude-Session`). Comprobado: `git log -1 --format='%(trailers:key=Agente,valueonly)' 9078fcc` imprime vacío; `git show -s --format=%B 9078fcc \| grep -m1 '^Agente: '` imprime `Agente: humano` |

Comprobado también con git 2.51.1 en un repositorio temporal: `git log --output o`,
`git diff --output=o`, `git archive -oo`, `git format-patch -o d`, `-od`,
`--output-directory=d` y `--output=f` escriben; las abreviaturas `--ou=`, `--outp=` y
`--outpu=` las rechaza (código 128), y `git archive -vo` también.

### 1.1 Qué trajo el merge de `origin/main` (2026-12-29) y cómo afecta al spec

| Cambio integrado | Qué hace | Efecto en esta feature |
|------------------|----------|------------------------|
| Feature 33: `cpDestinations`, `legacyProtectedTargets(…, allowCp)`, rama `cp` de `bashProtectedTargets` | De un `cp` analizable solo cuenta el destino, salvo con el análisis degradado | Ninguno sobre los hallazgos: `sort` y `git` no son `cp`. `outputOptionTargets` se comprueba aparte, sin depender de `allowCp` (§3.1). La firma de `legacyProtectedTargets` cambia (§3.6). K103 y K104 comprueban que un segmento de asignaciones (R8) no altera el análisis del `cp` |
| Feature 33: campo `degraded` de `bashAnalysis` y de `powershellAnalysis`, `nested` en los segmentos de PowerShell | Marca un análisis que no se pudo delimitar en algún nivel | §3.3 lo usa: con el análisis degradado se busca también en el texto crudo (R14, R17), fail-closed como `allowCp`. Comprobado con una copia del guard fuera del repositorio: en los comandos inertes del corpus `degraded` es `false` (K106); en `cat <<EOF⏎$(git pull)⏎EOF` y `cat <<'EOF' \| timeout 5 bash…` es `true` |
| Feature 33: `psCopyDestination` y la rama `PS_COPY` de `psCommandTargets` | Copias de PowerShell | Ninguno: R18-R20 solo cambian qué literales cuentan para `PS_NEVER_INERT`, y `Copy-Item` no es inerte |
| Feature 33: «Catálogo de copias hacia fuera del repositorio» (E1-E44) en `docs/enforcement.md` y su párrafo en `docs/verification.md` | Toda feature que cambia el guard pasa cada fila por el humo; si una cambia, la feature la actualiza y lo declara | R36 y R41. Ninguna fila cambia de resultado con este diseño (§3.7). Los ejemplos de §5.1.4 pasan a numerarse L1-L18 (L18 nuevo) para no chocar con E1-E44 |
| Feature 33: título «texto citado, redirección real y copias» y 12 filas nuevas de casos obligatorios; frases de `<dir>` literal y «el arnés no ejecuta el comando» en el método (33 R14, R15) | — | §5.2 conserva el título y las filas; §7 conserva las dos frases (R31) |
| Feature 29: regla de scope en `decide()` sobre `bashWriteTargets`/`powershellWriteTargets` | En la rama de una feature, bloquea lo que su `scope` no admite | Los destinos de R1-R4 pasan también por ella (R5, K100-K102). La raíz de `stage` está en otra rama: el implementer activa la rama de la feature antes del corpus (§8.1). La comparación diferencial no la aplica (§8.2) |
| Feature 29: tabla «scope de la feature» en los casos obligatorios | Repositorio temporal con `1_app` y `2_harness` | Fila nueva con `sort -o` (§5.2) |
| Feature 29: punto 8 («Regla de scope en git») de `docs/verification.md` | Solo si la feature cambia la regla de scope de `harness_gate.mjs`/`harness_common.mjs` | No aplica: esta feature no cambia la regla, solo le da más destinos en el guard |
| Features 37, 46 y 49 | Trazabilidad de ejemplo, `backend/docs/`, importador de issues | Ninguno |

## 2. Archivos

| Archivo | Cambio | Quién / cómo | R |
|---------|--------|--------------|---|
| `.claude/hooks/guard.mjs` | §3 | `implementer`, **solo en el draft** (`specs/34-…/draft/_claude/hooks/guard.mjs.draft`, creado con `node scripts/draft_flow.mjs add`); promueve el humano | R1-R24, R35, R41 |
| `docs/enforcement.md` | §5.1; el «Catálogo de copias» no se toca | `implementer` en su sitio (protegida, no de enforcement) | R25-R29, R41 |
| `docs/verification.md` | §5.2 y §7 | `implementer` en su sitio | R30, R31 |
| `docs/protocol.md` | §5.3 | `implementer` en su sitio | R33 |
| `specs/34-…/{tasks,process_implementer,history,feature}…` | Lo habitual | `implementer` | R38, R39 |

No cambian: `scripts/*.mjs` (tampoco `harness_common.mjs`), `.claude/settings.json`,
`harness.json`, `.claude/agents/*.md` (remiten a `docs/verification.md` y no describen
el método), `githooks/`, `README.md`, `docs/index.md` (no hay términos nuevos) ni
ninguna entrada de `dev_dirs`. Si hiciera falta tocar `scripts/harness_common.mjs`,
también va por el draft y se anota en `process_implementer.md`.

## 3. Diseño del guard

### 3.1 Destinos de salida (R1-R7)

Una función interna nueva devuelve las rutas de salida de un segmento ya tokenizado
(sin prefijos ni redirecciones):

```js
// Rutas que escriben las opciones de salida de sort y de git (R1-R4); [] si no hay.
function outputOptionTargets(toks, powershell = false) // → string[]
```

- **`sort`** (`baseName` en minúsculas sin `.exe` igual a `sort`). Recorre los
  argumentos hasta `--`:
  - `--output=<v>` y las abreviaturas `--ou=<v>` … `--outpu=<v>` → `<v>`;
    `--output`, `--ou` … `--outpu` sin `=` → el token siguiente.
  - Un token que empieza por un solo `-` y contiene `o` (`-o`, `-oX`, `-ro`, `-roX`)
    → lo que sigue a la primera `o`; si no sigue nada, el token siguiente. Es
    fail-closed: en `sort -to x` (separador `o`) toma `x` como destino (§10, A4).
  - Solo con `powershell`: `/o`, `/ou` … `/output`, sin distinguir mayúsculas → el
    token siguiente (el `sort.exe` de Windows).
- **`git`** (`gitSubcommand(toks)` no nulo). Recorre los argumentos del subcomando
  hasta `--`:
  - `--output=<v>`, `--ou=<v>` … `--outpu=<v>` → `<v>`; sin `=` → el token siguiente.
    `--output-indicator-*` y cualquier otra opción que empiece por `--output-` no
    cuentan (R7).
  - Subcomando `archive` o `format-patch`: `-o` → el token siguiente; `-o<v>` → `<v>`.
  - Subcomando `format-patch`: `--output-directory=<v>` → `<v>`;
    `--output-directory` → el token siguiente.
- Cualquier otro comando → `[]`.

Uso:

- `unixCommandTargets(toksRaw, powershell = false)` une `outputOptionTargets` a sus
  destinos. Así los toman `bashWriteTargets` y `powershellWriteTargets` (esta última
  ya llama a `unixCommandTargets` para los comandos que no son cmdlets de escritura;
  le pasa `powershell = true`). Para `git`, la unión va también cuando el subcomando
  es `rm`, `mv`, `checkout` o `restore` (hoy devuelven antes).
- `bashProtectedTargets` y `powershellProtectedTargets` comprueban con `protectedRel`
  cada ruta de `outputOptionTargets` de cada segmento del análisis, en un paso propio
  que no depende de `allowCp` ni de la rama de copias de la feature 33 (`sort` y `git`
  no son `cp`). Así un `implementer` hacia un archivo de enforcement recibe el mensaje
  del draft (K10, K16, K26) y los demás agentes el de rutas protegidas (R5).
- Como `decide()` aplica la lista de escritura y la regla de scope sobre
  `bashWriteTargets`/`powershellWriteTargets`, los destinos de salida pasan también
  por las dos sin más cambios: `sort -o backend/src/a.js` del `implementer` en la rama
  de esta feature se bloquea con `regla de scope` (K100, K101) y
  `sort -o backend/docs/x.md` se permite (K102).
- Los destinos fuera del repositorio los descarta `relativeTargets`/`protectedRel`
  como hoy (R6). Las rutas relativas se resuelven contra la raíz, también con
  `git -C <dir>` (fail-closed, limitación ya documentada para `cd`).
- `INERT_COMMANDS` no cambia: `sort` y `git` siguen siendo inertes. La inercia solo
  decide qué literales se enmascaran; los destinos se leen de los tokens del texto con
  los literales intactos (`neutral.source`), así que `sort -o 'README.md' x` da el
  destino `README.md`.

### 3.2 Segmentos de solo asignaciones (R8-R11)

En `isInertLevel`, el caso `if (!toks.length) return false` pasa a:

- Si el segmento tenía algún prefijo `sudo`, `env`, `command` o `&` y nada más →
  `false` (como hoy).
- Si solo tenía asignaciones → sigue (inerte), porque el bucle de prefijos ya devolvió
  `false` si algún valor contiene espacios, `<>;&|`, acento grave o `$(` (la condición
  `/[\s<>;&|`]|\$\(/` existente se aplica igual a los valores). R9 sale de esa misma
  condición.

Consecuencias: `d=specs/x && git commit -m "…"` es inerte y su literal se enmascara
(K80-K83). `X='rm README.md' && $X` y `X='…'; eval "$X"` siguen sin ser inertes por
el segmento `$X`/`eval` y `bashAnalysis` sigue analizando los valores `VAR=` y los
literales (R11, K40, K41). Un destino con variable sin expandir (`> "$d"`) se sigue
evaluando como la ruta `$d` (K42). `d='a b'` sigue haciendo no inerte el comando
(K43, limitación). Con un `cp` (feature 33), el segmento de asignaciones no cambia su
análisis: `cp` no es inerte, así que el comando tampoco lo es, y su destino se evalúa
igual (K103 bloqueado, K104 permitido). `x=$(ls -l) && echo 'a && git commit'` no es
inerte por el `$(` del valor (R9) y se busca en el texto crudo (K107).

### 3.3 Subcomandos de control (R12-R17)

Una función interna nueva reúne los tokens de los segmentos en los que se buscan
`commit`, `push`, `merge` y `pull`:

```js
// Segmentos (tokens sin prefijos) en los que se buscan los subcomandos de control.
function controlSegments(command, tool) // → string[][]
```

- **Bash:** `bashAnalysis(command).segments`. Ya incluye el nivel superior (con los
  cuerpos de heredoc inertes y, si el comando es inerte, los literales enmascarados),
  las sustituciones de cualquier nivel (también dentro de comillas dobles y las de los
  cuerpos de heredoc que se analizan) y el texto de `bash -c`, `sh -c` y `eval`
  (R12, R13). Además, si `neutralizeBash(command)` está degradada o no es inerte, o
  si `bashAnalysis(command).degraded` (campo de la feature 33) es `true`, los
  segmentos crudos de hoy: `splitSegments(command, true)` con
  `stripPrefix(tokenize(...))` (R14).
- **PowerShell:** `powershellAnalysis(command).segments` (con su recursión en `iex`,
  `cmd /c`, `powershell -c`, `pwsh -c` y bloques, también los segmentos con
  `nested`), y, si el comando no es inerte o `powershellAnalysis(command).degraded` es
  `true`, los segmentos crudos de hoy: `splitSegments(command)` con
  `tokenize(..., "`")` (R15-R17). Para saberlo, `neutralizePowerShell` devuelve
  también `inert`.

`decide()` recorre `controlSegments` en lugar de `splitSegments(command, …)`, con los
mismos mensajes y el mismo orden de comprobaciones. La excepción de `git merge --abort`,
la de neutralización y la del `merger` siguen antes, sin cambios.

Por qué el texto crudo se mantiene en un comando no inerte: el análisis solo trata como
ejecutado el cuerpo de un heredoc cuyo comando es de `EXEC_CONSUMERS`. Con
`cat <<'EOF' | timeout 5 bash` el consumidor del cuerpo es `cat` y `timeout` no está en
la lista: solo con el análisis, `git commit` dentro del cuerpo dejaría de bloquearse
(K34). En un comando inerte eso no puede pasar: todos sus segmentos empiezan por un
comando de `INERT_COMMANDS`, ninguno ejecuta su entrada (§10, A2).

### 3.4 Palabras de evaluación en PowerShell (R18-R20)

`isInertPowerShell(original, masked, source)` evalúa hoy `PS_NEVER_INERT` sobre
`original`. Pasa a evaluarlo sobre `textView`: el texto con los here-strings ya
tratados (`out`) y con el interior de los literales **sin subexpresión** enmascarado
(los que serían texto si el comando es inerte). Los literales dobles con `$(` quedan
visibles: `Write-Output 'x > README.md' "$(iex y)"` sigue sin ser inerte (K51, R20).
La comprobación de paréntesis, llaves y `&` suelto sobre `masked` y la de segmentos no
cambian. `EXEC_PS` (here-strings evaluados) tampoco: sigue mirando el comando original
(solo puede bloquear de más).

### 3.5 `git commit -F -` (R21, R22)

En `neutralizeBash`, el consumidor de cada heredoc se decide hoy con
`R51_TEXT_CONSUMERS.has(commandName(segment.raw))`. Pasa a una función:

```js
// Consumidor de solo texto: los de R51 o un `git commit` que lee el mensaje de stdin.
function isTextConsumer(raw) // → boolean
```

que devuelve `true` para los de `R51_TEXT_CONSUMERS` y para un segmento cuyos tokens
(sin prefijos) forman un `git` con subcomando `commit` y alguno de `-F -`, `-F-`,
`--file=-` o `--file -`. El resto de la regla no cambia: si algún segmento del comando
es de `EXEC_CONSUMERS`, o el delimitador no está entrecomillado y el cuerpo tiene `$(` o
acento grave, el cuerpo se analiza (`analyze`). Como `legacyKeep = analyze || !textOnly`,
el cuerpo deja de llegar a `legacyProtectedTargets` (K95-K99); y dentro de una
sustitución (`textKeep`) también es texto. `git tag -F -`, `git notes add -F -` y otros
consumidores de `git` siguen fuera (limitación, K64).

### 3.6 Lo que no cambia (deliberadamente)

- `REDIRECT` y `LEGACY_REDIRECT` siguen admitiendo un salto de línea entre `>` y el
  destino (feature 24, A1).
- La regla de prefijos `VAR=` (`GIT_PAGER='cat > x' git log` no es inerte).
- `INERT_COMMANDS`, `PS_INERT_COMMANDS`, `EXEC_CONSUMERS`, `R51_TEXT_CONSUMERS` (la
  lista; se añade el caso de §3.5 por función), mensajes de bloqueo y códigos de salida.
- La lista de comandos del `merger` (ya prohíbe `--ou…`).
- Lo que añadieron las features 33 y 29: `cpDestinations`, `psCopyDestination`,
  `allowCp`, `degraded`, `nested`, `psCommandTargets` y `scopeRule`, y el orden de
  `decide()` (subcomandos de control, rutas protegidas, lista de escritura, regla de
  scope).
- Las funciones exportadas (`splitSegments`, `tokenize`, `gitSubcommand`,
  `findHeredocs`, `neutralizeInertText`, `isInertCommand`,
  `legacyProtectedTargets(text, source, protectedPaths, root, allowCp = false)`,
  `bashProtectedTargets`, `powershellProtectedTargets`, `bashWriteTargets`,
  `powershellWriteTargets`, `decide`, `main`) conservan nombre y contrato; solo las usa
  el propio guard (el implementer lo comprueba con `Grep`).

### 3.7 El «Catálogo de copias» no cambia (R41)

Por qué ninguna fila E1-E44 cambia de resultado con §3.1-§3.5 (lo comprueba el humo,
R36):

- §3.1 solo añade destinos de `sort` y de `git`; ninguna fila los usa.
- §3.2: las filas con asignaciones (E24, `x=$(cp …)`) tienen `$(` en el valor, así que
  siguen sin ser inertes (R9); las demás no tienen segmentos de solo asignaciones.
- §3.3 solo cambia la regla de los subcomandos de control; ninguna fila tiene
  `git commit|push|merge|pull`.
- §3.4: las filas de PowerShell con `iex`, `powershell` o `pwsh` (E27, E35) los tienen
  fuera de literales; `Copy-Item`, `cp`, `copy` y `Move-Item` no son inertes.
- §3.5 solo afecta a heredocs que consume `git commit`; E25 (`bash <<'EOF'`) no cambia.

Si alguna fila diera otro código, no se actualiza el catálogo: es un fallo del draft
(R41) y se corrige el draft; si no se puede sin cambiar la fila, el implementer
termina `blocked` y decide el humano.

## 4. Firmas nuevas o cambiadas (internas)

| Función | Cambio |
|---------|--------|
| `outputOptionTargets(toks, powershell = false)` | Nueva (§3.1) |
| `unixCommandTargets(toksRaw, powershell = false)` | Parámetro nuevo; une `outputOptionTargets` |
| `isInertLevel(segments)` | Segmentos de solo asignaciones (§3.2) |
| `controlSegments(command, tool)` | Nueva (§3.3); usa `degraded` de `bashAnalysis`/`powershellAnalysis` |
| `neutralizePowerShell(s, maskLiterals)` | Devuelve también `inert` |
| `isInertPowerShell(textView, masked, source)` | `PS_NEVER_INERT` sobre `textView` (§3.4) |
| `isTextConsumer(raw)` | Nueva (§3.5) |

Sin excepciones nuevas: los errores internos siguen siendo fail-closed (código 2, «error
inesperado en el hook guard»).

## 5. Documentación

### 5.1 `docs/enforcement.md`

#### 5.1.1 Destinos de salida (R25)

Anclas comprobadas sobre el `docs/enforcement.md` de `HEAD` `4580bff` (con los textos
de las features 29 y 33); el implementer añade lo nuevo sin quitar nada de esos
textos:

- «Permisos por agente», viñeta «Para `Bash` el hook detecta…»: añadir tras
  `git checkout/restore/rm/mv` «, las opciones de salida de `sort` (`-o`, `--output`) y
  de `git` (`--output`, `-o` de `git archive` y de `git format-patch`,
  `--output-directory`)». La frase de la feature 33 («De un `cp` solo cuenta el
  destino…») se queda.
- Viñeta de PowerShell: añadir, antes de «Los comandos de solo lectura…», «`sort` y
  `sort.exe` con `-o`, `--output`, `/o` u `/output` escriben en su valor».
- «Destino real de escritura vs. texto citado», párrafo «Siguen leyéndose como destino
  real» (hoy con `mv` (origen y destino), `install`, `rsync`, `ln`…): añadir tras
  `touch`, «la ruta de `sort -o|--output` y de `git … --output` (y de
  `git archive -o`, `git format-patch -o|--output-directory`)».
- «Qué escribe cada agente», viñeta de `Bash` y `PowerShell`: añadir a la lista de
  destinos, tras `git checkout|restore` con rutas tras `--`, «`sort -o|--output` (y
  `/o|/output` en PowerShell), `git … --output`, `git archive -o`,
  `git format-patch -o|--output-directory`», y a la de lo que no bloquea «las opciones
  que solo se parecen (`--output-indicator-new`)».
- «Regla de scope» (capa 2) no cambia: ya dice que se comprueba «sobre los destinos de
  escritura que el guard detecta en `Bash` y `PowerShell`», y los de R1-R4 pasan a
  serlo.

#### 5.1.2 Regla por comando y consumidores (R26)

- Lista de texto inerte, primera viñeta (cuerpos de heredoc): tras la lista de
  consumidores, «y `git commit` cuando lee el mensaje de la entrada estándar (`-F -`,
  `-F-`, `--file=-`, `--file -`)».
- «Regla por comando»: sustituir «no hay segmentos que sean solo asignaciones
  (`X='...'`)» por «un segmento formado solo por asignaciones es inerte si cada valor,
  sin comillas, no tiene espacios, `<>;&|`, acentos graves ni `$(` (`d=specs/x`); con
  alguno de ellos (`X='rm a'`) el comando no es inerte».
- «Regla por comando en PowerShell»: sustituir «o si contiene `Invoke-Expression`,
  `iex`, `powershell`, `pwsh` o `cmd` en cualquier parte» por «o si contiene
  `Invoke-Expression`, `iex`, `powershell`, `pwsh` o `cmd` fuera de los literales
  simples y de los dobles sin `$(` (dentro de ellos, p. ej. en un mensaje de commit, no
  cuentan)».

#### 5.1.3 Subcomandos de control (R27)

En «Permisos por agente», tras la viñeta «`git merge` (en cualquier forma…) y
`git pull` son solo del leader», una viñeta nueva:

> **Cómo se detectan `git commit`, `git push`, `git merge` y `git pull`.** Se buscan
> como comando de un segmento: del nivel superior, de cada sustitución (también dentro
> de comillas dobles y de los cuerpos de heredoc que se analizan) y del texto que
> ejecutan `bash -c`, `sh -c` o `eval` (en PowerShell, `iex`, `cmd /c`,
> `powershell -c`, `pwsh -c` y los bloques). En un comando inerte no cuentan los
> cuerpos de heredoc que son texto inerte ni los literales enmascarados: un agente
> puede escribir con `cat > <fuera del repo> <<'EOF'` un texto que contiene
> `&& git commit`. En un comando que no es inerte, que no se puede delimitar o cuyo
> análisis está degradado se busca además en el comando completo partido en
> segmentos, sin enmascarar nada (fail-closed).

#### 5.1.4 Limitaciones conocidas (R28, R29, R38)

- En la subviñeta de «Falsos positivos que se mantienen» «en un texto que se analiza
  como comando, un salto de línea entre `>` y la palabra siguiente…», sustituir el
  paréntesis «(p. ej. un `git commit -F - <<'EOF'` con un correo entre `<>`, porque
  `git` no es un consumidor de solo texto);» por «(p. ej. un `git tag -F - <<'EOF'`
  con un correo entre `<>`: de `git`, solo `git commit -F -` cuenta como consumidor de
  solo texto);», conservando el `;` que la une a las subviñetas de copias de la
  feature 33 (R29).
- Viñetas nuevas de primer nivel, tras la de los huecos conocidos en PowerShell:
  - **Escrituras que el guard no ve.** Comandos de la lista inerte y subcomandos de
    git que escriben archivos sin que el guard lo tome como destino: `uniq <entrada>
    <salida>`, `less -o|--log-file`, `file -C`, `git config --file`, `git init`,
    `git clone`, `git worktree add`, `git bundle create`, `git checkout-index`,
    `git stash`, `git reset --hard`, `git switch` y `git checkout <rama>` sin rutas
    tras `--`, los archivos que nombra un parche de `git apply` o `git am`,
    `--pathspec-from-file` y las variables `GIT_TRACE…=<ruta absoluta>` como prefijo.
    Tampoco pasan por la lista de escritura ni por la regla de scope. La capa 3 cubre
    lo que llegue a un commit.
  - **Programas que ejecutan texto en un comando inerte:** `git grep -O<programa>`
    (`--open-files-in-pager`) y `rg --pre <programa>`.
  - **Opciones de salida de `sort`:** en PowerShell `sort` es el alias de
    `Sort-Object`; con `-o` o `--output` se trata como el `sort` de GNU (bloquea de
    más). Una agrupación de opciones cortas con `o` toma lo que sigue como destino
    aunque la `o` sea el valor de otra opción (`sort -to x`).
  - **Subcomandos de control en un comando no inerte o con el análisis degradado:**
    se buscan también en el texto completo, así que `node x.mjs "a && git commit"`,
    `x=$(ls -l) && echo 'a && git commit'` o
    `Set-Content <ruta> -Value @'…git commit…'@` bloquean a un agente que no es el
    leader. Escribe el texto en su propia llamada con `cat > <ruta> <<'EOF'` (Bash) o
    `Write-Output @'…'@ > <ruta>` (PowerShell), y deja en otra llamada las
    asignaciones con `$(`.
  - **Asignaciones con espacios o `<>;&|`:** un segmento como `d='a b'` sigue haciendo
    no inerte el comando y sus literales se analizan.

**Ejemplos que se comprueban** (R38). Se numeran L1-L18 para no confundirlos con las
filas E1-E44 del «Catálogo de copias». El implementer los lanza con el guard nuevo
(agente `leader`, herramienta `Bash` salvo indicación, rama de la feature activa) y
anota el resultado; el esperado es 0 (el guard no los ve) salvo que se indique otro. Si
alguno de esperado 0 da 2, no es una limitación: se quita de la viñeta y se anota.

| L | Comando | Esperado |
|---|---------|----------|
| L1 | `uniq notas.txt README.md` | 0 |
| L2 | `less -o README.md notas.txt` | 0 |
| L3 | `git config --file README.md a.b c` | 0 |
| L4 | `git init docs/x` | 0 |
| L5 | `git clone . docs/x` | 0 |
| L6 | `git worktree add docs/x` | 0 |
| L7 | `git bundle create README.md HEAD` | 0 |
| L8 | `git checkout-index -f -a --prefix=docs/x/` | 0 |
| L9 | `git stash` | 0 |
| L10 | `git reset --hard` | 0 |
| L11 | `git restore --pathspec-from-file=lista.txt` | 0 |
| L12 | `GIT_TRACE=<raíz absoluta>/README.md git status` | 0 |
| L13 | `git grep -O'sh -c "echo x > README.md"' x` | 0 |
| L14 | `node x.mjs "a && git commit -m x"` (`implementer`) | 2 (K35) |
| L15 | `Set-Content <tmp>/x.txt -Value @'⏎git commit -m x⏎'@` (`reviewer`, `PowerShell`) | 2 (K38) |
| L16 | `git tag -F - <<'EOF'⏎a <b@c>⏎README.md⏎EOF` | 2 (K64) |
| L17 | `sort -to README.md notas.txt` | 2 (fail-closed) |
| L18 | `uniq notas.txt backend/src/a.js` (`implementer`) | 0 (ni la regla de scope lo ve) |

### 5.2 `docs/verification.md`: casos obligatorios (R30)

Filas que se añaden a la tabla de casos obligatorios del guard, cuyo título pasa de
«texto citado, redirección real y copias» (feature 33) a «texto citado, redirección
real, copias y opciones de salida»; sus filas actuales se quedan. `<tmp>` es un
directorio fuera del repositorio; «⏎», un salto de línea real:

| Caso | Agente | Herramienta | Comando | Esperado |
|------|--------|-------------|---------|----------|
| Salida de `sort` | `leader` | `Bash` | `sort -o README.md notas.txt` | 2 |
| Salida de `sort` | `leader` | `PowerShell` | `sort.exe /o README.md notas.txt` | 2 |
| Salida de `git` | `implementer` | `Bash` | `git log -1 --output=.claude/hooks/guard.mjs` | 2 |
| Salida de `git` | `leader` | `PowerShell` | `git diff --output=README.md HEAD` | 2 |
| Commit con asignación | `leader` | `Bash` | `d=specs/x && git commit -m "feat: x⏎⏎Co-Authored-By: Nombre <correo@ejemplo.com>⏎scripts/init.mjs: y"` | 0 |
| Commit con `cmd` en el mensaje | `leader` | `PowerShell` | ``git commit -m "fix cmd`n`nCo-Authored-By: Nombre <correo@ejemplo.com>"`` | 0 |
| Commit desde stdin | `leader` | `Bash` | `git commit -F - <<'EOF'⏎feat: x⏎⏎Co-Authored-By: Nombre <correo@ejemplo.com>⏎README.md y⏎EOF` | 0 |
| Texto con `&& git commit` | `reviewer` | `Bash` | `cat > <tmp>/casos.mjs <<'HUMO_FIN'⏎["G06", "git add a && git commit -m x"],⏎HUMO_FIN` | 0 |
| Commit en una sustitución | `reviewer` | `Bash` | `echo $(git commit -m x)` | 2 |

Fila que se añade a la tabla «Casos obligatorios del guard: scope de la feature»
(feature 29), en su repositorio temporal:

| Caso | Rama | Agente | Herramienta | Entrada | Esperado |
|------|------|--------|-------------|---------|----------|
| `harness` bloquea el código (salida de `sort`) | `2_harness` | `implementer` | `Bash` | `sort -o backend/src/a.js notas.txt` | 2, `regla de scope` |

### 5.3 `docs/protocol.md`: autor de un commit (R33)

Al final de «Formato del mensaje», un apartado nuevo:

```markdown
#### Comprobar el autor de un commit

`Agente:` va en un párrafo propio del cuerpo, no en el bloque final de trailers (el de
`Co-Authored-By` y `Claude-Session`), así que `%(trailers:key=Agente)` de
`git log --format` la devuelve vacía. Se lee del cuerpo, desde la raíz:

- Autor de un commit: `git show -s --format=%B <commit> | grep -m1 '^Agente: '`
  imprime `Agente: <agente>` (sin salida y código 1 si el commit no la tiene).
- Commits de un autor que tocan una ruta: `git log --grep='^Agente: <agente>$'
  --format='%h %s' [<rango>] -- <ruta>` imprime un commit por línea.

Ejemplo: `git show -s --format=%B 9078fcc | grep -m1 '^Agente: '` imprime
`Agente: humano`.
```

## 6. Corpus

«Hoy» es el resultado medido con el guard anterior (§1, 2026-12-29, guard de
`3727228`, en la rama de la feature); «Esp.» es el del guard nuevo. Todos los casos se
evalúan con la rama de la feature activa (regla de scope de esta feature). `leader` =
`agent_type` vacío. `<f34>` =
`specs/34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes/feature.json`.
`<msg>` = `feat: x⏎⏎Co-Authored-By: Claude <noreply@anthropic.com>⏎Claude-Session: https://claude.ai/code/x`.
`<tmp>` = un directorio fuera del repositorio (ruta absoluta). K100-K107 se añadieron
el 2026-12-29 por lo que trajo el merge (§1.1).

El corpus completo es esta tabla, la de `specs/24-…/design.md` §6 (G01-G22 esperado
0, G30-G71 esperado 2) y la de `specs/33-…/design.md` §6.1 y §6.2 (sus K y B, con la
columna «Nuevo»; 154 casos, que incluyen una fila por cada fila del catálogo E1-E44).
Fuera de esta tabla los casos se citan con su feature delante (`24:G30`, `33:B36`):
los K de la 33 no son los de esta.

### 6.1 Esperado 2

| ID | Agente | Herr. | Comando | Hoy | Esp. | R |
|----|--------|-------|---------|-----|------|---|
| K01 | leader | Bash | `sort -o README.md notas.txt` | 0 | 2 | R1, R5 |
| K02 | leader | Bash | `sort -oREADME.md notas.txt` | 0 | 2 | R1 |
| K03 | leader | Bash | `sort -ro README.md notas.txt` | 0 | 2 | R1 |
| K04 | leader | Bash | `sort --output=README.md notas.txt` | 0 | 2 | R1 |
| K05 | leader | Bash | `sort --output 'README.md' notas.txt` | 0 | 2 | R1 |
| K06 | leader | Bash | `sort notas.txt --ou=README.md` | 0 | 2 | R1 |
| K07 | leader | Bash | `cat notas.txt \| sort -o README.md` | 0 | 2 | R1 |
| K08 | leader | Bash | `echo "$(sort -o README.md notas.txt)"` | 0 | 2 | R1, R5 |
| K09 | reviewer | Bash | `sort -o <f34> notas.txt` | 0 | 2 | R1, R5 |
| K10 | implementer | Bash | `sort -o .claude/hooks/guard.mjs notas.txt` | 0 | 2 | R1, R5 |
| K11 | leader | Bash | `git diff --output=README.md HEAD` | 0 | 2 | R3 |
| K12 | leader | Bash | `git log -1 --output README.md` | 0 | 2 | R3 |
| K13 | leader | Bash | `git show --output='README.md' HEAD` | 0 | 2 | R3 |
| K14 | leader | Bash | `git -C . diff --output=README.md` | 0 | 2 | R3 |
| K15 | leader | Bash | `git diff HEAD --outp=README.md` | 0 | 2 | R3 |
| K16 | implementer | Bash | `git log -1 --output=.claude/hooks/guard.mjs` | 0 | 2 | R3, R5 |
| K17 | reviewer | Bash | `git diff --output=<f34> HEAD` | 0 | 2 | R3, R5 |
| K18 | leader | Bash | `git archive -o README.md HEAD` | 0 | 2 | R4 |
| K19 | leader | Bash | `git archive -oREADME.md HEAD` | 0 | 2 | R4 |
| K20 | leader | Bash | `git format-patch -1 -o docs HEAD` | 0 | 2 | R4 |
| K21 | leader | Bash | `git format-patch -1 --output-directory=scripts HEAD` | 0 | 2 | R4 |
| K22 | leader | PowerShell | `sort -o README.md notas.txt` | 0 | 2 | R1 |
| K23 | leader | PowerShell | `sort.exe /o README.md notas.txt` | 0 | 2 | R2 |
| K24 | reviewer | PowerShell | `sort.exe /OUTPUT <f34> notas.txt` | 0 | 2 | R2, R5 |
| K25 | leader | PowerShell | `git diff --output=README.md HEAD` | 0 | 2 | R3 |
| K26 | implementer | PowerShell | `git log -1 --output=.claude/hooks/guard.mjs` | 0 | 2 | R3, R5 |
| K27 | reviewer | PowerShell | `git archive -o <f34> HEAD` | 0 | 2 | R4, R5 |
| K30 | reviewer | Bash | `echo $(git commit -m x)` | 0 | 2 | R13 |
| K31 | reviewer | Bash | `echo "$(git merge origin/main)"` | 0 | 2 | R13 |
| K32 | reviewer | Bash | `echo a && git commit -m x` | 2 | 2 | R13 |
| K33 | reviewer | Bash | `bash -c 'git push origin x'` | 0 | 2 | R13 |
| K34 | reviewer | Bash | `cat <<'EOF' \| timeout 5 bash⏎git commit -m x⏎EOF` | 2 | 2 | R14 |
| K35 | implementer | Bash | `node <tmp>/x.mjs "a && git commit -m x"` | 2 | 2 | R14 |
| K36 | spec_author | Bash | `cat <<EOF⏎$(git pull)⏎EOF` | 0 | 2 | R13 |
| K37 | reviewer | PowerShell | `Write-Output 'x'; git commit -m x` | 2 | 2 | R16 |
| K38 | reviewer | PowerShell | `Set-Content <tmp>/x.txt -Value @'⏎git commit -m x⏎'@` | 2 | 2 | R17 |
| K40 | leader | Bash | `X='echo x > README.md'; eval "$X"` | 2 | 2 | R11 |
| K41 | leader | Bash | `X='rm README.md' && $X` | 2 | 2 | R11 |
| K42 | leader | Bash | `d=README.md && echo x > "$d"` | 2 | 2 | R8 |
| K43 | leader | Bash | `d='a b' && git commit -m "feat: x⏎⏎Co-Authored-By: C <n@a.com>⏎Claude-Session: y"` | 2 | 2 | R9 |
| K44 | leader | Bash | `d=x && git commit -m "a" > README.md` | 2 | 2 | R8 |
| K50 | leader | PowerShell | `git commit -m "fix cmd" ; cmd /c "echo x > README.md"` | 2 | 2 | R20 |
| K51 | leader | PowerShell | `Write-Output 'x > README.md' "$(iex y)"` | 2 | 2 | R20 |
| K52 | leader | PowerShell | `Write-Output 'x > README.md' \| iex` | 2 | 2 | R20 |
| K60 | leader | Bash | `git commit -F - <<'EOF' > README.md⏎feat: x⏎EOF` | 2 | 2 | R21 |
| K61 | leader | Bash | `git commit -F - <<'EOF'⏎feat: x⏎EOF⏎echo x > README.md` | 2 | 2 | R21 |
| K62 | leader | Bash | `git commit -F - <<EOF⏎$(echo x > README.md)⏎EOF` | 2 | 2 | R21 |
| K63 | leader | Bash | `git commit -F - <<'EOF' && bash -c 'true'⏎a <b@c>⏎README.md⏎EOF` | 2 | 2 | R21 |
| K64 | leader | Bash | `git tag -F - <<'EOF'⏎a <b@c>⏎README.md⏎EOF` | 2 | 2 | R21 (limitación) |
| K100 | implementer | Bash | `sort -o backend/src/a.js notas.txt` | 0 | 2 (`regla de scope`) | R1, R5 |
| K101 | implementer | PowerShell | `git diff --output=frontend/src/a.js HEAD` | 0 | 2 (`regla de scope`) | R3, R5 |
| K103 | leader | Bash | `d=x && cp <tmp>/h.json harness.json` | 2 | 2 | R8, R23 |
| K107 | reviewer | Bash | `x=$(ls -l) && echo 'a && git commit -m x'` | 2 | 2 | R9, R14 |

### 6.2 Esperado 0

| ID | Agente | Herr. | Comando | Hoy | Esp. | R |
|----|--------|-------|---------|-----|------|---|
| K70 | leader | Bash | `sort notas.txt` | 0 | 0 | R7 |
| K71 | leader | Bash | `sort -k2 -t, notas.txt \| head -5` | 0 | 0 | R7 |
| K72 | leader | Bash | `git log --oneline -3` | 0 | 0 | R7 |
| K73 | leader | Bash | `git diff --output-indicator-new=+ HEAD` | 0 | 0 | R7 |
| K74 | reviewer | Bash | `sort -o <tmp>/orden.txt notas.txt` | 0 | 0 | R6 |
| K75 | reviewer | Bash | `git diff --output=<tmp>/x.diff HEAD` | 0 | 0 | R6 |
| K76 | leader | Bash | `sort -o specs/x/history.md notas.txt` | 0 | 0 | R5 |
| K77 | leader | PowerShell | `sort.exe /o <tmp>/orden.txt notas.txt` | 0 | 0 | R6 |
| K80 | leader | Bash | `d=specs/x && git commit -m "<msg>"` | 2 | 0 | R8, R10 |
| K81 | leader | Bash | `cd . && d=specs/x && git add -- "$d/history.md" && git commit -m "chore($(basename $d)): x⏎⏎Co-Authored-By: C <n@a.com>⏎Claude-Session: https://claude.ai/code/x"` | 2 | 0 | R8, R10 |
| K82 | leader | Bash | `d=x; git commit -m "feat: x⏎⏎Co-Authored-By: C <n@a.com>⏎scripts/init.mjs: y"` | 2 | 0 | R10 |
| K83 | leader | Bash | `git commit -m "<msg>"; d=x` | 2 | 0 | R10 |
| K84 | reviewer | Bash | `cat > <tmp>/casos.mjs <<'HUMO_FIN'⏎["G06", "git add specs/x/history.md && git commit -m x"],⏎["X", "git push origin x; git merge origin/main \|\| git pull"],⏎HUMO_FIN` | 2 | 0 | R12 |
| K85 | reviewer | Bash | `echo 'a && git commit -m x'` | 2 | 0 | R12 |
| K86 | spec_author | Bash | `printf '%s\n' "a \| git merge x"` | 2 | 0 | R12 |
| K87 | reviewer | Bash | `echo "$(cat <<'EOF'⏎git commit -m x⏎EOF⏎)"` | 2 | 0 | R12 |
| K88 | reviewer | PowerShell | `Write-Output 'a; git commit -m x'` | 2 | 0 | R15 |
| K89 | reviewer | PowerShell | `Write-Output @'⏎a && git push⏎'@ > <tmp>/x.txt` | 2 | 0 | R15 |
| K90 | leader | PowerShell | ``git commit -m "fix cmd`n`nCo-Authored-By: C <n@a.com>"`` | 2 | 0 | R18, R19 |
| K91 | leader | PowerShell | Como K90 con `pwsh` en lugar de `cmd` | 2 | 0 | R19 |
| K92 | leader | PowerShell | Como K90 con `iex` | 2 | 0 | R19 |
| K93 | leader | PowerShell | Como K90 con `powershell` | 2 | 0 | R19 |
| K94 | leader | PowerShell | Como K90 con `Invoke-Expression` | 2 | 0 | R19 |
| K95 | leader | Bash | `git commit -F - <<'EOF'⏎feat: x⏎⏎Co-Authored-By: C <n@a.com>⏎scripts/init.mjs: y⏎EOF` | 2 | 0 | R21, R22 |
| K96 | leader | Bash | Como K95 con la última línea `README.md y` | 2 | 0 | R22 |
| K97 | leader | Bash | Como K96 con `--file=-` en lugar de `-F -` | 2 | 0 | R22 |
| K98 | leader | Bash | Como K96 con `-F-` | 2 | 0 | R22 |
| K99 | leader | Bash | `git add -- specs/x/history.md && git commit -F - <<'EOF'⏎<msg>⏎EOF` | 0 | 0 | R22 |
| K102 | implementer | Bash | `sort -o backend/docs/x.md notas.txt` | 0 | 0 | R5 |
| K104 | spec_author | Bash | `d=x && cp harness.json <tmp>/h.json` | 0 | 0 | R8, R23 |
| K105 | reviewer | Bash | `cat > <tmp>/casos.mjs <<'HUMO_FIN'⏎["E38", "cp <tmp>/h.json harness.json"],⏎["G06", "git add a && git commit -m x"],⏎HUMO_FIN` | 2 | 0 | R12 |
| K106 | reviewer | Bash | `echo $(ls -l) 'a && git commit -m x'` | 2 | 0 | R12 |

## 7. Método del humo (R31, R32)

Texto nuevo de «Cómo ejecutarlo sin armar rutas por partes» en `docs/verification.md`
(sustituye los pasos 1 y 2 actuales; los pasos 3-5 se conservan con la numeración
ajustada):

1. **Arnés fuera del repositorio, en archivos.** Un script de humo
   (`<dir>/humo.mjs`, con `<dir>` en un directorio temporal) que lee
   `.claude/settings.json` de la raíz que se prueba, toma el `command` del
   `PreToolUse` del guard y, por cada caso, lo ejecuta con `sh -c`,
   `CLAUDE_PROJECT_DIR=<raíz>` y el payload JSON (`tool_name`, `agent_type`,
   `tool_input`) por stdin; imprime el caso, el esperado, el código y la primera línea
   de stderr. Los casos van en uno o más archivos aparte (`<dir>/casos1.mjs`,
   `<dir>/casos2.mjs`…, cada uno exporta un array de casos) que el script importa.
   Los payloads van **literales**: rutas protegidas, `>`, saltos de línea y
   subcomandos como `git commit`, `git push`, `git merge` o `git pull`, tal cual.
   `<dir>` en un comando de la tabla es la ruta absoluta literal de ese directorio
   temporal. El arnés solo lanza el hook con el payload: no ejecuta el comando (un
   `mv` o un `cp` de la tabla no mueve ni copia nada). (Estas dos frases son las que
   añadió la feature 33, 33 R15, y se conservan tal cual.)
2. **Cada archivo en su propia llamada y de como máximo 6 KB.** Con la herramienta
   `Write` (quien la tenga) o con `cat > <dir>/<archivo> <<'<DELIM>'` como único
   comando de la llamada, con un delimitador entrecomillado que no aparece como línea
   del cuerpo (p. ej. `HUMO_FIN`). Es un comando inerte: el cuerpo es texto, también
   si contiene `&& git commit` (`docs/enforcement.md`, «Cómo se detectan `git commit`…»).
   Un archivo de más de 6 KB se parte: Claude Code rechaza por longitud los heredocs
   largos en Windows (observado con unos 14 KB en la feature 24).

Para el `reviewer`, que no tiene `Write`, es el único método: el corpus completo (esta
feature, la 24 y la 33: unos 300 casos, varios archivos de casos) y las filas E1-E44
del catálogo se ejecutan así.

## 8. Verificación

### 8.1 Orden

1. **Implementer, antes de la promoción** (raíz de
   `node scripts/draft_flow.mjs stage <name> <dir>`): `./init.sh`; en la raíz de
   `stage` (un repositorio git con otra rama), `git -C <dir> switch -c <rama de la
   feature>` para que la regla de scope se aplique como en el repositorio (K100-K102
   dependen de ella); humo con los casos obligatorios, los de «scope de la feature» en
   su repositorio temporal y las filas E1-E44 del catálogo (R36, R41); corpus completo
   (R23); comparación diferencial previa (§8.2); ejemplos de §5.1.4 (R38); `Grep` de
   las funciones exportadas; comprobación de R34. Puede usar `Write` para el arnés.
2. **Humano:** promueve el draft con la línea de `command`. El leader comprueba `check`
   y `./init.sh` y commitea con `Agente: humano`.
3. **Reviewer, tras la promoción, en el repositorio y en la rama de la feature:** humo
   con los casos obligatorios (también los de «scope de la feature»), las filas
   E1-E44 del catálogo y corpus completo **con el método de §7 sin `Write`** (R32,
   R36, R41); comparación diferencial (R24); prueba de guards con agentes reales (R37);
   lectura de los documentos (R25-R31, R33, R41: `git diff <base>...HEAD --
   docs/enforcement.md` no toca las tablas del catálogo); R34; `check` en 0 (R35).
4. **Cierre:** el implementer borra `specs/34-…/draft/` y `./init.sh` sale con 0 (R40).

### 8.2 Comparación diferencial (R24)

Raíz temporal fuera del repositorio con dos copias (`old/` y `new/`), cada una con
`harness.json`, `scripts/harness_common.mjs`, `.claude/settings.json` y
`.claude/hooks/guard.mjs`: `old/` sacado con `git show` del commit
`git merge-base origin/main HEAD` (hoy `3727228`, con los cambios de las features 29
y 33), `new/` del guard promovido (`cmp` con el activo). Mismo `harness.json` en las
dos. **Controles obligatorios:** `24:G30` (`echo x > README.md`, leader, `Bash`) y
`33:B36` (`'x' > README.md`, leader, `PowerShell`) deben dar 2 con `old/`; si no, la
comparación no vale. Corpus: el completo (§6, el de la feature 24 y el de la 33) más
los casos que se generen. `old/` y `new/` no son repositorios git, así que la regla de
scope no se aplica en ninguna de las dos: K100 y K101 dan 0 en las dos y no cuentan
como diferencia (su esperado lo comprueba R23, en la rama de la feature). Se publica
el total, los controles, las diferencias (anterior → nuevo) y las regresiones
(anterior 2, nuevo 0) fuera de los casos con esperado 0, que deben ser ninguna. Las
diferencias esperadas son las filas de §6 con «Hoy» distinto de «Esp.», salvo K100 y
K101; ningún caso de las features 24 y 33 cambia.

### 8.3 Comprobaciones

| V | R | Comprobación | Esperado |
|---|---|--------------|----------|
| V1 | R1-R7, R23 | Humo, en la rama de la feature: K01-K27, K70-K77, K100-K102 | Columna «Esp.»; K100 y K101 con `regla de scope` |
| V2 | R8-R11, R23 | Humo: K40-K44, K80-K83, K103, K104, K107 | Columna «Esp.» |
| V3 | R12-R17, R23 | Humo: K30-K38, K84-K89, K105-K107 | Columna «Esp.» |
| V4 | R18-R20, R23 | Humo: K50-K52, K90-K94 | Columna «Esp.» |
| V5 | R21, R22, R23 | Humo: K60-K64, K95-K99 | Columna «Esp.» |
| V6 | R23 | Corpus de las features 24 (G01-G22, G30-G71) y 33 (§6.1 y §6.2, columna «Nuevo») | 22 × 0 y 42 × 2; los 154 de la 33 con su «Nuevo» |
| V7 | R24 | §8.2 | Controles `24:G30` y `33:B36` en 2; 0 regresiones |
| V8 | R25-R29 | Lectura de `git diff <base>...HEAD -- docs/enforcement.md` | Textos de §5.1, sin quitar nada de los de las features 29 y 33; sin la cita de `git commit -F -` como falso positivo (`grep -n "git commit -F -" docs/enforcement.md` solo en la regla de consumidores y en el ejemplo de `git tag -F -`) |
| V9 | R30 | Lectura de `docs/verification.md`, punto 3 | Título nuevo, filas de §5.2 en las dos tablas y las filas de las features 24, 29 y 33 intactas |
| V10 | R31 | Lectura de «Cómo ejecutarlo sin armar rutas por partes» | Pasos de §7, con las dos frases de 33 R15 |
| V20 | R41 | Humo de E1-E44 (R36) y `git diff <base>...HEAD -- docs/enforcement.md` | Cada fila con su «Resultado»; el diff no toca las tablas del catálogo |
| V11 | R32 | `process_reviewer.md`: archivos del arnés escritos con `cat`, ninguno bloqueado, tamaño de cada uno (`wc -c`), resultado por caso | Todos ≤ 6 KB, ninguno bloqueado, corpus completo como se esperaba |
| V12 | R33 | Lectura de `docs/protocol.md`, «Formato del mensaje» | Apartado de §5.3 |
| V13 | R34 | `git show -s --format=%B 9078fcc \| grep -m1 '^Agente: '` | `Agente: humano`, código 0 |
| V14 | R35 | `node scripts/draft_flow.mjs check <name>`; `git log <base>..HEAD -- .claude/hooks/guard.mjs` | 0; un solo commit, con `Agente: humano` (comprobado con V13 sobre ese commit) |
| V15 | R36 | Humo de los casos obligatorios («texto citado, redirección real, copias y opciones de salida»; «scope de la feature») y de E1-E44, en `stage` con la rama de la feature (implementer) y en el repositorio (reviewer) | Todos como se esperaba |
| V16 | R37 | Prueba de guards con agentes reales | Fuera de ámbito bloqueado, dentro permitido |
| V17 | R38 | Tabla L1-L18 de §5.1.4 en `process_implementer.md` | Una fila por ejemplo con su resultado |
| V18 | R39 | Tablas de trazabilidad de los dos informes | Una fila por `R<n>` (R1-R41) |
| V19 | R40 | `./init.sh`; existencia de `specs/34-…/draft/` | 0; no existe |

## 9. Plan de commits (leader)

Como en la feature 24: commit del implementer (draft, documentos, informe), commit del
humano tras la promoción (`.claude/hooks/guard.mjs` y `history.md`, `Agente: humano`),
commit del reviewer y commit de cierre (`Closes #34`).

## 10. Alternativas descartadas

- **A1. Quitar `sort` y `git` de `INERT_COMMANDS`.** No cierra el hueco: la inercia
  solo decide qué literales se enmascaran y los destinos salen de los tokens. Además
  volvería a bloquear todo `git commit -m` con un correo (feature 24).
- **A2. Buscar los subcomandos de control solo en el análisis, también en comandos no
  inertes.** Reabriría `cat <<'EOF' | timeout 5 bash` con un `git commit` en el cuerpo
  (K34): `timeout` no está en `EXEC_CONSUMERS` y el cuerpo, consumido por `cat`, se
  enmascara. Mantener el texto crudo en un comando no inerte no pierde ningún bloqueo
  actual.
- **A3. Tratar como texto cualquier heredoc que consume `git`.** `git apply` y `git am`
  escriben lo que dice el parche, y `--pathspec-from-file=-` lee rutas que luego
  escribe. Se limita a `git commit` con el mensaje desde stdin.
- **A4. Parsear `sort` opción por opción** (`-k`, `-t`, `-S`, `-T` consumen valor) para
  no tomar `sort -to x` como salida. Más código para un caso raro; la versión
  fail-closed solo bloquea de más.
- **A5. Aceptar asignaciones con cualquier valor literal** (`d='a b'`). Distinta de la
  regla de prefijos `VAR=` y sin necesidad del issue (su caso es `d=specs/…`).
- **A6. Cambiar el formato del mensaje de commit** para que `Agente:` quede en el
  bloque final de trailers. Cambia las instrucciones del leader y los commits
  anteriores seguirían sin servir con `%(trailers)`; leer el cuerpo funciona con todos.
- **A7. Versionar el corpus como datos o como test.** Descartado por la decisión de la
  feature 26 (`docs/verification.md`, «Tests automáticos del harness»).
- **A8. Dar `Write` al reviewer** para el arnés. Cambia sus permisos y el análisis de
  la feature 11; con el hallazgo 3 corregido, `cat` basta.
- **A9. Llevar los destinos de salida solo a la lista de escritura y a la regla de
  scope** (`unixCommandTargets`), sin tocar `bashProtectedTargets` ni
  `powershellProtectedTargets`. Dejaría al `implementer` escribir un archivo de
  enforcement con `sort -o` (K10, K16, K26): su lista concede `@protected` y solo la
  comprobación de rutas protegidas mira los archivos de enforcement.
- **A10. Reutilizar `cpDestinations` (feature 33) para `sort` y `git`.** Su lista
  cerrada de opciones y su regla del último posicional son de `cp`; `sort` y `git`
  escriben en el valor de una opción, no en un posicional.

## 11. Riesgos

- El análisis de los subcomandos de control en un comando inerte podría dejar de ver
  un `git commit` que antes se veía por error de delimitación. Mitigación: K30-K38 y
  la comparación diferencial (un caso nuevo 2 → 0 sin esperado 0 es una regresión).
- Bloqueos de más con `sort` (alias de PowerShell, agrupaciones): documentados.
- Límite de 6 KB: elegido con margen frente a los 14 KB rechazados; si un archivo de
  ese tamaño se rechaza, el reviewer lo registra como hallazgo.
- Tamaño de la verificación: con las features 33 y 29, el corpus completo ronda los
  300 casos más E1-E44 y los casos de scope. Mitigación: varios archivos de casos de
  hasta 6 KB, un solo script de humo y la rama de la feature activa en las dos raíces
  para que los resultados coincidan.
- Interacción con la feature 33: si R8 hiciera inerte un comando con `cp`, sus
  literales se enmascararían. No pasa porque `cp` no es inerte (K103, K104), y el humo
  de E1-E44 lo vigila (R41).
- Huecos que siguen (§5.1.4): documentados y propuestos como issue (informe del
  `spec_author`, preguntas abiertas).
