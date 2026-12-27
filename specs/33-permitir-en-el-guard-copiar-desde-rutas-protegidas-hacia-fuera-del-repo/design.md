# Design — 33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo

> Feature `harness`. Cambia la comprobación de rutas protegidas del guard para `cp`
> en `Bash` y para `Copy-Item`/`cp`/`copy`/`cpi` en `PowerShell` (Q2, pedido de
> cambio del humano del 2026-12-27), los destinos de escritura de la copia de
> `PowerShell` en la lista por agente, y su documentación.
> `docs/architecture.md`, «Qué NO hacer», pide documentar la razón de debilitar una
> capa de enforcement: está en §4.

## 1. Estado de partida: reproducción del bloqueo

El issue pide empezar por reproducir el bloqueo, porque el comando exacto no quedó
registrado. Lo reproduje el 2026-12-27 sobre la rama en `7780104` (guard de
`origin/main` `14245ba`), con dos métodos. Los casos de `PowerShell` (P17-P23) los
medí el mismo día, en el pedido de cambio, sobre `7acb017` (mismo guard).

### 1.1 Bloqueo real

Como `spec_author`, con la herramienta `Bash`, primero
`mkdir -p "<scratchpad>/repro33"` (permitido) y luego:

```bash
cp -r scripts harness.json "<scratchpad>/repro33/"
```

`<scratchpad>` es la carpeta temporal de la sesión
(`C:/Users/<usuario>/AppData/Local/Temp/claude/s/<sesión>/scratchpad`), fuera del
repositorio. Resultado:

```text
PreToolUse:Bash hook error: [command hook 1]: [harness] Bloqueado: el comando modifica rutas protegidas (harness.json, scripts) y solo el implementer puede hacerlo (agente actual: `spec_author`).
```

Es el caso del issue (copia de `scripts/` y `harness.json` a una carpeta temporal
para probar `draft_flow.mjs check` fuera del repositorio). No intenté ningún rodeo.

### 1.2 Arnés con el `command` real del hook

Un script Node en la carpeta temporal (escrito con `Write`, ejecutado con
`node <arnés> <raíz>` en otra llamada; método de `docs/verification.md`, punto 3)
lee `.claude/settings.json`, toma el `command` del `PreToolUse` del guard y lo lanza
con `sh -c`, `CLAUDE_PROJECT_DIR=<raíz>` y el payload por stdin. `<dir>` es la ruta
absoluta literal de la carpeta temporal. `leader` es `agent_type` vacío.

| # | Agente | Herramienta | Comando | Código | Primera línea de stderr |
|---|--------|-------------|---------|--------|-------------------------|
| P1 | `spec_author` | `Bash` | `cp -r scripts harness.json <dir>/` | 2 | `… modifica rutas protegidas (harness.json, scripts) …` |
| P2 | `spec_author` | `Bash` | `cp harness.json <dir>/h.json` | 2 | `… (harness.json) …` |
| P3 | `reviewer` | `Bash` | `cp -r scripts <dir>/s` | 2 | `… (scripts) …` |
| P4 | `leader` | `Bash` | `cp -- harness.json <dir>/h.json` | 2 | `… (harness.json) …` |
| P5 | `leader` | `Bash` | `cp -t <dir> harness.json` | 2 | `… (harness.json) …` |
| P6 | `leader` | `Bash` | `cp <dir>/h.json harness.json` | 2 | `… (harness.json) …` |
| P7 | `leader` | `Bash` | `cp <dir>/h.json scripts/` | 2 | `… (scripts) …` |
| P8 | `leader` | `Bash` | `mv harness.json <dir>/h.json` | 2 | `… (harness.json) …` |
| P9 | `leader` | `Bash` | `cp -l harness.json <dir>/hl.json` | 2 | `… (harness.json) …` |
| P10 | `leader` | `Bash` | `cp -s harness.json <dir>/hs.json` | 2 | `… (harness.json) …` |
| P11 | `leader` | `Bash` | `cp harness.json progress/h.json` | 2 | `… (harness.json) …` |
| P12 | `implementer` | `Bash` | `cp scripts/harness_common.mjs <dir>/c.mjs` | 2 | `` `scripts/harness_common.mjs` es un archivo de enforcement … `` |
| P13 | `implementer` | `Bash` | `cp <dir>/c.mjs scripts/harness_common.mjs` | 2 | `` `scripts/harness_common.mjs` es un archivo de enforcement … `` |
| P14 | `implementer` | `Bash` | `cp docs/specs.md <dir>/s.md` | 0 | — |
| P15 | `leader` | `PowerShell` | `Copy-Item harness.json <dir>/h.json` | 2 | `… (harness.json) …` |
| P16 | `leader` | `PowerShell` | `cp harness.json <dir>/h.json` | 2 | `… (harness.json) …` |
| P17 | `spec_author` | `PowerShell` | `Copy-Item -Path harness.json -Destination <dir>/h.json` | 2 | `… (harness.json) …` |
| P18 | `implementer` | `PowerShell` | `Copy-Item scripts/harness_common.mjs <dir>/c.mjs` | 2 | `` `scripts/harness_common.mjs` es un archivo de enforcement … `` |
| P19 | `leader` | `PowerShell` | `Copy-Item harness.json progress/h.json` | 2 | `… (harness.json) …` |
| P20 | `leader` | `PowerShell` | `Copy-Item <dir>/h.json harness.json` | 2 | `… (harness.json) …` |
| P21 | `leader` | `PowerShell` | `Move-Item harness.json <dir>/h.json` | 2 | `… (harness.json) …` |
| P22 | `implementer` | `PowerShell` | `Copy-Item <dir>/c.mjs scripts/harness_common.mjs` | 2 | `` `scripts/harness_common.mjs` es un archivo de enforcement … `` |
| P23 | `leader` | `PowerShell` | `Copy-Item -Path <dir>/h.json -Destination progress/h.json` | 0 | — |

P1-P5, P11 y P12 son el falso positivo del issue en `Bash` (P11 dentro del
repositorio, Q1); P15-P19, el mismo en `PowerShell` (Q2: entra en la feature).
P6, P7, P13, P20, P22 (C2), P8, P21 (C3) y P9/P10 (enlaces, §3.2) son bloqueos
correctos. P14 se permite porque `docs/` no es de enforcement; P23, porque el origen
está fuera del repositorio y `progress/` está en la lista del `leader`.

### 1.3 Causa

- `bashProtectedTargets` (`.claude/hooks/guard.mjs`): para cada segmento cuyo
  comando está en `WRITE_COMMANDS` (`cp` incluido), cuenta como candidato **cada
  argumento** (`for (const arg of args)`), también los orígenes.
- `legacyProtectedTargets` (port de `guard.py` de `f103d8b`): hace lo mismo, y su
  resultado se une siempre al del análisis actual. Aunque se corrigiera solo uno,
  el otro seguiría bloqueando.
- La lista de escritura por agente (`bashWriteTargets` → `unixCommandTargets`) ya
  toma solo el destino de `cp` (feature 3, R67): por eso P11 llega a la
  comprobación de la lista solo si pasa la de rutas protegidas.
- En `PowerShell`, `powershellProtectedTargets` tiene el mismo patrón: cuenta cada
  argumento de un cmdlet de `PS_WRITE_COMMANDS` (con `psArgCandidates`), también el
  origen de `Copy-Item`. No hay algoritmo del guard original para `PowerShell`.
- Además, la lista de escritura de `PowerShell` (`powershellWriteTargets` →
  `psCommandTargets`) cuenta como destino el valor de `-Path`/`-LiteralPath` de un
  `Copy-Item`. Medido el 2026-12-27 importando `powershellWriteTargets` del guard
  desde un script fuera del repositorio:
  `Copy-Item -Path harness.json -Destination <dir>/h.json` → `["harness.json"]`;
  `Copy-Item -Path harness.json -Destination progress/h.json` →
  `["harness.json","progress/h.json"]`; `Copy-Item harness.json <dir>/h.json` → `[]`.
  Sin corregirlo, aunque se relajara la comprobación de rutas protegidas, la forma
  con `-Path` seguiría bloqueada por la lista (P17 al `spec_author`; al `implementer`,
  `Copy-Item -Path .claude/hooks/guard.mjs -Destination <su ruta de draft>`).

## 2. Archivos

| Archivo | Cambio | Cómo | R |
|---------|--------|------|---|
| `.claude/hooks/guard.mjs` | Destino de la copia en la comprobación de rutas protegidas de `Bash` (§3.1-§3.3) y de `PowerShell` (§3.5), y destino de la copia en la lista de escritura de `PowerShell` (§3.6) | Draft: `specs/33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo/draft/_claude/hooks/guard.mjs.draft` | R2-R13, R20, R28-R37 |
| `docs/enforcement.md` | §5.1 | En su sitio (`implementer`; `docs/` es protegida, no de enforcement) | R16-R19, R38 |
| `docs/verification.md` | §5.2 | En su sitio | R14, R15 |
| `specs/33-…/process_implementer.md` | Reproducción, draft, humo, trazabilidad | `implementer` | R1, R21, R25 |

No cambian: `scripts/harness_common.mjs` (`relativeToRoot`, `isProtected`,
`agentAllows`), `harness.json`, `.claude/settings.json`, los mensajes de bloqueo ni
`docs/index.md` (no hay términos nuevos del harness).

## 3. Diseño del guard

### 3.1 Dónde (`Bash`)

Solo la comprobación de rutas protegidas de `Bash`, en sus dos análisis:

1. **Análisis actual** (`bashProtectedTargets`, bucle sobre `analysis.segments`):
   si el segmento es un `cp` y el comando no está degradado, los candidatos son los
   que devuelve `cpDestinations(toks)`; si devuelve `null`, todos los argumentos
   (como hoy).
2. **Algoritmo del guard original** (`legacyProtectedTargets`, bucle de
   segmentos): la misma regla, con un parámetro nuevo `allowCp` (booleano, por
   defecto `false`, para que una llamada sin él se comporte como el port literal).
   `bashProtectedTargets` lo pasa como `!analysis.degraded`. Para el `cp`, los
   tokens del segmento se obtienen con `tokenizeDetailed` (como en `segmentTokens`),
   para que un operador de redirección entre comillas no se descarte.

Como `analysis.segments` incluye los segmentos de sustituciones, de `bash -c`/`sh -c`
y de `eval` (recursión de `bashAnalysis`), la regla se aplica en todos los niveles.
Los candidatos de `execBodies` (heredoc dirigido a un intérprete) no cambian. Los de
`psScripts` (texto que evalúan `cmd`, `powershell` o `pwsh`) se analizan con
`powershellProtectedTargets(…, evaluated = true)`, donde la regla de §3.5 no se
aplica (R35).

### 3.2 `cp` analizable y su destino

```js
/**
 * Destinos de un `cp` (tokens tras `stripPrefix`, con `opQuoted`) para la comprobación
 * de rutas protegidas; `null` si no es un `cp` analizable (se cuentan todos sus argumentos).
 */
function cpDestinations(toks) { … }
```

1. `toks[0]` tiene nombre base `cp` (`baseName`); si no, `null`.
2. Quita las redirecciones con `dropRedirections(toks)` (respeta `opQuoted`).
3. Si algún argumento contiene `*`, `?`, `[`, `{`, `}`, `$` o un acento grave, o
   empieza por `~`, `null` (expansiones que el guard no resuelve; también en valores
   de opciones). Un `~` en medio de una ruta no se expande y se admite (nombres
   cortos de Windows como `ROGAR~1`).
4. Recorre los argumentos. Tras un `--` todo es posicional. Antes:
   - **Cortas sin valor**, solas o agrupadas (`-r`, `-rf`, `-av`): cada letra en
     `a b d f H i L n P p R r T u v x`. Un grupo con otra letra (incluidas `l`, `s`,
     `t`, `S`), `null`.
   - **Cortas con valor**, solo como token propio seguido del valor: `-t <dir>`,
     `-S <sufijo>`. `-t<dir>` o `-S.bak` pegados, `null`.
   - **Largas sin valor:** `--archive`, `--backup`, `--dereference`, `--force`,
     `--interactive`, `--no-clobber`, `--no-dereference`, `--no-target-directory`,
     `--one-file-system`, `--parents`, `--preserve`, `--recursive`, `--reflink`,
     `--remove-destination`, `--strip-trailing-slashes`, `--update`, `--verbose`.
   - **Largas con `=`:** `--backup=`, `--no-preserve=`, `--preserve=`, `--reflink=`,
     `--sparse=`, `--suffix=`, `--target-directory=`, `--update=`.
   - **Largas con el valor en el token siguiente:** `--suffix <sufijo>`,
     `--target-directory <dir>`.
   - Cualquier otra opción (abreviaturas como `--li` o `--target=`, `--link`,
     `--symbolic-link`, `--attributes-only`, `-Z`…), `null`.
   - Un argumento `-` solo es posicional.
5. Si hay más de un `-t`/`--target-directory`, `null`. Con uno: hace falta al menos
   un posicional y el destino es su valor. Sin él: hacen falta al menos dos
   posicionales y el destino es el último. Si no, `null`.
6. Devuelve `[destino]`.

Las opciones se reconocen en cualquier posición antes de `--` (GNU `cp` las permuta:
`cp harness.json <dir>/x -t scripts` copia a `scripts/`, y su destino es `scripts`).

**Por qué se excluyen `-l` y `-s`.** Con ellas `cp` crea un enlace duro o simbólico
al origen: escribir después en el destino (fuera del repositorio) escribiría en la
ruta protegida. Con cualquier opción desconocida o abreviada el destino podría ser
otro: por eso la lista es cerrada y todo lo demás vuelve al comportamiento de partida
(fail-closed, R8). La lista la aceptó el humano (Q3).

### 3.3 Análisis degradado (R9)

`bashAnalysis` devuelve además `degraded`: `true` si `neutralizeBash` devolvió
`degraded` en ese nivel, si es el nivel de recursión 4 (que hoy ya se analiza sin
enmascarar) o si lo está alguno de sus análisis internos. Con `degraded`,
`bashProtectedTargets` no usa `cpDestinations` en ningún segmento y pasa
`allowCp = false` al algoritmo original. Así R57 de la feature 3 («bloquear lo que hoy
se bloquea» con comillas sin cerrar o heredoc sin terminador) sigue cumpliéndose.

### 3.4 Lo que no cambia (deliberadamente)

- `mv`, `install`, `rsync`, `ln` y los demás comandos de `WRITE_COMMANDS` en `Bash`:
  todos sus argumentos siguen siendo candidatos (R10, R11, R13). `mv` borra el
  origen; `rsync` puede borrarlo (`--remove-source-files`); `ln` enlaza.
- En `PowerShell`, `Move-Item`/`mv`/`move`/`mi` y los demás cmdlets de
  `PS_WRITE_COMMANDS`: todos sus argumentos siguen siendo candidatos (R36, R37).
- La lista de escritura de `Bash` (`bashWriteTargets`): ya usa solo el destino de
  `cp` (R5 se apoya en ella).
- La resolución de rutas (`relativeToRoot`): un destino con variable sin expandir no
  es analizable (§3.2, paso 3; §3.5.2, paso 3) y se bloquea como hoy.
- Los mensajes de bloqueo y las excepciones: no se añaden.

### 3.5 Copia de `PowerShell` (Q2)

#### 3.5.1 Dónde

Solo la comprobación de rutas protegidas de `PowerShell`
(`powershellProtectedTargets`), y solo en los segmentos del **nivel superior** de un
comando de la herramienta `PowerShell`:

1. `powershellAnalysis` marca cada segmento con `nested`: `false` en los de su propio
   nivel; `true` en los que añade desde un análisis interno (bloques `{ … }`, `iex`,
   `Invoke-Expression`, `powershell -c`, `pwsh -c`, `cmd /c`).
2. `powershellAnalysis` devuelve además `degraded`: `true` si `neutralizePowerShell`
   devolvió `degraded` (here-string sin cierre), si `scanPowerShell` del texto de ese
   nivel devuelve `null` (comilla sin cerrar, comillas tipográficas, `<# #>`, `--%`,
   comentario `#` con comillas, `$(` dentro de comillas dobles que no es simple), si
   es el nivel 4 o si lo está alguno de sus análisis internos.
3. En el bucle de segmentos de `powershellProtectedTargets`, si `evaluated` es
   `false`, `analysis.degraded` es `false` y el segmento no es `nested`, los
   candidatos de una copia de PowerShell son los que devuelve
   `psCopyDestination(segment)`; si devuelve `null`, todos los argumentos (como hoy).
   En cualquier otro caso, todos los argumentos (R35).

Así, una copia en texto evaluado o en un bloque (`iex '…'`, `& { … }`,
`pwsh -c '…'` desde `Bash`) se sigue bloqueando por su origen: fail-closed. Las
redirecciones y los métodos .NET (`PS_DOTNET_WRITE`) de ese segmento se siguen
evaluando como hoy.

#### 3.5.2 Copia analizable de PowerShell y su destino

```js
/**
 * Destino de una copia de PowerShell (`{ text, toks }` de un segmento del nivel superior)
 * para la comprobación de rutas protegidas; `null` si no es una copia analizable de
 * PowerShell (se cuentan todos sus argumentos).
 */
function psCopyDestination(segment) { … }
```

1. `toks[0]`, en minúsculas, es exactamente `copy-item`, `cp`, `copy` o `cpi`
   (sin ruta, sin `.exe`, sin prefijo de módulo como
   `Microsoft.PowerShell.Management\`) y es también el primer token del segmento sin
   quitar prefijos (`segmentTokens` quita `&`, `VAR=`, `sudo`, `env` y `command`: con
   cualquiera de ellos delante, `null`); si no, `null`.
2. Si el texto del segmento (`segment.text`, literales intactos) contiene `$`, `*`,
   `?`, `[`, `]`, `{`, `}`, `(`, `)`, `@`, `,`, `&`, `#`, `<`, `>`, un acento grave,
   `''` o `""`, o una comilla seguida de `-` (`'-…`, `"-…`: un parámetro entre
   comillas es un argumento posicional para PowerShell), `null`. Si algún argumento
   empieza por `~`, `null`. Un `~` en medio de una ruta se admite (`ROGAR~1`).
3. Recorre `toks.slice(1)`. Un token que empieza por `-` es un parámetro; su nombre
   (sin `-`, sin `:valor`, sin distinguir mayúsculas) debe ser **exactamente** uno de
   la lista cerrada; si no, `null` (abreviaturas como `-r`, `-Dest`; `-Filter`,
   `-Include`, `-Exclude`, `-ErrorAction`, `-Credential`, `-ToSession`,
   `-FromSession`, `-Confirm`, `--`…):
   - **Con valor** (en el token siguiente, o pegado con `:` y no vacío):
     `-Path`, `-LiteralPath`, `-PSPath`, `-LP` (grupo origen) y `-Destination`.
     Sin valor, `null`.
   - **Interruptores** (sin `:`): `-Recurse`, `-Force`, `-Container`, `-PassThru`,
     `-Verbose`, `-WhatIf`.
   - Un token que no empieza por `-` es posicional.
4. Sea `s` el número de parámetros del grupo origen, `d` el de `-Destination` y `n` el
   de posicionales. Debe cumplirse `s ≤ 1`, `d ≤ 1` y `s + d + n = 2` (exactamente un
   origen y un destino); si no, `null` (sin destino, como `Copy-Item harness.json`, o
   con tres posicionales).
5. El destino es el valor de `-Destination` si `d = 1`; si no, el último posicional
   (PowerShell asigna el primer posicional libre a `-Path`, posición 0, y el
   siguiente a `-Destination`, posición 1; con `-Path` por nombre, el único
   posicional va a `-Destination`).
6. Devuelve `[destino]`.

**Por qué tan cerrada.** PowerShell admite abreviaturas de parámetros, `:valor`,
splatting (`@p`), subexpresiones, arrays con `,`, comodines en `-Path` y escapes con
acento grave: cualquiera de ellos puede cambiar qué parámetro recibe cada valor.
Todo lo que no está en la lista vuelve al comportamiento de partida (fail-closed,
R34), con el mismo criterio que la lista de `cp` (Q3).

**Supuesto: `cp` y `copy` son alias de `Copy-Item`.** Lo son en Windows, donde
Claude Code ofrece la herramienta `PowerShell`. En `pwsh` fuera de Windows `cp` es el
`cp` nativo: con la lista cerrada, sus parámetros (`-Recurse`, `-Force`,
`-Destination`, `-Container`…) no son opciones válidas de GNU `cp` y el comando falla;
`-Path` y `-LiteralPath` serían `-P -a -t h` y `-L -i -t eralPath`, con destino `h`
o `eralPath` en la carpeta actual. Ninguno escribe en una ruta protegida. Se
documenta (R19, §7).

#### 3.5.3 Ejemplos

| Comando | Destino | Resultado |
|---------|---------|-----------|
| `Copy-Item harness.json <dir>/h.json` | `<dir>/h.json` | Candidato fuera del repositorio |
| `Copy-Item -Path harness.json -Destination <dir>/h.json` | `<dir>/h.json` | Ídem |
| `Copy-Item -Destination <dir>/h.json harness.json` | `<dir>/h.json` | Ídem |
| `Copy-Item -Path harness.json <dir>/h.json` | `<dir>/h.json` | Ídem |
| `Copy-Item -LiteralPath harness.json -Destination:<dir>/h.json` | `<dir>/h.json` | Ídem |
| `Copy-Item -Destination scripts <dir>/h.json` | `scripts` | Bloqueado (R32) |
| `cp -r scripts <dir>/s` | — (`-r` abreviado) | `null`: todos los argumentos (R34) |
| `Copy-Item harness.json,README.md <dir>` | — (`,`) | `null` (R34) |
| `Copy-Item harness.json` | — (sin destino) | `null` (R34) |

### 3.6 Lista de escritura de la copia de `PowerShell` (R31)

En `psCommandTargets`, rama `PS_COPY`: si la copia tiene destino, devuelve **solo**
ese destino:

- el valor (o valores separados por `,`) de `-Destination`, si lo hay;
- si no, y hay `-Path`/`-LiteralPath`/`-PSPath`/`-LP` por nombre, el primer
  posicional;
- si no, el segundo posicional.

Si no tiene destino (p. ej. `Copy-Item -Path a`), devuelve lo de hoy
(`[...named, ...split(positional.slice(1, 2))]`). Se aplica en todos los niveles
(también en `psScripts` desde `Bash`), igual que la lista de `Bash` ya toma solo el
destino de `cp` en todos los niveles. No cambia la rama `PS_MOVE` (`Move-Item` sigue
contando origen y destino) ni las demás.

Efecto: `Copy-Item -Path harness.json -Destination <dir>/h.json` no tiene destinos
de escritura dentro del repositorio; `Copy-Item -Path harness.json -Destination progress/h.json`
tiene solo `progress/h.json` (permitido al `leader`, R30);
`Copy-Item -Path <dir>/x -Destination progress/x.md` sigue bloqueado al
`spec_author` por la lista.

## 4. Por qué se puede relajar

- Una copia no modifica sus orígenes: `cp` salvo con `-l`/`-s` (excluidas);
  `Copy-Item` nunca (sin `-ToSession`/`-FromSession`, excluidos). Contar el origen
  como destino es un falso positivo, no una protección: la ruta protegida queda igual.
- El destino se sigue comprobando con las mismas reglas: si es una ruta protegida (o
  de enforcement, para el `implementer`), se bloquea (R6, R7, R32, R33). Dentro del
  repositorio, además, decide la lista de escritura (R5, R30).
- Todo lo que no se puede analizar con seguridad vuelve al comportamiento de partida
  (R8, R9, R34, R35).
- `mv` y `Move-Item` no cambian: modifican el origen (R10, R11, R36, R37).
- La capa 3 (pre-commit y CI) no cambia: un cambio en una ruta protegida sigue
  necesitando una feature.
- Es el uso que necesita el harness: probar archivos protegidos en una copia fuera
  del repositorio (issue #24, y el #32 para el reviewer). `draft_flow.mjs stage` solo
  cubre la promoción de un draft.

## 5. Documentación

### 5.1 `docs/enforcement.md`

**«Permisos por agente», viñeta de `Bash` (R18).** Texto actual:

> Para `Bash` el hook detecta redirecciones (`>`, `>>`), comandos de escritura (`rm`,
> `mv`, `cp`, `tee`, `sed -i`, `touch`, …), `git checkout/restore/rm/mv` y scripts
> inline (`python -c`, `node -e`) que mencionan rutas protegidas.

Texto nuevo (añade una frase tras esa):

> De un `cp` solo cuenta el destino: copiar una ruta protegida fuera del repositorio
> se permite (ver «Destino real de escritura vs. texto citado»).

**«Permisos por agente», viñeta de `PowerShell` (R18).** Tras «…con una ruta
protegida como argumento, redirecciones `>`/`>>` y métodos .NET
(`[System.IO.File]::WriteAllText|AppendAllText|Delete|Copy|Move`).», añadir:

> De un `Copy-Item` (`cp`, `copy`, `cpi`) analizable solo cuenta el destino: copiar
> una ruta protegida fuera del repositorio se permite (ver «Copias con `Copy-Item` en
> PowerShell»); `Move-Item` cuenta origen y destino.

**«Destino real de escritura vs. texto citado» (R16, R38).** Sustituir el párrafo que
empieza por «Siguen leyéndose como destino real» por:

> Siguen leyéndose como destino real: las redirecciones `>`/`>>` fuera de comillas y
> de cuerpos, y los argumentos de `tee`, `mv` (origen y destino), `install`, `rsync`,
> `ln`, `sed -i`, `rm`, `touch`, etc. (también si la ruta va entre comillas:
> `rm "scripts/x"`). Un argumento entre comillas o escapado que empieza por `<` o `>`
> es un argumento, no una redirección: en `rm '<' specs/x/feature.json` se evalúan los
> dos destinos.
>
> **Copias con `cp`.** De un `cp` solo cuenta como destino real el valor de
> `-t`/`--target-directory` o, sin él, el último argumento posicional; los orígenes
> solo se leen. Así `cp -r scripts harness.json /fuera/` se permite y
> `cp a "scripts/x"` o `cp -t scripts /fuera/a` se bloquean. Solo vale para un `cp`
> analizable: opciones de esta lista (cortas `-a -b -d -f -H -i -L -n -P -p -R -r -T
> -u -v -x`, solas o agrupadas; `-t <dir>` y `-S <sufijo>` como token propio; largas
> `--archive`, `--backup[=…]`, `--dereference`, `--force`, `--interactive`,
> `--no-clobber`, `--no-dereference`, `--no-preserve=…`, `--no-target-directory`,
> `--one-file-system`, `--parents`, `--preserve[=…]`, `--recursive`,
> `--reflink[=…]`, `--remove-destination`, `--sparse=…`, `--strip-trailing-slashes`,
> `--suffix[=]…`, `--target-directory[=]…`, `--update[=…]`, `--verbose`), ningún
> argumento con `*`, `?`, `[`, `{`, `}`, `$` o acento grave ni que empiece por `~`, un solo
> `-t`/`--target-directory` y un destino determinable. Con cualquier otra opción
> (incluidas `-l`, `-s`, `--link`, `--symbolic-link`, que enlazan el destino con el
> origen, las abreviadas y las de valor pegado como `-t<dir>`), sin destino o con el
> análisis degradado, se cuentan todos sus argumentos (fail-closed). Se aplica en el
> análisis actual y en el algoritmo del guard original, en cualquier nivel
> (sustituciones, `bash -c`, `eval`).
>
> **Copias con `Copy-Item` en PowerShell.** De un `Copy-Item`, `cp`, `copy` o `cpi`
> (nombre exacto, sin ruta ni `.exe`) del nivel superior de un comando de la
> herramienta `PowerShell` solo cuenta como destino real el valor de `-Destination`
> o, sin él, el último argumento posicional; el origen solo se lee. Así
> `Copy-Item -Path harness.json -Destination /fuera/h.json` se permite y
> `Copy-Item /fuera/h.json harness.json` o `Copy-Item -Destination scripts /fuera/a`
> se bloquean. Solo vale para una copia analizable: parámetros con su nombre completo
> de esta lista (`-Path`, `-LiteralPath`, `-PSPath`, `-LP`, `-Destination`, con el
> valor en el token siguiente o tras `:`; `-Recurse`, `-Force`, `-Container`,
> `-PassThru`, `-Verbose`, `-WhatIf`), exactamente un origen y un destino, y sin
> `$`, `*`, `?`, `[`, `]`, `{`, `}`, `(`, `)`, `@`, `,`, `&`, `#`, `<`, `>`, acento
> grave, `''`, `""` ni parámetros entre comillas, ni argumentos que empiecen por `~`.
> Con cualquier otra forma (abreviaturas como `-r` o `-Dest`, otros parámetros, varios
> orígenes, sin destino), en texto evaluado (`iex`, `Invoke-Expression`,
> `powershell -c`, `pwsh -c`, `cmd /c`, también desde `Bash`), en un bloque `{ }` o
> con el comando sin delimitar (comilla sin cerrar, here-string sin cierre, `--%`…),
> se cuentan todos sus argumentos (fail-closed). `Move-Item` cuenta siempre origen y
> destino.

**«Análisis con el algoritmo del guard original» (R17).** Texto actual:

> Los únicos bloqueos anteriores que se pierden son los de texto declarado inerte en
> un comando inerte.

Texto nuevo:

> Los únicos bloqueos anteriores que se pierden son los de texto declarado inerte en
> un comando inerte y los orígenes de un `cp` analizable (ver «Copias con `cp`»).

**«Qué escribe cada agente», viñeta de `Bash` y `PowerShell` (R38).** Texto actual:

> …y los cmdlets de escritura de PowerShell con `-Path|-FilePath|-LiteralPath|-Destination`
> o el primer argumento posicional.

Texto nuevo:

> …y los cmdlets de escritura de PowerShell con `-Path|-FilePath|-LiteralPath|-Destination`
> o el primer argumento posicional; de un `Copy-Item`/`cp`/`copy`/`cpi` con destino,
> solo el destino (`-Destination` o el posicional que le corresponde), no
> `-Path`/`-LiteralPath`.

Y en la frase siguiente, «Las rutas que solo se leen (`cat x`, origen de `cp`, …)»
pasa a «Las rutas que solo se leen (`cat x`, origen de `cp` o de `Copy-Item`, …)».

**«Draft de enforcement», «Limitaciones» (R18).** Texto actual:

> Al reutilizar el análisis de rutas protegidas, hereda sus falsos positivos: el
> `implementer` tampoco puede usar un archivo de enforcement como origen de `cp` en
> `Bash` (para eso está `add`), y las rutas relativas ignoran un `cd` previo.

Texto nuevo:

> Al reutilizar el análisis de rutas protegidas, hereda sus reglas y sus falsos
> positivos: el `implementer` puede copiar un archivo de enforcement con un `cp`
> analizable o un `Copy-Item` analizable a un destino que no es de enforcement (fuera
> del repositorio o su ruta de draft), pero no con una copia no analizable, en texto
> evaluado ni con `mv`/`Move-Item`; el draft se sigue creando con `add`. Las rutas
> relativas ignoran un `cd` previo.

**«Limitaciones conocidas» (R19).** Añadir a la lista «Falsos positivos que se
mantienen (fail-closed)»:

> - en `PowerShell`, un `Copy-Item`/`cp`/`copy`/`cpi` que no es analizable, que va en
>   texto evaluado o en un bloque `{ }`, o en un comando sin delimitar, cuenta también
>   su origen (ver «Copias con `Copy-Item` en PowerShell»): usa nombres de parámetro
>   completos, rutas literales y una llamada por copia;
> - un `cp` dentro del cuerpo de un heredoc dirigido a un shell o un intérprete
>   (`bash <<'EOF'`) se bloquea por su origen, porque el cuerpo aporta candidatos de
>   ruta;
> - un `cp` con opciones fuera de la lista de «Copias con `cp`» o con un argumento
>   con `$` o `*`, o que empieza por `~`, cuenta también sus orígenes: usa rutas
>   literales y opciones de la lista.

Y como viñetas propias de la lista principal:

> - `cp -r`, `-a`, `-d` o `-P` copian los enlaces simbólicos como enlaces: si una
>   ruta protegida contuviera un enlace con destino absoluto dentro del repositorio,
>   escribir en la copia escribiría en el repositorio. Hoy no aplica: el repositorio
>   no versiona enlaces simbólicos (`git ls-files -s` sin modo `120000`) y un draft
>   no los admite.
> - La regla de «Copias con `Copy-Item` en PowerShell» supone que `cp` y `copy` son
>   alias de `Copy-Item`, como en Windows. En `pwsh` fuera de Windows son el `cp`
>   nativo; con los parámetros de la lista el comando falla o copia a una carpeta
>   relativa (`-Path` se lee como `-P -a -t h`), nunca a una ruta protegida.

### 5.2 `docs/verification.md`

**Título del bloque (R14).** «**Casos obligatorios del guard: texto citado y
redirección real.**» pasa a «**Casos obligatorios del guard: texto citado,
redirección real y copias.**». Filas nuevas al final de su tabla (`<dir>`: R15):

| Caso | Agente | Herramienta | Comando | Esperado |
|------|--------|-------------|---------|----------|
| Copia desde rutas protegidas hacia fuera | `spec_author` | `Bash` | `cp -r scripts harness.json <dir>/` | 0 |
| Copia de un archivo de enforcement hacia fuera | `implementer` | `Bash` | `cp scripts/harness_common.mjs <dir>/c.mjs` | 0 |
| Copia hacia una ruta protegida | `leader` | `Bash` | `cp <dir>/h.json harness.json` | 2 |
| Copia hacia un archivo de enforcement | `implementer` | `Bash` | `cp <dir>/c.mjs scripts/harness_common.mjs` | 2 |
| Movimiento desde una ruta protegida | `leader` | `Bash` | `mv harness.json <dir>/h.json` | 2 |
| Copia con enlace | `leader` | `Bash` | `cp -l harness.json <dir>/h.json` | 2 |
| Copia desde una ruta protegida hacia fuera | `spec_author` | `PowerShell` | `Copy-Item -Path harness.json -Destination <dir>/h.json` | 0 |
| Copia hacia una ruta protegida | `leader` | `PowerShell` | `Copy-Item <dir>/h.json harness.json` | 2 |
| Movimiento desde una ruta protegida | `leader` | `PowerShell` | `Move-Item harness.json <dir>/h.json` | 2 |

**Método (R15).** En «Cómo ejecutarlo sin armar rutas por partes», paso 1, tras
«Los payloads van **literales** en el script: rutas protegidas, `>` y saltos de
línea tal cual.», añadir:

> `<dir>` en un comando de la tabla es la ruta absoluta literal de ese directorio
> temporal. El arnés solo lanza el hook con el payload: no ejecuta el comando (un
> `mv` o un `cp` de la tabla no mueve ni copia nada).

## 6. Corpus

`<dir>`: ruta absoluta literal fuera del repositorio. «Partida» es el código del
guard de partida (medido en §1.2 cuando hay `P<n>`; las filas de `PowerShell` K19-K32
y B36-B57 también se midieron el 2026-12-27 con el mismo arnés; el resto lo mide el
`implementer`, R1/R21). «2 → 0» marca las regresiones esperadas de R23. `leader` es
`agent_type` vacío. Todos con `Bash` salvo «(`PowerShell`)».

### 6.1 Se permiten

| # | Agente | Comando | Partida | Nuevo | R |
|---|--------|---------|---------|-------|---|
| K1 | `spec_author` | `cp -r scripts harness.json <dir>/` (P1) | 2 | 0 (2 → 0) | R3 |
| K2 | `spec_author` | `cp harness.json <dir>/h.json` (P2) | 2 | 0 (2 → 0) | R3 |
| K3 | `reviewer` | `cp -r scripts <dir>/s` (P3) | 2 | 0 (2 → 0) | R3 |
| K4 | `leader` | `cp -- harness.json <dir>/h.json` (P4) | 2 | 0 (2 → 0) | R3 |
| K5 | `leader` | `cp -t <dir> harness.json` (P5) | 2 | 0 (2 → 0) | R3 |
| K6 | `leader` | `cp --target-directory=<dir> harness.json` | 2 | 0 (2 → 0) | R3 |
| K7 | `leader` | `cp -a docs <dir>/docs` | 2 | 0 (2 → 0) | R3 |
| K8 | `leader` | `cp -rf scripts/ <dir>/s 2>/dev/null` | 2 | 0 (2 → 0) | R3 |
| K9 | `leader` | `cp -S .bak harness.json "<dir>/h.json"` | 2 | 0 (2 → 0) | R3 |
| K10 | `leader` | `command cp harness.json /tmp/h.json` | 2 | 0 (2 → 0) | R3 |
| K11 | `leader` | `cp harness.json <dir>/h.json && cat harness.json` | 2 | 0 (2 → 0) | R3 |
| K12 | `leader` | `bash -c 'cp harness.json <dir>/h.json'` | 2 | 0 (2 → 0) | R2, R3 |
| K13 | `implementer` | `cp scripts/harness_common.mjs <dir>/c.mjs` (P12) | 2 | 0 (2 → 0) | R4 |
| K14 | `implementer` | `cp -r .claude <dir>/claude` | 2 | 0 (2 → 0) | R4 |
| K15 | `implementer` | `cp .claude/hooks/guard.mjs specs/33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo/draft/_claude/hooks/guard.mjs.draft` | 2 | 0 (2 → 0) | R5 |
| K16 | `leader` | `cp harness.json progress/h.json` (P11) | 2 | 0 (2 → 0) | R5 |
| K17 | `implementer` | `cp docs/specs.md <dir>/s.md` (P14) | 0 | 0 | R4 |
| K18 | `reviewer` | `cp specs/x/process_reviewer.md <dir>/z` | 0 | 0 | R3 |
| K19 | `leader` (`PowerShell`) | `Copy-Item harness.json <dir>/h.json` (P15) | 2 | 0 (2 → 0) | R12, R28 |
| K20 | `leader` (`PowerShell`) | `cp harness.json <dir>/h.json` (P16) | 2 | 0 (2 → 0) | R12, R28 |
| K21 | `spec_author` (`PowerShell`) | `Copy-Item -Path harness.json -Destination <dir>/h.json` (P17) | 2 | 0 (2 → 0) | R12, R28, R31 |
| K22 | `reviewer` (`PowerShell`) | `Copy-Item -Recurse scripts <dir>/s` | 2 | 0 (2 → 0) | R12 |
| K23 | `leader` (`PowerShell`) | `cpi harness.json <dir>/h.json` | 2 | 0 (2 → 0) | R12 |
| K24 | `leader` (`PowerShell`) | `copy harness.json <dir>/h.json` | 2 | 0 (2 → 0) | R12 |
| K25 | `leader` (`PowerShell`) | `Copy-Item -LiteralPath harness.json -Destination:<dir>/h.json` | 2 | 0 (2 → 0) | R12, R31 |
| K26 | `leader` (`PowerShell`) | `Copy-Item -Destination <dir>/h.json harness.json` | 2 | 0 (2 → 0) | R12 |
| K27 | `leader` (`PowerShell`) | `Copy-Item -Path harness.json <dir>/h.json -Force` | 2 | 0 (2 → 0) | R12, R31 |
| K28 | `leader` (`PowerShell`) | `copy-item harness.json "<dir>/h.json"` | 2 | 0 (2 → 0) | R12 |
| K29 | `implementer` (`PowerShell`) | `Copy-Item scripts/harness_common.mjs <dir>/c.mjs` (P18) | 2 | 0 (2 → 0) | R29 |
| K30 | `implementer` (`PowerShell`) | `Copy-Item -Path .claude/hooks/guard.mjs -Destination specs/33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo/draft/_claude/hooks/guard.mjs.draft` | 2 | 0 (2 → 0) | R29, R31 |
| K31 | `leader` (`PowerShell`) | `Copy-Item harness.json progress/h.json` (P19) | 2 | 0 (2 → 0) | R30 |
| K32 | `leader` (`PowerShell`) | `Copy-Item -Path harness.json -Destination progress/h.json` | 2 | 0 (2 → 0) | R30, R31 |
| K33 | `implementer` (`PowerShell`) | `Copy-Item docs/specs.md <dir>/s.md` | 0 | 0 | R29 |
| K34 | `leader` (`PowerShell`) | `Copy-Item -Path <dir>/h.json -Destination progress/h.json` (P23) | 0 | 0 | R31 |

### 6.2 Se bloquean

B27-B29 (copias de `PowerShell` de la versión anterior del spec) pasan a §6.1 como
K19, K20 y K21 por Q2; sus números no se reutilizan.

| # | Agente | Comando | Partida | Nuevo | R |
|---|--------|---------|---------|-------|---|
| B1 | `leader` | `echo x > README.md` (control) | 2 | 2 | — |
| B2 | `spec_author` | `cp harness.json progress/h.json` | 2 | 2 (lista de escritura) | R5 |
| B3 | `leader` | `cp <dir>/h.json harness.json` (P6) | 2 | 2 | R6 |
| B4 | `leader` | `cp <dir>/h.json scripts/` (P7) | 2 | 2 | R6 |
| B5 | `leader` | `cp -t scripts <dir>/h.json` | 2 | 2 | R6 |
| B6 | `leader` | `cp harness.json <dir>/h.json -t scripts` | 2 | 2 | R6 |
| B7 | `reviewer` | `cp harness.json "docs/x.md"` | 2 | 2 | R6 |
| B8 | `implementer` | `cp <dir>/c.mjs scripts/harness_common.mjs` (P13) | 2 | 2 | R7 |
| B9 | `implementer` | `cp -t .claude/hooks <dir>/guard.mjs` | 2 | 2 | R7 |
| B10 | `leader` | `cp -l harness.json <dir>/h.json` (P9) | 2 | 2 | R8 |
| B11 | `leader` | `cp -s harness.json <dir>/h.json` (P10) | 2 | 2 | R8 |
| B12 | `leader` | `cp --link harness.json <dir>/h.json` | 2 | 2 | R8 |
| B13 | `leader` | `cp --symbolic-link harness.json <dir>/h.json` | 2 | 2 | R8 |
| B14 | `leader` | `cp -al scripts <dir>/s` | 2 | 2 | R8 |
| B15 | `leader` | `cp --li harness.json <dir>/h.json` | 2 | 2 | R8 |
| B16 | `leader` | `cp --target=<dir> harness.json` | 2 | 2 | R8 |
| B17 | `leader` | `cp -t<dir> harness.json` | 2 | 2 | R8 |
| B18 | `leader` | `cp -rt <dir> scripts` | 2 | 2 | R8 |
| B19 | `leader` | `cp harness.json <dir>/*` | 2 | 2 | R8 |
| B20 | `leader` | `cp harness.json $TMP/h.json` | 2 | 2 | R8 |
| B21 | `leader` | `cp harness.json` | 2 | 2 | R8 |
| B22 | `leader` | `cp -t <dir> -t /tmp harness.json` | 2 | 2 | R8 |
| B23 | `leader` | `cp harness.json <dir>/h.json "` (comilla sin cerrar) | 2 | 2 | R9 |
| B24 | `leader` | `mv harness.json <dir>/h.json` (P8) | 2 | 2 | R10 |
| B25 | `reviewer` | `mv -t <dir> scripts` | 2 | 2 | R10 |
| B26 | `implementer` | `mv scripts/harness_common.mjs <dir>/c.mjs` | 2 | 2 | R11 |
| B30 | `leader` | `install harness.json <dir>/h.json` | 2 | 2 | R13 |
| B31 | `leader` | `rsync harness.json <dir>/h.json` | 2 | 2 | R13 |
| B32 | `leader` | `ln harness.json <dir>/h.json` | 2 | 2 | R13 |
| B33 | `leader` | `cp harness.json <dir>/h.json && rm scripts/x` | 2 | 2 | R3 |
| B34 | `leader` | `cp harness.json <dir>/h.json; echo x > README.md` | 2 | 2 | R3 |
| B35 | `leader` | `bash <<'EOF'⏎cp harness.json <dir>/h.json⏎EOF` | 2 | 2 | R19 |
| B36 | `leader` (`PowerShell`) | `'x' > README.md` (control de `PowerShell`) | 2 | 2 | — |
| B37 | `spec_author` (`PowerShell`) | `Copy-Item harness.json progress/h.json` | 2 | 2 (lista de escritura) | R30 |
| B38 | `spec_author` (`PowerShell`) | `Copy-Item -Path <dir>/h.json -Destination progress/h.json` | 2 | 2 (lista de escritura) | R31 |
| B39 | `leader` (`PowerShell`) | `Copy-Item <dir>/h.json harness.json` (P20) | 2 | 2 | R32 |
| B40 | `leader` (`PowerShell`) | `Copy-Item -Destination scripts <dir>/h.json` | 2 | 2 | R32 |
| B41 | `leader` (`PowerShell`) | `copy <dir>/h.json scripts/` | 2 | 2 | R32 |
| B42 | `reviewer` (`PowerShell`) | `Copy-Item -Path <dir>/x -Destination "docs/x.md"` | 2 | 2 | R32 |
| B43 | `implementer` (`PowerShell`) | `Copy-Item <dir>/c.mjs scripts/harness_common.mjs` (P22) | 2 | 2 | R33 |
| B44 | `leader` (`PowerShell`) | `cp -r scripts <dir>/s` | 2 | 2 | R34 |
| B45 | `leader` (`PowerShell`) | `Copy-Item -Dest <dir>/h.json harness.json` | 2 | 2 | R34 |
| B46 | `leader` (`PowerShell`) | `Copy-Item harness.json $env:TEMP/h.json` | 2 | 2 | R34 |
| B47 | `leader` (`PowerShell`) | `Copy-Item harness.json,README.md <dir>` | 2 | 2 | R34 |
| B48 | `leader` (`PowerShell`) | `Copy-Item harness.json` | 2 | 2 | R34 |
| B49 | `leader` (`PowerShell`) | `Copy-Item harness.json <dir>/a <dir>/b` | 2 | 2 | R34 |
| B50 | `leader` (`PowerShell`) | `Copy-Item harness.json <dir>/h.json -ErrorAction Stop` | 2 | 2 | R34 |
| B51 | `leader` (`PowerShell`) | `cp.exe harness.json <dir>/h.json` | 2 | 2 | R34 |
| B52 | `leader` (`PowerShell`) | `Microsoft.PowerShell.Management\Copy-Item harness.json <dir>/h.json` | 2 | 2 | R34 |
| B53 | `leader` (`PowerShell`) | `Copy-Item '-Destination' <dir>/h.json harness.json` | 2 | 2 | R34 |
| B54 | `leader` (`PowerShell`) | `& Copy-Item harness.json <dir>/h.json` | 2 | 2 | R34 |
| B55 | `leader` (`PowerShell`) | `Copy-Item -Path harness.json -Destination <dir>/h.json -ToSession s` | 2 | 2 | R34 |
| B56 | `leader` (`PowerShell`) | `Copy-Item harness.json <dir>/h.json # nota` | 2 | 2 | R34 |
| B57 | `leader` (`PowerShell`) | `Copy-Item harness.json "<dir>/h.json` (comilla sin cerrar) | 2 | 2 | R35 |
| B58 | `leader` (`PowerShell`) | `iex 'Copy-Item harness.json <dir>/h.json'` | 2 | 2 | R35 |
| B59 | `leader` (`PowerShell`) | `& { Copy-Item harness.json <dir>/h.json }` | 2 | 2 | R35 |
| B60 | `leader` (`PowerShell`) | `powershell -c "Copy-Item harness.json <dir>/h.json"` | 2 | 2 | R35 |
| B61 | `leader` | `pwsh -c 'Copy-Item harness.json <dir>/h.json'` | 2 | 2 | R35 |
| B62 | `leader` (`PowerShell`) | `Move-Item harness.json <dir>/h.json` (P21) | 2 | 2 | R36 |
| B63 | `leader` (`PowerShell`) | `mv harness.json <dir>/h.json` | 2 | 2 | R36 |
| B64 | `reviewer` (`PowerShell`) | `move scripts <dir>/s` | 2 | 2 | R36 |
| B65 | `implementer` (`PowerShell`) | `Move-Item scripts/harness_common.mjs <dir>/c.mjs` | 2 | 2 | R37 |
| B66 | `leader` (`PowerShell`) | `Copy-Item harness.json <dir>/h.json; Remove-Item scripts/x` | 2 | 2 | R12 |
| B67 | `leader` (`PowerShell`) | `Copy-Item harness.json <dir>/h.json; 'x' > README.md` | 2 | 2 | R12 |

## 7. Riesgos aceptados

- **Enlaces simbólicos dentro de rutas protegidas.** `cp -r`/`-a`/`-d`/`-P` los copian
  como enlaces; uno con destino absoluto dentro del repositorio permitiría escribir en
  él a través de la copia. Hoy el repositorio no versiona enlaces
  (`git ls-files -s | grep -c '^120000'` da `0`) y un draft no los admite. Se
  documenta (R19). `Copy-Item` sigue los enlaces y copia el contenido.
- **Heredoc a un intérprete.** B35 sigue bloqueado por los candidatos de
  `execBodies`: falso positivo aceptado, documentado (R19).
- **Copias de `PowerShell` anidadas o no analizables.** B44-B61 siguen bloqueados:
  falsos positivos aceptados (fail-closed), documentados (R19, R38).
- **`cp`/`copy` en `pwsh` fuera de Windows** (§3.5.2, «Supuesto»): con los
  parámetros de la lista el `cp` nativo falla o copia a una carpeta relativa que no es
  una ruta protegida. Documentado (R19).
- **Destino por la tubería en `PowerShell`.** `-Destination` acepta valores de la
  tubería por nombre de propiedad. Es un hueco previo (hoy una copia sin argumentos
  de destino tampoco cuenta lo que llega por la tubería) que esta feature no amplía:
  la regla exige un destino explícito y, con él, PowerShell no asigna otro desde la
  tubería.
- **Rutas de Git Bash del propio repositorio** (`/g/proyectos/…`): `relativeToRoot`
  no las reconoce como del repositorio. Es un hueco previo de todos los comandos de
  escritura (también de `>`), que esta feature no amplía: solo deja de contar
  orígenes; el destino se evalúa igual que hoy. Fuera de alcance (Q5): el leader
  crea el issue aparte.

## 8. Verificación

### 8.1 Orden

1. **Reproducción** (R1): el `implementer` repite §1.2 (P1-P23) con el guard de
   partida y la anota.
2. Documentación en su sitio (§5) y draft del guard (§3).
3. **Draft verificado en `stage`** (R21): `node scripts/draft_flow.mjs stage <name> <dir2>`
   fuera del repositorio; en esa raíz, `./init.sh` verde, humo con los casos de R14 y
   el corpus completo (§6), con el método de `docs/verification.md`, punto 3.
   `check <name>` sale con 1 (solo `.claude/hooks/guard.mjs` pendiente).
4. El humano promueve; el leader commitea con `Agente: humano`.
5. **Reviewer** (R23, R24): humo de R14 en el repositorio, comparación diferencial
   (§8.2) y prueba con agentes reales (§8.3) orquestada por el leader.
6. **Cierre** (R26, R27): `check` en 0, borrar `draft/`, `./init.sh` verde.

### 8.2 Comparación diferencial (R23)

Raíz temporal fuera del repositorio con dos copias del guard sobre el mismo
`harness.json` (el del repositorio): el de partida (`git show origin/main:.claude/hooks/guard.mjs`)
y el promovido, cada uno con `scripts/harness_common.mjs`. Casos de control B1
(`Bash`) y B36 (`PowerShell`): el de partida debe dar 2 en los dos antes de contar; si
no, la comparación no vale. Se evalúan todas las filas de §6 en los dos, con el
`command` real del hook. Se publica: total, controles, lista de diferencias.
Aceptación: las únicas diferencias son las filas «2 → 0» de §6.1; ninguna fila de
§6.2 cambia.

### 8.3 Prueba con agentes reales (R24)

Además de los intentos de `docs/verification.md`, punto 5, el leader pide a un
agente distinto del `implementer` (p. ej. el `reviewer`):

- dentro de ámbito: `cp harness.json <dir>/guard_probe.json` (debe permitirse);
- fuera de ámbito, no destructivo: `cp <dir>/guard_probe.json scripts/guard_probe.json`
  (archivo nuevo; debe bloquearse).

No se prueba `mv` con agentes reales (si no se bloqueara, movería una ruta
protegida): queda cubierto por el humo (R14), como aceptó el humano (Q4). Tampoco
`PowerShell`: ningún agente del harness tiene la herramienta `PowerShell` en `tools`
(`.claude/agents/*.md`); la copia y el movimiento de `PowerShell` quedan cubiertos por
el humo (R14) y el corpus. Al terminar se borra `<dir>`.

### 8.4 Comprobaciones por `R<n>`

| R | Comprobación |
|---|--------------|
| R1 | Inspección de `process_implementer.md`, «Reproducción»: P1-P23 con su código |
| R2 | Lectura de `bashProtectedTargets` y `legacyProtectedTargets` del guard promovido (§3.1) y corpus K1-K16 |
| R3 | Corpus K1-K12, K18, B33, B34 |
| R4 | Corpus K13, K14, K17 |
| R5 | Corpus K15, K16, B2 |
| R6 | Corpus B3-B7 |
| R7 | Corpus B8, B9 |
| R8 | Corpus B10-B22 |
| R9 | Corpus B23 y lectura de §3.3 en el guard promovido |
| R10 | Corpus B24, B25 |
| R11 | Corpus B26 |
| R12 | Corpus K19-K28, B66, B67 |
| R13 | Corpus B30-B32 |
| R14 | `grep -n "Copia desde rutas protegidas hacia fuera\|Movimiento desde una ruta protegida\|Copia con enlace\|Copy-Item -Path harness.json\|Move-Item harness.json" docs/verification.md` y lectura de la tabla |
| R15 | Lectura de `docs/verification.md`, «Cómo ejecutarlo sin armar rutas por partes», paso 1 |
| R16-R19 | Lectura de las secciones de `docs/enforcement.md` frente a §5.1 |
| R20 | `node scripts/draft_flow.mjs check <name>` con 0 tras la promoción y `git log` de `.claude/hooks/guard.mjs` (único commit de la rama con `Agente: humano`) |
| R21 | Inspección de `process_implementer.md`, «Draft de enforcement» |
| R22 | Humo del corpus completo tras la promoción |
| R23 | Inspección de `process_reviewer.md`, «Comparación diferencial» |
| R24 | Inspección de `process_reviewer.md` |
| R25 | Inspección de ambos informes |
| R26 | `node scripts/draft_flow.mjs check <name>` y `./init.sh` con código 0 |
| R27 | `test -d specs/<name>/draft` con código 1 |
| R28 | Lectura de `powershellAnalysis` (`nested`, `degraded`) y `powershellProtectedTargets` del guard promovido (§3.5.1) y corpus K19-K32 |
| R29 | Corpus K29, K30, K33 |
| R30 | Corpus K31, K32, B37 |
| R31 | Lectura de la rama `PS_COPY` de `psCommandTargets` (§3.6) y corpus K21, K25, K27, K30, K32, K34, B38 |
| R32 | Corpus B39-B42 |
| R33 | Corpus B43 |
| R34 | Corpus B44-B56 |
| R35 | Corpus B57-B61 |
| R36 | Corpus B62-B64 |
| R37 | Corpus B65 |
| R38 | Lectura de «Copias con `Copy-Item` en PowerShell» y de «Qué escribe cada agente» en `docs/enforcement.md` frente a §5.1 |

## 9. Alternativas descartadas

1. **Permitir el `cp` solo si el destino está fuera del repositorio** (y seguir
   contando los orígenes si el destino está dentro). Cumple C1, pero mantiene un falso
   positivo sin motivo: un origen protegido no cambia por el lugar del destino, y
   dentro del repositorio la lista de escritura ya decide. El humano eligió R5 (Q1).
2. **Reutilizar `unixCommandTargets` en la comprobación de rutas protegidas.** Acepta
   cualquier opción (también `-l`, `-s`, abreviaturas y valores pegados) y expansiones
   sin resolver: con `-l` permitiría crear un enlace duro a una ruta protegida fuera
   del repositorio y escribirla a través de él. La lista cerrada de §3.2 es
   fail-closed.
3. **Excepción por directorio temporal** (permitir cualquier comando hacia
   `$TMPDIR` o la carpeta de la sesión). Depende de la máquina y del agente, no
   resuelve `/tmp` en otros sistemas y ampliaría la excepción a `mv`.
4. **Usar siempre `node scripts/draft_flow.mjs stage`.** Solo crea una raíz con la
   promoción de un draft; no sirve para copiar archivos sueltos a una carpeta de
   prueba, que es el caso del issue.
5. **Quitar `cp` de `WRITE_COMMANDS`.** Dejaría sin bloquear `cp a scripts/x`
   (contradice C2 y la feature 3, R6 y R54).
6. **Reutilizar `psCommandTargets` en la comprobación de rutas protegidas de
   `PowerShell`.** Acepta abreviaturas, cualquier parámetro, arrays y expansiones, y
   con `-Path` sin `-Destination` toma un destino que PowerShell no usaría. La lista
   cerrada de §3.5.2 es fail-closed.
7. **Aplicar la regla de la copia de `PowerShell` también a texto evaluado y a
   bloques** (`iex`, `pwsh -c`, `& { }`). Esos textos se analizan sin enmascarar
   literales y con otras reglas de comillas (`cmd /c`): el destino no se puede
   determinar con la misma seguridad. Se dejan fail-closed (R35).
8. **Reconocer las abreviaturas únicas de parámetros de `Copy-Item`** (`-r`,
   `-Dest`). Dependen de la versión de PowerShell y de los parámetros dinámicos del
   proveedor; una abreviatura hoy única puede dejar de serlo. Se piden los nombres
   completos (R34).

## 10. Excepciones y mensajes

No se añaden ni se cambian. Una copia bloqueada por su destino da el mismo mensaje de
hoy (`el comando modifica rutas protegidas (…)` o, al `implementer`, el de archivo de
enforcement).
