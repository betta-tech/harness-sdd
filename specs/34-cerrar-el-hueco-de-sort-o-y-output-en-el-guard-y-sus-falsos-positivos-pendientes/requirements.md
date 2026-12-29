# Requirements — 34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes

> **Ámbito: harness.** La evidencia de cada `R<n>` es una comprobación reproducible
> (`docs/verification.md`, «Verificación del harness»), no un test.
>
> **Estado de partida.** Medido de nuevo el 2026-12-29 con el `command` real de
> `PreToolUse` sobre el guard de `HEAD` (`4580bff`, el mismo `.claude/hooks/guard.mjs`
> que `origin/main` `3727228`, que ya integra las features 33 —copias con `cp` y
> `Copy-Item`, análisis `degraded`— y 29 —regla de scope—), en el repositorio y en la
> rama de esta feature (la regla de scope se aplica con `scope` `harness`), sin
> ejecutar ningún comando del corpus. Los 77 casos medidos el 2026-12-27 sobre
> `14245ba` dan el mismo código; se añaden K100-K107 por lo que trajo el merge.
> Resultados en la columna «Hoy» de `design.md` §6:
>
> - `sort -o`, `sort --output`, `git … --output`, `git archive -o` y
>   `git format-patch -o` hacia `README.md`, `.claude/hooks/guard.mjs` o un archivo de
>   otro agente se **permiten** (27 casos, Bash y PowerShell). Tampoco los ve la regla
>   de scope: `sort -o backend/src/a.js` del `implementer` en esta rama se permite
>   (K100, K101), porque la regla usa los mismos destinos que `agent_write_paths`.
> - Con un segmento de solo asignaciones (`d=x && git commit -m "…<correo>⏎…"`), el
>   commit multilínea se bloquea.
> - La regla de commits, push, merge y pull bloquea a un agente que no es el leader
>   cuando el texto de un heredoc o de un literal contiene `&& git commit`, `; git push`
>   o `| git merge`. Al revés, **permite** `echo $(git commit -m x)`,
>   `echo "$(git merge x)"`, `bash -c 'git push …'` y un heredoc sin entrecomillar con
>   `$(git pull)`: cuatro huecos que esta feature también cierra (R13).
> - En PowerShell, `git commit -m "…cmd…<correo>"` se bloquea.
> - `git commit -F - <<'EOF'` con un correo seguido de una ruta protegida se bloquea.
> - Los cambios de la feature 33 (`cpDestinations`, `psCopyDestination`, `allowCp`,
>   `degraded`) y la regla de scope de la 29 no tocan ninguno de los cinco hallazgos
>   del guard (`design.md` §1).

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`) | Requirements |
|---|-------------------------|--------------|
| C1 | `sort -o` y `git … --output` hacia una ruta que el agente no puede escribir se bloquean, en Bash y en PowerShell | R1-R7 |
| C2 | Un `git commit -m` multilínea con un correo entre `<>` se permite aunque el comando asigne antes una variable con un valor literal | R8-R11 |
| C3 | Un texto que menciona `git commit`, `push`, `merge` o `pull` dentro de un heredoc o un literal que no se ejecuta no bloquea a un agente que no es el leader | R12-R17 |
| C4 | En PowerShell, `cmd`, `powershell`, `pwsh` o `iex` dentro del mensaje de commit no provocan el bloqueo | R18-R20 |
| C5 | `git commit -F - <<'EOF'` con un correo entre `<>` se permite | R21, R22 |
| C6 | Una redirección o una escritura real hacia una ruta protegida se sigue bloqueando, sin regresiones | R11, R14, R17, R20, R23, R24, R41 |
| C7 | Lo que se decida no corregir queda en «Limitaciones conocidas» de `docs/enforcement.md` | R28, R29, R38 |
| C8 | El `reviewer` puede ejecutar el corpus completo del guard con el método de `docs/verification.md` | R30-R32 |
| C9 | `docs/protocol.md` o `docs/verification.md` indican cómo comprobar el autor de un commit y la comprobación devuelve el valor | R33, R34 |
| — | Transversales: documentación, draft de enforcement y verificación | R25-R27, R35-R40 |

## Glosario

- **Guard anterior:** `.claude/hooks/guard.mjs` del commit
  `git merge-base origin/main HEAD` de la rama (hoy `3727228`, con los cambios de las
  features 29 y 33).
- **Comando inerte (Bash):** el de la «Regla por comando» de `docs/enforcement.md`,
  con el cambio de R8 y R9.
- **Comando inerte (PowerShell):** el de la «Regla por comando en PowerShell» de
  `docs/enforcement.md`, con el cambio de R18 y R20.
- **Subcomandos de control:** `git commit`, `git push`, `git merge` y `git pull`, que
  solo puede ejecutar el leader (`docs/enforcement.md`, «Permisos por agente»).
- **Destino de salida:** la ruta que escribe una opción de salida de `sort` o de `git`
  (R1-R4).
- **Bloquea / permite:** el guard sale con código 2 / 0 para esa llamada.
- **Corpus:** las tablas de casos de `design.md` §6 de esta feature (K01-K107, con su
  columna «Esp.»), de
  `specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/design.md` §6
  (G01-G22 y G30-G71, columna «Esperado» de su guard nuevo) y de
  `specs/33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo/design.md`
  §6.1 y §6.2 (sus K y B, columna «Nuevo», que incluyen las filas E1-E44 del
  «Catálogo de copias hacia fuera del repositorio»). Fuera de esta feature, un caso se
  cita con el número de su feature delante (`24:G30`, `33:B36`). No se versiona como
  datos ni como test.
- **Rama de la feature:** `34_cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes`.
  Con ella activa, el guard aplica la regla de scope de esta feature (`scope`
  `harness`; `docs/enforcement.md`, «Regla de scope»).
- **`<tmp>`:** un directorio fuera del repositorio, con su ruta absoluta.

## A — Opciones de salida de `sort` y `git` (C1)

### R1
CUANDO un segmento de un comando `Bash` o `PowerShell` empieza por `sort` (también
`sort.exe` o con ruta) y tiene, antes de un `--`, la opción de salida (`-o <ruta>`,
`-o<ruta>`, una agrupación de opciones cortas que contiene `o`, `--output=<ruta>`,
`--output <ruta>` o una abreviatura de `--output` desde `--ou`), el guard DEBE tomar
`<ruta>` como destino de escritura (en una agrupación, lo que sigue a la primera `o`
o, si no sigue nada, el token siguiente).

### R2
CUANDO un segmento de un comando `PowerShell` empieza por `sort` o `sort.exe` y tiene
la opción `/o` o `/output` (o una abreviatura intermedia, sin distinguir mayúsculas)
seguida de `<ruta>`, el guard DEBE tomar `<ruta>` como destino de escritura.

### R3
CUANDO un segmento de un comando `Bash` o `PowerShell` es un `git` (con o sin opciones
globales como `-C`) y tiene, antes de un `--`, `--output=<ruta>`, `--output <ruta>` o
una abreviatura de `--output` desde `--ou`, el guard DEBE tomar `<ruta>` como destino
de escritura.

### R4
CUANDO un segmento de un comando `Bash` o `PowerShell` es un `git archive` o un
`git format-patch` con `-o <ruta>` u `-o<ruta>`, o un `git format-patch` con
`--output-directory=<ruta>` u `--output-directory <ruta>`, el guard DEBE tomar
`<ruta>` (archivo o directorio) como destino de escritura.

### R5
CUANDO un destino de salida de R1-R4 está dentro del repositorio, el guard DEBE
decidir sobre él igual que sobre el destino de una redirección `>` a la misma ruta:
bloquear si es una ruta protegida y el agente no es el `implementer`, si es un
archivo de enforcement y el agente es el `implementer`, si no está en la lista
`agent_write_paths` del agente o si, en la rama de una feature, la regla de scope no
lo admite (`docs/enforcement.md`, «Regla de scope»).

### R6
SI un destino de salida de R1-R4 está fuera del repositorio ENTONCES el guard NO DEBE
bloquear la llamada por ese destino.

### R7
SI un segmento `sort` o `git` no tiene ninguna de las opciones de R1-R4 (p. ej.
`sort -k2 -t, notas.txt`, `git log --oneline -3` o
`git diff --output-indicator-new=+ HEAD`) ENTONCES el guard NO DEBE añadir destinos de
escritura por ese segmento.

## B — Segmentos de solo asignaciones (C2)

### R8
El guard DEBE considerar que cumple la regla por comando de `Bash` un segmento formado
solo por asignaciones `VAR=valor` (sin `sudo`, `env`, `command` ni `&`) cuyos valores,
una vez quitadas las comillas, no contienen espacios, `<`, `>`, `;`, `&`, `|`, acentos
graves ni `$(`.

### R9
SI un segmento formado solo por asignaciones tiene un valor que, sin comillas,
contiene un espacio, `<`, `>`, `;`, `&`, `|`, un acento grave o `$(` ENTONCES el guard
NO DEBE considerar inerte el comando.

### R10
CUANDO el `leader` ejecuta con `Bash` un `git commit -m` cuyo mensaje es multilínea y
tiene un correo entre `<>` seguido de otra línea, en un comando que tiene además un
segmento de asignaciones de R8 (antes o después del commit, junto a `cd`, `git add` o
sustituciones inertes como `$(basename $d)`), el guard DEBE permitirlo, también si la
línea que sigue al correo empieza por una ruta protegida.

### R11
SI un comando con un segmento de asignaciones tiene otro segmento que no es inerte
(p. ej. `$X`, `eval "$X"` o `bash -c "$X"`) ENTONCES el guard DEBE analizar como
comandos los valores de las asignaciones y el contenido de los literales del comando,
como el guard anterior.

## C — `git commit`, `push`, `merge` y `pull` (C3)

### R12
CUANDO un agente que no es el leader ejecuta con `Bash` un comando inerte en el que un
subcomando de control aparece solo dentro de un cuerpo de heredoc que el guard trata
como texto inerte o dentro de un literal enmascarado, el guard NO DEBE bloquearlo por
la regla de los subcomandos de control.

### R13
CUANDO un agente que no es el leader ejecuta con `Bash` un comando en el que un
subcomando de control es el comando de un segmento del nivel superior, de una
sustitución (`$(…)` o acentos graves, también dentro de comillas dobles o de un cuerpo
de heredoc que se analiza como comandos) o del texto que ejecutan `bash -c`, `sh -c` o
`eval`, el guard DEBE bloquearlo.

### R14
SI un comando `Bash` no es inerte, no se puede delimitar o tiene el análisis degradado
(`docs/enforcement.md`, «Limitaciones conocidas», análisis degradado) ENTONCES el
guard DEBE buscar además los subcomandos de control en el comando completo partido en
segmentos, sin enmascarar nada, como el guard anterior.

### R15
CUANDO un agente que no es el leader ejecuta con `PowerShell` un comando inerte en el
que un subcomando de control aparece solo dentro de un literal enmascarado o de un
here-string que no se evalúa, el guard NO DEBE bloquearlo por la regla de los
subcomandos de control.

### R16
CUANDO un agente que no es el leader ejecuta con `PowerShell` un comando en el que un
subcomando de control es el comando de un segmento, también del texto que evalúan
`iex`, `Invoke-Expression`, `cmd /c`, `powershell -c`, `pwsh -c` o un bloque `{ }`, el
guard DEBE bloquearlo.

### R17
SI un comando `PowerShell` no es inerte o tiene el análisis degradado ENTONCES el
guard DEBE buscar además los subcomandos de control en el comando completo partido en
segmentos, sin enmascarar nada, como el guard anterior.

## D — Palabras de evaluación en PowerShell (C4)

### R18
El guard DEBE buscar `Invoke-Expression`, `iex`, `powershell`, `pwsh` y `cmd`, al
decidir si un comando `PowerShell` es inerte, solo fuera de los literales entre
comillas simples y de los literales entre comillas dobles sin `$(`.

### R19
CUANDO el `leader` ejecuta con `PowerShell` un `git commit -m "<mensaje>"` con saltos
de línea `` `n `` y un correo entre `<>`, cuyo mensaje contiene `cmd`, `powershell`,
`pwsh`, `iex` o `Invoke-Expression`, el guard DEBE permitirlo.

### R20
SI `Invoke-Expression`, `iex`, `powershell`, `pwsh` o `cmd` aparece fuera de literales
o dentro de un literal entre comillas dobles con `$(` ENTONCES el guard NO DEBE
considerar inerte el comando `PowerShell`.

## E — `git commit -F -` (C5)

### R21
CUANDO un heredoc de `Bash` (de cualquier nivel) lo consume un segmento `git commit`
que lee el mensaje de la entrada estándar (`-F -`, `-F-`, `--file=-` o `--file -`), el
guard DEBE tratarlo como un heredoc cuyo consumidor es de solo texto: su cuerpo es
texto inerte si ningún segmento del comando es un shell o un intérprete y, con el
delimitador sin entrecomillar, el cuerpo no contiene `$(` ni acento grave.

### R22
CUANDO el `leader` ejecuta con `Bash` un `git commit` con una de las formas de R21 y un
heredoc cuyo mensaje tiene un correo entre `<>` seguido de una línea que empieza por
una ruta protegida o que es una ruta protegida, el guard DEBE permitirlo.

## F — Sin regresiones (C6)

### R23
CUANDO el guard nuevo evalúa un caso del corpus, DEBE dar el resultado de su columna
«Esperado».

### R24
CUANDO el reviewer emite su veredicto, `process_reviewer.md` DEBE registrar una
comparación diferencial del guard anterior frente al promovido, con el método de
`design.md` §8.2: casos de control `24:G30` (`Bash`) y `33:B36` (`PowerShell`)
bloqueados por el guard anterior, total de casos, lista de diferencias y ninguna
regresión (anterior 2, nuevo 0) fuera de los casos del corpus con esperado 0.

### R41
CUANDO el guard nuevo evalúa cada fila E1-E44 del «Catálogo de copias hacia fuera del
repositorio» de `docs/enforcement.md`, DEBE dar el código de su columna «Resultado», y
esta feature NO DEBE modificar las tablas de ese catálogo.

## G — Documentación y comprobaciones (C7-C9)

### R25
`docs/enforcement.md` DEBE documentar los destinos de salida de R1-R7 en «Qué escribe
cada agente» y en «Destino real de escritura vs. texto citado», con el texto de
`design.md` §5.1.1.

### R26
`docs/enforcement.md`, en «Destino real de escritura vs. texto citado», DEBE
documentar las asignaciones de R8 y R9, las palabras de R18 y R20 y el consumidor de
R21, con el texto de `design.md` §5.1.2.

### R27
`docs/enforcement.md`, en «Permisos por agente», DEBE documentar cómo se detectan los
subcomandos de control (R12-R17), con el texto de `design.md` §5.1.3.

### R28
`docs/enforcement.md`, en «Limitaciones conocidas», DEBE listar lo que esta feature
decide no corregir, con el texto de `design.md` §5.1.4.

### R29
`docs/enforcement.md`, en «Limitaciones conocidas», NO DEBE presentar
`git commit -F - <<'EOF'` con un correo entre `<>` como un falso positivo que se
mantiene.

### R30
`docs/verification.md`, en el punto 3 («Humo del hook») de «Verificación del harness»,
DEBE incluir en las tablas de casos obligatorios del guard las filas de `design.md`
§5.2 («texto citado, redirección real, copias y opciones de salida» y «scope de la
feature»), además de las que ya tiene.

### R31
`docs/verification.md`, en «Cómo ejecutarlo sin armar rutas por partes», DEBE
describir el método de `design.md` §7: el arnés partido en un script de humo y uno o
más archivos de casos de como máximo 6 KB cada uno, cada archivo escrito en su propia
llamada con `Write` o con un `cat` y un heredoc de delimitador entrecomillado como
único comando, y casos que pueden contener subcomandos de control; y DEBE conservar
que `<dir>` se escribe como su ruta absoluta literal y que el arnés solo lanza el
hook, sin ejecutar el comando.

### R32
CUANDO el reviewer emite su veredicto, `process_reviewer.md` DEBE registrar el corpus
completo ejecutado con el método de R31 sin la herramienta `Write`, con cada archivo
del arnés escrito sin ningún bloqueo del guard y el resultado de cada caso.

### R33
`docs/protocol.md`, en «Formato del mensaje», DEBE indicar cómo comprobar el autor de
un commit, con el texto de `design.md` §5.3.

### R34
CUANDO se ejecuta en el repositorio la comprobación de R33 sobre el commit `9078fcc`
(`git show -s --format=%B 9078fcc | grep -m1 '^Agente: '`), DEBE imprimir
`Agente: humano`.

## H — Draft de enforcement y verificación

### R35
El cambio de `.claude/hooks/guard.mjs` DEBE hacerse por el draft de enforcement
(`specs/34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes/draft/_claude/hooks/guard.mjs.draft`,
promovido por el humano), sin que ningún agente modifique `.claude/hooks/guard.mjs` en
su sitio, y `node scripts/draft_flow.mjs check 34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes`
DEBE salir con código 0 tras la promoción.

### R36
CUANDO el implementer verifica el draft (en una raíz de `stage` con la rama de la
feature activa) y el reviewer emite su veredicto (en el repositorio, tras la
promoción), cada uno DEBE registrar el humo del hook con todos los casos obligatorios
del guard de `docs/verification.md` («texto citado, redirección real y copias», con
los de R30, y «scope de la feature», en su repositorio temporal) y las filas E1-E44
del «Catálogo de copias» (R41), ejecutado con el método de R31.

### R37
CUANDO el reviewer emite su veredicto, `process_reviewer.md` DEBE registrar la prueba
de guards con agentes reales (`docs/verification.md`, punto 5), hecha tras la
promoción.

### R38
CUANDO el implementer termina, `process_implementer.md` DEBE registrar el resultado
del guard nuevo para cada ejemplo de las limitaciones nuevas de `design.md` §5.1.4
(tabla «Ejemplos que se comprueban»).

### R39
`process_implementer.md` y `process_reviewer.md` DEBEN incluir una comprobación
reproducible (comando o inspección, resultado esperado y obtenido) por cada `R<n>` de
este documento (R1-R41).

### R40
CUANDO la feature se cierra, `./init.sh` DEBE terminar con código 0 y
`specs/34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes/draft/`
NO DEBE existir.

## Requisitos reemplazados

| Feature de origen | R<n> reemplazado | R<n> que lo sustituye | Motivo |
|-------------------|------------------|-----------------------|--------|
| `24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme` | R4 (solo la lista de consumidores de solo texto) | R21 | El cuerpo de un heredoc que consume `git commit -F -` (o `--file=-`) también es texto inerte |
| `24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme` | R5 (solo la regla por comando de su glosario: «sin segmentos de solo asignaciones») | R8, R9 | Un segmento de solo asignaciones con valores sin espacios, `<>;&\|`, acentos graves ni `$(` cumple la regla |
| `24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme` | R9 (solo «el comando no contiene `Invoke-Expression`, `iex`, `powershell`, `pwsh` ni `cmd`») | R18, R20 | Esas palabras solo cuentan fuera de los literales simples y de los dobles sin `$(` |
| `24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme` | R23 (solo «se escriben fuera del repositorio en una llamada») | R31 | El arnés puede ser varios archivos de como máximo 6 KB, cada uno escrito en su propia llamada |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R96 (solo su excepción) | R21 | Tampoco cuentan como regresión los aciertos de `guard.py` que proceden del cuerpo de un heredoc que consume `git commit -F -` |
