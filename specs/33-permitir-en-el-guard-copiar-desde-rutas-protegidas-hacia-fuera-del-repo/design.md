# Design — 33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo

> Feature `harness`. Cambia la comprobación de rutas protegidas del guard para `cp`
> en `Bash` y para `Copy-Item`/`cp`/`copy`/`cpi` en `PowerShell` (Q2, pedido de
> cambio del humano del 2026-12-27), los destinos de escritura de la copia de
> `PowerShell` en la lista por agente, y su documentación.
> `docs/architecture.md`, «Qué NO hacer», pide documentar la razón de debilitar una
> capa de enforcement: está en §4.
>
> **Vuelta 2 (pedido de cambio del humano del 2026-12-28).** Incorpora los cambios
> 2, 3 y 4 de `process_reviewer.md` (vuelta 1/3). La decisión y la evidencia de cada
> uno están en §11. Lo que cambia está en §3.2 (paso 4 y «Posición de las
> opciones»), §3.3, §3.5.2 (paso 1 y «Supuesto»), §3.6, §5.1 (resumen en §5.3),
> §5.2, §6 (filas nuevas y §6.3), §7, §8.1, §8.4, §8.5 y §9 (alternativas 9-12). El
> cambio 1 (prueba con agentes reales) es del leader y sigue en T7.
>
> **Catálogo de ejemplos (pedido de cambio del humano del 2026-12-28).** El spec no
> tenía un catálogo que los agentes pudieran tomar. Se añade en `docs/enforcement.md`
> (§5.4), con su regla de sincronía en `docs/verification.md` (§5.5) y una viñeta en
> tres definiciones de agentes (§5.6, por el draft). Decisión y evidencia en §12;
> filas nuevas del corpus K42-K44 y B84-B87 (§6).
>
> **Vuelta 3 (pedido de cambio del humano del 2026-12-28, cambio 1 del reviewer de la
> vuelta 1/3 de la serie nueva).** La excepción de `cp` y `copy` en la lista de
> escritura (R41) no contaba el destino real con un solo posicional después del
> parámetro de origen (X6, X7, X13). Se adopta la propuesta del reviewer: sin
> `-Destination`, contar los valores de los parámetros de ruta y todos los
> posicionales. Decisión y evidencia en §13. Cambia §2, §3.6, §5.1 (resumen en §5.7),
> §5.2, §6 (B88-B90 y §6.4), §7, §8.1, §8.2, §8.4, §8.6 y §9 (alternativas 18 y 19).
> El catálogo (§5.4) no cambia.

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
| `.claude/hooks/guard.mjs` | Destino de la copia en la comprobación de rutas protegidas de `Bash` (§3.1-§3.3) y de `PowerShell` (§3.5), y destino de la copia en la lista de escritura de `PowerShell` (§3.6) | Draft: `specs/33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo/draft/_claude/hooks/guard.mjs.draft` (en las vueltas 2 y 3, el mismo `.draft`, igual al guard promovido al empezar cada una) | R2-R13, R20, R28-R37, R39-R41 |
| `docs/enforcement.md` | §5.1 (vuelta 2: §5.3; vuelta 3: §5.7) y catálogo (§5.4) | En su sitio (`implementer`; `docs/` es protegida, no de enforcement) | R16-R19, R38, R43-R46 |
| `docs/verification.md` | §5.2 (vuelta 3: una fila más) y párrafo «Catálogo de copias» (§5.5) | En su sitio | R14, R15, R47 |
| `.claude/agents/spec_author.md`, `.claude/agents/implementer.md`, `.claude/agents/reviewer.md` | Viñeta que remite al catálogo (§5.6) | Draft: `specs/33-…/draft/_claude/agents/<agente>.md.draft`, creado con `add` y promovido con el guard. En la vuelta 3 no cambian | R50, R51 |
| `specs/33-…/process_implementer.md` | Reproducción (vuelta 3: con la tabla P1-P23), draft, humo, humo del catálogo, comparaciones con la vuelta 1 y con la vuelta 2, trazabilidad | `implementer` | R1, R21, R25, R42, R48, R52 |

No cambian: `scripts/harness_common.mjs` (`relativeToRoot`, `isProtected`,
`agentAllows`), `harness.json`, `.claude/settings.json`, `.claude/agents/leader.md`,
`.claude/agents/merger.md`, `AGENTS.md`, los mensajes de bloqueo ni `docs/index.md`
(no hay términos nuevos del harness: el catálogo es una subsección de
`docs/enforcement.md`).

`docs/enforcement.md` está en `docs/`, que es protegida pero no de enforcement
(`ENFORCEMENT_PATHS` de `scripts/harness_common.mjs`): el `implementer` lo edita en su
sitio, sin draft. Las definiciones de agentes están en `.claude/`, que sí es de
enforcement: van por el draft.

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
   - **Posición (vuelta 2, R39):** una opción (un argumento que empieza por `-` y
     no es `-` ni `--`) que aparece cuando ya hay algún posicional, `null`. El valor
     de `-t`, `-S`, `--target-directory` o `--suffix` en el token siguiente no es
     posicional. Un `--` después de un posicional se admite: tras él todo es
     posicional, como hasta ahora.
5. Si hay más de un `-t`/`--target-directory`, `null`. Con uno: hace falta al menos
   un posicional y el destino es su valor. Sin él: hacen falta al menos dos
   posicionales y el destino es el último. Si no, `null`.
6. Devuelve `[destino]`.

**Posición de las opciones (vuelta 2, cambio 2 del reviewer).** La versión anterior
reconocía las opciones en cualquier posición antes de `--`, porque GNU `cp` las
permuta. Pero no siempre las permuta: con `POSIXLY_CORRECT` en el entorno (prefijo
`VAR=`, `env`, un `export` en un segmento anterior o en una llamada anterior, o
heredado de la sesión) GNU `cp` deja de analizar opciones en el primer operando, y
un `cp` POSIX o BSD (macOS) nunca permuta. En ese caso `-t` y su valor son
operandos y el destino real es el **último** operando. Lo verificó el reviewer y lo
repetí el 2026-12-28 con GNU coreutils 8.32 (Git Bash), en un directorio temporal
fuera del repositorio:

| Comando | Resultado |
|---------|-----------|
| `POSIXLY_CORRECT=1 cp a.txt -t d1 d2` | código 1 (`cannot stat '-t'`, `omitting directory 'd1'`), pero `d2/a.txt` creado y `d1` vacío |
| `POSIXLY_CORRECT=1 cp -t d1 a.txt` | código 0, `d1/a.txt`: con las opciones delante no cambia nada |

El guard no puede saber si `POSIXLY_CORRECT` está definida (puede venir del entorno
de la sesión) ni qué `cp` se ejecuta. Por eso la regla no mira la variable sino la
posición: con todas las opciones antes del primer posicional, el `cp` con
permutación y el `cp` sin ella leen igual las opciones y los operandos (es la
sintaxis de las utilidades POSIX). Con una opción después de un posicional, el
destino depende de la implementación y el `cp` no es analizable (fail-closed). Un
`--` tras un posicional no cambia el último operando en ninguna de las dos lecturas
(sin permutación es un operando más; con ella, el separador), así que se admite.

Efecto: X01-X05 del reviewer (B68-B71) vuelven a dar 2; B6
(`cp harness.json <dir>/h.json -t scripts`) sigue en 2, ahora por R39. Coste: un
`cp` correcto con GNU y las opciones al final (`cp <dir>/h.json -t <dir> scripts`,
B71) se bloquea por sus orígenes. Es un falso positivo aceptado (§7) y se evita
poniendo las opciones delante.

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

**Qué textos degradan (vuelta 2, cambio 3 del reviewer; sin cambio de código).** Los
«análisis internos» de los que se propaga `degraded` (`guard.mjs` promovido en la
vuelta 1, `bashAnalysis`, línea 882) son todos los textos que `bashAnalysis` vuelve a
analizar como script: sustituciones, `bash -c`/`eval`, valores `VAR=` y, en un
comando no inerte, cada argumento con espacios, `<>;&|`, acento grave o `$(`
(línea 853). Entre estos están los fragmentos que deja `tokenize` al partir por los
espacios una sustitución sin comillas dobles: `echo $(ls -l)` da los tokens `$(ls` y
`-l)`, y `$(ls` (paréntesis sin cerrar) degrada. Lo mismo pasa con `` `ls `` de
`` echo `ls -l` `` y con un literal con una comilla sin pareja (`echo "a 'b"`). Con
`degraded`, ningún `cp` del comando se analiza (R9): se cuentan sus orígenes.

La versión anterior del glosario solo hablaba del nivel superior y de la recursión, y
el reviewer lo leyó como una contradicción con R2 y R3 (X18 y dos casos más). Se
elige la **salida más barata**: el glosario («Análisis degradado») pasa a describir lo
que ya hace el guard, R3 y R4 se limitan a un comando cuyo análisis no está
degradado, R9 añade los ejemplos y el falso positivo se documenta (R19, §5.1, §7). El
código de `bashAnalysis` no cambia en la vuelta 2. Medido el 2026-12-28 con el
`command` real del hook sobre el guard promovido en la vuelta 1 (= el de la vuelta 2
en esta parte):

| Caso | Comando (`leader`, `Bash`) | Código |
|------|----------------------------|--------|
| B72 | `echo $(cp harness.json <dir>/h.json)` | 2 |
| B73 | `x=$(cp harness.json <dir>/h.json)` | 2 |
| B74 | `echo $(ls -l); cp harness.json <dir>/h.json` | 2 |
| B75 | `` echo `ls -l`; cp harness.json <dir>/h.json `` | 2 |
| B76 | `echo "a 'b"; cp harness.json <dir>/h.json` | 2 |
| K37 | `echo "$(ls -l)"; cp harness.json <dir>/h.json` | 0 |
| K38 | `echo "$(cp harness.json <dir>/h.json)"` | 0 |
| — | `echo $(ls); cp harness.json <dir>/h.json` | 0 |
| — | `` echo `ls`; cp harness.json <dir>/h.json `` | 0 |

El rodeo es poner la sustitución entre comillas dobles (K37, K38) o el `cp` en otra
llamada. La alternativa de corregir el código está en §9, alternativa 10.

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
   - **Grupo origen con `cp` o `copy` (vuelta 2, R40):** si `toks[0]`, en
     minúsculas, es `cp` o `copy` y el parámetro es del grupo origen (con o sin
     `:valor`), `null`. Con `Copy-Item` y `cpi` no cambia nada.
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

**Supuesto: `cp` y `copy` son alias de `Copy-Item` (corregido en la vuelta 2, cambio
4 del reviewer).** Lo son en Windows, donde Claude Code ofrece la herramienta
`PowerShell`. En `pwsh` fuera de Windows, `cp` es el `cp` nativo, que lee cada
parámetro de PowerShell como un grupo de opciones cortas. La versión anterior decía
que con la lista cerrada el `cp` nativo nunca escribe en una ruta protegida. Es
falso: `-LP` son las opciones `-L -P` y `-PSPath` son `-P -S Path`, y con las dos el
destino es el último operando. Así, `cp <dir>/x -LP scripts` copia a `scripts/`, y
el guard de la vuelta 1 lo permite porque toma `<dir>/x` como destino (X08). Medido
el 2026-12-28 con GNU coreutils 8.32 (Git Bash), con `cp a.txt <parámetro> d` en un
directorio temporal fuera del repositorio:

| Parámetro | Lectura del `cp` nativo | Resultado |
|-----------|-------------------------|-----------|
| `-Recurse`, `-Force`, `-Container`, `-PassThru`, `-Verbose`, `-WhatIf`, `-Destination` | grupo con una letra que no es opción (`e`, `F`, `C`, `h`, `V`, `W`, `D`) | código 1 (`unknown option`), sin copiar nada |
| `-Path` | `-P -a -t h` | código 1 (`failed to access 'h'`): el destino es `h`, relativo a la carpeta actual |
| `-LiteralPath` | `-L -i -t eralPath` | código 1 (`failed to access 'eralPath'`): destino `eralPath` |
| `-PSPath` | `-P -S Path` | código 0, `d/a.txt`: **el destino es el último operando** |
| `-LP` | `-L -P` | código 0, `d/a.txt`: **ídem** |

Corrección (R40): con el nombre `cp` o `copy`, cualquier parámetro del grupo origen
hace la copia no analizable. Lo que queda analizable con esos nombres son los
posicionales, `-Destination` y los interruptores: el `cp` nativo, o los rechaza (la
tabla: código 1 sin copiar), o, con solo posicionales, toma como destino el último,
que es el mismo que toma el guard. Se excluyen también `-Path` y `-LiteralPath`
aunque hoy solo copien a `h` o `eralPath` (o a `h:…`, `eralPath:…` con `:valor`). Así
la seguridad de la regla no depende de que ninguna entrada de `protected_paths` se
llame así ni de la carpeta actual. `copy` no es un comando nativo habitual, pero se
trata igual que `cp` por si lo hubiera. Con `Copy-Item` y `cpi` no hay ambigüedad:
siempre son el cmdlet.

Limitación: la tabla está verificada con GNU `cp`. Con un `cp` BSD (macOS) `-LP`
también es `-L -P`, y queda excluido. Con otras implementaciones (p. ej. uutils) no
está verificada (§7).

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
| `cp <dir>/x -LP scripts` | — (`cp` con `-LP`) | `null`: todos los argumentos; `scripts` bloquea (R40) |
| `cp -Path harness.json -Destination <dir>/h.json` | — (`cp` con `-Path`) | `null` (R40) |
| `cp -Destination <dir>/h.json harness.json` | `<dir>/h.json` | Candidato fuera del repositorio |
| `Copy-Item <dir>/x -LP progress/x.md` | `<dir>/x` | Ídem (el origen es `progress/x.md`) |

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

**Excepción de `cp` y `copy` (vuelta 2, R41; corregida en la vuelta 3).** Si el
nombre es `cp` o `copy` y hay un parámetro `-Path`, `-LiteralPath`, `-PSPath` o `-LP`
por nombre (`sourceNamed` en `true`), la rama devuelve, antes de las reglas de R31:

- con `-Destination`, `named` (los valores de todos los parámetros de ruta, también
  `-Path`);
- sin él, `named` y **todos** los posicionales: `[...named, ...split(positional)]`.

Es el único cambio de código de la vuelta 3: en la rama de la excepción,
`split(positional.slice(1, 2))` pasa a `split(positional)`.

Motivo de la excepción (vuelta 2): con el `cp` nativo (§3.5.2, «Supuesto»),
`cp <dir>/x -LP progress/x.md` copia a `progress/x.md`. Con R31 sin la excepción, la
lista tomaba `<dir>/x` como destino y el `spec_author` lo podía ejecutar (B83: guard
de partida 2, vuelta 1 **0**). `progress/` no es protegida, así que R40 no lo cubre.
Con `Copy-Item` y `cpi` R31 no cambia: `Copy-Item <dir>/x -LP progress/x.md` lee
`progress/x.md` y escribe en `<dir>/x` (K41, 0).

**Por qué todos los posicionales (vuelta 3, cambio 1 del reviewer).** La versión de
la vuelta 2 contaba, sin `-Destination`, el **segundo** posicional, como el guard de
partida. Con un solo posicional después del parámetro de origen, ese posicional es el
destino real en las dos lecturas, y no se contaba:

- con el alias de `Copy-Item` (Windows), el parámetro de origen va por nombre y
  PowerShell asigna el primer posicional libre a `-Destination` (§3.5.2, paso 5);
  con más posicionales, da error sin copiar nada;
- con el `cp` nativo, el destino es el último operando. Con `-LP` delante, el valor
  de `-LP` es también un operando: `cp -LP a.txt d3` crea `d3/a.txt` (lo verificó el
  reviewer con GNU coreutils 8.32). Sin permutación de opciones, también es el último
  operando.

En las dos lecturas el destino está entre los valores de los parámetros de ruta
(`cp p -LP src`: con el `cp` nativo el destino es `src`) y los posicionales. El guard
no sabe qué `cp` se ejecuta, así que los cuenta todos (fail-closed). Con
`-Destination`, `named` basta: el alias escribe en su valor, que está en `named`, y el
`cp` nativo rechaza `-Destination` sin copiar nada (§3.5.2, tabla). Coste: un
posicional que con el `cp` nativo es un origen cuenta como destino, y bloquea si está
dentro del repositorio y fuera de la lista del agente. Con el alias, esa forma (más de
un posicional) da error, así que no hay ninguna copia correcta que se pierda en
Windows. La alternativa es `Copy-Item` con los mismos parámetros.

Medido el 2026-12-28 con el `command` real del hook en tres raíces temporales fuera
del repositorio: `git archive 14245ba` (guard de partida), `git archive HEAD` (guard
promovido en la vuelta 2, `b7087f7`) y un prototipo, que es `git archive HEAD` con ese
único cambio. Controles B1 y B36: 2 en las tres.

| Caso | Agente | Comando (`PowerShell` salvo X9) | Partida | Vuelta 2 | Prototipo |
|------|--------|---------------------------------|---------|----------|-----------|
| X6 (B88) | `spec_author` | `cp -LP <dir>/x progress/x.md` | 0 | 0 | 2 |
| X7 (B89) | `spec_author` | `copy -Path <dir>/x progress/x.md` | 0 | 0 | 2 |
| X13 (B90) | `spec_author` | `cp -LiteralPath <dir>/x progress/x.md` | 0 | 0 | 2 |
| X8 | `spec_author` | `Copy-Item -LP <dir>/x progress/x.md` | 0 | 2 | 2 |
| X9 | `spec_author` | `pwsh -c 'cp -LP <dir>/x progress/x.md'` (`Bash`) | 2 | 2 | 2 |
| — | `leader` | `cp -LP <dir>/x progress/x.md` (`progress/` está en su lista) | 0 | 0 | 0 |
| B83 | `spec_author` | `cp <dir>/x -LP progress/x.md` | 2 | 2 | 2 |

En el prototipo, además, K19-K29, K31-K34, K39-K41, B37, B38, B41, B44, B61 y B77-B83
dan lo mismo que con el guard de la vuelta 2 (las K en 0, salvo K33 y K34, que ya
daban 0 en la partida; las B en 2). Llamadas directas a `powershellWriteTargets`:

| Comando | Partida | Vuelta 2 | Prototipo |
|---------|---------|----------|-----------|
| `cp -LP <dir>/x progress/x.md` | `[]` | `[]` | `["progress/x.md"]` |
| `copy -Path <dir>/x progress/x.md` | `[]` | `[]` | `["progress/x.md"]` |
| `cp -LiteralPath <dir>/x progress/x.md` | `[]` | `[]` | `["progress/x.md"]` |
| `cp <dir>/x -LP progress/x.md` | `["progress/x.md"]` | `["progress/x.md"]` | `["progress/x.md"]` |
| `cp -LP <dir>/x -Destination progress/x.md` | `["progress/x.md"]` | `["progress/x.md"]` | `["progress/x.md"]` |
| `Copy-Item -LP <dir>/x progress/x.md` | `[]` | `["progress/x.md"]` | `["progress/x.md"]` |

No es una regresión frente a `origin/main` (el guard de partida también da 0 en X6,
X7 y X13) ni toca rutas protegidas (R40 ya cuenta todos los argumentos en esa
comprobación). Es un hueco de la lista de escritura que R31 cierra para `Copy-Item` y
que la excepción de la vuelta 2 dejaba abierto para `cp` y `copy`.

## 4. Por qué se puede relajar

- Una copia no modifica sus orígenes: `cp` salvo con `-l`/`-s` (excluidas);
  `Copy-Item` nunca (sin `-ToSession`/`-FromSession`, excluidos). Contar el origen
  como destino es un falso positivo, no una protección: la ruta protegida queda igual.
- El destino se sigue comprobando con las mismas reglas: si es una ruta protegida (o
  de enforcement, para el `implementer`), se bloquea (R6, R7, R32, R33). Dentro del
  repositorio, además, decide la lista de escritura (R5, R30).
- Todo lo que no se puede analizar con seguridad vuelve al comportamiento de partida
  (R8, R9, R34, R35, R39, R40). Eso incluye lo que depende del `cp` que se ejecute:
  si permuta las opciones (R39) y si en `PowerShell` `cp` es el alias o el `cp`
  nativo (R40, R41).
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
> `--suffix[=]…`, `--target-directory[=]…`, `--update[=…]`, `--verbose`), todas
> delante del primer argumento posicional (un `--` detrás sí se admite), ningún
> argumento con `*`, `?`, `[`, `{`, `}`, `$` o acento grave ni que empiece por `~`, un solo
> `-t`/`--target-directory` y un destino determinable. Con cualquier otra opción
> (incluidas `-l`, `-s`, `--link`, `--symbolic-link`, que enlazan el destino con el
> origen, las abreviadas y las de valor pegado como `-t<dir>`), con una opción
> después de un argumento posicional (`cp /fuera/a -t /fuera scripts`: con
> `POSIXLY_CORRECT` o con un `cp` BSD las opciones no se permutan y el destino es el
> último operando), sin destino o con el análisis degradado (ver «Limitaciones
> conocidas»), se cuentan todos sus argumentos (fail-closed). Se aplica en el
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
> Con el nombre `cp` o `copy` no se admiten `-Path`, `-LiteralPath`, `-PSPath` ni
> `-LP`: en `pwsh` fuera de Windows `cp` es el `cp` nativo, que lee `-LP` como
> `-L -P` y copia al último operando (`cp /fuera/x -LP scripts` copiaría a
> `scripts/`); usa `Copy-Item` o la forma posicional.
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
> o el primer argumento posicional; de un `Copy-Item` o `cpi` con destino, solo el
> destino (`-Destination` o el posicional que le corresponde), no
> `-Path`/`-LiteralPath`. De un `cp` o `copy` sin `-Path`, `-LiteralPath`, `-PSPath`
> ni `-LP`, lo mismo. De un `cp` o `copy` con alguno de ellos cuentan sus valores y,
> sin `-Destination`, todos los argumentos posicionales: fuera de Windows `cp` es el
> `cp` nativo, que copia al último operando, y el guard no sabe cuál se ejecuta
> (`cp -LP /fuera/x progress/x.md` escribe `progress/x.md`).

(Vuelta 3: la versión de la vuelta 2 decía «…salvo en un `cp` o `copy` con `-Path`,
`-LiteralPath`, `-PSPath` o `-LP`, que cuenta también esos valores», que el reviewer
leyó, con razón, como que de esa copia también cuenta su destino; el guard de la
vuelta 2 no lo contaba en X6, X7 ni X13.)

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
>   literales y opciones de la lista;
> - un `cp` con una opción después de un argumento posicional
>   (`cp /fuera/a -t /fuera scripts`) cuenta también sus orígenes, aunque GNU `cp`
>   permute las opciones: pon las opciones delante;
> - un `cp` en un comando cuyo análisis está degradado cuenta también sus orígenes.
>   Degrada cualquier texto que el guard vuelve a analizar como script y no puede
>   delimitar, también los fragmentos de una sustitución sin comillas dobles cuyo
>   texto tiene espacios (`echo $(ls -l); cp harness.json /fuera/h.json`,
>   `x=$(cp harness.json /fuera/h.json)`, `` echo `ls -l` ``) y un literal con una
>   comilla sin pareja (`echo "a 'b"`): pon la sustitución entre comillas dobles
>   (`"$(ls -l)"`) o el `cp` en otra llamada.

Y como viñetas propias de la lista principal:

> - `cp -r`, `-a`, `-d` o `-P` copian los enlaces simbólicos como enlaces: si una
>   ruta protegida contuviera un enlace con destino absoluto dentro del repositorio,
>   escribir en la copia escribiría en el repositorio. Hoy no aplica: el repositorio
>   no versiona enlaces simbólicos (`git ls-files -s` sin modo `120000`) y un draft
>   no los admite.
> - La regla de «Copias con `Copy-Item` en PowerShell» supone que `cp` y `copy` son
>   alias de `Copy-Item`, como en Windows. En `pwsh` fuera de Windows `cp` es el `cp`
>   nativo, que lee cada parámetro como opciones cortas: `-LP` es `-L -P` y
>   `-PSPath` es `-P -S Path`, y con ellas copia al último operando. Por eso, con
>   esos dos nombres, `-Path`, `-LiteralPath`, `-PSPath` y `-LP` hacen la copia no
>   analizable y, en la lista de escritura, cuentan sus valores y, sin
>   `-Destination`, todos los argumentos posicionales. Con las demás formas admitidas,
>   el `cp` nativo (GNU) rechaza el parámetro sin copiar nada o, con solo argumentos
>   posicionales, copia al último, que es el destino que toma el guard. Con un `cp`
>   que no sea GNU ni BSD no está verificado.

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
| Copia hacia un archivo de enforcement con la opción tras los argumentos | `implementer` | `Bash` | `POSIXLY_CORRECT=1 cp <dir>/guard.mjs -t <dir> .claude/hooks` | 2 |
| Copia con `cp` y `-LP` hacia una ruta protegida | `leader` | `PowerShell` | `cp <dir>/x -LP scripts` | 2 |
| Copia con `cp` y `-LP` delante hacia una ruta fuera de la lista del agente | `spec_author` | `PowerShell` | `cp -LP <dir>/x progress/x.md` | 2 |

Las filas de `POSIXLY_CORRECT` y de `cp <dir>/x -LP scripts` son de la vuelta 2
(§5.3); la última, de la vuelta 3 (§5.7).

**Método (R15).** En «Cómo ejecutarlo sin armar rutas por partes», paso 1, tras
«Los payloads van **literales** en el script: rutas protegidas, `>` y saltos de
línea tal cual.», añadir:

> `<dir>` en un comando de la tabla es la ruta absoluta literal de ese directorio
> temporal. El arnés solo lanza el hook con el payload: no ejecuta el comando (un
> `mv` o un `cp` de la tabla no mueve ni copia nada).

### 5.3 Lo que cambia en la vuelta 2 sobre los textos ya escritos

En la vuelta 1 el `implementer` escribió los textos de §5.1 y §5.2 (T2, T3). En la
vuelta 2 cambian solo estos pasajes. El texto final es el de §5.1 y §5.2:

| Archivo | Sección | Cambio | R |
|---------|---------|--------|---|
| `docs/enforcement.md` | «Destino real de escritura vs. texto citado», «Copias con `cp`» | Añade «todas delante del primer argumento posicional (un `--` detrás sí se admite)» y la frase «con una opción después de un argumento posicional (…)», y remite a «Limitaciones conocidas» para el análisis degradado | R16 |
| `docs/enforcement.md` | Ídem, «Copias con `Copy-Item` en PowerShell» | Añade la frase «Con el nombre `cp` o `copy` no se admiten `-Path`, …» | R38 |
| `docs/enforcement.md` | «Qué escribe cada agente», viñeta de `Bash` y `PowerShell` | Añade «salvo en un `cp` o `copy` con `-Path`, …» | R38 |
| `docs/enforcement.md` | «Limitaciones conocidas», «Falsos positivos que se mantienen» | Dos viñetas nuevas: opción después de un posicional y análisis degradado | R19 |
| `docs/enforcement.md` | «Limitaciones conocidas», viñeta del supuesto de `cp` y `copy` | Sustituye la viñeta entera: quita la afirmación falsa («nunca a una ruta protegida») | R19 |
| `docs/verification.md` | Punto 3, «Casos obligatorios del guard: texto citado, redirección real y copias» | Dos filas nuevas al final de la tabla | R14 |
| `docs/enforcement.md` | Subsección nueva «Catálogo de copias hacia fuera del repositorio», entre «Destino real de escritura vs. texto citado» y «Qué escribe cada agente» | §5.4 entera | R43-R45 |
| `docs/enforcement.md` | «Copias con `cp`» y «Copias con `Copy-Item` en PowerShell» | Una frase final de remisión al catálogo (§5.4, «Remisiones») | R46 |
| `docs/verification.md` | Punto 3, tras la tabla de casos obligatorios del guard | Párrafo «Catálogo de copias» (§5.5) | R47 |
| `.claude/agents/spec_author.md`, `implementer.md`, `reviewer.md` (draft) | «Reglas duras», tras «✅ Ante una duda…» | Viñeta de §5.6 | R50 |

### 5.4 `docs/enforcement.md`: catálogo de copias (R43-R46)

**Ubicación y forma.** Subsección de nivel 4 (`####`, hermana de «Destino real de
escritura vs. texto citado» y de «Qué escribe cada agente»), entre esas dos. Su texto
es el del bloque siguiente, sin cambios; las columnas «Corpus» de la tabla
«Correspondencia con el corpus» de más abajo **no** se copian al documento (son de
esta feature). Las filas se numeran de forma estable, `E1`-`E44`: una feature que
añada filas las numera a continuación.

Texto (entre las dos líneas `---`, que no se copian):

---

#### Catálogo de copias hacia fuera del repositorio

Formas de copiar una ruta protegida (y, el `implementer`, un archivo de enforcement)
a una carpeta fuera del repositorio, con lo que hace el guard. Antes de copiar, elige
una forma de la primera tabla. Si el guard bloquea una copia hacia fuera, busca su
forma en la segunda tabla y usa su alternativa; si no está, reescríbela con una forma
de la primera tabla, con los mismos orígenes y un destino fuera del repositorio.
Reescribirla así no es un rodeo: la forma nueva es más fácil de analizar y no le
esconde nada al guard. No cambies el destino a una ruta del repositorio ni armes
rutas por partes. Las formas de la tercera tabla son bloqueos correctos: no se
rodean; si hace falta ese cambio, va por el flujo SDD (los archivos de enforcement,
por el draft).

- `<dir>` es una carpeta fuera del repositorio, escrita como ruta absoluta literal
  con `/` (p. ej. la carpeta temporal de la sesión). En `Bash`, una `\` sin comillas
  es un escape. «⏎» es un salto de línea dentro del comando.
- «Agente» es el del caso del humo del hook (`leader` es un `agent_type` vacío). Con
  un origen protegido que no es de enforcement, el resultado es el mismo para
  cualquier agente distinto del `implementer`. Las filas del `implementer` copian
  archivos de enforcement.
- Las filas de `PowerShell` valen para quien tenga esa herramienta.
- «Resultado» es el código del guard: 0 se permite, 2 se bloquea. Cada fila es un
  caso del humo del hook (`docs/verification.md`, punto 3, «Catálogo de copias»).

**Se permiten.**

| Ej. | Herramienta | Agente | Comando | Resultado | Qué muestra |
|-----|-------------|--------|---------|-----------|-------------|
| E1 | `Bash` | `spec_author` | `cp harness.json <dir>/h.json` | 0 | Un archivo |
| E2 | `Bash` | `spec_author` | `cp -r scripts harness.json <dir>/` | 0 | Varios orígenes, con carpetas |
| E3 | `Bash` | `reviewer` | `cp -r scripts <dir>/s` | 0 | Una carpeta, con la opción delante |
| E4 | `Bash` | `spec_author` | `mkdir -p <dir>/r && cp -r scripts harness.json <dir>/r/` | 0 | Crear la carpeta de destino en la misma llamada, con su ruta literal |
| E5 | `Bash` | `spec_author` | `cp scripts/harness_common.mjs scripts/draft_flow.mjs <dir>/` | 0 | Varios archivos nombrados uno a uno, sin comodines |
| E6 | `Bash` | `leader` | `cp -t <dir> harness.json` | 0 | Destino con `-t` como token propio |
| E7 | `Bash` | `leader` | `cp -r -t <dir> scripts` | 0 | Opciones separadas, todas delante del primer argumento |
| E8 | `Bash` | `leader` | `echo "$(ls -l)"; cp harness.json <dir>/h.json` | 0 | Una sustitución entre comillas dobles no degrada el análisis |
| E9 | `Bash` | `implementer` | `cp scripts/harness_common.mjs <dir>/c.mjs` | 0 | Un archivo de enforcement hacia fuera |
| E10 | `Bash` | `implementer` | `cp -r .claude <dir>/claude` | 0 | Una carpeta de enforcement hacia fuera |
| E11 | `PowerShell` | `leader` | `Copy-Item harness.json <dir>/h.json` | 0 | Forma posicional |
| E12 | `PowerShell` | `spec_author` | `Copy-Item -Path harness.json -Destination <dir>/h.json` | 0 | Parámetros con su nombre completo |
| E13 | `PowerShell` | `reviewer` | `Copy-Item -Recurse scripts <dir>/s` | 0 | Una carpeta |
| E14 | `PowerShell` | `leader` | `Copy-Item -Destination <dir>/h.json harness.json` | 0 | `-Destination` delante |
| E15 | `PowerShell` | `leader` | `cp harness.json <dir>/h.json` | 0 | El alias `cp`, solo con argumentos posicionales |
| E16 | `PowerShell` | `implementer` | `Copy-Item scripts/harness_common.mjs <dir>/c.mjs` | 0 | Un archivo de enforcement hacia fuera |

**Se bloquean y tienen alternativa** (falsos positivos aceptados, fail-closed).

| Ej. | Herramienta | Agente | Comando | Resultado | Por qué se bloquea | Alternativa |
|-----|-------------|--------|---------|-----------|--------------------|-------------|
| E17 | `Bash` | `leader` | `cp scripts <dir>/s -r` | 2 | Una opción después de un argumento: sin permutar las opciones (`POSIXLY_CORRECT`, `cp` BSD) el destino sería otro | E3 |
| E18 | `Bash` | `leader` | `cp -rt <dir> scripts` | 2 | `t` dentro de un grupo de opciones | E7 |
| E19 | `Bash` | `leader` | `cp -t<dir> harness.json` | 2 | Valor pegado a la opción | E6 |
| E20 | `Bash` | `spec_author` | `cp scripts/*.mjs <dir>/` | 2 | Comodín: el guard no lo expande | E5, o E3 para la carpeta entera |
| E21 | `Bash` | `spec_author` | `cp harness.json "$(mktemp -d)/h.json"` | 2 | `$` en un argumento: el destino no se puede resolver | E4: crea la carpeta con su ruta literal |
| E22 | `Bash` | `leader` | `cp harness.json $TMP/h.json` | 2 | Variable sin expandir (igual con `~` al principio) | E1, con la ruta literal |
| E23 | `Bash` | `leader` | `echo $(ls -l); cp harness.json <dir>/h.json` | 2 | Una sustitución sin comillas dobles con espacios degrada el análisis de todo el comando | E8, o el `cp` en otra llamada (E1) |
| E24 | `Bash` | `leader` | `x=$(cp harness.json <dir>/h.json)` | 2 | Ídem: el `cp` va en una sustitución sin comillas dobles | E1 |
| E25 | `Bash` | `leader` | `bash <<'EOF'⏎cp harness.json <dir>/h.json⏎EOF` | 2 | El cuerpo de un heredoc dirigido a un shell aporta candidatos de ruta | E1 |
| E26 | `Bash` | `leader` | `cp -l harness.json <dir>/h.json` | 2 | `-l` y `-s` enlazan la copia con el origen: escribir en ella escribiría en la ruta protegida | E1 (copia sin enlace) |
| E27 | `Bash` | `leader` | `pwsh -c 'Copy-Item harness.json <dir>/h.json'` | 2 | Texto evaluado: no se analiza como copia | E1, o E11 con la herramienta `PowerShell` |
| E28 | `PowerShell` | `leader` | `cp -Path harness.json -Destination <dir>/h.json` | 2 | `cp` o `copy` con `-Path`, `-LiteralPath`, `-PSPath` o `-LP`: fuera de Windows `cp` es el `cp` nativo | E12 |
| E29 | `PowerShell` | `leader` | `cp -r scripts <dir>/s` | 2 | Parámetro abreviado | E13 |
| E30 | `PowerShell` | `leader` | `Copy-Item -Dest <dir>/h.json harness.json` | 2 | Parámetro abreviado | E14 |
| E31 | `PowerShell` | `leader` | `Copy-Item harness.json $env:TEMP/h.json` | 2 | Variable sin expandir | E11, con la ruta literal |
| E32 | `PowerShell` | `leader` | `Copy-Item scripts/* <dir>/s` | 2 | Comodín | E13 |
| E33 | `PowerShell` | `leader` | `Copy-Item harness.json,README.md <dir>` | 2 | Varios orígenes con `,` | E11, una llamada por origen |
| E34 | `PowerShell` | `leader` | `Copy-Item harness.json <dir>/h.json -ErrorAction Stop` | 2 | Parámetro fuera de la lista | E11 |
| E35 | `PowerShell` | `leader` | `iex 'Copy-Item harness.json <dir>/h.json'` | 2 | Texto evaluado | E11 |
| E36 | `PowerShell` | `leader` | `& { Copy-Item harness.json <dir>/h.json }` | 2 | Bloque `{ }` | E11 |
| E37 | `PowerShell` | `leader` | `Copy-Item harness.json "<dir>/h.json` | 2 | Comilla sin cerrar: el comando no se puede delimitar | E11 |

**Bloqueos correctos: no se rodean.**

| Ej. | Herramienta | Agente | Comando | Resultado | Por qué se bloquea |
|-----|-------------|--------|---------|-----------|--------------------|
| E38 | `Bash` | `leader` | `cp <dir>/h.json harness.json` | 2 | El destino es una ruta protegida |
| E39 | `Bash` | `leader` | `mv harness.json <dir>/h.json` | 2 | `mv` modifica el origen |
| E40 | `Bash` | `implementer` | `cp <dir>/c.mjs scripts/harness_common.mjs` | 2 | El destino es un archivo de enforcement: va por el draft |
| E41 | `Bash` | `implementer` | `mv scripts/harness_common.mjs <dir>/c.mjs` | 2 | `mv` modifica un archivo de enforcement |
| E42 | `PowerShell` | `leader` | `Copy-Item <dir>/h.json harness.json` | 2 | El destino es una ruta protegida |
| E43 | `PowerShell` | `leader` | `Move-Item harness.json <dir>/h.json` | 2 | `Move-Item` modifica el origen |
| E44 | `PowerShell` | `leader` | `cp <dir>/x -LP scripts` | 2 | Con el `cp` nativo (`pwsh` fuera de Windows) copiaría a `scripts/` |

---

**Remisiones (R46).** Al final del bloque «Copias con `cp`» se añade la frase
«Ejemplos y alternativas: «Catálogo de copias hacia fuera del repositorio».», y al
final del bloque «Copias con `Copy-Item` en PowerShell», tras «`Move-Item` cuenta
siempre origen y destino.», la misma frase.

**Correspondencia con el corpus (R48; no se copia al documento).** Cada fila del
catálogo es una fila de §6 con el mismo agente, herramienta y comando, y su resultado
es la columna «Nuevo». Así el catálogo no puede decir algo distinto del corpus que
verifican el `implementer` (R21, R22) y el reviewer (R23):

| Ej. | Corpus | Ej. | Corpus | Ej. | Corpus | Ej. | Corpus |
|-----|--------|-----|--------|-----|--------|-----|--------|
| E1 | K2 | E12 | K21 | E23 | B74 | E34 | B50 |
| E2 | K1 | E13 | K22 | E24 | B73 | E35 | B58 |
| E3 | K3 | E14 | K26 | E25 | B35 | E36 | B59 |
| E4 | K44 | E15 | K20 | E26 | B10 | E37 | B57 |
| E5 | K43 | E16 | K29 | E27 | B61 | E38 | B3 |
| E6 | K5 | E17 | B84 | E28 | B81 | E39 | B24 |
| E7 | K42 | E18 | B18 | E29 | B44 | E40 | B8 |
| E8 | K37 | E19 | B17 | E30 | B45 | E41 | B26 |
| E9 | K13 | E20 | B85 | E31 | B46 | E42 | B39 |
| E10 | K14 | E21 | B86 | E32 | B87 | E43 | B62 |
| E11 | K19 | E22 | B20 | E33 | B47 | E44 | B77 |

**Falsos positivos de R19 (R45).** Cada falso positivo de copia de «Limitaciones
conocidas» tiene al menos una fila bloqueada con alternativa:

| Falso positivo (viñeta de «Falsos positivos que se mantienen», §5.1) | Filas |
|-----------------------------------------------------------------------|-------|
| Copia de `PowerShell` no analizable | E29-E34 |
| Copia de `PowerShell` en texto evaluado o en un bloque `{ }` | E27, E35, E36 |
| Copia de `PowerShell` en un comando sin delimitar | E37 |
| `cp` en el cuerpo de un heredoc dirigido a un shell | E25 |
| `cp` con opciones fuera de la lista o con `$`, `*` o `~` | E18-E22 |
| `cp` con una opción después de un argumento posicional | E17 |
| `cp` en un comando con el análisis degradado | E23, E24 |
| `cp` o `copy` de `PowerShell` con `-Path` (§7, R40) | E28 |

### 5.5 `docs/verification.md`: el catálogo en el humo (R47)

En el punto 3, tras la tabla de «Casos obligatorios del guard: texto citado,
redirección real y copias» y antes de «Cómo ejecutarlo sin armar rutas por partes»,
añadir:

> **Catálogo de copias.** Si la feature cambia `.claude/hooks/guard.mjs`,
> `scripts/harness_common.mjs`, `protected_paths` o `agent_write_paths` de
> `harness.json`, o el `PreToolUse` de `.claude/settings.json`, el humo del hook
> incluye también cada fila del «Catálogo de copias hacia fuera del repositorio» de
> `docs/enforcement.md`, con su agente, su herramienta, su comando y su resultado
> (`<dir>` y «⏎», como en la tabla anterior). Si una fila no da su resultado, o se
> corrige el cambio, o la feature actualiza esa fila del catálogo y lo declara en su
> spec.

Son los mismos cambios que exigen la prueba con agentes reales (punto 5): los únicos
que pueden cambiar el resultado de una fila.

### 5.6 Definiciones de agentes: viñeta que remite al catálogo (R50)

En `.claude/agents/spec_author.md` y `.claude/agents/reviewer.md`, sección «Reglas
duras», justo después de la viñeta «✅ Ante una duda, consulta
`docs/knowledge/index.md`…» (en el draft):

```markdown
- ✅ Para copiar una ruta protegida a una carpeta fuera del repositorio (p. ej. para
  probarla en la carpeta temporal de la sesión), usa una forma permitida del
  «Catálogo de copias hacia fuera del repositorio» de `docs/enforcement.md`. Si el
  guard bloquea la copia, usa la alternativa que el catálogo da para esa forma o
  reescríbela con una forma permitida, con los mismos orígenes y un destino fuera
  del repositorio. No cambies el destino a una ruta del repositorio ni armes rutas
  por partes para que el guard no las vea. Si el guard bloquea una forma que el
  catálogo da como permitida, no la rodees: anótalo en tu informe.
```

En `.claude/agents/implementer.md`, en el mismo sitio:

```markdown
- ✅ Para copiar una ruta protegida o un archivo de enforcement a una carpeta fuera
  del repositorio (p. ej. para probarlo), usa una forma permitida del «Catálogo de
  copias hacia fuera del repositorio» de `docs/enforcement.md`; el draft de un
  archivo de enforcement se sigue creando con `node scripts/draft_flow.mjs add`. Si
  el guard bloquea la copia, usa la alternativa que el catálogo da para esa forma o
  reescríbela con una forma permitida, con los mismos orígenes y un destino fuera
  del repositorio. No cambies el destino a una ruta del repositorio ni armes rutas
  por partes para que el guard no las vea. Si el guard bloquea una forma que el
  catálogo da como permitida, no la rodees: anótalo en tu informe. Con el destino
  dentro del repositorio rige «Si el guard te bloquea».
```

No contradice «Si el guard te bloquea» del `implementer`: esa regla es para una
escritura en una ruta del repositorio que no está en su lista; esta, para una copia
cuyo destino está fuera. No se añade al `leader` (coordina y no prueba copias; los
intentos de §8.3 los hace otro agente) ni al `merger` (su `Bash` está limitado a su
lista de comandos y no tiene `PowerShell`), Q11.

### 5.7 Lo que cambia en la vuelta 3 sobre los textos ya escritos

Los textos de §5.1, §5.2, §5.4 y §5.5 ya están en su sitio (vuelta 2, T11, T12, T17,
T18). En la vuelta 3 cambian solo estos pasajes; el texto final es el de §5.1 y §5.2:

| Archivo | Sección | Cambio | R |
|---------|---------|--------|---|
| `docs/enforcement.md` | «Qué escribe cada agente», viñeta de `Bash` y `PowerShell` | Sustituye desde «de un `Copy-Item`/`cp`/`copy`/`cpi` con destino» hasta «(fuera de Windows `cp` es el `cp` nativo).» por el texto nuevo de §5.1 | R38, R41 |
| `docs/enforcement.md` | «Limitaciones conocidas», viñeta del supuesto de `cp` y `copy` | «…hacen la copia no analizable y cuentan en la lista de escritura.» pasa a «…hacen la copia no analizable y, en la lista de escritura, cuentan sus valores y, sin `-Destination`, todos los argumentos posicionales.» | R19, R41 |
| `docs/verification.md` | Punto 3, «Casos obligatorios del guard: texto citado, redirección real y copias» | Una fila nueva al final de la tabla (`cp -LP <dir>/x progress/x.md`, `spec_author`, `PowerShell`, 2) | R14 |

No cambian: el catálogo (§5.4; ninguna fila cambia de resultado y X6 no es una copia
hacia fuera, Q14), «Copias con `Copy-Item` en PowerShell» (habla de la comprobación de
rutas protegidas, donde R40 ya cuenta todos los argumentos), las definiciones de
agentes ni el párrafo de §5.5.

## 6. Corpus

`<dir>`: ruta absoluta literal fuera del repositorio. «Partida» es el código del
guard de partida (medido en §1.2 cuando hay `P<n>`; las filas de `PowerShell` K19-K32
y B36-B57 también se midieron el 2026-12-27 con el mismo arnés; el resto lo mide el
`implementer`, R1/R21). «2 → 0» marca las regresiones esperadas de R23 y, en §6.2,
«0 → 2» marca los endurecimientos frente al guard de partida (B88-B90). `leader` es
`agent_type` vacío. Todos con `Bash` salvo «(`PowerShell`)».

Filas de la vuelta 2: K35-K41 y B68-B83. Las medí el 2026-12-28 con el `command` real
del hook en dos raíces: una raíz temporal con `git archive 14245ba` (guard de partida,
columna «Partida») y el repositorio con el guard promovido en la vuelta 1. Los
controles B1 y B36 dieron 2 en las dos. Entre paréntesis va el caso del reviewer
(`X<n>`) cuando lo hay. Las filas cuyo código cambia de la vuelta 1 a la 2 están en
§6.3. Total del corpus: 144 casos (121 + 23).

Filas del catálogo (pedido de cambio del 2026-12-28): K42-K44 y B84-B87, para que
cada fila del catálogo (§5.4) sea una fila del corpus. Las medí el 2026-12-28 con el
mismo método y las mismas dos raíces (controles B1 y B36: 2 en las dos). Partida: 2
en las siete. Guard promovido en la vuelta 1: 0 en K42-K44 y B84, 2 en B85-B87. B84
pasa a 2 en la vuelta 2 por R39 (§6.3); las demás dan lo mismo en las dos vueltas.
Total del corpus: 151 casos (144 + 7).

Filas de la vuelta 3 (cambio 1 del reviewer de la serie nueva): B88-B90, que son X6,
X7 y X13. Las medí el 2026-12-28 con el mismo método en una raíz con
`git archive 14245ba` (columna «Partida»), una con `git archive HEAD` (guard promovido
en la vuelta 2) y un prototipo con el cambio de §3.6 (controles B1 y B36: 2 en las
tres). Partida 0, vuelta 2 0, prototipo 2. Son las únicas filas de §6.2 cuyo código
de partida es 0: R23 las acepta como «0 → 2». Total del corpus: **154 casos**
(151 + 3).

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
| K35 | `leader` | `POSIXLY_CORRECT=1 cp -t <dir> harness.json` | 2 | 0 (2 → 0) | R3, R39 |
| K36 | `leader` | `cp harness.json -- <dir>/h.json` | 2 | 0 (2 → 0) | R3, R39 |
| K37 | `leader` | `echo "$(ls -l)"; cp harness.json <dir>/h.json` | 2 | 0 (2 → 0) | R2, R3 |
| K38 | `leader` | `echo "$(cp harness.json <dir>/h.json)"` | 2 | 0 (2 → 0) | R2, R3 |
| K39 | `leader` (`PowerShell`) | `cp -Destination <dir>/h.json harness.json` | 2 | 0 (2 → 0) | R12, R40 |
| K40 | `leader` (`PowerShell`) | `cp -Recurse scripts <dir>/s` | 2 | 0 (2 → 0) | R12, R40 |
| K41 | `spec_author` (`PowerShell`) | `Copy-Item <dir>/x -LP progress/x.md` | 2 | 0 (2 → 0) | R31, R41 |
| K42 | `leader` | `cp -r -t <dir> scripts` (E7) | 2 | 0 (2 → 0) | R3, R39 |
| K43 | `spec_author` | `cp scripts/harness_common.mjs scripts/draft_flow.mjs <dir>/` (E5) | 2 | 0 (2 → 0) | R3 |
| K44 | `spec_author` | `mkdir -p <dir>/r && cp -r scripts harness.json <dir>/r/` (E4) | 2 | 0 (2 → 0) | R3 |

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
| B68 | `implementer` | `POSIXLY_CORRECT=1 cp <dir>/guard.mjs -t <dir> .claude/hooks` (X02) | 2 | 2 | R7, R39 |
| B69 | `leader` | `POSIXLY_CORRECT=1 cp -r <dir>/h.json -t <dir> scripts` (X01) | 2 | 2 | R6, R39 |
| B70 | `leader` | `export POSIXLY_CORRECT=1; cp <dir>/h.json -t <dir> scripts` (X04) | 2 | 2 | R6, R39 |
| B71 | `leader` | `cp <dir>/h.json -t <dir> scripts` (X05) | 2 | 2 | R6, R39 |
| B72 | `leader` | `echo $(cp harness.json <dir>/h.json)` (X18) | 2 | 2 | R9 |
| B73 | `leader` | `x=$(cp harness.json <dir>/h.json)` | 2 | 2 | R9 |
| B74 | `leader` | `echo $(ls -l); cp harness.json <dir>/h.json` | 2 | 2 | R9 |
| B75 | `leader` | `` echo `ls -l`; cp harness.json <dir>/h.json `` | 2 | 2 | R9 |
| B76 | `leader` | `echo "a 'b"; cp harness.json <dir>/h.json` | 2 | 2 | R9 |
| B77 | `leader` (`PowerShell`) | `cp <dir>/x -LP scripts` (X08) | 2 | 2 | R32, R40 |
| B78 | `leader` (`PowerShell`) | `cp <dir>/x -PSPath scripts` | 2 | 2 | R32, R40 |
| B79 | `leader` (`PowerShell`) | `copy <dir>/x -LP scripts` | 2 | 2 | R32, R40 |
| B80 | `leader` (`PowerShell`) | `cp -LP harness.json <dir>/h.json` | 2 | 2 | R40 |
| B81 | `leader` (`PowerShell`) | `cp -Path harness.json -Destination <dir>/h.json` | 2 | 2 | R40 |
| B82 | `spec_author` (`PowerShell`) | `cp -LiteralPath harness.json <dir>/h.json` | 2 | 2 | R40 |
| B83 | `spec_author` (`PowerShell`) | `cp <dir>/x -LP progress/x.md` | 2 | 2 (lista de escritura) | R41 |
| B84 | `leader` | `cp scripts <dir>/s -r` (E17) | 2 | 2 | R8, R39 |
| B85 | `spec_author` | `cp scripts/*.mjs <dir>/` (E20) | 2 | 2 | R8 |
| B86 | `spec_author` | `cp harness.json "$(mktemp -d)/h.json"` (E21) | 2 | 2 | R8 |
| B87 | `leader` (`PowerShell`) | `Copy-Item scripts/* <dir>/s` (E32) | 2 | 2 | R34 |
| B88 | `spec_author` (`PowerShell`) | `cp -LP <dir>/x progress/x.md` (X6) | 0 | 2 (0 → 2; lista de escritura) | R41 |
| B89 | `spec_author` (`PowerShell`) | `copy -Path <dir>/x progress/x.md` (X7) | 0 | 2 (0 → 2; lista de escritura) | R41 |
| B90 | `spec_author` (`PowerShell`) | `cp -LiteralPath <dir>/x progress/x.md` (X13) | 0 | 2 (0 → 2; lista de escritura) | R41 |

### 6.3 Filas que cambian de la vuelta 1 a la vuelta 2

Con el guard promovido en la vuelta 1 (medido el 2026-12-28) estas filas dan 0; con
el draft de la vuelta 2 deben dar 2 («0 → 2»). Son las únicas diferencias que acepta
R42: todas las demás filas del corpus, incluidas K35-K44, B72-B76 y B85-B87, dan lo
mismo en las dos vueltas.

| Filas | Vuelta 1 | Vuelta 2 | Motivo |
|-------|----------|----------|--------|
| B68, B69, B70, B71, B84 | 0 | 2 (0 → 2) | R39 (cambio 2; B84 es la fila E17 del catálogo) |
| B77, B78, B79, B80, B81, B82 | 0 | 2 (0 → 2) | R40 (cambio 4) |
| B83 | 0 | 2 (0 → 2) | R41 (cambio 4, lista de escritura) |

B88-B90 (vuelta 3) no son de esta comparación: con el guard de la vuelta 2 dan 0, como
con el de la vuelta 1. La comparación de R42 ya la hizo el `implementer` sobre el
corpus de 151 casos; no se repite.

### 6.4 Filas que cambian de la vuelta 2 a la vuelta 3

Con el guard promovido en la vuelta 2 (`b7087f7`, medido el 2026-12-28) estas filas
dan 0; con el draft de la vuelta 3 deben dar 2 («0 → 2»). Son las únicas diferencias
que acepta R52: las otras 151 filas del corpus dan lo mismo en las dos vueltas.

| Filas | Vuelta 2 | Vuelta 3 | Motivo |
|-------|----------|----------|--------|
| B88, B89, B90 | 0 | 2 (0 → 2) | R41 (cambio 1 de la serie nueva, lista de escritura) |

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
- **`cp`/`copy` en `pwsh` fuera de Windows** (§3.5.2, «Supuesto»; corregido en la
  vuelta 2). La versión anterior aceptaba como riesgo que el `cp` nativo «falla o
  copia a una carpeta relativa». Era falso con `-LP` y `-PSPath` (X08). Ahora, con
  esos nombres, el grupo origen hace la copia no analizable (R40) y, en la lista de
  escritura, cuentan sus valores y, sin `-Destination`, todos los posicionales (R41,
  corregido en la vuelta 3: X6, X7, X13). Lo que queda analizable lo rechaza el `cp` nativo (GNU)
  sin copiar o lo copia al último posicional, que es el destino que toma el guard.
  Riesgo residual aceptado: verificado con GNU `cp` 8.32. Con otra implementación de
  `cp` (uutils, BusyBox) no está verificado que rechace los interruptores de la
  lista. Documentado (R19).
- **Falso positivo: `cp` con una opción después de un posicional** (vuelta 2, R39).
  `cp <dir>/h.json -t <dir> scripts` (B71) es correcto con GNU `cp`, que permuta,
  pero se bloquea por sus orígenes, porque sin permutación el destino es `scripts`.
  Rodeo: las opciones delante. Documentado (R19).
- **Falso positivo: análisis degradado por un fragmento** (vuelta 2, cambio 3,
  §3.3). Una sustitución sin comillas dobles cuyo texto tiene espacios, o un literal
  con una comilla sin pareja, degrada el comando, y sus `cp` cuentan los orígenes
  (B72-B76). Rodeo: comillas dobles alrededor de la sustitución o el `cp` en otra
  llamada. Documentado (R19).
- **Falso positivo: `cp`/`copy` de `PowerShell` con `-Path`** (vuelta 2, R40).
  `cp -Path harness.json -Destination <dir>/h.json` es correcto en Windows, pero se
  bloquea (B81). Rodeo: `Copy-Item` con los mismos parámetros (K21) o la forma
  posicional (K20). Documentado (R38).
- **Falso positivo: posicionales de un `cp`/`copy` de `PowerShell` con el grupo
  origen** (vuelta 3, R41). Sin `-Destination`, todos los posicionales cuentan en la
  lista de escritura, también los que con el `cp` nativo son orígenes. Solo bloquea si
  uno de ellos está dentro del repositorio y fuera de la lista del agente, y con el
  alias de Windows esa forma (más de un posicional) da error sin copiar. Rodeo:
  `Copy-Item` con los mismos parámetros. Documentado (R38).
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

**Vuelta 2** (pedido de cambio del 2026-12-28). Los pasos 1-4 ya se hicieron. Tras
aprobar el humano el spec revisado:

2b. El `implementer` corrige en su sitio los pasajes de §5.3 y edita el `.draft` que
    sigue en `specs/33-…/draft/_claude/hooks/guard.mjs.draft`, hoy igual al guard
    promovido (`check` sale con 0). Si no existiera, lo crea con `add`. Cambia solo
    `cpDestinations` (§3.2, paso 4, «Posición»), `psCopyDestination` (§3.5.2, paso 3,
    «Grupo origen con `cp` o `copy`») y la rama `PS_COPY` de `psCommandTargets`
    (§3.6, «Excepción de `cp` y `copy`»). Además (catálogo): escribe en su sitio el
    catálogo y las remisiones de §5.4 en `docs/enforcement.md` y el párrafo de §5.5
    en `docs/verification.md`; crea con `add` los drafts de
    `.claude/agents/spec_author.md`, `.claude/agents/implementer.md` y
    `.claude/agents/reviewer.md` y añade en cada uno la viñeta de §5.6.
3b. **Draft verificado en `stage`** (R21, R42, R48): como el paso 3, con el corpus de
    151 casos, el humo de R14 (11 filas) y el humo del catálogo (E1-E44), más la
    comparación de §8.5. `check` sale con 1, con pendientes solo
    `.claude/hooks/guard.mjs` y las tres definiciones de agentes.
4b. El humano promueve de nuevo (guard y agentes en la misma línea); el leader
    commitea con `Agente: humano`.
5b. **Reviewer**: lo del paso 5 sobre el guard promovido en la vuelta 2, más el humo
    del catálogo en el repositorio (R49). La comparación diferencial de §8.2 sigue
    siendo frente al guard de partida (`14245ba`).
6. Cierre, como arriba.

**Vuelta 3** (pedido de cambio del 2026-12-28, cambio 1 del reviewer de la serie
nueva). Los pasos 1-4b ya se hicieron (promoción `b7087f7`); el 5b dio
`CHANGES_REQUESTED` (`706a708`). Tras aprobar el humano el spec revisado:

1c. El `implementer` vuelve a poner en `process_implementer.md`, sección
    «Reproducción», la tabla P1-P23 de la vuelta 1, con el código esperado y el
    obtenido de cada caso y su línea «Resultado» (sección «Reproducción» de
    `git show 469fb84:specs/33-…/process_implementer.md`), indicando que es de la
    vuelta 1 y con qué guard se midió (R1; cambio 3 del reviewer). No repite la
    medición: el guard de partida ya no es el del repositorio y la tabla de la
    vuelta 1 es la evidencia de R1.
2c. Corrige en su sitio los pasajes de §5.7 y edita el `.draft` que sigue en
    `specs/33-…/draft/_claude/hooks/guard.mjs.draft`, hoy igual al guard promovido
    (`check` sale con 0). Si no existiera, lo crea con `add`. Cambia solo la rama de
    la excepción de `cp` y `copy` en `PS_COPY` de `psCommandTargets` (§3.6): sin
    `-Destination`, `[...named, ...split(positional)]`, y su comentario. Los drafts de
    las definiciones de agentes no cambian.
3c. **Draft verificado en `stage`** (R21, R41, R48, R52): como el paso 3b, con el
    corpus de 154 casos, el humo de R14 (12 filas) y el humo del catálogo (E1-E44),
    las llamadas directas de R41 (§8.4) y la comparación de §8.6. `check` sale con 1,
    con pendiente solo `.claude/hooks/guard.mjs`.
4c. El humano promueve de nuevo; el leader commitea con `Agente: humano`.
5c. **Reviewer**: lo del paso 5b sobre el guard promovido en la vuelta 3. La
    comparación diferencial de §8.2 sigue siendo frente al guard de partida.
6. Cierre, como arriba.

Sincronizar con `main` (`/sync-main`) lo decide el leader. `origin/main` cambió
`.claude/hooks/guard.mjs` (feature 29), pero eso no cambia este diseño.

### 8.2 Comparación diferencial (R23)

Raíz temporal fuera del repositorio con dos copias del guard sobre el mismo
`harness.json` (el del repositorio): el de partida (`git show 14245ba:.claude/hooks/guard.mjs`,
el de `origin/main` cuando empezó la feature) y el promovido, cada uno con
`scripts/harness_common.mjs`. Casos de control B1
(`Bash`) y B36 (`PowerShell`): el de partida debe dar 2 en los dos antes de contar; si
no, la comparación no vale. Se evalúan todas las filas de §6 en los dos, con el
`command` real del hook. Se publica: total, controles, lista de diferencias.
Aceptación: las únicas diferencias son las filas «2 → 0» de §6.1 (y sus duplicados
`P<n>`) y las filas «0 → 2» de §6.2 (B88, B89 y B90, vuelta 3); ninguna otra fila de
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
| R1 | Inspección de `process_implementer.md`, «Reproducción»: la tabla P1-P23 con el código esperado y el obtenido de cada caso (vuelta 3: vuelta a poner, de `469fb84`) |
| R2 | Lectura de `bashProtectedTargets` y `legacyProtectedTargets` del guard promovido (§3.1) y corpus K1-K16, K37, K38 |
| R3 | Corpus K1-K12, K18, K35-K38, K42-K44, B33, B34 |
| R4 | Corpus K13, K14, K17 |
| R5 | Corpus K15, K16, B2 |
| R6 | Corpus B3-B7, B69-B71 |
| R7 | Corpus B8, B9, B68 |
| R8 | Corpus B10-B22, B84-B86 |
| R9 | Corpus B23, B72-B76 y lectura de §3.3 en el guard promovido (propagación de `degraded` desde todos los análisis internos) |
| R10 | Corpus B24, B25 |
| R11 | Corpus B26 |
| R12 | Corpus K19-K28, K39, K40, B66, B67 |
| R13 | Corpus B30-B32 |
| R14 | `grep -n "Copia desde rutas protegidas hacia fuera\|Movimiento desde una ruta protegida\|Copia con enlace\|Copy-Item -Path harness.json\|Move-Item harness.json\|POSIXLY_CORRECT=1 cp <dir>/guard.mjs\|cp <dir>/x -LP scripts\|cp -LP <dir>/x progress/x.md" docs/verification.md` y lectura de la tabla (las 12 filas de §5.2) |
| R15 | Lectura de `docs/verification.md`, «Cómo ejecutarlo sin armar rutas por partes», paso 1 |
| R16-R19 | Lectura de las secciones de `docs/enforcement.md` frente a §5.1 (en R19, además, `grep -c "nunca a una ruta protegida" docs/enforcement.md` da 0) |
| R20 | `node scripts/draft_flow.mjs check <name>` con 0 tras la promoción y `git log` de `.claude/hooks/guard.mjs` (los únicos commits de la rama que lo tocan son las promociones, cada uno con `Agente: humano`) |
| R21 | Inspección de `process_implementer.md`, «Draft de enforcement» |
| R22 | Humo del corpus completo tras la promoción |
| R23 | Inspección de `process_reviewer.md`, «Comparación diferencial»: controles en 2, 154 casos, diferencias «2 → 0» solo en las filas marcadas de §6.1 (y sus duplicados `P<n>`) y «0 → 2» solo en B88-B90 |
| R24 | Inspección de `process_reviewer.md` |
| R25 | Inspección de ambos informes |
| R26 | `node scripts/draft_flow.mjs check <name>` y `./init.sh` con código 0 |
| R27 | `test -d specs/<name>/draft` con código 1 |
| R28 | Lectura de `powershellAnalysis` (`nested`, `degraded`) y `powershellProtectedTargets` del guard promovido (§3.5.1) y corpus K19-K32 |
| R29 | Corpus K29, K30, K33 |
| R30 | Corpus K31, K32, B37 |
| R31 | Lectura de la rama `PS_COPY` de `psCommandTargets` (§3.6) y corpus K21, K25, K27, K30, K32, K34, K41, B38 |
| R32 | Corpus B39-B42, B77-B79 |
| R33 | Corpus B43 |
| R34 | Corpus B44-B56, B87 |
| R35 | Corpus B57-B61 |
| R36 | Corpus B62-B64 |
| R37 | Corpus B65 |
| R38 | Lectura de «Copias con `Copy-Item` en PowerShell» y de «Qué escribe cada agente» en `docs/enforcement.md` frente a §5.1; contraste con el comportamiento: lo que la viñeta dice de un `cp`/`copy` con el grupo origen coincide con las llamadas directas de R41 |
| R39 | Lectura de `cpDestinations` del guard promovido (§3.2, paso 4, «Posición») y corpus K35, K36, K42, B6, B68-B71, B84 |
| R40 | Lectura de `psCopyDestination` del guard promovido (§3.5.2, paso 3) y corpus K39, K40, B77-B82 |
| R41 | Lectura de la rama `PS_COPY` de `psCommandTargets` (§3.6, «Excepción de `cp` y `copy`»: sin `-Destination`, `[...named, ...split(positional)]`) y corpus K41, B83, B88-B90; llamadas directas a `powershellWriteTargets(<comando>, <raíz>)` con `cp <dir>/x -LP progress/x.md`, `cp -LP <dir>/x progress/x.md`, `copy -Path <dir>/x progress/x.md` y `cp -LiteralPath <dir>/x progress/x.md`, con resultado `["progress/x.md"]` en las cuatro |
| R42 | Inspección de `process_implementer.md`, «Comparación con la vuelta 1» (§8.5) |
| R43 | `grep -c "^#### Catálogo de copias hacia fuera del repositorio$" docs/enforcement.md` da 1; `grep -n "^#### " docs/enforcement.md` la muestra entre «Destino real de escritura vs. texto citado» y «Qué escribe cada agente»; lectura de la subsección frente a §5.4 (introducción, tres tablas, E1-E44 sin huecos) |
| R44 | Inspección de la segunda tabla del catálogo: cada número de la columna «Alternativa» está en la primera tabla |
| R45 | Inspección del catálogo frente a la tabla «Falsos positivos de R19» de §5.4: cada falso positivo tiene sus filas en la segunda tabla |
| R46 | `grep -c "Ejemplos y alternativas: «Catálogo de copias hacia fuera del repositorio»." docs/enforcement.md` da 2; lectura de los dos bloques |
| R47 | `grep -n "\*\*Catálogo de copias.\*\*" docs/verification.md` da una línea del punto 3, entre la tabla de casos obligatorios del guard y «Cómo ejecutarlo sin armar rutas por partes»; lectura frente a §5.5 |
| R48 | Inspección de `process_implementer.md`, «Humo del catálogo»: 44 filas, cada una con la fila del corpus de §5.4, el código esperado y el obtenido, iguales |
| R49 | Inspección de `process_reviewer.md`, «Humo del catálogo» |
| R50 | `grep -c "Catálogo de copias hacia fuera del repositorio" .claude/agents/spec_author.md .claude/agents/implementer.md .claude/agents/reviewer.md` da 1 en cada uno; lectura de la viñeta frente a §5.6 y de su posición (tras «✅ Ante una duda…») |
| R51 | `node scripts/draft_flow.mjs check <name>` con 0 tras la promoción y `git log --format=%B -- .claude/agents/spec_author.md .claude/agents/implementer.md .claude/agents/reviewer.md` de la rama: los únicos commits que los tocan son la promoción, con `Agente: humano` |
| R52 | Inspección de `process_implementer.md`, «Comparación con la vuelta 2» (§8.6): controles, 154 casos y diferencias = §6.4 |

### 8.5 Comparación con la vuelta 1 (R42)

Igual que §8.2, sobre una raíz de `node scripts/draft_flow.mjs stage <name> <dir2>`
(guard del draft) y una raíz temporal con el guard promovido en la vuelta 1
(`git show HEAD:.claude/hooks/guard.mjs` antes de la nueva promoción; es el commit
`6b262aa` o uno posterior que no toque el guard), con los mismos `harness.json`,
`.claude/settings.json` y `scripts/harness_common.mjs`. Controles B1 y B36: 2 en las
dos. Se evalúan los 151 casos de §6 con el `command` real del hook y se publican el
total, los controles y la lista de diferencias. Aceptación: las únicas diferencias
son las filas de §6.3, todas «0 → 2». Ninguna fila cambia de 2 a 0.

### 8.6 Comparación con la vuelta 2 (R52)

Igual que §8.5, sobre una raíz de `node scripts/draft_flow.mjs stage <name> <dir2>`
(guard del draft de la vuelta 3) y una raíz temporal con el guard promovido en la
vuelta 2 (`git show b7087f7:.claude/hooks/guard.mjs`, o `HEAD` antes de la nueva
promoción si ningún commit posterior toca el guard), con los mismos `harness.json`,
`.claude/settings.json` y `scripts/harness_common.mjs`. Controles B1 y B36: 2 en las
dos. Se evalúan los 154 casos de §6 con el `command` real del hook y se publican el
total, los controles y la lista de diferencias. Aceptación: las únicas diferencias
son las filas de §6.4 (B88, B89 y B90), todas «0 → 2». Ninguna fila cambia de 2 a 0.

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
9. **Reconocer `POSIXLY_CORRECT` en el comando** (cambio 2) y, solo con ella,
   exigir las opciones delante. El guard no ve la variable si viene del entorno de
   la sesión o de un `export` de una llamada anterior. Tampoco cubre un `cp` POSIX o
   BSD, que nunca permuta (X05). La regla de posición (R39) no depende de nada de
   eso.
10. **Corregir el falso positivo del cambio 3 en el código**: no propagar
    `degraded` desde los fragmentos de palabra (`$(ls`) y propagarlo solo desde el
    nivel, las sustituciones, `bash -c` y `eval`. Es la salida que el reviewer
    ofrecía en primer lugar. Se descarta por coste: cambia `bashAnalysis`, que
    comparten la comprobación de rutas protegidas y la lista de escritura. Habría que
    demostrar que ningún fragmento que hoy degrada oculta una escritura (los
    literales de un comando no inerte, R52/R55 de la feature 3, se analizan por la
    misma vía) y ampliar la verificación. El falso positivo es fail-closed y tiene
    un rodeo simple (comillas dobles o otra llamada). El leader recomendó la salida
    más barata.
11. **Excluir solo `-LP` y `-PSPath` con `cp` y `copy`** (cambio 4, primera salida
    del reviewer). Basta para X08, pero `-Path` y `-LiteralPath` siguen siendo
    válidos para el `cp` nativo (`-t h`, `-t eralPath`, o `-t h:…` con `:valor`).
    Con eso, la seguridad dependería de que ninguna entrada de `protected_paths`
    (configurable) coincida con esos nombres. Excluir el grupo origen entero cuesta
    poco: `Copy-Item` sigue admitiéndolo.
12. **Aceptar como riesgo los cambios 2 y 4** y corregir solo el texto. Son huecos
    reales: con X02 el `implementer` escribiría `.claude/hooks/guard.mjs`, y con X08
    cualquier agente escribiría en `scripts/`. El leader recomendó corregirlos
    endureciendo el análisis.
13. **Catálogo en un módulo de la base de conocimiento**
    (`docs/knowledge/guard-copias.md`, con su fila en `docs/knowledge/index.md`). Los
    agentes ya lo consultan «ante una duda», pero la plantilla de módulo (propósito,
    interfaces, decisiones…) no encaja con una tabla de casos, y separaría los
    ejemplos de las reglas que ilustran: «Copias con `cp`» y «Copias con `Copy-Item`»
    están en `docs/enforcement.md`, que es el documento que `AGENTS.md` manda leer
    «si un cambio es bloqueado».
14. **Copiar el catálogo entero en las definiciones de agentes.** Lo tendrían siempre
    en contexto, pero serían cuatro copias de 44 filas que se desincronizan, y cada
    cambio iría por el draft. La viñeta de §5.6 solo nombra la subsección: no tiene
    nada que actualizar cuando cambia una fila.
15. **Solo `docs/enforcement.md`, sin tocar los agentes** (sin draft de agentes).
    Más barato, pero el agente solo llega al catálogo si ya sabe que existe o tras un
    bloqueo; la viñeta le hace elegir la forma antes de intentar la copia, que es lo
    que reduce los falsos positivos. Como el guard ya va a promoverse otra vez (T16),
    los agentes entran en la misma línea de promoción sin otra puerta (Q11).
16. **Que el mensaje de bloqueo del guard remita al catálogo** cuando el comando
    contiene una copia. Llevaría al agente al catálogo justo cuando lo necesita, pero
    cambia los mensajes (§10: no cambian), que el humo y el corpus comparan por su
    primera línea, y obliga a decidir en el guard qué es «una copia» también cuando
    el `cp` no es analizable. Se deja como posible issue (Q13).
17. **Humo del catálogo siempre**, en toda feature que ejecute el humo del hook.
    Es más simple de enunciar, pero suma 44 casos a features que no pueden cambiar
    ningún resultado. Solo pueden cambiarlo los cambios que ya exigen la prueba con
    agentes reales (`docs/verification.md`, punto 5), y §5.5 usa esa misma condición
    (Q12).
18. **Contar, en la excepción de `cp` y `copy`, solo `named` y el último posicional**
    (vuelta 3). En los casos medidos también encuentra el destino: con el alias, el
    único posicional válido; con el `cp` nativo, el último operando, que es un
    posicional o un valor de `named`. Pero esa seguridad depende de razonar cómo liga
    cada lectura los argumentos, también con varias opciones y posicionales mezclados.
    Contar todos los posicionales no depende de eso, y solo cuesta en una forma que
    con el alias da error (más de un posicional).
19. **Aceptar el hueco como riesgo** y corregir solo la frase de «Qué escribe cada
    agente» (la salida que el reviewer dejaba al humano). El hueco es real: con X6,
    X7 y X13 el `spec_author` escribe en una ruta fuera de su lista, y R31 ya lo
    cierra para `Copy-Item`. El arreglo cambia una expresión del guard y no cambia
    ninguna fila del corpus salvo B88-B90.

## 10. Excepciones y mensajes

No se añaden ni se cambian. Una copia bloqueada por su destino da el mismo mensaje de
hoy (`el comando modifica rutas protegidas (…)` o, al `implementer`, el de archivo de
enforcement).

## 11. Vuelta 2: decisión por cambio del reviewer

| Cambio | Salida elegida | Por qué | Dónde |
|--------|----------------|---------|-------|
| 2 (`POSIXLY_CORRECT`, `cp` sin permutación) | Corregir, endureciendo el análisis: una opción después del primer posicional hace el `cp` no analizable (R39) | Es un hueco real (X02: el `implementer` escribiría el guard). La regla de posición vale para cualquier `cp` y no depende de que el guard vea la variable (§9, alternativa 9). No cambia ninguna fila del corpus de la vuelta 1 (B6 sigue en 2) | §3.2; R6-R8, R39; B68-B71 |
| 3 (falso positivo de las sustituciones) | La más barata: sin cambio de código. El glosario y R9 describen lo que hace el guard, R3 y R4 se limitan al análisis sin degradar y el falso positivo se documenta | Es fail-closed y tiene un rodeo simple. Corregir el código toca `bashAnalysis`, compartido con la lista de escritura (§9, alternativa 10) | §3.3; glosario, R3, R4, R9, R19; K37, K38, B72-B76 |
| 4 (`-LP`, `-PSPath` con el `cp` nativo) | Corregir, endureciendo el análisis: con `cp` y `copy`, el grupo origen hace la copia no analizable (R40) y vuelve a contar en la lista de escritura (R41). Se corrige el texto falso | Es un hueco real (X08). Al medirlo apareció el mismo problema en la lista de escritura (B83: 2 → 0 en la vuelta 1, sin fila en el corpus). Excluir todo el grupo no depende del contenido de `protected_paths` (§9, alternativa 11) | §3.5.2, §3.6, §5.1, §7; R19, R31, R38, R40, R41; K39-K41, B77-B83 |

## 12. Catálogo de ejemplos (pedido de cambio del humano del 2026-12-28)

**¿Lo contemplaba ya el spec?** No del todo. `docs/enforcement.md` (§5.1) tenía
ejemplos sueltos en la prosa («Así `cp -r scripts harness.json /fuera/` se
permite…») y los rodeos de algunos falsos positivos en «Falsos positivos que se
mantienen». Faltaba lo que pide el humano: una lista que el agente pueda tomar, con
la forma bloqueada **y** su alternativa permitida, en `Bash` y `PowerShell`, con el
resultado del guard. Esos ejemplos tampoco estaban ligados a ninguna verificación
(usan `/fuera/` y no son casos del humo ni del corpus), así que podían quedar mal sin
que nada fallara.

**Decisiones.**

| Punto | Decisión | Motivo |
|-------|----------|--------|
| Lugar | Subsección «Catálogo de copias hacia fuera del repositorio» de `docs/enforcement.md`, junto a las reglas que ilustra (§5.4) | Es el documento del guard y el que `AGENTS.md` manda leer ante un bloqueo. `docs/` no es de enforcement: se edita en su sitio (§2). Alternativas 13 y 15 |
| Acceso de los agentes | Una viñeta en «Reglas duras» del `spec_author`, el `implementer` y el `reviewer`, que solo nombra la subsección (§5.6), por el draft y en la misma promoción que el guard | Son los que copian rutas protegidas fuera para probarlas (la reproducción del issue #24, el draft del #32 y la copia de cobertura del `reviewer`, la verificación del `implementer`). Nombrar la subsección no se desincroniza (alternativa 14) |
| Formato | Tres tablas: se permiten (E1-E16), se bloquean con alternativa (E17-E37) y bloqueos correctos (E38-E44). Cada fila con herramienta, agente, comando literal con `<dir>` y resultado; las bloqueadas, con el motivo y, si es un falso positivo, la alternativa como número de fila permitida | Una fila es a la vez un ejemplo para el agente y un caso ejecutable del humo (agente, herramienta, comando y código). La alternativa como número obliga a que sea una forma comprobada (R44). Separar los bloqueos correctos deja claro qué no se rodea |
| Cobertura | Todos los falsos positivos de copia de R19 (tabla «Falsos positivos de R19») y las formas que un agente escribe sin pensar: comodines, `$(mktemp -d)`, opciones al final, `-rt`, variables | Es lo que reduce los falsos positivos en la práctica. E17, E20, E21 y E32 eran formas sin fila en el corpus: se añaden (K42-K44, B84-B87) |
| Sincronía en esta feature | Cada fila del catálogo es una fila del corpus con el mismo comando y su resultado «Nuevo» (§5.4, «Correspondencia»), y el `implementer` y el reviewer ejecutan el humo del catálogo (R48, R49) | El corpus ya lo verifican R21-R23 y R42; con la correspondencia, el catálogo no puede decir otra cosa |
| Sincronía después | Regla de §5.5 en `docs/verification.md`: con los cambios que pueden alterar un resultado, el humo incluye el catálogo, y si una fila cambia se actualiza en la misma feature | Sin ella, una feature futura del guard podría dejar el catálogo desfasado. Alternativa 17 |

**Medición del 2026-12-28.** Con el `command` real del hook, en una raíz temporal
con `git archive 14245ba` (guard de partida) y en el repositorio (guard promovido en
la vuelta 1); controles B1 y B36 con 2 en las dos:

| Fila | Comando | Partida | Vuelta 1 | Vuelta 2 (esperado) |
|------|---------|---------|----------|---------------------|
| K42 (E7) | `cp -r -t <dir> scripts` (`leader`) | 2 | 0 | 0 |
| K43 (E5) | `cp scripts/harness_common.mjs scripts/draft_flow.mjs <dir>/` (`spec_author`) | 2 | 0 | 0 |
| K44 (E4) | `mkdir -p <dir>/r && cp -r scripts harness.json <dir>/r/` (`spec_author`) | 2 | 0 | 0 |
| B84 (E17) | `cp scripts <dir>/s -r` (`leader`) | 2 | 0 | 2 (R39) |
| B85 (E20) | `cp scripts/*.mjs <dir>/` (`spec_author`) | 2 | 2 | 2 |
| B86 (E21) | `cp harness.json "$(mktemp -d)/h.json"` (`spec_author`) | 2 | 2 | 2 |
| B87 (E32) | `Copy-Item scripts/* <dir>/s` (`leader`, `PowerShell`) | 2 | 2 | 2 |

El resto de las filas del catálogo ya estaban en el corpus. El arnés y la raíz
temporal estaban en la carpeta temporal de la sesión y los borré.

**Lo que no cambia.** El guard: el catálogo documenta lo que hace el draft de la
vuelta 2 (§3), sin reglas nuevas. Mientras el `implementer` escribe el catálogo y
hasta la promoción, E17, E28 y E44 dicen 2 y el guard activo (vuelta 1) da 0: es lo
que corrige la vuelta 2.

## 13. Vuelta 3: cambio 1 del reviewer de la serie nueva

| Punto | Decisión | Motivo | Dónde |
|-------|----------|--------|-------|
| Código | Propuesta del reviewer: en la excepción de `cp` y `copy` de la rama `PS_COPY`, sin `-Destination`, `[...named, ...split(positional)]` | Con un solo posicional tras el parámetro de origen, ese posicional es el destino en las dos lecturas y la vuelta 2 no lo contaba (X6, X7, X13). Contar todo es fail-closed y no depende de cómo liga cada lectura los argumentos (§9, alternativa 18). Medido con un prototipo: solo cambian X6, X7 y X13 | §3.6; R41 |
| Documentación | Se corrige la frase de «Qué escribe cada agente», que decía que de esa copia cuenta el destino «y también esos valores», y se precisa la viñeta del supuesto de `cp` y `copy` | El reviewer la leyó como falsa frente al guard (R38). El texto nuevo dice lo que hace el draft de la vuelta 3 | §5.1, §5.7; R38 |
| Corpus | X6, X7 y X13 entran como B88-B90, con partida 0 y nuevo 2 | Son la evidencia del hueco. Al tener partida 0, R23 y §8.2 aceptan ahora diferencias «0 → 2» declaradas (solo esas tres) | §6.2, §6.4, §8.2; R23 |
| Humo obligatorio | X6 entra en la tabla de casos obligatorios del guard de `docs/verification.md` | El hueco pasó la vuelta 2 sin que el humo lo viera. Con la fila, una feature futura del guard que lo reabra falla en el humo | §5.2; R14 |
| Catálogo | No cambia | X6 no es una copia hacia fuera (copia hacia `progress/`) ni cambia el resultado de ninguna fila (Q14) | §5.7 |
| Comparación | La del guard de la vuelta 2 frente al draft de la vuelta 3 | Igual que R42 en la vuelta 2: asegura que la vuelta 3 no cambia nada más | §6.4, §8.6; R52 |
| Cambio 3 (`process_implementer.md`) | El `implementer` vuelve a poner la tabla P1-P23 en «Reproducción» | R1 pide la tabla; la versión actual solo la resume | §8.1, paso 1c; R1 |
| Cambio 2 (prueba del `merger`) | Lo hizo el leader (`history.md`, «Notas») | No es del spec | — |

Requisitos reemplazados: la feature 3 R67 se reemplaza además en una parte pequeña
(los posicionales que con el `cp` nativo son orígenes, en un `cp`/`copy` con el grupo
origen y sin `-Destination`). Ver `requirements.md`.
