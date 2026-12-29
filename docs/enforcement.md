# Bloqueo del vibe coding

> En un proyecto con este harness **nunca** se modifica código por fuera del
> flujo SDD. Este documento explica cómo se impone y cómo adaptarlo.

## Rutas protegidas

`harness.json` define qué es "código" en el proyecto:

```json
{ "protected_paths": ["frontend/", "backend/", ".claude/", "init.sh"] }
```

- Una entrada que termina en `/` protege la carpeta completa.
- Una entrada sin `/` final protege ese archivo exacto.
- Lo que queda fuera (`specs/`, `progress/`) es estado del harness y lo
  editan los agentes según su rol.

Recomendado en un proyecto concreto: proteger el código y el propio harness
(`.claude/`, `githooks/`, `scripts/`, `harness.json`, `init.sh`, `docs/`,
`AGENTS.md`, `CLAUDE.md`, `CHECKPOINTS.md`). En este repo, donde el producto es
el harness, se protege todo salvo `specs/` y `progress/`.

## Las 3 capas

| Capa | Dónde | Qué impide | Cubre |
|------|-------|-----------|-------|
| 1. Instrucciones | `CLAUDE.md`, `.claude/agents/*.md` | Explica al modelo qué no debe hacer | Solo intención |
| 2. Hooks de Claude Code | `.claude/settings.json` → `.claude/hooks/guard.mjs` y `.claude/hooks/protocol.mjs` | Bloquean la llamada a la herramienta antes de ejecutarse; el de protocolo impide además terminar dejando cambios ajenos o sin commitear | Todo lo que haga Claude Code (sesión principal y subagentes) |
| 3. Chequeo en git | `githooks/pre-commit`, `githooks/pre-merge-commit` y CI → `scripts/harness_gate.mjs` | Rechaza commits/PRs que tocan código sin feature, cambios de una carpeta de specs/ fuera de su rama, cambios fuera del scope de la feature de la rama y commits de merge sin revisar | Cambios hechos a mano o con cualquier otra herramienta |

### Capa 2 — hook `guard.mjs`

Claude Code ejecuta `guard.mjs` (Node.js >= 26, solo módulos `node:*`) antes de
cada `Edit`, `Write`, `MultiEdit`, `NotebookEdit`, `Bash` y `PowerShell`, también
dentro de los subagentes. El hook recibe el
nombre del agente (`agent_type`) y aplica los permisos de esta tabla.

#### Permisos por agente

| Agente | Herramientas (`tools`) | `model` | `effort` | Escribe (`agent_write_paths`) | Rutas protegidas | Archivos de enforcement | `git commit` | `git push` y `gh pr create` | `git merge` y `git pull` | `Bash` y `PowerShell` |
|--------|------------------------|---------|----------|-------------------------------|------------------|-------------------------|--------------|-----------------------------|--------------------------|-----------------------|
| `leader` (sesión principal) | `Read, Edit, Write, Glob, Grep, Bash, Agent` | hereda la sesión (recomendado `sonnet`) | hereda la sesión (recomendado `medium`) | `specs/*/feature.json`, `specs/*/history.md`, `progress/` | ❌ | ❌ (salvo la neutralización durante un merge) | ✅ | ⚠️ pide confirmación | ✅ | sin escribir fuera de su lista |
| `spec_author` | `Read, Write, Edit, Glob, Grep, Bash` | `opus` | `high` | `specs/*/requirements.md`, `specs/*/design.md`, `specs/*/tasks.md`, `specs/*/process_spec_author.md`, `specs/*/feature.json`, `specs/*/history.md` | ❌ | ❌ | ❌ | ❌ | ❌ | sin escribir fuera de su lista |
| `implementer` | `Read, Write, Edit, Glob, Grep, Bash` | `sonnet` | `high` | `@protected`, `specs/*/tasks.md`, `specs/*/process_implementer.md`, `specs/*/process_implementer_merge.md`, `specs/*/feature.json`, `specs/*/history.md`, `specs/*/draft/`, `progress/` | ✅ (salvo enforcement) | ❌ solo por el draft | ❌ | ❌ | ❌ | sin escribir enforcement ni fuera de su lista |
| `reviewer` | `Read, Glob, Grep, Bash` | `opus` | `high` | `specs/*/process_reviewer.md`, `specs/*/process_reviewer_merge.md` | ❌ | ❌ | ❌ | ❌ | ❌ | sin escribir fuera de su lista |
| `merger` | `Read, Edit, Write, Glob, Grep, Bash` | `sonnet` | `medium` | `@conflicted`, `@conflicted_draft`, `specs/*/process_merger.md` | ⚠️ solo las que están en conflicto | ❌ (su ruta de draft, si están en conflicto) | ❌ | ❌ | ❌ | `Bash`: solo su lista de comandos; `PowerShell`: bloqueado |
| explorers y demás (`*`) | las de su tipo de agente | el de su tipo de agente | el de su tipo de agente | `specs/*/process_explorer_*.md`, `progress/explore/` | ❌ | ❌ | ❌ | ❌ | ❌ | sin escribir fuera de su lista |

- `git merge` (en cualquier forma, incluidas `--continue` y `--abort`) y
  `git pull` son solo del leader. Ver "Merge de `origin/main`".
- **Cómo se detectan `git commit`, `git push`, `git merge` y `git pull`.** Se buscan
  como comando de un segmento: del nivel superior, de cada sustitución (también dentro
  de comillas dobles y de los cuerpos de heredoc que se analizan) y del texto que
  ejecutan `bash -c`, `sh -c` o `eval` (en PowerShell, `iex`, `cmd /c`,
  `powershell -c`, `pwsh -c` y los bloques). En un comando inerte no cuentan los
  cuerpos de heredoc que son texto inerte ni los literales enmascarados: un agente
  puede escribir con `cat > <fuera del repo> <<'EOF'` un texto que contiene
  `&& git commit`. En un comando que no es inerte, que no se puede delimitar o cuyo
  análisis está degradado se busca además en el comando completo partido en
  segmentos, sin enmascarar nada (fail-closed).
- **Modelo y effort.** Cada subagente los declara en su frontmatter
  (`.claude/agents/<a>.md`) y `./init.sh` los exige; el leader no los pasa al
  lanzarlos. El `leader` no los declara porque **hereda los de la sesión**: se
  recomienda el modelo `sonnet` y el effort `medium`, que se fijan en la sesión con
  `/model sonnet` y `/effort medium`.
- `./init.sh` falla si un agente definido no tiene su clave en
  `agent_write_paths`.

- `.claude/settings.json` fija `"agent": "leader"`, así que la sesión principal
  **es** el leader (con su prompt y sus herramientas).
- El push y la creación del PR quedan en `permissions.ask`: Claude Code pide
  confirmación al humano en cada `git push` y en cada `gh pr create`. El leader
  solo los intenta si el humano lo pidió o si lo propone y el humano confirma
  (ver "Commits, push y PR").
- Para `Bash` el hook detecta redirecciones (`>`, `>>`), comandos de escritura
  (`rm`, `mv`, `cp`, `tee`, `sed -i`, `touch`, …), `git checkout/restore/rm/mv`,
  las opciones de salida de `sort` (`-o`, `--output`) y de `git` (`--output`, `-o` de
  `git archive` y de `git format-patch`, `--output-directory`)
  y scripts inline (`python -c`, `node -e`) que mencionan rutas protegidas.
  De un `cp` solo cuenta el destino: copiar una ruta protegida fuera del
  repositorio se permite (ver «Destino real de escritura vs. texto citado»).
  Es heurístico: un comando muy rebuscado podría escaparse. Por eso existe la
  capa 3.
- Para `PowerShell` aplica la misma política con heurística propia: cmdlets y
  alias de escritura (`Set-Content`, `Add-Content`, `Out-File`, `New-Item`,
  `Remove-Item`, `Move-Item`, `Copy-Item`, `sc`, `ac`, `ni`, `ri`, `rm`, `del`,
  `mv`, `cp`, …) con una ruta protegida como argumento, redirecciones `>`/`>>`
  y métodos .NET (`[System.IO.File]::WriteAllText|AppendAllText|Delete|Copy|Move`).
  De un `Copy-Item` (`cp`, `copy`, `cpi`) analizable solo cuenta el destino: copiar
  una ruta protegida fuera del repositorio se permite (ver «Copias con `Copy-Item`
  en PowerShell»); `Move-Item` cuenta origen y destino.
  `sort` y `sort.exe` con `-o`, `--output`, `/o` u `/output` escriben en su valor.
  Los comandos de solo lectura (`Get-Content`, `Select-String`, …) se permiten.
  `git commit` y `git push` siguen la misma tabla que en Bash.
- Al `implementer`, que puede escribir las rutas protegidas, se le aplica el mismo
  análisis (`Bash` y `PowerShell`) con los archivos de enforcement como rutas
  protegidas, y las herramientas de archivo los bloquean igual (ver "Draft de
  enforcement").

#### Destino real de escritura vs. texto citado

El guard bloquea según el **destino real** de escritura de un comando, no según
las rutas que aparezcan en su texto. Un informe del `reviewer` que menciona
`scripts/` en un heredoc ya no se bloquea. El **texto citado** se enmascara antes
de analizar el comando:

- Cuerpos de heredoc (`<<EOF`, `<<-EOF`, `<<'EOF'`, `<<"EOF"`), también los de
  dentro de una sustitución, cuyo consumidor es un consumidor de solo texto: `cat`,
  `tee`, `echo`, `printf`, `grep`, `wc`, `head`, `tail` y `git commit` cuando lee el
  mensaje de la entrada estándar (`-F -`, `-F-`, `--file=-`, `--file -`).
- Literales entre comillas simples, o entre comillas dobles sin `$(` ni acento
  grave (p. ej. `echo "a; rm scripts/x"`), **solo si todo el comando es inerte**
  (regla por comando, abajo).
- La parte de una cadena entre comillas dobles que queda fuera de sus
  sustituciones `$(…)` o entre acentos graves, si el comando es inerte (p. ej.
  `git commit -m "$(cat <<'EOF' … EOF)"` o `echo "a > b $(date)"`).
- Here-strings de PowerShell (`@'...'@`, `@"..."@`) que no se evalúan.
- Los literales de PowerShell de un comando inerte (regla de PowerShell, abajo).

Siguen leyéndose como destino real: las redirecciones `>`/`>>` fuera de comillas y
de cuerpos, y los argumentos de `tee`, `mv` (origen y destino), `install`, `rsync`,
`ln`, `sed -i`, `rm`, `touch`, la ruta de `sort -o|--output` y de `git … --output` (y
de `git archive -o`, `git format-patch -o|--output-directory`), etc. (también si la
ruta va entre comillas: `rm "scripts/x"`). Un argumento entre comillas o escapado que
empieza por `<` o `>` es un argumento, no una redirección: en
`rm '<' specs/x/feature.json` se evalúan los dos destinos.

**Copias con `cp`.** De un `cp` solo cuenta como destino real el valor de
`-t`/`--target-directory` o, sin él, el último argumento posicional; los orígenes
solo se leen. Así `cp -r scripts harness.json /fuera/` se permite y
`cp a "scripts/x"` o `cp -t scripts /fuera/a` se bloquean. Solo vale para un `cp`
analizable: opciones de esta lista (cortas `-a -b -d -f -H -i -L -n -P -p -R -r -T
-u -v -x`, solas o agrupadas; `-t <dir>` y `-S <sufijo>` como token propio; largas
`--archive`, `--backup[=…]`, `--dereference`, `--force`, `--interactive`,
`--no-clobber`, `--no-dereference`, `--no-preserve=…`, `--no-target-directory`,
`--one-file-system`, `--parents`, `--preserve[=…]`, `--recursive`,
`--reflink[=…]`, `--remove-destination`, `--sparse=…`, `--strip-trailing-slashes`,
`--suffix[=]…`, `--target-directory[=]…`, `--update[=…]`, `--verbose`), todas
delante del primer argumento posicional (un `--` detrás sí se admite), ningún
argumento con `*`, `?`, `[`, `{`, `}`, `$` o acento grave ni que empiece por `~`, un
solo `-t`/`--target-directory` y un destino determinable. Con cualquier otra opción
(incluidas `-l`, `-s`, `--link`, `--symbolic-link`, que enlazan el destino con el
origen, las abreviadas y las de valor pegado como `-t<dir>`), con una opción
después de un argumento posicional (`cp /fuera/a -t /fuera scripts`: con
`POSIXLY_CORRECT` o con un `cp` BSD las opciones no se permutan y el destino es el
último operando), sin destino o con el análisis degradado (ver «Limitaciones
conocidas»), se cuentan todos sus argumentos (fail-closed). Se aplica en el
análisis actual y en el algoritmo del guard original, en cualquier nivel
(sustituciones, `bash -c`, `eval`).
Ejemplos y alternativas: «Catálogo de copias hacia fuera del repositorio».

**Copias con `Copy-Item` en PowerShell.** De un `Copy-Item`, `cp`, `copy` o `cpi`
(nombre exacto, sin ruta ni `.exe`) del nivel superior de un comando de la
herramienta `PowerShell` solo cuenta como destino real el valor de `-Destination`
o, sin él, el último argumento posicional; el origen solo se lee. Así
`Copy-Item -Path harness.json -Destination /fuera/h.json` se permite y
`Copy-Item /fuera/h.json harness.json` o `Copy-Item -Destination scripts /fuera/a`
se bloquean. Solo vale para una copia analizable: parámetros con su nombre completo
de esta lista (`-Path`, `-LiteralPath`, `-PSPath`, `-LP`, `-Destination`, con el
valor en el token siguiente o tras `:`; `-Recurse`, `-Force`, `-Container`,
`-PassThru`, `-Verbose`, `-WhatIf`), exactamente un origen y un destino, y sin
`$`, `*`, `?`, `[`, `]`, `{`, `}`, `(`, `)`, `@`, `,`, `&`, `#`, `<`, `>`, acento
grave, `''`, `""` ni parámetros entre comillas, ni argumentos que empiecen por `~`.
Con el nombre `cp` o `copy` no se admiten `-Path`, `-LiteralPath`, `-PSPath` ni
`-LP`: en `pwsh` fuera de Windows `cp` es el `cp` nativo, que lee `-LP` como
`-L -P` y copia al último operando (`cp /fuera/x -LP scripts` copiaría a
`scripts/`); usa `Copy-Item` o la forma posicional.
Con cualquier otra forma (abreviaturas como `-r` o `-Dest`, otros parámetros, varios
orígenes, sin destino), en texto evaluado (`iex`, `Invoke-Expression`,
`powershell -c`, `pwsh -c`, `cmd /c`, también desde `Bash`), en un bloque `{ }` o
con el comando sin delimitar (comilla sin cerrar, here-string sin cierre, `--%`…),
se cuentan todos sus argumentos (fail-closed). `Move-Item` cuenta siempre origen y
destino.
Ejemplos y alternativas: «Catálogo de copias hacia fuera del repositorio».

**Sustituciones dentro de comillas dobles.** Se delimitan como lo hace Bash:
dentro de `$(…)` las comillas empiezan de nuevo, y un `)`, una comilla o un acento
grave que están en un literal, en una sustitución anidada o en un cuerpo de
heredoc no la cierran. Su contenido se analiza como un comando y sus heredocs
siguen las reglas de los heredocs. `\$` y `` \` `` son texto (en `\\$(…)` sí hay
sustitución). Si el comando no se puede delimitar con seguridad no se enmascara
nada: paréntesis sin pareja, la palabra `case` en una sustitución, comillas o
heredoc sin cerrar, un comentario `#` con comillas, `$(` o `<<` (en una
sustitución, también con paréntesis), un `$'…'` con `\'`, una expansión `${…}` con
comillas, escapes o paréntesis, un delimitador de heredoc compuesto (`E\OF`,
`'EOF'x`), una línea que empieza como el terminador dentro de una sustitución
(`EOF)`), `\`, `$` o `\\` escapados entre acentos graves, y una continuación de
línea dentro de una sustitución o entre `$` y `(`.

**Regla por comando.** Un literal entre comillas es texto inerte solo si **todo
el comando** es inerte: cada segmento (partido por `;`, `&&`, `||`, `|`, salto de
línea y `&` de segundo plano), también los de cada sustitución y sus anidadas,
empieza por un comando que solo emite o lee texto (`echo`, `printf`, `cat`,
`grep`, `rg`, `wc`, `head`, `tail`, `ls`, `test`, `git` sin `-c`/`--config` ni
subcomandos que ejecuten texto: `rebase -x`, `submodule`, `filter-branch`,
`bisect`, `difftool -x`...), un segmento formado solo por asignaciones es inerte si
cada valor, sin comillas, no tiene espacios, `<>;&|`, acentos graves ni `$(`
(`d=specs/x`); con alguno de ellos (`X='rm a'`) el comando no es inerte. Tampoco hay
prefijos `VAR=` con un valor con espacios, con `<>;&|` o con una
sustitución (un `GIT_PAGER='cat > x' git log` ejecuta el valor). Si el comando no
es inerte, el contenido de **todos** los literales (también los valores `VAR=`) se
analiza como comandos: `echo 'echo x > scripts/a' | bash` se bloquea aunque el
`echo` sea inerte, porque otro segmento ejecuta el texto.

**Regla por comando en PowerShell.** Un comando es inerte si cada segmento
(separado, fuera de literales, por `;`, `|`, `&&`, `||` o salto de línea) empieza
por un comando de solo lectura o emisión: `Select-String`/`sls`,
`Get-Content`/`gc`/`cat`/`type`, `Get-ChildItem`/`gci`/`ls`/`dir`,
`Get-Item`/`gi`, `Test-Path`, `Resolve-Path`/`rvpa`, `Get-Location`/`gl`/`pwd`,
`Set-Location`/`sl`/`cd`, `Write-Output`/`write`/`echo`, `Write-Host`,
`Measure-Object`/`measure`, `Select-Object`/`select`, `Sort-Object`/`sort`,
`Get-FileHash`, `git` (con las condiciones de `git` de la regla anterior), `grep`,
`rg` y `findstr`. No es inerte si un segmento empieza por `$`, `&`, `.` o una
comilla; si fuera de literales hay llaves, paréntesis o un `&` suelto; o si
contiene `Invoke-Expression`, `iex`, `powershell`, `pwsh` o `cmd` fuera de los
literales simples y de los dobles sin `$(` (dentro de ellos, p. ej. en un mensaje de
commit, no cuentan). En un comando inerte son texto los literales simples (`''` es
una comilla interna) y los dobles sin `$(` (el acento grave escapa y `""` es una
comilla; `\` no escapa). Tampoco se enmascara nada si hay una comilla sin cerrar, comillas
tipográficas, un comentario `<# #>`, `--%`, un comentario `#` con comillas o un
`$(` dentro de comillas dobles que no sea simple (sin comillas, separadores ni
paréntesis). El texto que evalúa otro comando (`iex`, `cmd /c`, bloques) se
analiza sin enmascarar literales.

**Análisis con el algoritmo del guard original.** Además del análisis actual,
siempre se aplica a la comprobación de rutas protegidas de `Bash` el algoritmo del
guard anterior a la migración a Node, y su resultado se **une** al actual. Recibe
el comando con enmascarados los cuerpos de heredoc inertes de cualquier nivel y,
solo en un comando inerte, los literales y las partes literales de las cadenas
dobles; el código de las sustituciones nunca se enmascara. Los únicos bloqueos
anteriores que se pierden son los de texto declarado inerte en un comando inerte y
los orígenes de un `cp` analizable (ver «Copias con `cp`»).
Falso positivo aceptado (fail-closed):
`echo "x > scripts/a" | tee specs/x/process_reviewer.md` se bloquea, porque `tee`
no es un comando inerte (el guard original también lo bloqueaba). En la lista de
escritura por agente este paso no se aplica.

Casos que **siguen bloqueándose** (el texto se analiza como comandos):

- El heredoc alimenta (directamente o por tubería) a `sh`, `bash`, `zsh`, `dash`,
  `ksh`, `node`, `python`, `perl`, `ruby`, `eval`, `source` o `xargs`: sus rutas
  protegidas cuentan como candidatas.
- El delimitador no está entrecomillado y el cuerpo contiene `$(` o acento grave,
  o una cadena entre comillas dobles contiene `$(` o acento grave: el contenido
  de la sustitución se analiza como otro comando.
- Un comando continúa tras `<<EOF` en la misma línea (`cat <<EOF; rm scripts/a`) o
  tras el terminador del heredoc.
- Comillas sin cerrar, heredoc sin terminador o comando que no se puede delimitar
  (arriba): el análisis degrada al comportamiento conservador (sin ignorar nada).
- Un here-string de PowerShell evaluado (`Invoke-Expression`, `iex`, `powershell`,
  `pwsh`, `&`) o sin cierre.

Consejo: para que un informe con `` `scripts/` `` o `$(...)` en el texto no se
analice, usa un delimitador entrecomillado (`<<'EOF'`).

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

#### Qué escribe cada agente (`agent_write_paths`)

`harness.json` declara además de `protected_paths` el mapa `agent_write_paths`:
agente → lista de patrones. Un patrón terminado en `/` es un prefijo de carpeta,
sin `/` final es un archivo exacto, `*` es un único segmento de ruta y
`@protected` equivale a las `protected_paths` que no son archivos de enforcement
(solo lo honra para el `implementer`), `@conflicted` a los archivos en conflicto
del merge en curso y `@conflicted_draft` a las rutas de draft
(`specs/<n>/draft/<ruta'>.draft`) de los archivos de enforcement en conflicto del
merge en curso (los dos solo los honra para el `merger`, ver "Merge de
`origin/main`").
La clave `"*"` es la lista por defecto de los agentes sin entrada. Los patrones de
cada agente están en la tabla "Permisos por agente".

**Identificación del agente.** El guard usa el campo `agent_type` del JSON que
recibe por stdin (lo fija Claude Code, no el agente). Un `agent_type` vacío o
ausente es el `leader` (la sesión principal); un agente sin entrada usa `"*"`, y
si tampoco existe `"*"` su lista es vacía (ninguna escritura dentro del repo).

- Herramientas de archivo (`Edit`, `Write`, `MultiEdit`, `NotebookEdit`): una
  ruta del repo fuera de la lista se bloquea (código 2); fuera del repo se permite.
- `Bash` y `PowerShell`: se evalúan los destinos reales de escritura:
  redirecciones, `tee`, `rm`, `touch`, `mkdir`, `mv` (origen y destino),
  `cp`/`install`/`rsync`/`ln` (solo el destino), `sed -i`, `truncate`, `dd of=`,
  `git rm|mv`, `git checkout|restore` con rutas tras `--`, `sort -o|--output` (y
  `/o|/output` en PowerShell), `git … --output`, `git archive -o`,
  `git format-patch -o|--output-directory`, y los cmdlets de
  escritura de PowerShell con `-Path|-FilePath|-LiteralPath|-Destination` o el
  primer argumento posicional; de un `Copy-Item` o `cpi` con destino, solo el
  destino (`-Destination` o el posicional que le corresponde), no
  `-Path`/`-LiteralPath`. De un `cp` o `copy` sin `-Path`, `-LiteralPath`, `-PSPath`
  ni `-LP`, lo mismo. De un `cp` o `copy` con alguno de ellos cuentan sus valores y,
  sin `-Destination`, todos los argumentos posicionales: fuera de Windows `cp` es el
  `cp` nativo, que copia al último operando, y el guard no sabe cuál se ejecuta
  (`cp -LP /fuera/x progress/x.md` escribe `progress/x.md`). Las rutas que solo se
  leen (`cat x`, origen de `cp` o de `Copy-Item`, texto de `echo`, `-Value`), las
  opciones (`-p`, `-r`, `+x`), las opciones que solo se parecen
  (`--output-indicator-new`) y los destinos fuera del repo no bloquean.
- La comprobación de rutas protegidas va primero: ninguna entrada de
  `agent_write_paths` concede una ruta protegida a un agente distinto del
  `implementer`, con la única excepción de `@conflicted` para el `merger`
  (`@conflicted_draft` concede rutas de draft, que no son protegidas). Sin
  `agent_write_paths` en `harness.json` solo aplican las rutas protegidas (y la
  excepción de los archivos en conflicto del `merger`).
- Ningún agente cambia este mapa en su sitio: `harness.json` es un archivo de
  enforcement (ver "Draft de enforcement").

**Limitación (intérpretes inline y scripts).** Si un comando ejecuta un intérprete
inline (`node -e`, `python -c`) o un script (`./init.sh`, `node scripts/x.mjs`), el
destino real no es determinable: solo se aplica la comprobación de rutas
protegidas y no la lista de escritura. La capa 3 (git) cubre lo que se escape.

#### Regla de scope

Además de los permisos de cada agente, el guard limita lo que se modifica en la rama
de una feature según el `scope` de su `feature.json` (`docs/specs.md`, «Scope de una
feature»). Vale para todos los agentes y se comprueba después de las demás reglas
(que no cambian), sobre la ruta de `Edit`, `Write`, `MultiEdit` y `NotebookEdit` y
sobre los destinos de escritura que el guard detecta en `Bash` y `PowerShell`.

- **Feature de la rama.** Con la rama actual `<id>_<slug>`, la feature `<id>-<slug>`
  si existe `specs/<id>-<slug>/feature.json`. En `main`, en otra rama, con HEAD
  desacoplado, sin ese archivo o con un merge en curso, la regla no se aplica.
- **Ámbito permitido** (`<d>` es una entrada de `dev_dirs`; «bajo `X/`» incluye la
  propia `X`):

  | `scope` | Admite | Bloquea |
  |---------|--------|---------|
  | `harness` | Todo lo que no está bajo un `<d>`; de cada `<d>`, lo que está bajo `<d>docs/`; todo `<d>` si `acceptance` tiene un criterio de remediación de `<d>` (empieza por `En <d>, resolver ` o `En <d>, subir `) | El resto de cada `<d>` |
  | `app` | Lo que está bajo un `<d>`, bajo `specs/<name>/` o bajo `progress/human_actions/<name>/`, y los archivos de la columna `Archivo` de `## Documentación que se corrige` de `specs/<name>/design.md` | Todo lo demás, también el resto de `progress/` y las carpetas de otras features |
  | No válido (sin `scope`, otro valor o un `feature.json` que no es un objeto JSON) | Lo que está bajo `specs/<name>/` | Todo lo demás |

- `feature.json` y `design.md` se leen del disco en cada llamada.
- El mensaje empieza por `[harness] Bloqueado: regla de scope:` y nombra la ruta, la
  feature, su `scope` y lo que admite.
- Una feature `app` guarda sus exploraciones en
  `specs/<name>/process_explorer_<tema>.md`, no en `progress/explore/`.

#### Sin Node, el hook bloquea (fail-closed)

Un `node` ausente no puede ejecutar ningún `.mjs`, y Claude Code trata el
código 127 como un error **no bloqueante** (dejaría pasar todo). Por eso el
`command` del hook en `.claude/settings.json` envuelve la llamada: código 0 deja
pasar, código 2 es un bloqueo legítimo del guard y **cualquier otro código**
(127, crash) bloquea con el mensaje `[harness] Bloqueado: ... Node.js >= 26 es
obligatorio`. Si el guard se ejecuta con un Node anterior a 26, también sale
con código 2 y un mensaje claro. Cualquier excepción interna del guard es
fail-closed (código 2).

`HARNESS_BYPASS=1` no aplica si falta Node (el guard no llega a ejecutarse): se
instala Node o se edita `settings.json` fuera de Claude Code. En Windows, Claude
Code ejecuta los hooks con Git Bash, que es lo que asume la sintaxis POSIX del
`command`.

### Capa 2 — hook de protocolo `protocol.mjs`

Impone las partes verificables de `docs/protocol.md`: un agente del flujo a la
vez, worktree limpio al lanzar y al terminar agentes y el límite de 3 vueltas
implementer ↔ reviewer. Elige el comportamiento por `hook_event_name`; cualquier
otro evento sale con 0. **Agente del flujo** es un tipo de subagente con clave
propia en `agent_write_paths` (`spec_author`, `implementer`, `reviewer`, `merger` y
`leader`; la clave `"*"` no cuenta; sin `agent_write_paths`, todo tipo lo es);
**explorer**, el que no lo es (`docs/protocol.md`, «Un agente del flujo a la vez»).

| Evento | Qué comprueba | Códigos de salida |
|--------|---------------|-------------------|
| `PreToolUse` (matcher `Agent\|Task`) | Al lanzar un agente del flujo: ningún otro agente del flujo en curso en la sesión (registro de agentes en curso) y, si se permite, anota una entrada pendiente; después, worktree limpio y, al lanzar un `implementer`, el límite de vueltas. Al lanzar un explorer: solo el worktree (sin tocar el registro) | 0 permite; 2 bloquea con `[harness] Bloqueado:` |
| `SubagentStart` | Anota el inicio de un agente del flujo en el registro (no puede bloquear) | 0; 1 con `[harness] Protocolo:` si no puede escribir el registro |
| `SubagentStop` | Que los cambios del worktree estén en la lista de escritura del subagente (`agent_write_paths`; las rutas protegidas, solo el `implementer`), y quita al agente del flujo del registro | 0; 2 con `[harness] Protocolo:` (el subagente sigue); 1 si ya insistió o si no puede quitarlo del registro |
| `Stop` | Que el leader no termine el turno con cambios sin commitear en una rama de feature (`<id>_<slug>` con `specs/<id>-<slug>/feature.json`), salvo con un agente del flujo en curso | 0; 2 con `[harness] Protocolo:` (el leader sigue); 1 si ya insistió |

Los cambios del worktree son los de
`git status --porcelain=v1 -z --untracked-files=all --no-renames`.

#### Registro de agentes en curso

- **Ubicación:** `<git dir>/harness/agentes_en_curso.json`, con `<git dir>` =
  `git rev-parse --absolute-git-dir` ejecutado en la raíz. En un worktree enlazado
  es `.git/worktrees/<n>/`: cada worktree tiene su registro. `git status` no lo
  lista (no cuenta para el worktree limpio y no se versiona). Su bloqueo es el
  directorio `<git dir>/harness/agentes_en_curso.lock`.
- **Formato:** `{ "version": 1, "agentes": [...] }`; cada **entrada** tiene
  `agent_type`, `session_id`, `agent_id` (cadena no vacía o `null`), `lanzado`
  (fecha ISO) e `iniciado` (fecha ISO o `null`). Un archivo ausente es un registro
  vacío; cualquier contenido que no cumpla el formato es **no válido**.
- **Vida de una entrada:** nace **pendiente** (`agent_id` `null`) cuando el
  `PreToolUse` permite lanzar un agente del flujo; el `SubagentStart` del mismo
  `agent_type` le guarda `agent_id` e `iniciado` (la pendiente más antigua, de
  cualquier sesión y antigüedad) y pasa a **iniciada**; si no hay pendiente, el
  `SubagentStart` crea una iniciada con la sesión de su payload. El `SubagentStop`
  con código 0 o 1 la quita (por `agent_id` o, si no hay, la pendiente más antigua
  del tipo); con código 2 (el subagente sigue) no la toca.
- **En curso (sesión S):** la entrada con `session_id` igual a S que está iniciada
  o que está pendiente y tiene menos de 120 segundos desde `lanzado`. Una pendiente
  con 120 segundos o más no cuenta (un lanzamiento denegado o un `SubagentStart`
  perdido no bloquean para siempre); las iniciadas no caducan, porque un
  `implementer` puede durar horas. Una entrada de otra sesión no cuenta.
- **Poda:** al escribir se descartan las pendientes con 120 segundos o más (en
  `SubagentStart`, después de buscar la pendiente) y, en un `PreToolUse`, las
  entradas de sesiones distintas de la suya.
- **Bloqueo:** quien escribe toma el directorio de bloqueo con `mkdir` (atómico) y
  reintenta cada 50 ms hasta 10 segundos; un bloqueo con 30 segundos o más se
  considera huérfano, se retira y se vuelve a intentar. La comprobación de «otro
  agente del flujo en curso» y la escritura de la entrada pendiente van bajo ese
  bloqueo: de dos `PreToolUse` simultáneos, solo uno se permite. La escritura va a
  un archivo temporal y `rename` (con reintentos en Windows). `Stop` y la regla de
  explorers leen sin bloqueo.
- **Comando de limpieza:** `node .claude/hooks/protocol.mjs --limpiar-registro`,
  desde la raíz del repositorio. Borra el registro y su bloqueo y escribe
  `[OK]    Registro de agentes en curso borrado (<ruta>)` (o `[OK]    No había
  registro de agentes en curso`), con código 0. Lo ejecuta **solo el humano**, en su
  terminal, fuera de Claude Code: con `CLAUDECODE` definida sale con 2 y
  `[harness] Bloqueado:` sin borrar nada (el mismo precedente que `--apply` de las
  acciones humanas). Con git sin responder, sale con 1.

**Un agente del flujo a la vez.** En un `PreToolUse` de un agente del flujo, bajo el
bloqueo del registro y en este orden:

1. Si la sesión tiene un agente del flujo en curso, bloquea con un mensaje que
   empieza por `[harness] Bloqueado:` y contiene el tipo que se lanza, el del agente
   en curso, `de uno en uno`, la referencia
   `docs/protocol.md, «Un agente del flujo a la vez»` y el comando de limpieza. Va
   antes que la comprobación del worktree: con un agente en curso que ya escribió,
   el leader recibe «espera el aviso de fin» y no «commitea los cambios».
2. Comprueba el worktree (sin merge en curso).
3. Comprueba el límite de vueltas (un `implementer`, sin merge en curso).
4. Si lo permite, añade la entrada pendiente y poda.

Un bloqueo, sea cual sea el motivo, no escribe ninguna entrada. Los pasos 1 y 4 se
aplican también con un merge en curso. Con `Stop`, si el registro es legible y la
sesión tiene un agente del flujo en curso, el hook sale con 0 sin escribir nada
aunque haya cambios sin commitear; cuando sí pide commitear, su mensaje remite a
`.claude/agents/leader.md`, «Plan B: Agent sin run_in_background».

**Fail-closed.** En `PreToolUse`, si git falla, hay un error interno o falta Node,
se bloquea (el `command` de `settings.json` envuelve la llamada como en el guard).
En un `PreToolUse` de un agente del flujo también se bloquea, con
`[harness] Bloqueado:`, la causa y el comando de limpieza, si no se puede obtener
el directorio git, tomar el bloqueo en 10 segundos, leer o escribir el registro, o
su contenido no es válido. `SubagentStart`, `SubagentStop` y `Stop` no bloquean ante
un error (código 1, solo aviso), para no crear un bucle: si `SubagentStart` o
`SubagentStop` no pueden actualizar el registro, salen con 1 y
`[harness] Protocolo:` (salvo un `SubagentStop` que sale con 2 porque el subagente
sigue); en `Stop`, con el registro ilegible o no válido se aplica la comprobación
del worktree de siempre. Con Node anterior a 26 el script sale con 2 y un mensaje
claro.

**Excepciones.**

- **Merge en curso:** no se comprueba el worktree ni el límite de vueltas; la
  regla de un agente del flujo a la vez y su registro sí se aplican.
- **Explorers** (tipos sin clave propia en `agent_write_paths`): se pueden lanzar
  en paralelo entre sí y mientras corre un agente del flujo, sin tocar el registro.
  Con el worktree sucio se permiten si todos los cambios están en la lista `"*"` o
  en la lista de escritura de un agente del flujo en curso de la sesión; si el
  registro no se puede leer o no es válido, solo cuenta la lista `"*"`. Un agente
  del flujo se puede lanzar aunque haya explorers en curso.
- **`.claude/settings.local.json`** no cuenta como cambio; los ignorados por git
  tampoco.
- **`stop_hook_active`:** `SubagentStop` y `Stop` insisten una sola vez; a la
  segunda salen con 1 (aviso al humano).
- **`HARNESS_BYPASS=1`:** sale con 0 en todos sus eventos, sin leer ni modificar el
  registro, y lo registra en `progress/bypass/<session_id>.md`.

**Límite de vueltas.** Se mira cada feature en `in_progress` (solo esas): se
cuentan los commits que modifican su `process_reviewer.md` con veredicto
`CHANGES_REQUESTED` desde el último commit con la línea
`Harness-Vueltas: reinicio <name>`. El veredicto de cada versión del informe es el
de su línea de resultado (la primera línea que empieza por `**Veredicto:**`), con
ese valor exacto; una cita en otra línea no cuenta. Con 3 o más y la versión de
`HEAD` igual, no se puede lanzar al implementer. La feature agotada pasa a
`blocked` y solo se reanuda por decisión del humano, con el trailer de reinicio en
el commit que la devuelve a `in_progress`. `process_reviewer_merge.md` no cuenta.

**Limitaciones.**

- El bloqueo duro está en el lanzamiento: tras insistir una vez, `SubagentStop` y
  `Stop` solo avisan.
- **Entrada huérfana:** si un agente del flujo se interrumpe y no llega su
  `SubagentStop`, su entrada sigue: bloquea los lanzamientos de agentes del flujo
  de la sesión (el mensaje da la fecha `lanzado` y el comando de limpieza) y deja
  `Stop` mudo hasta que el humano la limpie. Una sesión nueva de Claude Code (otro
  `session_id`) no la cuenta; `--resume` puede conservar el `session_id`.
- **Lanzamiento denegado tras el `PreToolUse`** (el humano rechaza el permiso, o se
  cancela): la entrada pendiente bloquea los agentes del flujo hasta 120 segundos.
- **`SubagentStart` que falla** (código 1): la pendiente caduca a los 120 segundos
  y desde entonces ese agente no cuenta; sigue la regla del worktree limpio.
- **Supuestos del payload:** `SubagentStart` y `SubagentStop` traen `agent_id` y
  `agent_type`; el diseño no depende de que su `session_id` sea el del leader salvo
  al crear una entrada iniciada sin pendiente.
- **Evasión del comando de limpieza:** un agente podría ejecutarlo quitando
  `CLAUDECODE` del entorno; el guard no lo detecta. Lo prohíbe `leader.md`, como
  `--apply` en las acciones humanas.
- **Bloqueo retenido:** un `PreToolUse` de un agente del flujo retiene el bloqueo
  mientras comprueba el worktree y las vueltas (llamadas a git); con más de 30
  segundos se considera huérfano.
- **Windows:** `rename` sobre un archivo abierto puede fallar; se reintenta.
- **Dos sesiones en el mismo worktree:** no soportado; cada `PreToolUse` descarta
  las entradas de la otra.
- **`Stop` y explorers:** los explorers no van al registro: con un explorer en
  curso y sin agente del flujo, `Stop` sigue pidiendo commitear; su mensaje remite
  al plan B.
- `Stop` molesta si el humano tiene cambios propios sin commitear en una rama de
  feature: el leader insiste una vez y pregunta.
- No impone el formato de la respuesta final ni el del mensaje de commit.
- Si dos informes `CHANGES_REQUESTED` seguidos son idénticos, el segundo commit no
  toca `process_reviewer.md` y la cuenta queda una por debajo (la línea
  `**Vuelta:**` lo evita). El trailer lo escribe el leader: la garantía es la
  intervención del humano registrada en `history.md` en el mismo commit.
- Con la feature agotada ya en `blocked`, el hook no la cuenta: la protegen la
  selección del leader, la pre-condición del implementer y el pre-commit, que
  rechaza commits con rutas protegidas.
- Cualquier archivo local no versionado debe estar ignorado por git
  (`.gitignore` o excludes global) o bloqueará los lanzamientos.
- **Eventos de hook nuevos y sesión en curso:** Claude Code toma la configuración
  de hooks al iniciar la sesión. Los eventos que ya estaban registrados ejecutan
  el `protocol.mjs` nuevo, pero un evento **nuevo** en `settings.json` (p. ej.
  `SubagentStart` al promover esta feature) **no se activa** en la sesión en
  curso: hasta abrir una sesión nueva el registro solo tiene entradas pendientes,
  que caducan a los 120 segundos, y el bloqueo dura solo eso. Comprobado en
  Claude Code 2.1.341: en la sesión anterior a la promoción la entrada del
  `reviewer` quedó con `agent_id: null`; en una sesión nueva pasó a tener
  `agent_id` e `iniciado`. Tras promover un cambio de `settings.json`, abre una
  sesión nueva y compruébalo con `/hooks` antes de fiarte del hook.
- **Un agente que «para» esperando trabajo propio en segundo plano:**
  `SubagentStop` se dispara cada vez que el subagente deja de responder, no solo
  al terminar su trabajo. Si un agente del flujo lanza un comando en segundo plano
  (p. ej. un `sleep`, porque Claude Code bloquea el `sleep` en primer plano) y
  termina su turno esperando el aviso, `SubagentStop` le quita la entrada del
  registro aunque siga con trabajo pendiente. El payload documentado
  (`agent_id`, `agent_type`, `stop_hook_active`, `agent_transcript_path`,
  `last_assistant_message`) no trae ningún campo que distinga esa parada de la
  final, y el hook no la infiere de la transcripción (formato no documentado: un
  falso «pendiente» dejaría una entrada huérfana). Observado en Claude Code
  2.1.341 (observador del registro durante una espera real): al parar, la entrada
  se quitó; al reanudarse el agente, `SubagentStart` se disparó de nuevo con el
  mismo `agent_id` y creó otra entrada iniciada (R9). Consecuencia: **mientras el
  agente espera parado, el hook no ve ningún agente del flujo en curso** y permite
  lanzar otro (y `Stop` puede pedir commitear); al reanudarse vuelve a contar. La
  protección en esa ventana es el plan B de `.claude/agents/leader.md`: el leader
  espera el **aviso de fin** del agente (el resultado de la llamada `Agent` o la
  notificación de que terminó), no el hecho de que haya dejado de responder.
- **`SubagentStart` sin `agent_id` en el payload:** se guarda la entrada con
  `agent_id` `"sin-id"`; `SubagentStop` la quita aunque su payload tampoco traiga
  `agent_id` (o traiga uno distinto), igual que una pendiente.

### Hook de handoff `handoff.mjs`

`.claude/hooks/handoff.mjs` no impone nada ni es una capa del bloqueo: deja escrito,
fuera del repositorio, el estado con el que retomar la feature en una sesión nueva
(`README.md`, «Retomar en una sesión nueva»). Se ejecuta en `Stop`, al final de cada turno
del leader, sin llamar al modelo; cualquier otro evento sale con 0. Escribe el mismo
archivo que la skill `/handoff`, `<carpeta madre>/handoff_<repo>_<name>.md`, con la carpeta
madre del repositorio principal calculada con
`git rev-parse --path-format=absolute --git-common-dir`. No crea, modifica ni borra nada
dentro del repositorio ni de sus worktrees: lee git con `--no-optional-locks`.

| Caso | Qué hace |
|------|----------|
| Rama de una feature | Escribe el handoff entero, reemplazando el anterior |
| El handoff que hay lo escribió la skill y cita el commit de `HEAD` | No lo reemplaza, hasta que haya un commit nuevo |
| La rama no es de una feature | No escribe nada |
| La carpeta madre no se puede calcular | No escribe nada y sale con 1 |
| `HARNESS_HANDOFF_AUTO=0` | No escribe nada |

**Contenido.** El encabezado dice que lo escribió el hook, la fecha y la hora, y que, si
difiere del repositorio, vale el repositorio. Después: la rama y su worktree, la feature
con su `status` y su última vuelta, el último commit, los cambios sin commitear, los
subagentes en curso, el «Próximo paso» de la «Sesión actual» de `history.md`, la línea de
promoción si hay un draft pendiente, los archivos a leer primero y el último mensaje del
leader (hasta 5000 caracteres; si es más largo, `[…]` y los últimos 5000). Un dato que no
se puede leer aparece como `sin dato`.

**Códigos de salida.** 0 sin errores; 1 ante cualquier error, con una línea
`[harness] Handoff: …` en stderr. Nunca sale con 2 ni escribe en stdout: no bloquea el fin
del turno.

**Limitaciones.**

- El último mensaje del leader puede superar la extensión orientativa de la skill.
- Si el turno se interrumpe o termina por un error de la API, `Stop` no corre y queda el
  handoff del turno anterior.
- Con dos sesiones en la misma feature, queda el de la última que terminó un turno.
- Queda un archivo por feature en la carpeta madre; el humano los borra cuando quiera.

### Capa 3 — chequeo en git

`./init.sh` instala los hooks de git con `git config core.hooksPath githooks`.
Los dos deben tener modo `100755` en el índice para que git los ejecute en Linux
y macOS.

- **pre-commit** (`--staged`), sin merge en curso: si el commit toca rutas
  protegidas, debe incluir cambios en **exactamente una** carpeta `specs/<name>/`
  cuyo `feature.json` esté en `in_progress` o `done`. Antes, aplica la regla de
  rama.
- **pre-commit** con un merge en curso (`MERGE_HEAD`): en lugar de la regla
  anterior, **todo** commit (toque o no rutas protegidas) exige exactamente una
  carpeta `specs/<name>/` cuyo `process_reviewer_merge.md` diga
  `**Veredicto:** APPROVED` y esté en el **conjunto de resolución** (lo que el
  commit cambia respecto de `HEAD` y de `MERGE_HEAD`); si hubo conflictos
  (`git ls-files --resolve-undo` no vacío), esa carpeta debe tener también
  `process_merger.md` en el conjunto. No mira el `status` de ninguna feature.
  - Si `git ls-files --resolve-undo` lista archivos de enforcement, cada uno
    necesita además su fila en el `process_merger.md` del índice, su ruta de draft
    fuera del índice y su contenido en el índice sin marcadores de conflicto
    (rechazo: `sin fila en process_merger.md`, `draft en el índice` o `marcadores de
    conflicto`).
  - En todo commit de merge (con o sin conflictos), el draft de la carpeta revisada
    sin pendientes respecto del índice: cada archivo de draft igual a su destino en
    el índice y ninguna línea de `borrar.txt` con destino en el índice (rechazo:
    `` `<destino>`: draft pendiente en el merge (<ruta>) ``). Así un draft propio que
    el merge dejó desfasado no llega al commit sin `merge-prune`.
- **Lectura del veredicto** (pre-commit con merge en curso y CI): de
  `process_reviewer_merge.md` y `process_reviewer.md` solo cuenta la línea de
  resultado (la primera línea que empieza por `**Veredicto:**`), y su valor debe
  ser exactamente `APPROVED`. Una cita en otra línea, una línea con varias
  opciones, texto añadido o la etiqueta sin negritas no aprueban.
- **pre-merge-commit** (`--merge-commit`): git lo ejecuta cuando `git merge` va a
  commitear por su cuenta; siempre rechaza (el merge se revisa antes de
  commitear, `/sync-main`). El merge queda en curso y sin commit.
- **Regla de rama** (pre-commit sin merge en curso y CI; `branchRuleErrors` de
  `scripts/branch_flow.mjs`). Las carpetas `specs/<name>/` que cambia el commit (el
  índice frente a `HEAD`) o el PR (`BASE...HEAD`) deciden en qué rama puede ir:
  - **Ninguna carpeta:** se acepta en cualquier rama, también en `main`, en las
    ramas que no son de feature y con HEAD desacoplado. Las demás reglas de la capa
    siguen aplicando (p. ej. las rutas protegidas exigen una feature).
  - **Una carpeta:** solo en su rama `<id>_<slug>`
    (`node scripts/branch_flow.mjs name <name>`). En `main`, en otra rama o con HEAD
    desacoplado se rechaza.
  - **Varias carpetas:** se rechaza en cualquier rama, porque cada rama trabaja una
    sola feature (`docs/specs.md`). Una excepción aprobada por el humano (p. ej.
    corregir el spec de otra feature) solo pasa por la salida de emergencia, con el
    motivo en `progress/history/_bootstrap.md`.
    Los cambios de solo scope no cuentan como carpeta (ver **Cambio de solo scope**).

  En la CI no cuentan las carpetas que un commit de merge trae desde la base. La rama
  del PR (`github.head_ref`) llega a `--branch` por una variable de entorno del paso,
  nunca interpolada en el `run`. En el push a `main` la CI solo ejecuta `init`, así
  que esta regla no se aplica. Con un merge en curso, el pre-commit no la aplica: la
  aplica la CI sobre el PR.
- **Regla de scope** (pre-commit sin merge en curso y CI). Tras la regla de rama y
  antes de la de rutas protegidas, cada archivo del cambio debe estar en el ámbito
  permitido del `scope` de la feature de la rama (tabla de «Regla de scope», capa 2).
  La feature de la rama sale de la rama actual (pre-commit) o de `--branch` (CI), y su
  `feature.json` y su `design.md` se leen del índice (pre-commit) o de `HEAD` (CI).
  Sin feature de la rama, la regla no se aplica. Rechazo:
  `regla de scope: <rutas> …` con la feature, su `scope` y lo que admite.
- **Cambio de solo scope.** Un cambio de `specs/<n>/feature.json` cuya versión
  anterior (`HEAD` en el pre-commit; el merge-base de `BASE` y `HEAD` en la CI) es un
  objeto JSON sin `scope` y cuya versión nueva es el mismo objeto más `scope`
  `harness` o `app`. No cuenta como carpeta de `specs/` en la regla de rama, ni como
  feature en la de rutas protegidas, ni en la regla de scope: así se migró el campo
  `scope` desde la rama de una sola feature. Si además cambia otra clave, cuenta como
  cualquier otro cambio.
- **CI** (`--range BASE HEAD --branch RAMA`, ver `.github/workflows/harness.yml`):
  - la regla de rama, antes de mirar las rutas protegidas y aunque el PR no toque
    ninguna;
  - cada commit de merge del rango debe tener exactamente una carpeta
    `specs/<name>/` con `process_reviewer_merge.md` APPROVED en su conjunto de
    resolución (lo que cambia respecto de todos sus padres), aunque el PR no
    toque rutas protegidas;
  - si el PR toca rutas protegidas, debe incluir una feature en `done` cuyo
    `process_reviewer.md` diga `**Veredicto:** APPROVED`. Las carpetas de otras
    features traídas desde la base no cuentan en `BASE...HEAD`, así que un commit
    de merge que las trae se acepta.

## Merge de `origin/main`

El merge se hace con `/sync-main` (`git merge --no-ff --no-commit origin/main`,
sin rebase ni force push) y queda sin commitear hasta que el reviewer lo aprueba.
Flujo completo en `.claude/agents/leader.md`, "Sincronizar con main".

**Archivos en conflicto.** `@conflicted` son las rutas que git lista como sin
resolver (`git ls-files -u`) o ya resueltas con `git add`
(`git ls-files --resolve-undo`), solo mientras hay un merge en curso. Si no lo
hay, o git falla, el conjunto es vacío (fail-closed).

**Archivos de enforcement.** El `merger` nunca los escribe en su sitio ni los añade
al índice, aunque estén en conflicto: escribe su versión resuelta **completa** en su
ruta de draft (`specs/<name>/draft/<ruta'>.draft`), que el humano promueve dentro del
merge. Un conflicto en ellos **no aborta** el merge. Es la constante
`ENFORCEMENT_PATHS` de `scripts/harness_common.mjs`: `.claude/`, `.github/`,
`githooks/`, `scripts/harness_common.mjs`, `scripts/harness_gate.mjs`,
`scripts/init.mjs`, `scripts/issue_import.mjs`, `scripts/draft_flow.mjs`,
`scripts/branch_flow.mjs`, `init.sh`, `harness.json` y `CLAUDE.md`. Incluye todo lo que `./init.sh` ejecuta o
importa; si pasa a usar otro archivo del harness, hay que añadirlo.

**Patrón `@conflicted_draft`.** Equivale a las rutas de draft de los archivos de
enforcement en conflicto del merge en curso (`specs/<n>/draft/<ruta'>.draft`, con el
destino en conflicto y de enforcement). Solo lo honra el guard para el `merger`; para
cualquier otro agente no concede nada. No cubre `borrar.txt`, ni destinos sin
conflicto, ni sin un merge en curso. Una escritura del `merger` sobre el archivo de
enforcement en su sitio se bloquea con un mensaje que remite a su ruta de draft.

**Flujo con archivos de enforcement en conflicto.** En este orden:

1. **Precondición** (`/sync-main`): `node scripts/draft_flow.mjs check <name>` sale
   con 0; si no, el leader informa al humano sin ejecutar `git merge`, para que el
   `merger` no pise una propuesta sin promover.
2. **Neutralización** (leader o, si el guard no puede, humano):
   `git checkout --ours -- <rutas>` sobre los archivos de enforcement sin resolver con
   entrada de etapa 2. Devuelve al árbol de trabajo el lado propio (las reglas
   activas antes del merge, ya aprobadas) y las deja sin resolver en el índice
   (siguen en `@conflicted`). Va lo primero: con marcadores de conflicto en un
   archivo que el hook, la configuración o los scripts cargan, el harness deja de
   funcionar.
3. **`merge-prune`** (leader; en todo merge, con o sin conflictos): ver «Draft propio
   desfasado».
4. **`merger`** en el draft: resuelve los archivos normales en su sitio y escribe la
   versión completa de cada archivo de enforcement en su ruta de draft, con
   `process_merger.md` (sección `## Archivos de enforcement`).
5. **Línea de promoción del merge**, que imprime
   `node scripts/draft_flow.mjs merge-command <name>` y ejecuta el **humano** en su
   terminal de Git Bash, desde la raíz y fuera de Claude Code: copia cada draft a su
   destino y los borra.
6. **`merge-check <name>`** (leader): sale con 0 si todo está promovido, con fila en
   `process_merger.md` y sin marcadores.
7. **`./init.sh`**, en verde.
8. **`reviewer` en modo merge**, con criterios propios para los archivos de
   enforcement (`.claude/agents/reviewer.md`).
9. **Commit del merge** con los archivos promovidos: la promoción del merge no se
   commitea aparte. El pre-commit aplica las condiciones de «Capa 3».

Para deshacer una promoción antes del commit: `git checkout --ours -- <rutas>`
(vuelve al lado propio) y relanzar al `merger`. Sin archivos de enforcement en
conflicto no hay promoción: `merge-command` imprime `[OK]` y no hay línea.

**Quién escribe `process_merger.md`.** Solo el `merger`, en todo merge con archivos
en conflicto, también si todos son archivos de enforcement. No hay resolución manual
fuera del flujo: las únicas intervenciones del humano son la línea de promoción del
merge y, si el guard no carga, la neutralización.

**Draft propio desfasado.** Si la feature tiene un draft ya promovido de un archivo de
enforcement y `main` cambia ese archivo sin conflicto, tras el merge el draft quedaría
distinto del destino y `check` propondría revertir el cambio de `main`. Por eso, en
todo merge, tras la neutralización y antes del `merger` o de `./init.sh`, el leader
ejecuta `node scripts/draft_flow.mjs merge-prune <name>`: borra los archivos de draft
de la feature ya promovidos (iguales al destino de `HEAD`) cuyo destino el merge
cambió sin conflicto, y quita de `borrar.txt` las líneas cuyo destino el merge volvió a
crear; solo borra, nunca escribe contenido ni toca un destino. Si encuentra un draft
sin promover, no toca nada y el merge queda detenido (el humano decide). Resultado:
tras un merge, `check` no propone revertir cambios de `main`; si la feature vuelve a
cambiar ese archivo, el `implementer` parte de la versión fusionada con `add`. Los
archivos de enforcement que `main` cambia y git fusiona sin conflicto se aplican en su
sitio sin promoción, como siempre.

**Comandos del `merger`.** En `Bash` el hook usa una lista de permitidos: `git
status`, `git diff`, `git log`, `git show` (sin `--output`), `git add [--]
<archivos en conflicto>` (sin opciones, comodines ni directorios) y `./init.sh`,
de uno en uno. Se bloquea cualquier `;`, `&`, `|`, `<`, `>`, acento grave, `$`,
paréntesis, salto de línea o llave que no sea de la sintaxis `@{...}`/`^{...}`.
`PowerShell` está bloqueado para el `merger`.

**Excepción de aborto.** El comando exacto `git merge --abort` del leader se
permite antes de leer `harness.json`, para poder salir de un merge que lo dejó con
marcadores de conflicto.

**Excepción de neutralización.** El comando `git checkout --ours -- <rutas>` del
leader (el `agent_type` vacío o `leader`, herramienta `Bash`, sin metacaracteres ni
comodines) se permite antes de leer `harness.json`, solo si cada ruta es un archivo
sin resolver (`git ls-files -u`) y de enforcement. Con `--theirs`, rutas que no
cumplan, encadenado o desde `PowerShell`, se bloquea como cualquier otro
`git checkout` sobre rutas protegidas.

**El implementer durante un merge.** Si el merger no puede actuar, el
`implementer` corrige en modo merge (`.claude/agents/implementer.md`) y registra
sus cambios en `process_implementer_merge.md`. El hook le aplica sus permisos
normales; el pre-commit acepta esos cambios si `process_reviewer_merge.md` está
APPROVED.

## Draft de enforcement

**Motivo.** Los hooks y la configuración se aplican en caliente: el guard se
ejecuta de nuevo en cada llamada y Claude Code recarga `settings.json`. Un agente
que los editara podría ampliarse permisos o dejar el harness bloqueado a mitad de
sesión, activando reglas que ningún humano vio. El draft separa **escribir** una
regla de **activarla**.

**Alcance.** Los archivos de enforcement (la constante `ENFORCEMENT_PATHS`):
`.claude/`, `.github/`, `githooks/`, `scripts/harness_common.mjs`,
`scripts/harness_gate.mjs`, `scripts/init.mjs`, `scripts/issue_import.mjs`,
`scripts/draft_flow.mjs`, `scripts/branch_flow.mjs`, `init.sh`, `harness.json` y
`CLAUDE.md`. Ningún agente
los modifica en su sitio. Las demás rutas protegidas (`docs/`, `AGENTS.md`, el
código del sistema...) las edita el `implementer` como siempre.

**Forma.** El `implementer` escribe la versión completa de cada archivo en
`specs/<name>/draft/`, cambiando el `.` inicial de cada segmento por `_` y
añadiendo `.draft` (así no se cargan como configuración y `Grep` los ve):

```text
specs/<name>/draft/
├── _claude/hooks/guard.mjs.draft      → .claude/hooks/guard.mjs
├── scripts/harness_common.mjs.draft   → scripts/harness_common.mjs
├── harness.json.draft                 → harness.json
└── borrar.txt                         → una ruta de destino por línea (opcional)
```

**`scripts/draft_flow.mjs`** (se ejecuta desde la raíz):

| Subcomando | Qué hace | Códigos de salida |
|------------|----------|-------------------|
| `check <name>` | Lista los destinos pendientes (`[PEND]  <ruta> (nuevo\|modificado\|borrar)`), comparando byte a byte | 0 sin pendientes; 1 pendientes; 2 draft no válido |
| `command <name>` | Imprime la línea de promoción | 0 (línea o «sin cambios pendientes»); 2 draft no válido |
| `add <name> <ruta>` | Copia el archivo actual a su ruta de draft | 0 copiado; 1 ya existe; 2 ruta o draft no válidos |
| `stage <name> <dir>` | Crea en `<dir>` (fuera del repo, inexistente o vacío) un repositorio git con la promoción aplicada, para verificarla antes | 0 creado; 2 `<dir>` o draft no válidos; 1 fallo de git |
| `merge-command <name>` | Con un merge en curso, imprime la línea de promoción del merge: copia el draft de cada archivo de enforcement en conflicto a su destino, borra esos drafts y termina con `merge-check` | 0 la línea, o `[OK]` si no hay archivos de enforcement en conflicto; 1 falta algún draft; 2 sin merge en curso o draft no válido |
| `merge-check <name>` | Con un merge en curso, lista por archivo de enforcement en conflicto lo que falta (`draft sin promover`, `sin fila en process_merger.md`, `marcadores de conflicto`) | 0 promovidos; 1 pendientes; 2 sin merge en curso o draft no válido |
| `merge-prune <name>` | Con un merge en curso, borra el draft propio desfasado por el merge (archivos de draft ya promovidos cuyo destino cambió sin conflicto y líneas de `borrar.txt` que el merge dejó sin sentido) | 0 borrado o nada que borrar; 1 draft sin promover en el merge o fallo de git, sin tocar nada; 2 sin merge en curso o draft no válido |

Ningún subcomando escribe en un destino; `add` y `merge-prune` solo escriben en
`specs/<name>/draft/`.

Un draft no es válido (mensaje `[harness] draft no válido:`) si contiene enlaces
simbólicos, archivos que no terminan en `.draft` (salvo `borrar.txt` en su raíz),
segmentos que empiezan por `.`, un destino que no es archivo de enforcement o que
es una carpeta, caracteres fuera de `[A-Za-z0-9._/-]`, o un mismo destino como
archivo y en `borrar.txt`.

**Flujo** (`docs/protocol.md`, subestado `promoviendo`):

1. El `implementer` escribe el draft, lo verifica en una raíz de `stage`, lo anota
   en `process_implementer.md` y termina `done`.
2. El leader commitea, ejecuta `check` y `command` y pide al humano la promoción.
3. El **humano** ejecuta la línea en su terminal de Git Bash, desde la raíz y fuera
   de Claude Code. El leader comprueba `check` y `./init.sh` y commitea los
   destinos con `Agente: humano`.
4. El `reviewer` revisa las reglas ya activas y exige `check` en 0. Si pide
   cambios, el `implementer` corrige en el draft y se repite la promoción.
5. Al cerrar la feature, el `implementer` borra `specs/<name>/draft/`
   (`./init.sh` falla si una feature `done` lo conserva).

**Línea de promoción.** La genera `command`; ningún agente la redacta ni la
ejecuta (el guard bloquea su `cp` y su `rm`). Ejemplo:

```bash
mkdir -p -- '.claude/hooks' && cp -- 'specs/12-x/draft/_claude/hooks/guard.mjs.draft' '.claude/hooks/guard.mjs' && cp -- 'specs/12-x/draft/harness.json.draft' 'harness.json' && rm -- 'scripts/viejo.mjs' && node scripts/draft_flow.mjs check '12-x'
```

Antes de ejecutarla, cada diferencia se ve con
`git diff --no-index -- <ruta> <ruta de draft>`.

**Deshacer una promoción** (antes del commit):
`git checkout -- <rutas modificadas o borradas>` y borrar a mano los destinos
nuevos. Si el guard promovido bloquea todo, se hace igualmente desde la terminal,
fuera de Claude Code.

**Limitaciones.**

- Un destino nuevo bajo `githooks/` hay que añadirlo con
  `git add --chmod=+x -- <ruta>` (en Windows `cp` no marca el bit en el índice).
- `check` compara bytes: una conversión de fin de línea entre draft y destino
  cuenta como diferencia.
- El guard es heurístico: un script que el `implementer` ejecute con
  `node <script>` y escriba en un archivo de enforcement no se detecta al
  ejecutarlo; lo detectan `SubagentStop` y la regla de commits del leader.
- Al reutilizar el análisis de rutas protegidas, hereda sus reglas y sus falsos
  positivos: el `implementer` puede copiar un archivo de enforcement con un `cp`
  analizable o un `Copy-Item` analizable a un destino que no es de enforcement (fuera
  del repositorio o su ruta de draft), pero no con una copia no analizable, en texto
  evaluado ni con `mv`/`Move-Item`; el draft se sigue creando con `add`. Las rutas
  relativas ignoran un `cd` previo.
- Durante un merge el `implementer` no corrige archivos de enforcement: termina
  `blocked` y decide el humano; los que están en conflicto los resuelve el `merger`
  en el draft.
- `HARNESS_BYPASS=1` sigue siendo la salida de emergencia.

## Commits, push y PR

- Solo el **leader** hace commits (el hook lo impone para los subagentes).
- Cada feature se trabaja en su rama `<id>_<slug>` (`docs/specs.md`), creada
  desde `origin/main`. Antes de crearla o cambiar a ella, el leader ejecuta
  `git fetch origin` y `node scripts/branch_flow.mjs check <name>`, que no
  modifica nada; si rechaza, el leader para y pregunta al humano.
- El leader **no hace push** salvo que el humano lo pida, o que el leader lo
  proponga y el humano confirme. Claude Code pide confirmación igualmente. Solo
  hace push de la rama de la feature: `git push -u origin <rama>`.
- Tras el push, el leader pregunta si crea el PR y solo ejecuta `gh pr create`
  con la confirmación explícita del humano.
- `gh pr create` está en `permissions.ask` de `.claude/settings.json` para `Bash`
  y `PowerShell`: Claude Code pide confirmación en cada llamada, también en la de
  un subagente.

Flujo completo en `.claude/agents/leader.md`, "Ramas, push y PR".

## Salida de emergencia

Si el harness se rompe (por ejemplo, un hook defectuoso) y hay que arreglarlo
por fuera del flujo:

- **Local:** lanzar con `HARNESS_BYPASS=1` (`HARNESS_BYPASS=1 claude` o
  `HARNESS_BYPASS=1 git commit ...`). El hook registra cada llamada en
  `progress/bypass/<session_id>.md`.
- **CI:** añadir a un commit del PR el trailer `Harness-Bypass: <razón>`.
- En ambos casos, anota el motivo en `progress/history/_bootstrap.md`.

## Acciones bloqueadas: las ejecuta el humano

Si el hook bloquea al `implementer` una acción sobre una ruta que no está en
su lista de `agent_write_paths` (p. ej. borrar una carpeta que ya no es
protegida), esa acción la hace el humano. Los archivos de enforcement no usan este
mecanismo, sino el "Draft de enforcement". No se esquiva el guard ni se usa
`HARNESS_BYPASS`, que queda para la salida de emergencia de un harness roto.

1. El `implementer` para en esa task y genera
   `progress/human_actions/<feature>/T<n>.mjs` (`progress/` es lo único que
   puede escribir fuera de las rutas protegidas sin tocar archivos de otro
   agente). Lo anota en `process_implementer.md` («Acciones humanas») y en
   `history.md`, y termina con `**Resultado:** human_action` en su informe.
2. El leader revisa el script y pide al humano que lo ejecute en su propia
   terminal, fuera de Claude Code: primero `node <script>` (prueba) y
   después `node <script> --apply`. Anota la respuesta en `history.md`.
3. El `implementer` comprueba el resultado y sigue. El reviewer verifica el
   script (hash, operaciones, resultado) en `process_reviewer.md`.
4. Al cerrar la feature, el `implementer` borra
   `progress/human_actions/<feature>/`; la traza queda en `history.md`.

Contrato del script: Node 26+ sin dependencias (solo `node:*`, sin procesos
hijos ni red); lista explícita `OPERATIONS` con operaciones `remove` (archivo
o carpeta), `replace` (texto exacto, una aparición) y `move`
(`{ op: "move", from, to }`: renombra un archivo o carpeta; `from` y `to` se
validan como las demás rutas; si `from` no existe y `to` sí sale `[SKIP]`; falla
con código 1 si `to` ya existe estando `from`, o si no existe ninguno);
rutas relativas a la
raíz, sin `..`, `\`, `*`, absolutas ni dentro de `.git/`, y comprobadas dentro
de la raíz; sin argumentos solo muestra lo que haría; con `--apply` ejecuta
solo esa lista; idempotente (lo ya hecho sale `[SKIP]`); código 0 si todo va
bien, 1 si una operación falla (se detiene ahí), 2 si los argumentos o las
rutas no son válidos (no cambia nada); rechaza `--apply` si `CLAUDECODE`
está definida.

## Limitaciones conocidas

- `permissions.ask` no cubre todas las formas de crear un PR: `gh api`, `curl`,
  `gh` invocado con un prefijo `VAR=` (`GH_X=1 gh pr create`) o con otra ruta o
  alias (`gh.exe`, un alias de `gh` o de la shell) y la web de GitHub. Las
  instrucciones del leader prohíben crear el PR por otra vía.
- La regla de rama solo mira qué carpetas de `specs/` cambia un commit o un PR: no
  comprueba de dónde parte la rama (lo hace `scripts/branch_flow.mjs check`) ni
  rechaza una rama mal nombrada que no cambia ninguna carpeta. `check` rechaza de
  más si los commits de la rama están también en otra (p. ej. una rama de
  respaldo), y no detecta una base con commits de una rama ya borrada que no dan
  de alta features.
- Lanzar Claude Code con otro agente (`claude --agent implementer`) le da a la
  sesión principal permisos de implementer. La capa 3 sigue aplicando.
- El análisis de `Bash` y de `PowerShell` es heurístico, no un parser real (ver
  arriba); la capa 3 cubre lo que se escape.
- Un destino con variable de shell sin expandir (`> "$F"`, `cp a $DIR/x`) no se
  puede resolver: se trata como una ruta del repo y se bloquea si no está en la
  lista del agente (el implementer incluido). Usa la ruta literal, también para
  destinos fuera del repo.
- Si algún segmento del comando es un intérprete o un shell (`bash`, `node`,
  `python`, `eval`, `xargs`...), los cuerpos de heredoc de todo el comando se
  analizan como comandos, aunque el heredoc lo consuma otro comando (por ejemplo
  `cat > /fuera/x <<'EOF' ... EOF && node script.mjs`). Solo añade bloqueos; separa
  esos comandos en llamadas distintas.
- Los argumentos de `bash -c '...'`, `sh -c`, `eval` se analizan como comandos
  (recursivo hasta 4 niveles).
- Un literal entre comillas es texto inerte solo si todo el comando lo es (regla
  por comando, ver "Destino real de escritura vs. texto citado"). Con cualquier otro
  comando en algún segmento (`timeout`, `nohup`, `xargs`, `find -exec`, `cmd /c`,
  `su -c`, `watch`, un script...) el contenido de los literales de todo el comando
  se analiza como comandos (fail-closed), así que `node script.mjs "a > scripts/x"`
  se bloquea aunque solo fuera texto. `cmd /c`, `powershell -Command` y `pwsh -c`
  se analizan además como
  PowerShell; en PowerShell, `Invoke-Expression`/`iex`, `powershell`/`pwsh -c` y
  los bloques `{ ... }` (`& { }`, `. { }`, `ForEach-Object { }`) se analizan de
  forma recursiva. `>&archivo` es una redirección a archivo; solo `>&N` y `>&-`
  duplican o cierran un descriptor.
- Falsos positivos que se mantienen (fail-closed):
  - un `>` escapado fuera de comillas (`echo x \> README.md`) cuenta como
    redirección;
  - `$((a > b))` dentro de comillas dobles se analiza como una sustitución;
  - en `$'…'` con `\'` no se enmascara nada;
  - un `grep` encadenado con un comando que no es inerte
    (`grep '<n>: x' a | awk '{print $1}'`) tiene sus literales analizados: separa
    el `grep` o usa `cut`, `head` o `sort`;
  - en un texto que se analiza como comando, un salto de línea entre `>` y la
    palabra siguiente no impide leerla como destino (p. ej. un
    `git tag -F - <<'EOF'` con un correo entre `<>`: de `git`, solo
    `git commit -F -` cuenta como consumidor de solo texto);
  - en `PowerShell`, un `Copy-Item`/`cp`/`copy`/`cpi` que no es analizable, que va en
    texto evaluado o en un bloque `{ }`, o en un comando sin delimitar, cuenta también
    su origen (ver «Copias con `Copy-Item` en PowerShell»): usa nombres de parámetro
    completos, rutas literales y una llamada por copia;
  - un `cp` dentro del cuerpo de un heredoc dirigido a un shell o un intérprete
    (`bash <<'EOF'`) se bloquea por su origen, porque el cuerpo aporta candidatos de
    ruta;
  - un `cp` con opciones fuera de la lista de «Copias con `cp`» o con un argumento
    con `$` o `*`, o que empieza por `~`, cuenta también sus orígenes: usa rutas
    literales y opciones de la lista;
  - un `cp` con una opción después de un argumento posicional
    (`cp /fuera/a -t /fuera scripts`) cuenta también sus orígenes, aunque GNU `cp`
    permute las opciones: pon las opciones delante;
  - un `cp` en un comando cuyo análisis está degradado cuenta también sus orígenes.
    Degrada cualquier texto que el guard vuelve a analizar como script y no puede
    delimitar, también los fragmentos de una sustitución sin comillas dobles cuyo
    texto tiene espacios (`echo $(ls -l); cp harness.json /fuera/h.json`,
    `x=$(cp harness.json /fuera/h.json)`, `` echo `ls -l` ``) y un literal con una
    comilla sin pareja (`echo "a 'b"`): pon la sustitución entre comillas dobles
    (`"$(ls -l)"`) o el `cp` en otra llamada.
- `cp -r`, `-a`, `-d` o `-P` copian los enlaces simbólicos como enlaces: si una
  ruta protegida contuviera un enlace con destino absoluto dentro del repositorio,
  escribir en la copia escribiría en el repositorio. Hoy no aplica: el repositorio
  no versiona enlaces simbólicos (`git ls-files -s` sin modo `120000`) y un draft
  no los admite.
- La regla de «Copias con `Copy-Item` en PowerShell» supone que `cp` y `copy` son
  alias de `Copy-Item`, como en Windows. En `pwsh` fuera de Windows `cp` es el `cp`
  nativo, que lee cada parámetro como opciones cortas: `-LP` es `-L -P` y
  `-PSPath` es `-P -S Path`, y con ellas copia al último operando. Por eso, con
  esos dos nombres, `-Path`, `-LiteralPath`, `-PSPath` y `-LP` hacen la copia no
  analizable y, en la lista de escritura, cuentan sus valores y, sin
  `-Destination`, todos los argumentos posicionales. Con las demás formas admitidas,
  el `cp` nativo (GNU) rechaza el parámetro sin copiar nada o, con solo argumentos
  posicionales, copia al último, que es el destino que toma el guard. Con un `cp`
  que no sea GNU ni BSD no está verificado.
- Huecos conocidos en PowerShell (el guard anterior no analizaba PowerShell; los
  cubre la capa 3 de git): `Start-Process pwsh -ArgumentList '-c','Remove-Item scripts/a'`,
  `$c = 'Remove-Item scripts/a'; iex $c`, `pwsh -EncodedCommand ...`,
  `Invoke-Expression ('Remove-' + 'Item scripts/a')` y `bash -c 'rm scripts/a'`
  lanzado desde la herramienta PowerShell no se detectan.
- **Escrituras que el guard no ve.** Comandos de la lista inerte y subcomandos de
  git que escriben archivos sin que el guard lo tome como destino: `uniq <entrada>
  <salida>`, `less -o|--log-file`, `file -C`, `git config --file`, `git init`,
  `git clone`, `git worktree add`, `git bundle create`, `git checkout-index`,
  `git stash`, `git reset --hard`, `git switch` y `git checkout <rama>` sin rutas
  tras `--`, los archivos que nombra un parche de `git apply` o `git am`,
  `--pathspec-from-file` y las variables `GIT_TRACE…=<ruta absoluta>` como prefijo.
  Tampoco pasan por la lista de escritura ni por la regla de scope. La capa 3
  cubre lo que llegue a un commit. Modelarlo queda para el issue #57.
  Con un envoltorio delante (`timeout 5 rm x`, `nice sort -o x`, `xargs`) el guard
  no ve el destino de ningún comando, ni el subcomando de control dentro de
  `( … )` o `{ …; }`. Eso queda para el issue #59.
- **Programas que ejecutan texto en un comando inerte:** `git grep -O<programa>`
  (`--open-files-in-pager`) y `rg --pre <programa>`. También en el issue #57.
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
- El guard no analiza lo que hace un script cuando un agente lo ejecuta con
  `node <script>`. Para los scripts de acción humana lo mitigan el rechazo de
  `--apply` con `CLAUDECODE` definida, las reglas de `implementer.md` y
  `leader.md` (ningún agente usa `--apply`), la revisión del reviewer y la
  capa 3.
- Las rutas relativas se resuelven contra la raíz del repo e ignoran un `cd`
  previo del mismo comando: `cd /fuera && sed -i s/a/b/ x.txt` se trata como
  `x.txt` en la raíz. Usa rutas absolutas o llamadas separadas.
- Quien tenga acceso al repo puede desactivar los hooks localmente; la capa
  de CI es la que no depende de la máquina de cada uno.
- Si un merge deja marcadores de conflicto en `.claude/hooks/guard.mjs` o en
  `scripts/harness_common.mjs`, el hook no puede cargarse y bloquea **todo**,
  también la neutralización y `git merge --abort`: los ejecuta el humano en su
  terminal, fuera de Claude Code (la neutralización, si el merge sigue; el aborto, si
  el merge se aborta).
- Ningún hook de git puede detener un fast-forward; `/sync-main` lo evita con
  `--no-ff`.
- La regla de scope lee el `scope` actual del `feature.json` de la feature de la rama
  (disco, índice o `HEAD`): cambiarlo cambia lo que se admite. Ese cambio queda en el
  diff de la feature y lo revisan el `reviewer` y el humano.
- En el guard, la regla de scope usa los mismos destinos de escritura de `Bash` y
  `PowerShell` que `agent_write_paths`: los intérpretes inline y los scripts no se
  analizan; la capa 3 cubre lo que se escape.
- `pre-merge-commit` y la CI rechazan también los commits de merge hechos a mano
  o con el botón "Update branch" de GitHub, salvo bypass.
- El hook no impide al `implementer` en modo merge usar `git reset`, `git stash`,
  `git checkout` o `git restore`; lo prohíben sus instrucciones y lo revisa el
  reviewer.
