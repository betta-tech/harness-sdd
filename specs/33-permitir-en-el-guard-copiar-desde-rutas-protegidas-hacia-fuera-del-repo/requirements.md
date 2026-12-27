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
>    del guard (método de `docs/verification.md`, punto 3), 16 casos: todo `cp` con un
>    origen protegido sale con código 2 aunque el destino esté fuera del repositorio,
>    para el `leader`, el `spec_author` y el `reviewer` y, con un archivo de
>    enforcement como origen, también para el `implementer`.
>
> **Causa.** En la comprobación de rutas protegidas de `Bash`, el guard cuenta como
> candidato **cada argumento** de un comando de escritura (`cp` incluido), tanto en
> el análisis actual (`bashProtectedTargets`) como en el algoritmo del guard original
> (`legacyProtectedTargets`), cuyo resultado se une siempre al actual. La lista de
> escritura por agente (`bashWriteTargets`) ya mira solo el destino del `cp`
> (feature 3, R67); la comprobación de rutas protegidas, no.
>
> **Dependencia.** El issue #24 está integrado en `main`
> (`24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme`, `done`).

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`) | Requirements |
|---|-------------------------|--------------|
| C1 | Un `cp` cuyo origen es una ruta protegida y cuyo destino está fuera del repositorio se permite | R2, R3, R4, R5 |
| C2 | Un `cp` cuyo destino es una ruta protegida se sigue bloqueando a quien no puede escribirla | R6, R7, R8, R9 |
| C3 | Un `mv` desde una ruta protegida se sigue bloqueando, porque también modifica el origen | R10, R11 |
| C4 | La comprobación reproducible del guard (`docs/verification.md`) incluye los tres casos anteriores | R14, R15 |
| — | Reproducción, alcance, documentación, draft de enforcement y verificación | R1, R12, R13, R16-R27 |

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
  reconocidas, ningún argumento contiene `*`, `?`, `[`, `{`, `}`, `$` ni un acento
  grave ni empieza por `~`, y tiene un destino determinable (un único `-t`/`--target-directory`
  con su valor, o, sin él, al menos dos argumentos posicionales).
- **Destino de un `cp` analizable:** el valor de `-t`/`--target-directory` si lo hay;
  si no, el último argumento posicional. **Orígenes:** los demás argumentos
  posicionales.
- **Análisis degradado:** el análisis `Bash` que no puede delimitar el comando
  (comillas sin cerrar, heredoc sin terminador u otras construcciones de
  `docs/enforcement.md`, «Sustituciones dentro de comillas dobles») o que llega al
  nivel de recursión 4.
- **`<dir>`:** el directorio temporal del arnés del humo del hook
  (`docs/verification.md`, punto 3), fuera del repositorio, escrito en el payload como
  ruta absoluta literal.
- **Corpus:** la tabla de `design.md` §6.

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
cuyos orígenes son rutas protegidas y cuyo destino está fuera del repositorio, sin
otro segmento que escriba en una ruta protegida (p. ej. el `spec_author` con
`cp -r scripts harness.json <dir>/`, o el `leader` con `cp -t <dir> harness.json`),
el guard DEBE permitirlo.

### R4
CUANDO el `implementer` ejecuta con `Bash` un `cp` analizable cuyos orígenes son
archivos de enforcement y cuyo destino está fuera del repositorio, sin otro segmento
que escriba en un archivo de enforcement (p. ej.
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
`cp -t scripts <dir>/h.json`, `cp harness.json <dir>/h.json -t scripts`).

### R7
SI el destino de un segmento `cp` de un comando `Bash` es un archivo de enforcement
ENTONCES el guard DEBE bloquear la llamada del `implementer` (p. ej.
`cp <dir>/c.mjs scripts/harness_common.mjs`).

### R8
SI un segmento `cp` de un comando `Bash` no es un `cp` analizable (p. ej. con `-l`,
`-s`, `--link`, `--symbolic-link`, una opción abreviada como `--li`, una opción con
el valor pegado como `-t<dir>`, un grupo de opciones con `t` o `S` como `-rt`, un
argumento con `*` o `$`, o sin destino determinable) ENTONCES el guard DEBE contar
todos sus argumentos como candidatos en la comprobación de rutas protegidas, como el
guard de partida.

### R9
SI el análisis `Bash` de un comando está degradado ENTONCES el guard NO DEBE aplicar
R2 a ningún segmento de ese comando.

## D — `mv` desde rutas protegidas (C3)

### R10
CUANDO un agente distinto del `implementer` ejecuta con `Bash` un `mv` con una ruta
protegida como origen, también con el destino fuera del repositorio (p. ej.
`mv harness.json <dir>/h.json`), el guard DEBE bloquearlo.

### R11
CUANDO el `implementer` ejecuta con `Bash` un `mv` con un archivo de enforcement como
origen, también con el destino fuera del repositorio (p. ej.
`mv scripts/harness_common.mjs <dir>/c.mjs`), el guard DEBE bloquearlo.

## E — Alcance

### R12
CUANDO un agente distinto del `implementer` ejecuta con `PowerShell` un `Copy-Item`,
`cp` o `copy` con una ruta protegida como origen y el destino fuera del repositorio
(p. ej. `Copy-Item harness.json <dir>/h.json`), el guard DEBE bloquearlo, como el
guard de partida (Q2).

### R13
CUANDO un agente distinto del `implementer` ejecuta con `Bash` `install`, `rsync` o
`ln` con una ruta protegida como argumento (p. ej. `ln harness.json <dir>/h.json`),
el guard DEBE bloquearlo, como el guard de partida.

## F — Comprobación reproducible del guard (C4)

### R14
`docs/verification.md`, en el bloque de casos obligatorios del guard del punto 3
(«Humo del hook») de «Verificación del harness», DEBE incluir las filas de
`design.md` §5.2: la copia desde rutas protegidas hacia `<dir>` del `spec_author` y
la de un archivo de enforcement hacia `<dir>` del `implementer`, permitidas; la copia
hacia una ruta protegida del `leader` y hacia un archivo de enforcement del
`implementer`, bloqueadas; el `mv` desde una ruta protegida del `leader`, bloqueado; y
el `cp -l` desde una ruta protegida del `leader`, bloqueado.

### R15
`docs/verification.md`, en el método del humo del hook («Cómo ejecutarlo sin armar
rutas por partes»), DEBE decir que `<dir>` en un comando de la tabla se escribe en el
payload como la ruta absoluta literal del directorio temporal del arnés, y que el
arnés solo lanza el hook, sin ejecutar el comando.

## G — Documentación del guard

### R16
`docs/enforcement.md`, en «Destino real de escritura vs. texto citado», DEBE
documentar R2, R8 y R9: que de un `cp` solo cuenta como destino real el valor de
`-t`/`--target-directory` o el último argumento posicional, la lista de opciones
reconocidas, y que con cualquier otra opción, con un argumento con caracteres de
expansión, sin destino determinable o con el análisis degradado se cuentan todos sus
argumentos.

### R17
`docs/enforcement.md`, en «Análisis con el algoritmo del guard original», DEBE decir
que los bloqueos anteriores que se pierden son los de texto declarado inerte en un
comando inerte y los orígenes de un `cp` analizable.

### R18
`docs/enforcement.md`, en «Permisos por agente» (viñeta de `Bash`) y en las
«Limitaciones» de «Draft de enforcement», DEBE reflejar R2 y R4: un `cp` cuenta por
su destino, y el `implementer` puede copiar un archivo de enforcement a un destino
que no es de enforcement (fuera del repositorio o, p. ej., su ruta de draft), aunque
`node scripts/draft_flow.mjs add` sigue siendo la forma de crear el draft.

### R19
`docs/enforcement.md`, en «Limitaciones conocidas», DEBE documentar R12 y los riesgos
aceptados de `design.md` §7: en `PowerShell` un `Copy-Item`/`cp`/`copy` con origen
protegido se sigue bloqueando; un `cp` dentro del cuerpo de un heredoc dirigido a un
shell o un intérprete sigue bloqueándose por su origen; y `cp -r`, `-a`, `-d` o `-P`
copian los enlaces simbólicos como enlaces, riesgo que hoy no aplica porque el
repositorio no versiona enlaces simbólicos.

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
nuevo 0) son las filas que el corpus marca como «2 → 0».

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

## Requisitos reemplazados

| Feature de origen | R<n> reemplazado | R<n> que lo sustituye | Motivo |
|-------------------|------------------|-----------------------|--------|
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R96 (solo los `cp` analizables con orígenes protegidos y un destino que el agente puede escribir) | R2, R3, R5 | `guard.py` de `f103d8b` bloqueaba esos `cp` porque contaba el origen como destino; el guard nuevo los permite, así que dejan de salir con código 2 sin proceder de texto inerte |
