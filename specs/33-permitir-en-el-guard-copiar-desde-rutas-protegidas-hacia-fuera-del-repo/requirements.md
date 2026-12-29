# Requirements — 33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo

> **Ámbito: harness.** La evidencia de cada `R<n>` es una comprobación reproducible
> (`docs/specs.md`, «Trazabilidad (regla dura)»; `docs/verification.md`,
> «Verificación del harness»), no un test.
>
> **Reproducción del bloqueo (2026-12-27, rama en `7780104`).** El issue pide empezar
> por reproducirlo, porque el comando exacto no quedó registrado. Lo reproduje dos
> veces (detalle en `design.md` §1):
>
> 1. Como `spec_author`, con la herramienta `Bash`, ejecuté
>    `cp -r scripts harness.json <scratchpad>/repro33/` (`<scratchpad>` es la carpeta
>    temporal de la sesión, fuera del repositorio). El guard lo bloqueó:
>    `[harness] Bloqueado: el comando modifica rutas protegidas (harness.json, scripts) y solo el implementer puede hacerlo (agente actual: \`spec_author\`).`
> 2. Con un arnés fuera del repositorio que lanza el `command` real del `PreToolUse`
>    del guard (método de `docs/verification.md`, punto 3): todo `cp` de `Bash` y todo
>    `Copy-Item`/`cp`/`copy`/`cpi` de `PowerShell` con un origen protegido sale con
>    código 2 aunque el destino esté fuera del repositorio, para el `leader`, el
>    `spec_author` y el `reviewer` y, con un archivo de enforcement como origen,
>    también para el `implementer`.
>
> **Causa.** En la comprobación de rutas protegidas, el guard cuenta como candidato
> **cada argumento** de un comando de escritura, también los orígenes de una copia:
> en `Bash`, tanto en el análisis actual (`bashProtectedTargets`) como en el
> algoritmo del guard original (`legacyProtectedTargets`), cuyo resultado se une
> siempre al actual; en `PowerShell`, en `powershellProtectedTargets`. La lista de
> escritura por agente ya mira solo el destino del `cp` de `Bash` (feature 3, R67),
> pero en `PowerShell` cuenta también el valor de `-Path`/`-LiteralPath` de un
> `Copy-Item` (`design.md` §1.3).
>
> **Pedido de cambio del humano (2026-12-27, `history.md`).** Q2: la copia con
> `PowerShell` desde una ruta protegida hacia fuera del repositorio **entra** en esta
> feature (R12, R28-R38); la copia hacia una ruta protegida y el `Move-Item` desde
> una ruta protegida se siguen bloqueando, y el humo y la documentación lo cubren.
> Q4 aceptada (sin `mv` en la prueba con agentes reales). Q1 y Q3, con su propuesta
> por defecto (R5; lista cerrada de opciones). Q5 no entra en la feature: el leader
> crea el issue aparte.
>
> **Pedido de cambio del humano (2026-12-28, `history.md`): cambios 2, 3 y 4 del
> reviewer** (`process_reviewer.md`, vuelta 1/3). Detalle y evidencia en
> `design.md` §3.2, §3.3, §3.5.2, §3.6 y §11.
>
> - **Cambio 2 (hueco con `POSIXLY_CORRECT` y con un `cp` que no permuta las
>   opciones):** se corrige endureciendo el análisis. Un `cp` con una opción después
>   del primer argumento posicional deja de ser analizable (R39; R6, R7 y R8 con
>   ejemplos nuevos).
> - **Cambio 3 (falso positivo de las sustituciones sin comillas):** salida más
>   barata. El guard no cambia: el glosario («Análisis degradado») y R9 describen lo
>   que ya hace, R3 y R4 se limitan al análisis sin degradar y el falso positivo se
>   documenta como aceptado (R19).
> - **Cambio 4 (`-LP` y `-PSPath` con el `cp` nativo de `pwsh` fuera de Windows):**
>   se corrige endureciendo el análisis. Con el nombre `cp` o `copy`, una copia con
>   `-Path`, `-LiteralPath`, `-PSPath` o `-LP` deja de ser analizable (R40) y la
>   lista de escritura vuelve a contar esos valores (R41; R31 se acota). R19 corrige
>   la afirmación falsa.
> - R42 compara el guard promovido en la vuelta 1 con el draft nuevo.
>
> **Pedido de cambio del humano (2026-12-28, `history.md`): ejemplos de comandos.**
> El spec no tenía un catálogo de ejemplos que los agentes pudieran tomar: solo
> ejemplos sueltos en la prosa de `docs/enforcement.md` (con `/fuera/`, sin resultado
> ni alternativa) y rodeos en «Limitaciones conocidas». Se añade (R43-R51, detalle en
> `design.md` §5.4-§5.6 y §12):
>
> - un «Catálogo de copias hacia fuera del repositorio» en `docs/enforcement.md`, con
>   las formas que se permiten, las que se bloquean con su alternativa permitida
>   (también los falsos positivos aceptados de R19) y los bloqueos correctos, en
>   `Bash` y `PowerShell` (R43-R46);
> - una regla en `docs/verification.md` para que cada fila del catálogo sea un caso
>   del humo del hook (R47), y el humo de las filas en esta feature (R48, R49); cada
>   fila es además una fila del corpus (`design.md` §5.4, «Correspondencia»);
> - una regla en las definiciones del `spec_author`, el `implementer` y el
>   `reviewer` que remite al catálogo antes de copiar, por el draft de enforcement
>   (R50, R51).
>
> **Pedido de cambio del humano (2026-12-28, `history.md`): cambio 1 del reviewer de
> la vuelta 1/3 de la serie nueva** (`process_reviewer.md`, commit `706a708`). La
> excepción de `cp` y `copy` en la lista de escritura (R41) contaba el segundo
> argumento posicional, como el guard de partida. Con un solo posicional después de
> `-Path`, `-LiteralPath`, `-PSPath` o `-LP`, ese posicional es el destino real y no
> se contaba: el `spec_author` podía escribir `progress/x.md` con
> `cp -LP <dir>/x progress/x.md` (X6), `copy -Path <dir>/x progress/x.md` (X7) o
> `cp -LiteralPath <dir>/x progress/x.md` (X13). Se adopta la propuesta del reviewer
> (vuelta 3; detalle y evidencia en `design.md` §3.6 y §13):
>
> - sin `-Destination`, R41 cuenta los valores de los parámetros de ruta y **todos**
>   los argumentos posicionales (fail-closed); con `-Destination`, no cambia;
> - R38 corrige la frase de «Qué escribe cada agente», que describía otra cosa;
> - X6, X7 y X13 entran en el corpus (B88-B90, partida 0 y nuevo 2), así que R23
>   acepta esas diferencias «0 → 2»; X6 entra además en el humo obligatorio (R14);
> - R52 compara el guard promovido en la vuelta 2 con el draft de la vuelta 3.
>
> El cambio 2 (escritura del `merger` dentro de su ámbito) lo hizo el leader. El
> cambio 3 (tabla de «Reproducción» de `process_implementer.md`) lo hace el
> `implementer` (R1, `tasks.md` T20).
>
> **Dependencia.** El issue #24 está integrado en `main`
> (`24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme`, `done`).

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`) | Requirements |
|---|-------------------------|--------------|
| C1 | Un `cp` cuyo origen es una ruta protegida y cuyo destino está fuera del repositorio se permite | `Bash`: R2, R3, R4, R5. `PowerShell` (Q2): R12, R28, R29, R30, R31 |
| C2 | Un `cp` cuyo destino es una ruta protegida se sigue bloqueando a quien no puede escribirla | `Bash`: R6, R7, R8, R9, R39. `PowerShell`: R32, R33, R34, R35, R40, R41 |
| C3 | Un `mv` desde una ruta protegida se sigue bloqueando, porque también modifica el origen | `Bash`: R10, R11. `PowerShell`: R36, R37 |
| C4 | La comprobación reproducible del guard (`docs/verification.md`) incluye los tres casos anteriores | R14, R15 |
| — | Reproducción, alcance, documentación, draft de enforcement y verificación | R1, R13, R16-R27, R38, R42, R52 |
| — | Catálogo de ejemplos de copias (pedido de cambio del 2026-12-28) | R43-R51 |

## Glosario

- **Guard de partida:** `.claude/hooks/guard.mjs` de `origin/main` en el momento en
  que el `implementer` empieza la feature.
- **Bloquea / permite:** el guard sale con código 2 / 0 para esa llamada.
- **Fuera del repositorio:** una ruta que `relativeToRoot` de
  `scripts/harness_common.mjs` resuelve fuera de la raíz (devuelve `null`).
- **Quien no puede escribirla:** para una ruta protegida, cualquier agente distinto
  del `implementer`; para un archivo de enforcement (`ENFORCEMENT_PATHS`), también el
  `implementer`.
- **Segmento `cp`:** un segmento de un comando `Bash` (de cualquier nivel: el
  superior, el de una sustitución, el de un `bash -c` o un `eval`) cuyo primer token,
  quitados los prefijos que hoy quita el guard (`VAR=`, `sudo`, `env`, `command`),
  tiene como nombre base `cp` (`cp`, `\cp`, `/usr/bin/cp`).
- **`cp` analizable:** un segmento `cp` que, quitadas sus redirecciones, cumple las
  condiciones de `design.md` §3.2: todas sus opciones están en la lista de opciones
  reconocidas, ninguna opción aparece, antes de `--`, después del primer argumento
  posicional (R39), ningún argumento contiene `*`, `?`, `[`, `{`, `}`, `$` ni un acento
  grave ni empieza por `~`, y tiene un destino determinable (un único `-t`/`--target-directory`
  con su valor, o, sin él, al menos dos argumentos posicionales).
- **Destino de un `cp` analizable:** el valor de `-t`/`--target-directory` si lo hay;
  si no, el último argumento posicional. **Orígenes:** los demás argumentos
  posicionales.
- **Análisis degradado:** el análisis `Bash` de un comando en el que el guard no
  puede delimitar (comillas sin cerrar, heredoc sin terminador u otras
  construcciones de `docs/enforcement.md`, «Sustituciones dentro de comillas
  dobles»), o lleva al nivel de recursión 4, el texto del nivel superior **o
  cualquiera de los textos que analiza de forma recursiva como script**:
  sustituciones, `bash -c`, `eval`, valores `VAR=` y, en un comando no inerte, los
  argumentos con espacios, `<`, `>`, `;`, `&`, `|`, acento grave o `$(`. Entre estos
  últimos están los fragmentos que deja la tokenización de una sustitución sin
  comillas dobles cuyo texto tiene espacios (`$(ls` en `echo $(ls -l)`, `` `ls `` en
  `` echo `ls -l` ``, `x=$(cp` en `x=$(cp harness.json <dir>/h.json)`) y los
  literales con una comilla sin pareja (`a 'b` en `echo "a 'b"`). Es lo que hace el
  guard promovido en la vuelta 1 (`design.md` §3.3).
- **Copia de PowerShell:** un segmento de un comando `PowerShell` cuyo primer token,
  sin distinguir mayúsculas, es exactamente `Copy-Item`, `cp`, `copy` o `cpi` (sin
  ruta, sin `.exe` y sin prefijo de módulo).
- **Copia analizable de PowerShell:** una copia de PowerShell del nivel superior de
  un comando de la herramienta `PowerShell` que cumple las condiciones de
  `design.md` §3.5.2: solo parámetros de la lista cerrada (nombres completos), sin
  los caracteres excluidos, exactamente un origen y un destino y, si su primer token
  es `cp` o `copy`, sin `-Path`, `-LiteralPath`, `-PSPath` ni `-LP` (R40).
- **Destino de una copia analizable de PowerShell:** el valor de `-Destination` si lo
  hay; si no, el último argumento posicional. **Origen:** el valor de
  `-Path`/`-LiteralPath`/`-PSPath`/`-LP` o el primer argumento posicional.
- **Análisis PowerShell degradado:** el de un comando `PowerShell` con un here-string
  sin cierre o que `scanPowerShell` no puede delimitar (comilla sin cerrar, comillas
  tipográficas, `<# #>`, `--%`, comentario `#` con comillas…), o el que llega al nivel
  de recursión 4 (`design.md` §3.5.1).
- **Texto evaluado de PowerShell:** el texto que el guard analiza como PowerShell
  porque otro comando lo evalúa: el de `cmd /c`, `powershell -c`, `pwsh -c`, `iex` o
  `Invoke-Expression` (también lanzado desde `Bash`) y el de un bloque `{ … }`.
- **`<dir>`:** el directorio temporal del arnés del humo del hook
  (`docs/verification.md`, punto 3), fuera del repositorio, escrito en el payload como
  ruta absoluta literal.
- **Corpus:** la tabla de `design.md` §6.
- **Catálogo:** la subsección «Catálogo de copias hacia fuera del repositorio» de
  `docs/enforcement.md` (`design.md` §5.4). Sus filas se numeran `E1`-`E44` y cada
  una tiene herramienta, agente, comando y resultado (0 o 2).
- **Fila permitida / bloqueada con alternativa / bloqueo correcto:** una fila de la
  primera (resultado 0), la segunda (resultado 2, con alternativa) o la tercera tabla
  del catálogo (resultado 2, sin alternativa).

## A — Reproducción

### R1
CUANDO el `implementer` empieza la feature, `process_implementer.md` DEBE registrar,
antes de escribir el draft, la reproducción del bloqueo con el guard de partida: los
casos de `design.md` §1.2 ejecutados con el método de `docs/verification.md`, punto 3,
con su código esperado y el obtenido.

## B — `cp` desde rutas protegidas (C1)

### R2
CUANDO el guard comprueba las rutas protegidas de un segmento `cp` analizable de un
comando `Bash` cuyo análisis no está degradado, DEBE tomar como candidato solo el
destino del `cp`, sin sus orígenes, tanto en el análisis actual como en el algoritmo
del guard original.

### R3
CUANDO un agente distinto del `implementer` ejecuta con `Bash` un `cp` analizable
cuyos orígenes son rutas protegidas y cuyo destino está fuera del repositorio, en un
comando cuyo análisis no está degradado y sin otro segmento que escriba en una ruta
protegida (p. ej. el `spec_author` con
`cp -r scripts harness.json <dir>/`, o el `leader` con `cp -t <dir> harness.json`),
el guard DEBE permitirlo.

### R4
CUANDO el `implementer` ejecuta con `Bash` un `cp` analizable cuyos orígenes son
archivos de enforcement y cuyo destino está fuera del repositorio, en un comando cuyo
análisis no está degradado y sin otro segmento que escriba en un archivo de
enforcement (p. ej.
`cp scripts/harness_common.mjs <dir>/c.mjs`), el guard DEBE permitirlo.

### R5
CUANDO un agente ejecuta con `Bash` un `cp` analizable cuyos orígenes son rutas
protegidas y cuyo destino está dentro del repositorio y no es una ruta protegida
(para el `implementer`, no es un archivo de enforcement), el guard DEBE decidir la
llamada solo con la lista de
escritura del agente (`agent_write_paths`): p. ej. el `leader` con
`cp harness.json progress/h.json` se permite y el `spec_author` con el mismo comando
se bloquea (Q1).

## C — `cp` hacia rutas protegidas (C2)

### R6
SI el destino de un segmento `cp` de un comando `Bash` es una ruta protegida
ENTONCES el guard DEBE bloquear la llamada de un agente distinto del `implementer`
(p. ej. `cp <dir>/h.json harness.json`, `cp <dir>/h.json scripts/`,
`cp -t scripts <dir>/h.json`, `cp harness.json <dir>/h.json -t scripts`), también
cuando el `cp` no permuta las opciones y su destino real es el último operando (con
`POSIXLY_CORRECT` o un `cp` POSIX o BSD; p. ej.
`POSIXLY_CORRECT=1 cp -r <dir>/h.json -t <dir> scripts`,
`export POSIXLY_CORRECT=1; cp <dir>/h.json -t <dir> scripts` o
`cp <dir>/h.json -t <dir> scripts`).

### R7
SI el destino de un segmento `cp` de un comando `Bash` es un archivo de enforcement
ENTONCES el guard DEBE bloquear la llamada del `implementer` (p. ej.
`cp <dir>/c.mjs scripts/harness_common.mjs` o, sin permutar las opciones,
`POSIXLY_CORRECT=1 cp <dir>/guard.mjs -t <dir> .claude/hooks`).

### R8
SI un segmento `cp` de un comando `Bash` no es un `cp` analizable (p. ej. con `-l`,
`-s`, `--link`, `--symbolic-link`, una opción abreviada como `--li`, una opción con
el valor pegado como `-t<dir>`, un grupo de opciones con `t` o `S` como `-rt`, una
opción después del primer argumento posicional como en
`cp harness.json <dir>/h.json -t scripts`, un argumento con `*` o `$`, o sin destino
determinable) ENTONCES el guard DEBE contar todos sus argumentos como candidatos en
la comprobación de rutas protegidas, como el guard de partida.

### R9
SI el análisis `Bash` de un comando está degradado ENTONCES el guard NO DEBE aplicar
R2 a ningún segmento de ese comando y DEBE contar todos los argumentos de sus `cp`,
como el guard de partida (p. ej. `echo $(cp harness.json <dir>/h.json)`,
`x=$(cp harness.json <dir>/h.json)` y `echo $(ls -l); cp harness.json <dir>/h.json`
se bloquean).

## D — `mv` desde rutas protegidas (C3)

### R10
CUANDO un agente distinto del `implementer` ejecuta con `Bash` un `mv` con una ruta
protegida como origen, también con el destino fuera del repositorio (p. ej.
`mv harness.json <dir>/h.json`), el guard DEBE bloquearlo.

### R11
CUANDO el `implementer` ejecuta con `Bash` un `mv` con un archivo de enforcement como
origen, también con el destino fuera del repositorio (p. ej.
`mv scripts/harness_common.mjs <dir>/c.mjs`), el guard DEBE bloquearlo.

## E — Copias con PowerShell desde rutas protegidas (C1, Q2) y otros comandos

### R12
CUANDO un agente distinto del `implementer` ejecuta con `PowerShell` una copia
analizable de PowerShell cuyo origen es una ruta protegida y cuyo destino está fuera
del repositorio, en un comando cuyo análisis PowerShell no está degradado y sin otro
segmento que escriba en una ruta protegida (p. ej. el
`leader` con `Copy-Item harness.json <dir>/h.json`, `cp harness.json <dir>/h.json`
o `copy harness.json <dir>/h.json`, o el `spec_author` con
`Copy-Item -Path harness.json -Destination <dir>/h.json`), el guard DEBE permitirlo.

### R13
CUANDO un agente distinto del `implementer` ejecuta con `Bash` `install`, `rsync` o
`ln` con una ruta protegida como argumento (p. ej. `ln harness.json <dir>/h.json`),
el guard DEBE bloquearlo, como el guard de partida.

## F — Comprobación reproducible del guard (C4)

### R14
`docs/verification.md`, en el bloque de casos obligatorios del guard del punto 3
(«Humo del hook») de «Verificación del harness», DEBE incluir las filas de
`design.md` §5.2: con `Bash`, la copia desde rutas protegidas hacia `<dir>` del
`spec_author` y la de un archivo de enforcement hacia `<dir>` del `implementer`,
permitidas; la copia hacia una ruta protegida del `leader` y hacia un archivo de
enforcement del `implementer`, bloqueadas; el `mv` desde una ruta protegida del
`leader`, bloqueado; el `cp -l` desde una ruta protegida del `leader`, bloqueado; y
la copia hacia un archivo de enforcement del `implementer` con una opción después de
los argumentos posicionales (`POSIXLY_CORRECT=1 cp <dir>/guard.mjs -t <dir> .claude/hooks`),
bloqueada; y con `PowerShell`, el `Copy-Item` desde una ruta protegida hacia `<dir>`
del `spec_author`, permitido; el `Copy-Item` hacia una ruta protegida del `leader`,
bloqueado; el `Move-Item` desde una ruta protegida del `leader`, bloqueado; el
`cp <dir>/x -LP scripts` del `leader`, bloqueado; y el
`cp -LP <dir>/x progress/x.md` del `spec_author`, bloqueado por su lista de
escritura.

### R15
`docs/verification.md`, en el método del humo del hook («Cómo ejecutarlo sin armar
rutas por partes»), DEBE decir que `<dir>` en un comando de la tabla se escribe en el
payload como la ruta absoluta literal del directorio temporal del arnés, y que el
arnés solo lanza el hook, sin ejecutar el comando.

## G — Documentación del guard

### R16
`docs/enforcement.md`, en «Destino real de escritura vs. texto citado», DEBE
documentar R2, R8, R9 y R39: que de un `cp` solo cuenta como destino real el valor de
`-t`/`--target-directory` o el último argumento posicional, la lista de opciones
reconocidas, que las opciones van antes del primer argumento posicional, y que con
cualquier otra opción, con una opción después del primer argumento posicional, con un
argumento con caracteres de expansión, sin destino determinable o con el análisis
degradado se cuentan todos sus argumentos.

### R17
`docs/enforcement.md`, en «Análisis con el algoritmo del guard original», DEBE decir
que los bloqueos anteriores que se pierden son los de texto declarado inerte en un
comando inerte y los orígenes de un `cp` analizable.

### R18
`docs/enforcement.md`, en «Permisos por agente» (viñetas de `Bash` y de
`PowerShell`) y en las «Limitaciones» de «Draft de enforcement», DEBE reflejar R2,
R4, R28 y R29: una copia cuenta por su destino, y el `implementer` puede copiar un
archivo de enforcement con un `cp` analizable o una copia analizable de PowerShell a
un destino que no es de enforcement (fuera del repositorio o, p. ej., su ruta de
draft), aunque `node scripts/draft_flow.mjs add` sigue siendo la forma de crear el
draft.

### R19
`docs/enforcement.md`, en «Limitaciones conocidas», DEBE documentar los riesgos
aceptados de `design.md` §7 y los falsos positivos que se mantienen: una copia de
PowerShell que no es analizable, que está en texto evaluado o en un bloque `{ }`, o
con el análisis PowerShell degradado, se sigue bloqueando por su origen; un `cp`
dentro del cuerpo de un heredoc dirigido a un shell o un intérprete sigue
bloqueándose por su origen; un `cp` de un comando con el análisis degradado, también
por una sustitución sin comillas dobles cuyo texto tiene espacios (p. ej.
`echo $(ls -l); cp harness.json <dir>/h.json` o `echo $(cp harness.json <dir>/h.json)`),
cuenta también sus orígenes, y se evita con comillas dobles alrededor de la
sustitución o con el `cp` en otra llamada; un `cp` con una opción después del primer
argumento posicional cuenta también sus orígenes (R39); `cp -r`, `-a`, `-d` o `-P`
copian los enlaces simbólicos como enlaces, riesgo que hoy no aplica porque el
repositorio no versiona enlaces simbólicos; y la regla de la copia de PowerShell
supone que `cp` y `copy` son alias de `Copy-Item`, como en Windows: en `pwsh` fuera
de Windows `cp` es el `cp` nativo, que con `-LP` o `-PSPath` copia al último operando
(R40), y por eso con esos dos nombres no se admiten `-Path`, `-LiteralPath`,
`-PSPath` ni `-LP`. El texto NO DEBE afirmar que el `cp` nativo nunca copia a una
ruta protegida.

### R38
`docs/enforcement.md` DEBE documentar R28, R31, R34, R35, R40 y R41: en «Destino
real de escritura vs. texto citado», un bloque «Copias con `Copy-Item` en PowerShell»
con la lista cerrada de parámetros, los caracteres excluidos, la regla de un origen y
un destino, que con el nombre `cp` o `copy` no se admiten `-Path`, `-LiteralPath`,
`-PSPath` ni `-LP`, y que con cualquier otra forma, en texto evaluado, en un bloque
`{ }` o con el análisis degradado se cuentan todos sus argumentos; y en «Qué escribe
cada agente», que de un `Copy-Item`/`cp`/`copy`/`cpi` de PowerShell solo cuenta como
destino de escritura el destino, no el valor de `-Path`/`-LiteralPath`, salvo en un
`cp` o `copy` con `-Path`, `-LiteralPath`, `-PSPath` o `-LP`, que cuenta esos valores
y, sin `-Destination`, todos sus argumentos posicionales. El texto NO DEBE decir que
de ese `cp` o `copy` cuenta «el posicional que le corresponde».

## H — Draft de enforcement y verificación

### R20
El cambio de `.claude/hooks/guard.mjs` DEBE hacerse por el draft de enforcement
(`specs/33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo/draft/_claude/hooks/guard.mjs.draft`,
promovido por el humano), sin que ningún agente modifique `.claude/hooks/guard.mjs`
en su sitio.

### R21
CUANDO el `implementer` termina el draft, `process_implementer.md` DEBE registrar,
sobre una raíz de `node scripts/draft_flow.mjs stage`, el humo del hook con los casos
de R14 y el corpus completo, ejecutados con el método de `docs/verification.md`,
punto 3, con el código esperado y el obtenido de cada caso.

### R22
CUANDO un caso del corpus se evalúa con el guard promovido, su código DEBE ser el de
la columna «Nuevo» de `design.md` §6.

### R23
CUANDO el reviewer emite su veredicto, `process_reviewer.md` DEBE registrar una
comparación diferencial del guard de partida frente al promovido sobre el corpus, con
el método de `design.md` §8.2: caso de control bloqueado por el guard de partida,
total de casos y lista de diferencias, en la que las únicas regresiones (partida 2,
nuevo 0) son las filas que el corpus marca como «2 → 0» y los únicos endurecimientos
(partida 0, nuevo 2) son las filas que el corpus marca como «0 → 2» (B88-B90).

### R24
CUANDO el reviewer emite su veredicto, `process_reviewer.md` DEBE registrar el humo
del hook con los casos de R14, repetido en el repositorio tras la promoción, y la
prueba de guards con agentes reales (`docs/verification.md`, punto 5).

### R25
`process_implementer.md` y `process_reviewer.md` DEBEN incluir una comprobación
reproducible (comando o inspección, resultado esperado y obtenido) por cada `R<n>` de
este documento.

### R26
CUANDO la feature se cierra,
`node scripts/draft_flow.mjs check 33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo`
y `./init.sh` DEBEN salir con código 0.

### R27
CUANDO la feature se cierra,
`specs/33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo/draft/`
NO DEBE existir.

## I — Copias y movimientos con PowerShell (Q2)

### R28
CUANDO el guard comprueba las rutas protegidas de una copia analizable de PowerShell
de un comando `PowerShell` cuyo análisis PowerShell no está degradado, DEBE tomar
como candidato solo el destino de la copia, sin su origen.

### R29
CUANDO el `implementer` ejecuta con `PowerShell` una copia analizable de PowerShell
cuyo origen es un archivo de enforcement y cuyo destino está fuera del repositorio o
es su ruta de draft, en un comando cuyo análisis PowerShell no está degradado y sin
otro segmento que escriba en un archivo de enforcement (p. ej.
`Copy-Item scripts/harness_common.mjs <dir>/c.mjs`), el guard DEBE permitirlo.

### R30
CUANDO un agente ejecuta con `PowerShell` una copia analizable de PowerShell cuyo
origen es una ruta protegida y cuyo destino está dentro del repositorio y no es una
ruta protegida (para el `implementer`, no es un archivo de enforcement), el guard DEBE
decidir la llamada solo con la lista de escritura del agente: p. ej. el `leader` con
`Copy-Item harness.json progress/h.json` o con
`Copy-Item -Path harness.json -Destination progress/h.json` se permite y el
`spec_author` con `Copy-Item harness.json progress/h.json` se bloquea.

### R31
CUANDO el guard calcula los destinos de escritura de la lista por agente de un
`Copy-Item` o `cpi` de PowerShell, o de un `cp` o `copy` sin `-Path`, `-LiteralPath`,
`-PSPath` ni `-LP` por nombre, que tiene destino (el valor de `-Destination` o el
argumento posicional que PowerShell le asigna), DEBE contar solo ese destino y NO el
valor de `-Path`, `-LiteralPath`, `-PSPath` ni `-LP` (p. ej.
`Copy-Item -Path harness.json -Destination <dir>/h.json` no tiene destinos de
escritura dentro del repositorio). Un `cp` o `copy` con alguno de esos parámetros
sigue R41.

### R32
SI el destino de una copia de PowerShell es una ruta protegida ENTONCES el guard DEBE
bloquear la llamada de un agente distinto del `implementer` (p. ej.
`Copy-Item <dir>/h.json harness.json`, `Copy-Item -Destination scripts <dir>/h.json`,
`copy <dir>/h.json scripts/`, `Copy-Item -Path <dir>/x -Destination "docs/x.md"`).

### R33
SI el destino de una copia de PowerShell es un archivo de enforcement ENTONCES el
guard DEBE bloquear la llamada del `implementer` (p. ej.
`Copy-Item <dir>/c.mjs scripts/harness_common.mjs`).

### R34
SI una copia de PowerShell del nivel superior no es una copia analizable de
PowerShell (p. ej. con un parámetro abreviado como `-r` o `-Dest`, con un parámetro
fuera de la lista como `-ErrorAction` o `-ToSession`, con un argumento con `$`, `*` o
`,`, sin destino, con más de dos argumentos posicionales, con un parámetro entre
comillas como `'-Destination'`, con `&` delante o escrita como `cp.exe` o
`Microsoft.PowerShell.Management\Copy-Item`) ENTONCES el guard DEBE contar todos sus
argumentos como candidatos en la comprobación de rutas protegidas, como el guard de
partida.

### R35
SI el análisis PowerShell de un comando está degradado, o la copia de PowerShell está
en texto evaluado de PowerShell (también el de `pwsh -c` o `powershell -c` lanzado
desde `Bash`) o en un bloque `{ … }`, ENTONCES el guard NO DEBE aplicar R28 a esa
copia (p. ej. `iex 'Copy-Item harness.json <dir>/h.json'` y
`Copy-Item harness.json "<dir>/h.json` se bloquean).

### R36
CUANDO un agente distinto del `implementer` ejecuta con `PowerShell` un `Move-Item`,
`mv`, `move` o `mi` con una ruta protegida como origen, también con el destino fuera
del repositorio (p. ej. `Move-Item harness.json <dir>/h.json`), el guard DEBE
bloquearlo.

### R37
CUANDO el `implementer` ejecuta con `PowerShell` un `Move-Item`, `mv`, `move` o `mi`
con un archivo de enforcement como origen, también con el destino fuera del
repositorio (p. ej. `Move-Item scripts/harness_common.mjs <dir>/c.mjs`), el guard
DEBE bloquearlo.

## J — Cambios de la vuelta 2 (pedido de cambio del 2026-12-28)

### R39
SI en un segmento `cp` de un comando `Bash` aparece, antes de `--`, una opción (un
argumento que empieza por `-` y no es `-` ni `--`) después del primer argumento
posicional (p. ej. `cp <dir>/h.json -t <dir> scripts`,
`POSIXLY_CORRECT=1 cp <dir>/guard.mjs -t <dir> .claude/hooks` o
`cp harness.json <dir>/h.json -t scripts`) ENTONCES el guard NO DEBE tratarlo como
`cp` analizable y DEBE contar todos sus argumentos como candidatos en la comprobación
de rutas protegidas, en el análisis actual y en el algoritmo del guard original. El
valor de `-t`, `-S`, `--target-directory` o `--suffix` en el token siguiente no es un
argumento posicional, y un `--` después del primer argumento posicional no hace el
`cp` no analizable (p. ej. `cp harness.json -- <dir>/h.json` sigue siendo analizable).

### R40
SI una copia de PowerShell cuyo primer token es `cp` o `copy` (sin distinguir
mayúsculas) tiene un parámetro `-Path`, `-LiteralPath`, `-PSPath` o `-LP`, también con
`:valor`, ENTONCES el guard NO DEBE tratarla como copia analizable de PowerShell y
DEBE contar todos sus argumentos como candidatos en la comprobación de rutas
protegidas (p. ej. `cp <dir>/x -LP scripts`, `cp <dir>/x -PSPath scripts`,
`copy <dir>/x -LP scripts` y `cp -Path harness.json -Destination <dir>/h.json` se
bloquean al `leader`). `Copy-Item` y `cpi` con esos parámetros, y `cp` y `copy` sin
ellos, siguen R28.

### R41
CUANDO el guard calcula los destinos de escritura de la lista por agente de un `cp` o
`copy` de PowerShell con un parámetro `-Path`, `-LiteralPath`, `-PSPath` o `-LP` por
nombre, DEBE contar los valores de todos sus parámetros de ruta y, si no hay
`-Destination`, también **todos** sus argumentos posicionales (p. ej. el
`spec_author` con `cp <dir>/x -LP progress/x.md`, `cp -LP <dir>/x progress/x.md`,
`copy -Path <dir>/x progress/x.md` o `cp -LiteralPath <dir>/x progress/x.md` se
bloquea, porque `progress/x.md` no está en su lista). (Revisado en la vuelta 3: la
versión anterior contaba, como el guard de partida, solo el segundo argumento
posicional.)

### R42
CUANDO el `implementer` termina el draft de la vuelta 2, `process_implementer.md` DEBE
registrar, sobre una raíz de `node scripts/draft_flow.mjs stage` y con el método de
`design.md` §8.5, la comparación del guard promovido en la vuelta 1 frente al draft
sobre el corpus completo: casos de control, total de casos y lista de diferencias, en
la que las únicas diferencias son las filas que `design.md` §6.3 marca «0 → 2».

## K — Catálogo de ejemplos de copias (pedido de cambio del 2026-12-28)

### R43
`docs/enforcement.md` DEBE tener, entre «Destino real de escritura vs. texto citado»
y «Qué escribe cada agente (`agent_write_paths`)», la subsección «Catálogo de copias
hacia fuera del repositorio» con la introducción y las tres tablas de `design.md`
§5.4 (filas E1-E44, con su número, herramienta, agente, comando y resultado y, en
las filas bloqueadas, el motivo y, si la tiene, la alternativa).

### R44
SI una fila del catálogo es una fila bloqueada con alternativa ENTONCES su columna
«Alternativa» DEBE remitir solo a filas permitidas del catálogo (p. ej. E17,
`cp scripts <dir>/s -r`, remite a E3, `cp -r scripts <dir>/s`).

### R45
El catálogo DEBE incluir, por cada falso positivo de copia que documenta
«Limitaciones conocidas» de `docs/enforcement.md` (R19), al menos una fila bloqueada
con alternativa, según la tabla «Falsos positivos de R19» de `design.md` §5.4.

### R46
Los bloques «Copias con `cp`» y «Copias con `Copy-Item` en PowerShell» de
`docs/enforcement.md` DEBEN terminar remitiendo al catálogo con la frase de
`design.md` §5.4, «Remisiones».

### R47
`docs/verification.md`, en el punto 3 («Humo del hook») de «Verificación del
harness», DEBE incluir, tras la tabla de casos obligatorios del guard, el párrafo
«Catálogo de copias» de `design.md` §5.5: cuando una feature cambia
`.claude/hooks/guard.mjs`, `scripts/harness_common.mjs`, `protected_paths` o
`agent_write_paths` de `harness.json`, o el `PreToolUse` de `.claude/settings.json`,
el humo incluye cada fila del catálogo con su agente, su herramienta, su comando y
su resultado, y la feature que cambia el resultado de una fila actualiza el catálogo.

### R48
CUANDO el `implementer` termina el draft de la vuelta 2, `process_implementer.md`
DEBE registrar, sobre una raíz de `node scripts/draft_flow.mjs stage` y con el método
de `docs/verification.md`, punto 3, el humo de cada fila del catálogo (E1-E44) con el
código esperado (el de su tabla), el obtenido y la fila del corpus que le corresponde
(`design.md` §5.4, «Correspondencia con el corpus»).

### R49
CUANDO el reviewer emite su veredicto, `process_reviewer.md` DEBE registrar el humo de
cada fila del catálogo (E1-E44), repetido en el repositorio tras la promoción, con el
código esperado y el obtenido.

### R50
Las definiciones del `spec_author`, el `implementer` y el `reviewer`
(`.claude/agents/spec_author.md`, `.claude/agents/implementer.md` y
`.claude/agents/reviewer.md`) DEBEN contener, en «Reglas duras», justo después de la
viñeta «✅ Ante una duda, consulta `docs/knowledge/index.md`…», la viñeta de
`design.md` §5.6 que remite al catálogo antes de copiar una ruta protegida fuera del
repositorio.

### R51
El cambio de `.claude/agents/spec_author.md`, `.claude/agents/implementer.md` y
`.claude/agents/reviewer.md` DEBE hacerse por el draft de enforcement
(`specs/33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo/draft/_claude/agents/<agente>.md.draft`,
promovido por el humano), sin que ningún agente modifique esos archivos en su sitio.

## L — Cambio de la vuelta 3 (pedido de cambio del 2026-12-28, cambio 1 del reviewer)

### R52
CUANDO el `implementer` termina el draft de la vuelta 3, `process_implementer.md` DEBE
registrar, sobre una raíz de `node scripts/draft_flow.mjs stage` y con el método de
`design.md` §8.6, la comparación del guard promovido en la vuelta 2 frente al draft
sobre el corpus completo (154 casos): casos de control, total de casos y lista de
diferencias, en la que las únicas diferencias son las filas que `design.md` §6.4
marca «0 → 2» (B88, B89 y B90).

## Requisitos reemplazados

| Feature de origen | R<n> reemplazado | R<n> que lo sustituye | Motivo |
|-------------------|------------------|-----------------------|--------|
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R96 (solo los `cp` analizables con orígenes protegidos y un destino que el agente puede escribir) | R2, R3, R5 | `guard.py` de `f103d8b` bloqueaba esos `cp` porque contaba el origen como destino; el guard nuevo los permite, así que dejan de salir con código 2 sin proceder de texto inerte |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R12 (solo `Copy-Item`, `cp`, `copy` y `cpi` analizables cuya ruta protegida es solo el origen y cuyo destino el agente puede escribir) | R12, R28, R30 | Con la ruta protegida solo como origen de una copia analizable de PowerShell, el guard deja de salir con código 2: la copia no modifica el origen |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R67 (solo el valor de `-Path`/`-LiteralPath` de un `Copy-Item` o `cpi` con destino) | R31 | En una copia de PowerShell con destino, `-Path`/`-LiteralPath` es un origen que solo se lee: deja de ser destino de escritura de la lista por agente, como el origen de `cp` en `Bash`. En un `cp` o `copy` con esos parámetros rige R41 (fila siguiente) |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R67 (solo los argumentos posicionales de un `cp` o `copy` de PowerShell con `-Path`/`-LiteralPath`/`-PSPath`/`-LP` por nombre y sin `-Destination` que, con el `cp` nativo, son orígenes que solo se leen) | R41 | R67 cuenta el primer argumento posicional y dice que los orígenes de una copia no son destinos de escritura. El guard no sabe si `cp` es el alias de `Copy-Item` (el destino es el único posicional) o el `cp` nativo (el destino es el último operando, y los demás posicionales son orígenes), así que cuenta todos los posicionales (fail-closed, vuelta 3). Con más de un posicional, el alias da error sin copiar nada |
