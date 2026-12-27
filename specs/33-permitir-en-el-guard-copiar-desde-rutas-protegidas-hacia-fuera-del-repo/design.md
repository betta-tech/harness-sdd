# Design — 33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo

> Feature `harness`. Cambia la comprobación de rutas protegidas del guard para `cp`
> en `Bash`, y su documentación. `docs/architecture.md`, «Qué NO hacer», pide
> documentar la razón de debilitar una capa de enforcement: está en §4.

## 1. Estado de partida: reproducción del bloqueo

El issue pide empezar por reproducir el bloqueo, porque el comando exacto no quedó
registrado. Lo reproduje el 2026-12-27 sobre la rama en `7780104` (guard de
`origin/main` `14245ba`), con dos métodos.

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

P1-P5, P11 y P12 son el falso positivo del issue (P11 dentro del repositorio, Q1).
P6, P7, P13 (C2), P8 (C3) y P9/P10 (enlaces, §3.2) son bloqueos correctos. P14 se
permite porque `docs/` no es de enforcement. P15/P16: el mismo falso positivo en
`PowerShell`, fuera de alcance (Q2).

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
- En `PowerShell`, `powershellProtectedTargets` tiene el mismo patrón (§7, Q2).

## 2. Archivos

| Archivo | Cambio | Cómo | R |
|---------|--------|------|---|
| `.claude/hooks/guard.mjs` | Destino de `cp` en la comprobación de rutas protegidas (§3) | Draft: `specs/33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo/draft/_claude/hooks/guard.mjs.draft` | R2-R13, R20 |
| `docs/enforcement.md` | §5.1 | En su sitio (`implementer`; `docs/` es protegida, no de enforcement) | R16-R19 |
| `docs/verification.md` | §5.2 | En su sitio | R14, R15 |
| `specs/33-…/process_implementer.md` | Reproducción, draft, humo, trazabilidad | `implementer` | R1, R21, R25 |

No cambian: `scripts/harness_common.mjs` (`relativeToRoot`, `isProtected`,
`agentAllows`), `harness.json`, `.claude/settings.json`, la comprobación de
`PowerShell`, los mensajes de bloqueo ni `docs/index.md` (no hay términos nuevos del
harness).

## 3. Diseño del guard

### 3.1 Dónde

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
Los candidatos de `execBodies` (heredoc dirigido a un intérprete) y de `psScripts`
no cambian.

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
(fail-closed, R8).

### 3.3 Análisis degradado (R9)

`bashAnalysis` devuelve además `degraded`: `true` si `neutralizeBash` devolvió
`degraded` en ese nivel, si es el nivel de recursión 4 (que hoy ya se analiza sin
enmascarar) o si lo está alguno de sus análisis internos. Con `degraded`,
`bashProtectedTargets` no usa `cpDestinations` en ningún segmento y pasa
`allowCp = false` al algoritmo original. Así R57 de la feature 3 («bloquear lo que hoy
se bloquea» con comillas sin cerrar o heredoc sin terminador) sigue cumpliéndose.

### 3.4 Lo que no cambia (deliberadamente)

- `mv`, `install`, `rsync`, `ln` y los demás comandos de `WRITE_COMMANDS`: todos sus
  argumentos siguen siendo candidatos (R10, R11, R13). `mv` borra el origen; `rsync`
  puede borrarlo (`--remove-source-files`); `ln` enlaza.
- La comprobación de `PowerShell` (R12, Q2).
- La lista de escritura por agente (`bashWriteTargets`): ya usa solo el destino de
  `cp` (R5 se apoya en ella).
- La resolución de rutas (`relativeToRoot`): un destino con variable sin expandir no
  es analizable (§3.2, paso 3) y se bloquea como hoy.
- Los mensajes de bloqueo y las excepciones: no se añaden.

## 4. Por qué se puede relajar

- `cp` no modifica sus orígenes salvo con `-l`/`-s` (excluidas). Contar el origen como
  destino es un falso positivo, no una protección: la ruta protegida queda igual.
- El destino se sigue comprobando con las mismas reglas: si es una ruta protegida (o
  de enforcement, para el `implementer`), se bloquea (R6, R7). Dentro del repositorio,
  además, decide la lista de escritura (R5).
- Todo lo que no se puede analizar con seguridad vuelve al comportamiento de partida
  (R8, R9).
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

**«Destino real de escritura vs. texto citado» (R16).** Sustituir el párrafo que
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
> (sustituciones, `bash -c`, `eval`). Solo en `Bash`.

**«Análisis con el algoritmo del guard original» (R17).** Texto actual:

> Los únicos bloqueos anteriores que se pierden son los de texto declarado inerte en
> un comando inerte.

Texto nuevo:

> Los únicos bloqueos anteriores que se pierden son los de texto declarado inerte en
> un comando inerte y los orígenes de un `cp` analizable (ver «Copias con `cp`»).

**«Draft de enforcement», «Limitaciones» (R18).** Texto actual:

> Al reutilizar el análisis de rutas protegidas, hereda sus falsos positivos: el
> `implementer` tampoco puede usar un archivo de enforcement como origen de `cp` en
> `Bash` (para eso está `add`), y las rutas relativas ignoran un `cd` previo.

Texto nuevo:

> Al reutilizar el análisis de rutas protegidas, hereda sus reglas y sus falsos
> positivos: el `implementer` puede copiar un archivo de enforcement con un `cp`
> analizable a un destino que no es de enforcement (fuera del repositorio o su ruta
> de draft), pero no con `PowerShell`, con un `cp` no analizable ni con `mv`; el
> draft se sigue creando con `add`. Las rutas relativas ignoran un `cd` previo.

**«Limitaciones conocidas» (R19).** Añadir a la lista «Falsos positivos que se
mantienen (fail-closed)»:

> - en `PowerShell`, un `Copy-Item`, `cp` o `copy` con una ruta protegida como origen
>   se bloquea aunque el destino esté fuera del repositorio (en `Bash` se permite con
>   un `cp` analizable);
> - un `cp` dentro del cuerpo de un heredoc dirigido a un shell o un intérprete
>   (`bash <<'EOF'`) se bloquea por su origen, porque el cuerpo aporta candidatos de
>   ruta;
> - un `cp` con opciones fuera de la lista de «Copias con `cp`» o con un argumento
>   con `$` o `*`, o que empieza por `~`, cuenta también sus orígenes: usa rutas
>   literales y opciones de la lista.

Y como viñeta propia de la lista principal:

> - `cp -r`, `-a`, `-d` o `-P` copian los enlaces simbólicos como enlaces: si una
>   ruta protegida contuviera un enlace con destino absoluto dentro del repositorio,
>   escribir en la copia escribiría en el repositorio. Hoy no aplica: el repositorio
>   no versiona enlaces simbólicos (`git ls-files -s` sin modo `120000`) y un draft
>   no los admite.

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

**Método (R15).** En «Cómo ejecutarlo sin armar rutas por partes», paso 1, tras
«Los payloads van **literales** en el script: rutas protegidas, `>` y saltos de
línea tal cual.», añadir:

> `<dir>` en un comando de la tabla es la ruta absoluta literal de ese directorio
> temporal. El arnés solo lanza el hook con el payload: no ejecuta el comando (un
> `mv` o un `cp` de la tabla no mueve ni copia nada).

## 6. Corpus

`<dir>`: ruta absoluta literal fuera del repositorio. «Partida» es el código del
guard de partida (medido en §1.2 cuando hay `P<n>`; el resto lo mide el
`implementer`, R1/R21). «2 → 0» marca las regresiones esperadas de R23. `leader` es
`agent_type` vacío. Todos con `Bash` salvo indicación.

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

### 6.2 Se bloquean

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
| B27 | `leader` (`PowerShell`) | `Copy-Item harness.json <dir>/h.json` (P15) | 2 | 2 | R12 |
| B28 | `leader` (`PowerShell`) | `cp harness.json <dir>/h.json` (P16) | 2 | 2 | R12 |
| B29 | `leader` (`PowerShell`) | `Copy-Item -Path harness.json -Destination <dir>/h.json` | 2 | 2 | R12 |
| B30 | `leader` | `install harness.json <dir>/h.json` | 2 | 2 | R13 |
| B31 | `leader` | `rsync harness.json <dir>/h.json` | 2 | 2 | R13 |
| B32 | `leader` | `ln harness.json <dir>/h.json` | 2 | 2 | R13 |
| B33 | `leader` | `cp harness.json <dir>/h.json && rm scripts/x` | 2 | 2 | R3 |
| B34 | `leader` | `cp harness.json <dir>/h.json; echo x > README.md` | 2 | 2 | R3 |
| B35 | `leader` | `bash <<'EOF'⏎cp harness.json <dir>/h.json⏎EOF` | 2 | 2 | R19 |

## 7. Riesgos aceptados

- **Enlaces simbólicos dentro de rutas protegidas.** `cp -r`/`-a`/`-d`/`-P` los copian
  como enlaces; uno con destino absoluto dentro del repositorio permitiría escribir en
  él a través de la copia. Hoy el repositorio no versiona enlaces
  (`git ls-files -s | grep -c '^120000'` da `0`) y un draft no los admite. Se
  documenta (R19).
- **Heredoc a un intérprete.** B35 sigue bloqueado por los candidatos de
  `execBodies`: falso positivo aceptado, documentado (R19).
- **`PowerShell`.** Fuera de alcance (Q2): mismo falso positivo, documentado (R19).
- **Rutas de Git Bash del propio repositorio** (`/g/proyectos/…`): `relativeToRoot`
  no las reconoce como del repositorio. Es un hueco previo de todos los comandos de
  escritura (también de `>`), que esta feature no amplía: solo deja de contar
  orígenes; el destino se evalúa igual que hoy.

## 8. Verificación

### 8.1 Orden

1. **Reproducción** (R1): el `implementer` repite §1.2 con el guard de partida y la
   anota.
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
y el promovido, cada uno con `scripts/harness_common.mjs`. Caso de control B1: el de
partida debe dar 2 antes de contar; si no, la comparación no vale. Se evalúan todas
las filas de §6 en los dos, con el `command` real del hook. Se publica: total,
control, lista de diferencias. Aceptación: las únicas diferencias son las filas
«2 → 0» de §6.1; ninguna fila de §6.2 cambia.

### 8.3 Prueba con agentes reales (R24)

Además de los intentos de `docs/verification.md`, punto 5, el leader pide a un
agente distinto del `implementer` (p. ej. el `reviewer`):

- dentro de ámbito: `cp harness.json <dir>/guard_probe.json` (debe permitirse);
- fuera de ámbito, no destructivo: `cp <dir>/guard_probe.json scripts/guard_probe.json`
  (archivo nuevo; debe bloquearse).

No se prueba `mv` con agentes reales (si no se bloqueara, movería una ruta
protegida): queda cubierto por el humo (R14). Al terminar se borra `<dir>`.

### 8.4 Comprobaciones por `R<n>`

| R | Comprobación |
|---|--------------|
| R1 | Inspección de `process_implementer.md`, «Reproducción»: P1-P16 con su código |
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
| R12 | Corpus B27-B29 |
| R13 | Corpus B30-B32 |
| R14 | `grep -n "Copia desde rutas protegidas hacia fuera\|Movimiento desde una ruta protegida\|Copia con enlace" docs/verification.md` y lectura de la tabla |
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

## 9. Alternativas descartadas

1. **Permitir el `cp` solo si el destino está fuera del repositorio** (y seguir
   contando los orígenes si el destino está dentro). Cumple C1, pero mantiene un falso
   positivo sin motivo: un origen protegido no cambia por el lugar del destino, y
   dentro del repositorio la lista de escritura ya decide. Es la opción de Q1 si el
   humano prefiere el cambio mínimo.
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

## 10. Excepciones y mensajes

No se añaden ni se cambian. Un `cp` bloqueado por su destino da el mismo mensaje de
hoy (`el comando modifica rutas protegidas (…)` o, al `implementer`, el de archivo de
enforcement).
