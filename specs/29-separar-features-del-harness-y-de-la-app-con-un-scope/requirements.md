# Requirements — 29-separar-features-del-harness-y-de-la-app-con-un-scope

> **Ámbito: harness.** `feature.json` tiene `"scope": "harness"` (el humano lo
> decidió el 2026-12-26 al importar el issue, intervención `decisión` en
> `history.md`). La evidencia de cada `R<n>` es una comprobación reproducible
> (`design.md` §10), no un test.
>
> **Estado de partida** (`design.md` §1). Las features `26` y
> `202612100750-scope-en-la-importacion-de-user-stories` ya hicieron parte del
> issue: el campo `scope` existe (obligatorio solo en las features nuevas, sin
> migración), `/import-issue` lo asigna, la feature de remediación se da de alta con
> `scope: "app"` y el reviewer aplica la evidencia según el `scope`. Falta:
> hacerlo obligatorio en todas, migrar las 17 features que no lo tienen e imponer en
> el guard y en `harness_gate.mjs` lo que cada `scope` puede modificar.
>
> **Lectura de los criterios** (ver las preguntas abiertas del informe):
>
> - **C3, «por una etiqueta del issue».** El humano decidió en la feature `26` (Q6,
>   2026-12-09) que el `scope` sale de la línea `- **Scope:**` del body del issue y
>   no de una etiqueta de GitHub. Se conserva esa decisión: C3 se cubre con lo ya
>   implementado y se verifica por inspección.
> - **C4, «solo dev_dirs y su carpeta».** Una feature `app` también puede corregir
>   la documentación que contradigan sus cambios, con la aceptación del humano
>   (regla de la feature `26`, R54). Se conserva: además de `dev_dirs` y
>   `specs/<name>/`, se admiten los archivos de su `## Documentación que se corrige`
>   y su carpeta de acciones humanas (Q1, Q3).
> - **C5, «harness no modifica dev_dirs».** Se conservan las dos excepciones ya
>   vigentes (feature `26`, R55): `<d>docs/` y los `R<n>` de remediación (Q2).
> - **C2, «las features existentes se migran».** La regla de rama rechaza hoy un
>   commit que toca varias carpetas de `specs/`. La migración se acepta con el
>   **cambio de solo scope** (Glosario, R35-R39) y llega con la promoción (R10, Q4).
>
> - **Feature sin `scope` (Q7, pedido de cambio del humano, 2026-12-26).** `init`
>   sigue fallando sin `scope`, pero el valor que el humano define se registra en dos
>   sitios: la intervención `decisión` en la «Sesión actual» del `history.md` de esa
>   feature (quién lo decidió y cuándo) y la clave `scope` de su `feature.json` (el
>   valor que leen `init`, el guard y el gate). Con `./init.sh` en verde, la feature
>   sigue el flujo desde su `status` con ese `scope` (R14, R62-R65).
>
> **Numeración.** R57-R61 salen de partir R33, R39, R41, R43 y R46 (un solo `DEBE`
> por requisito) y se listan junto a ellos. R62-R65 detallan el caso de una feature
> sin `scope` (pedido de cambio sobre Q7) y se listan tras R14.

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`) | Requirements |
|---|-------------------------|--------------|
| C1 | `feature.json` tiene un campo obligatorio `scope` con valor `harness` o `app`, documentado en la tabla de campos de `docs/specs.md`. | R1, R2, R3, R4 |
| C2 | `scripts/init.mjs` falla si una feature no tiene `scope` o tiene un valor no válido, y las features existentes se migran. | R5, R6, R7, R8, R9, R10, R11 |
| C3 | `/import-issue` asigna `scope` (por una etiqueta del issue o preguntando al humano) y el leader deja de preguntar «¿harness o sistema?» cuando el campo existe. | R12, R13, R14, R15, R62, R63, R64, R65 |
| C4 | En una feature `app` solo se pueden modificar los directorios de `dev_dirs` y su propia carpeta `specs/<name>/`; el guard y `harness_gate.mjs` lo imponen. | R19, R20, R21, R22, R23, R24, R26, R27, R28, R29, R30, R31, R32, R33, R34, R40, R41, R42, R43, R57, R59, R60 |
| C5 | En una feature `harness` no se pueden modificar los directorios de `dev_dirs`; el guard y `harness_gate.mjs` lo imponen. | R16, R17, R18, R21, R22, R23, R25, R26, R27, R28, R29, R30, R31, R32, R33, R40, R41, R42, R43, R59, R60 |
| C6 | Las features de remediación que da de alta el leader (feature 13, `<yyyyMMddHHmm>-remediar-vulnerabilidades`) se crean con `scope: app`, sin preguntar. | R46, R47, R61 |
| C7 | El reviewer aplica la verificación que corresponde al `scope` (test o comprobación reproducible). | R48 |
| C8 | Hay una comprobación reproducible de un cambio bloqueado y uno permitido para cada `scope`. | R49, R50, R51 |
| — | Excepción de la migración en la capa 3 (necesaria para C2) | R35, R36, R37, R38, R39, R44, R58 |
| — | Índice de las piezas nuevas | R45 |
| — | Transversales: draft de enforcement, verificación del guard y cierre | R52, R53, R54, R55, R56 |

## Glosario

- **`<d>`**: una entrada de `dev_dirs` de `harness.json` (p. ej. `backend/`).
- **Bajo `X/`**: una ruta es igual a `X` sin la `/` final o empieza por `X/` (misma
  semántica que una entrada de `protected_paths` terminada en `/`).
- **Fuente**: de dónde se leen los archivos de una feature. Guard: el disco. Pre-commit
  (`harness_gate.mjs --staged`): el índice. CI (`--range BASE HEAD`): el commit
  `HEAD`.
- **Feature de la rama**: si la rama es `<id>_<slug>` (expresión
  `^(\d+)_([a-z0-9]+(?:-[a-z0-9]+)*)$`) y en la fuente existe
  `specs/<id>-<slug>/feature.json`, la feature `<id>-<slug>`. En cualquier otro caso
  (`main`, otra rama, HEAD desacoplado, sin ese archivo) no hay feature de la rama.
  La rama es la actual (guard y pre-commit) o la de `--branch` (CI).
- **Scope de la rama**: el valor de `scope` del `feature.json` de la feature de la
  rama. Es **no válido** si ese archivo no es un objeto JSON, no tiene `scope` o su
  valor no es `harness` ni `app`.
- **Criterio de remediación de `<d>`**: elemento de `acceptance` de la feature de la
  rama que empieza por `En <d>, resolver ` o por `En <d>, subir ` (textos de
  `.claude/agents/leader.md`, «Criterios de remediación»).
- **Documentación corregida**: las rutas de la primera columna (`Archivo`) de la
  tabla de la sección `## Documentación que se corrige` de
  `specs/<name>/design.md` (en la fuente), sin las comillas invertidas.
- **Ámbito permitido** de la feature de la rama `<name>`:
  - `harness`: toda ruta que no esté bajo ningún `<d>`; de cada `<d>`, lo que está
    bajo `<d>docs/`; y todo lo que está bajo `<d>` si hay un criterio de remediación
    de `<d>`.
  - `app`: lo que está bajo algún `<d>`, bajo `specs/<name>/` o bajo
    `progress/human_actions/<name>/`, y la documentación corregida.
  - scope no válido: solo lo que está bajo `specs/<name>/`.
- **Regla de scope**: rechazar la modificación de una ruta fuera del ámbito
  permitido.
- **Cambio de solo scope**: cambio de un `specs/<n>/feature.json` cuya versión
  anterior es un objeto JSON sin la clave `scope` y cuya versión nueva es un objeto
  JSON con las mismas claves y valores más `scope` con valor `harness` o `app`.
  Versión anterior: `HEAD` (pre-commit) o el merge-base de `BASE` y `HEAD` (CI);
  versión nueva: el índice (pre-commit) o `HEAD` (CI).
- **Features a migrar**: las 17 carpetas de `specs/` que hoy no tienen `scope`:
  `10-ampliar-init-sh-con-tests-de-front-y-back-y-auditoria-de-vulnerabilidades`,
  `11-definir-permisos-modelo-y-effort-de-cada-agente`,
  `12-crear-un-indice-de-referencias-del-harness`,
  `13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests`,
  `202612051440-harness-guard`, `202612051515-github-issue-import`,
  `202612052042-fix-issue-import-acceptance`,
  `24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme`,
  `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories`,
  `27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano`,
  `28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24`,
  `3-migrar-los-scripts-del-harness-de-python-a-node-js`,
  `4-agente-merger-para-resolver-conflictos-de-merge`,
  `5-normalizar-el-esquema-de-feature-json`,
  `6-definir-el-flujo-de-ramas-push-y-pr-del-harness`,
  `7-estructurar-los-proyectos-con-frontend-y-backend` y
  `9-definir-el-protocolo-de-trabajo-entre-agentes`.
- **Mensajes**: los textos exactos están en `design.md` §5 (guard, G1-G3) y §6 (gate,
  S1-S3).

## A — Campo obligatorio (C1)

### R1
La fila de `scope` de la tabla de campos de `docs/specs.md`, «`feature.json`», DEBE
decir que el campo es obligatorio en toda feature, con valor `harness` o `app`, sin
la frase de que las features anteriores pueden no tenerlo.

### R2
El párrafo que sigue a la tabla de campos de `docs/specs.md`, «`feature.json`», DEBE
decir que `init.sh` falla si falta `scope` o si tiene un valor distinto de `harness`
o `app` (texto de `design.md` §8.1).

### R3
La sección «feature.json» de `docs/conventions.md` DEBE listar `scope` como
obligatorio, sin la frase «las anteriores pueden no tenerlo».

### R4
La viñeta «Features sin `scope`» de `docs/specs.md`, «Scope de una feature», DEBE
sustituirse por la viñeta «Obligatorio» de `design.md` §8.1: toda feature tiene
`scope`, `init` falla sin él, las features anteriores se migraron en esta feature
con `scope: "harness"` y, si a una feature le falta, el leader pregunta al humano,
registra su respuesta como intervención `decisión` en el `history.md` de esa
feature, escribe el campo en su `feature.json` y la feature sigue con ese `scope`.

## B — `init` y migración (C2)

### R5
SI un `specs/<name>/feature.json` es un objeto JSON sin la clave `scope` ENTONCES
`node scripts/init.mjs` DEBE imprimir la línea
`[FAIL]  specs/<name>/feature.json: falta 'scope' (debe ser "harness" o "app")` y
terminar con código distinto de 0.

### R6
SI un `specs/<name>/feature.json` tiene `scope` con un valor distinto de las cadenas
`harness` y `app` ENTONCES `node scripts/init.mjs` DEBE seguir imprimiendo la línea
`[FAIL]` vigente que nombra ese archivo y el campo `scope`, y terminar con código
distinto de 0.

### R7
CUANDO todos los `specs/*/feature.json` tienen `scope` `harness` o `app`,
`node scripts/init.mjs` NO DEBE imprimir ninguna línea `[FAIL]` que nombre el campo
`scope`.

### R8
CUANDO la feature se cierra, el `feature.json` de cada una de las features a migrar
DEBE tener `"scope": "harness"`.

### R9
CUANDO la feature se cierra, el `feature.json` de cada una de las features a migrar
DEBE ser, frente a su versión en el merge-base de `origin/main` y `HEAD`, un cambio de
solo scope.

### R10
La migración de las features a migrar DEBE llegar al repositorio en el mismo commit
que la promoción del draft de esta feature (`Agente: humano`), aplicada por el
humano con el script de acción humana de `design.md` §9.

### R11
CUANDO la feature se cierra, `./init.sh` DEBE terminar con código 0 en el
repositorio.

## C — Importación y leader (C3)

### R12
`.claude/commands/import-issue.md` DEBE seguir indicando que el `scope` sale de la
línea `**Scope:**` del body del issue y que, si el issue no lo define, se pregunta al
humano «¿harness o app?» y se reintenta con `--scope` (sin cambios en esta feature).

### R13
El bloque «¿Harness o app?» de `.claude/agents/leader.md` DEBE ordenar leer el
`scope` de `feature.json` antes de lanzar al `spec_author` o al `implementer` y no
preguntar «¿harness o app?» por una feature que lo tiene (texto de `design.md`
§8.6).

### R14
SI `./init.sh` falla con la línea `falta 'scope'` de una feature ENTONCES el bloque
«¿Harness o app?» de `.claude/agents/leader.md` DEBE ordenar parar y reportar
(Protocolo de arranque) y preguntar en ese mismo mensaje «¿harness o app?» por cada
feature que nombran esas líneas, salvo por la que ya tenga en su `history.md` una
intervención `decisión` del humano con su scope (texto de `design.md` §8.6).

### R62
CUANDO el humano responde el scope de una feature que no tiene `scope`, el bloque
«¿Harness o app?» de `.claude/agents/leader.md` DEBE ordenar registrar la respuesta,
antes de escribir el valor, como intervención `decisión` en la «Sesión actual» del
`history.md` de esa feature, con el resumen
`` `<name>` no tenía `scope` (`./init.sh` falló): el humano responde `<valor>` ``
(texto de `design.md` §8.6).

### R63
CUANDO el `history.md` de una feature sin `scope` registra la `decisión` del humano
sobre su scope, el bloque «¿Harness o app?» de `.claude/agents/leader.md` DEBE ordenar
escribir en su `feature.json` solo la clave `"scope"` con ese valor, sin cambiar las
demás claves (un cambio de solo scope).

### R64
CUANDO el leader ha escrito el `scope` de una feature que no lo tenía, el bloque
«¿Harness o app?» de `.claude/agents/leader.md` DEBE ordenar volver a ejecutar
`./init.sh` y, si termina con código 0, seguir el flujo de esa feature desde su
`status` con ese `scope`, sin volver a preguntarlo ni devolverla a la fase de spec por
ese motivo.

### R65
El bloque «¿Harness o app?» de `.claude/agents/leader.md` DEBE ordenar que la
intervención de R62 y el `scope` de R63 lleguen al repositorio en un mismo commit de
la rama de esa feature: el siguiente commit si es la feature de la rama actual o, si
no, el de la nota de «Comenzar o retomar un desarrollo» de esa feature (texto de
`design.md` §8.6).

### R15
La búsqueda `grep -rn "harness o sistema"` sobre `AGENTS.md`, `CLAUDE.md`,
`README.md`, `CHECKPOINTS.md`, `docs/` y `.claude/` NO DEBE devolver ninguna línea.

## D — Regla de scope en el guard (C4, C5)

En esta sección, «escribir» es una llamada a `Edit`, `Write`, `MultiEdit` o
`NotebookEdit` sobre una ruta del repositorio, o un comando `Bash` o `PowerShell`
cuyos destinos de escritura (los que el guard ya detecta para `agent_write_paths`)
incluyen esa ruta; y la llamada no está bloqueada por una comprobación vigente.

### R16
MIENTRAS el scope de la rama es `harness` y no hay un merge en curso, CUANDO un
agente escribe una ruta fuera del ámbito permitido (bajo un `<d>`, fuera de
`<d>docs/` y sin criterio de remediación de `<d>`), el guard DEBE salir con código 2
y el mensaje G1 de `design.md` §5.

### R17
MIENTRAS el scope de la rama es `harness`, CUANDO un agente escribe una ruta bajo
`<d>docs/` o fuera de toda entrada de `dev_dirs`, el guard NO DEBE bloquear la
llamada por la regla de scope.

### R18
MIENTRAS el scope de la rama es `harness` y la feature de la rama tiene un criterio
de remediación de `<d>`, CUANDO un agente escribe una ruta bajo `<d>`, el guard NO
DEBE bloquear la llamada por la regla de scope.

### R19
MIENTRAS el scope de la rama es `app` y no hay un merge en curso, CUANDO un agente
escribe una ruta fuera del ámbito permitido, el guard DEBE salir con código 2 y el
mensaje G2 de `design.md` §5.

### R20
MIENTRAS el scope de la rama es `app`, CUANDO un agente escribe una ruta bajo un
`<d>`, bajo `specs/<name>/`, bajo `progress/human_actions/<name>/` o de la
documentación corregida, el guard NO DEBE bloquear la llamada por la regla de scope.

### R21
MIENTRAS el scope de la rama es no válido y no hay un merge en curso, CUANDO un
agente escribe una ruta que no está bajo `specs/<name>/`, el guard DEBE salir con
código 2 y el mensaje G3 de `design.md` §5.

### R22
MIENTRAS no hay feature de la rama o hay un merge en curso, el guard NO DEBE aplicar
la regla de scope.

### R23
CUANDO una llamada la bloquea una comprobación vigente del guard (rutas protegidas,
archivos de enforcement, `agent_write_paths`, git o el `merger`), el guard DEBE
bloquearla con el mismo mensaje que antes de esta feature.

## E — Regla de scope en `harness_gate.mjs` (C4, C5)

En esta sección, «los archivos del cambio» son los del índice frente a `HEAD`
(pre-commit) o los de `BASE...HEAD` (CI), sin los cambios de solo scope.

### R24
CUANDO el pre-commit se ejecuta sin un merge en curso, la regla de rama acepta el
cambio y algún archivo del cambio está fuera del ámbito permitido de la feature de
la rama con scope `app`, `harness_gate.mjs --staged` DEBE rechazar el commit con el
mensaje S2 de `design.md` §6.

### R25
CUANDO el pre-commit se ejecuta sin un merge en curso, la regla de rama acepta el
cambio y algún archivo del cambio está fuera del ámbito permitido de la feature de
la rama con scope `harness`, `harness_gate.mjs --staged` DEBE rechazar el commit con
el mensaje S1 de `design.md` §6.

### R26
CUANDO el pre-commit se ejecuta sin un merge en curso, la regla de rama acepta el
cambio y el scope de la rama es no válido, `harness_gate.mjs --staged` DEBE rechazar
el commit con el mensaje S3 de `design.md` §6 si algún archivo del cambio no está
bajo `specs/<name>/`.

### R27
CUANDO el pre-commit se ejecuta sin un merge en curso y todos los archivos del
cambio están en el ámbito permitido de la feature de la rama, `harness_gate.mjs
--staged` NO DEBE rechazar el commit por la regla de scope.

### R28
`harness_gate.mjs` DEBE aplicar la regla de scope después de la regla de rama y antes
de la regla de rutas protegidas: un cambio que la regla de rama rechaza sale solo con
los motivos de la regla de rama.

### R29
MIENTRAS hay un merge en curso o `HARNESS_BYPASS` vale `1`, el pre-commit NO DEBE
aplicar la regla de scope.

### R30
CUANDO `harness_gate.mjs --range BASE HEAD --branch <rama>` se ejecuta sin trailer
`Harness-Bypass` en el rango, sin commits de merge sin revisar, la regla de rama
acepta el cambio y algún archivo del cambio está fuera del ámbito permitido de la
feature de la rama (leída en `HEAD`), el sistema DEBE rechazar el PR con el mensaje
S1, S2 o S3 de `design.md` §6 según el scope de la rama.

### R31
CUANDO `harness_gate.mjs --range BASE HEAD --branch <rama>` se ejecuta y todos los
archivos del cambio están en el ámbito permitido de la feature de la rama, el
sistema NO DEBE rechazar el PR por la regla de scope.

### R32
CUANDO no hay feature de la rama, `harness_gate.mjs` NO DEBE aplicar la regla de
scope, ni en `--staged` ni en `--range`.

## F — Documentación de la regla de scope (C4, C5)

### R33
`docs/specs.md`, «Scope de una feature», DEBE tener la viñeta «Qué modifica cada
scope» de `design.md` §8.1.

### R57
La viñeta «Una feature `app` y la documentación» de `docs/specs.md`, «Scope de una
feature», DEBE fijar el formato de la tabla de `## Documentación que se corrige`:
columnas `Archivo`, `Sección`, `Texto actual`, `Texto nuevo` y `R<n>`, con la ruta
desde la raíz entre comillas invertidas en `Archivo` (texto de `design.md` §8.1).

### R34
La regla del `spec_author` sobre la documentación de una feature `app` en
`.claude/agents/spec_author.md` DEBE pedir la tabla con el formato de R57.

## G — Cambio de solo scope (necesario para C2)

### R35
CUANDO el pre-commit se ejecuta sin un merge en curso, `harness_gate.mjs --staged`
NO DEBE contar un cambio de solo scope como carpeta de `specs/` en la regla de rama.

### R36
CUANDO el pre-commit se ejecuta sin un merge en curso, `harness_gate.mjs --staged`
NO DEBE contar un cambio de solo scope como feature de la regla de rutas protegidas.

### R37
CUANDO se ejecuta `harness_gate.mjs --range BASE HEAD --branch <rama>`, el sistema NO
DEBE contar un cambio de solo scope ni en la regla de rama ni en la de rutas
protegidas.

### R38
SI un cambio de `specs/<n>/feature.json` de otra feature añade `scope` y además
cambia otra clave ENTONCES `harness_gate.mjs` DEBE contarlo como carpeta de `specs/`
(la regla de rama rechaza el cambio de dos carpetas con el mensaje vigente).

### R39
`docs/enforcement.md`, «Capa 3 — chequeo en git», DEBE definir el cambio de solo
scope y su efecto en la regla de rama y en la de rutas protegidas (viñeta **Cambio de
solo scope** de `design.md` §8.3).

### R58
La viñeta **Varias carpetas** de la regla de rama de `docs/enforcement.md`, «Capa 3 —
chequeo en git», DEBE exceptuar los cambios de solo scope (texto de `design.md`
§8.3).

## H — Enforcement, agentes y checkpoints (C4, C5)

### R40
`docs/enforcement.md` DEBE tener, dentro de «Capa 2 — hook `guard.mjs`», la
subsección `#### Regla de scope` con el texto de `design.md` §8.2.

### R41
`docs/enforcement.md`, «Capa 3 — chequeo en git», DEBE tener la viñeta **Regla de
scope** del pre-commit y de la CI (texto de `design.md` §8.3).

### R59
La fila de la capa 3 de la tabla «Las 3 capas» de `docs/enforcement.md` DEBE nombrar,
entre lo que impide, los cambios fuera del scope de la feature de la rama (texto de
`design.md` §8.3).

### R42
`.claude/agents/implementer.md` DEBE ordenar que un bloqueo por la regla de scope no
se resuelva con un script de acción humana ni rodeándolo: el implementer termina con
`**Resultado:** blocked` y anota la ruta, la task y el mensaje (texto de `design.md`
§8.7).

### R43
`AGENTS.md`, «Reglas duras», DEBE tener la regla «Respeta el `scope` de la feature»
de `design.md` §8.5.

### R60
`CHECKPOINTS.md`, C7, DEBE tener la casilla de la regla de scope de `design.md` §8.5.

### R44
`AGENTS.md` (regla «Toca solo la carpeta de tu feature») y `CHECKPOINTS.md` (C2,
«Ningún cambio de la rama toca archivos de otra feature») DEBEN exceptuar los cambios
de solo scope.

### R45
`docs/index.md` DEBE tener las entradas `Regla de scope` y `cambio de solo scope`, y
las entradas `scope` y `pre-commit` actualizadas, con los textos y enlaces de
`design.md` §8.8.

## I — Remediación (C6)

### R46
La lista de campos de «Feature de remediación» de `.claude/agents/leader.md` DEBE
seguir fijando `scope`: `app` (sin cambios en esta feature).

### R61
«Remediación de vulnerabilidades» de `.claude/agents/leader.md` DEBE seguir diciendo
que por una remediación no se pregunta «¿harness o app?» (sin cambios en esta
feature).

### R47
`docs/protocol.md`, «Remediación de vulnerabilidades», DEBE seguir diciendo que la
feature de remediación se da de alta con `scope: "app"` sin preguntar (sin cambios en
esta feature).

## J — Reviewer (C7)

### R48
El paso 3 del protocolo de `.claude/agents/reviewer.md` DEBE seguir ordenando
localizar la evidencia de cada `R<n>` según el `scope` de la feature: un test en una
feature `app` y una comprobación reproducible en una `harness` (sin cambios en esta
feature).

## K — Comprobaciones reproducibles por `scope` (C8)

### R49
`docs/verification.md`, «Verificación del harness», punto 3, DEBE tener la tabla
«Casos obligatorios del guard: scope de la feature» de `design.md` §8.4, con al menos
un caso bloqueado y uno permitido para `harness` y para `app`.

### R50
`docs/verification.md`, «Verificación del harness», DEBE tener el punto 8 «Regla de
scope en git» de `design.md` §8.4, con al menos un commit rechazado y uno aceptado
para `harness` y para `app`, y los casos del cambio de solo scope.

### R51
CUANDO el `implementer` y el `reviewer` verifican esta feature, sus informes DEBEN
registrar el resultado obtenido de los casos de `design.md` §10.3 (guard) y §10.4
(pre-commit y CI), que incluyen un cambio bloqueado y uno permitido para cada
`scope`.

## L — Transversales

### R52
Los archivos de enforcement que cambia esta feature (`scripts/harness_common.mjs`,
`scripts/harness_gate.mjs`, `scripts/init.mjs`, `.claude/hooks/guard.mjs` y
`.claude/agents/{leader,implementer,spec_author}.md`) DEBEN llegar a su destino solo
por la promoción del draft, en un commit con `Agente: humano`.

### R53
CUANDO se verifica esta feature, el humo del hook y la comparación diferencial del
guard (`docs/verification.md`, «Verificación del harness», puntos 3 y 4) DEBEN dar
el resultado esperado, sin regresiones en los casos que no tocan la regla de scope.

### R54
CUANDO se verifica esta feature tras la promoción, la prueba de guards con agentes
reales (`docs/verification.md`, punto 5) DEBE incluir los intentos de la regla de
scope de `design.md` §10.6, con el resultado esperado.

### R55
CUANDO la feature se cierra, `specs/29-separar-features-del-harness-y-de-la-app-con-un-scope/draft/`
y `progress/human_actions/29-separar-features-del-harness-y-de-la-app-con-un-scope/`
NO DEBEN existir.

### R56
CUANDO la feature se cierra,
`specs/29-separar-features-del-harness-y-de-la-app-con-un-scope/feature.json` DEBE
tener `"scope": "harness"`.

## Requisitos reemplazados

| Feature de origen | R<n> reemplazado | R<n> que lo sustituye | Motivo |
|-------------------|------------------|-----------------------|--------|
| `202612100750-scope-en-la-importacion-de-user-stories` | R5 (solo «solo las features anteriores a este campo pueden no tenerlo, sin migrarlas») | R1, R4, R8 | `scope` pasa a ser obligatorio en toda feature y las anteriores se migran |
| `202612100750-scope-en-la-importacion-de-user-stories` | R6 (solo «no falla si una feature no tiene `scope`») | R2, R5 | `init` falla si falta `scope` |
| `202612100750-scope-en-la-importacion-de-user-stories` | R7 (solo «en las features nuevas») | R3 | `scope` es obligatorio en todas |
| `26-definir-como-se-verifica-el-harness` | R45 (solo «o no tiene `scope`») | R5, R7 | `init` falla si falta `scope` |
| `26-definir-como-se-verifica-el-harness` | R53 (solo «las features sin `scope` no se migran») | R4, R8 | Las features se migran e `init` falla si falta `scope`; el leader sigue preguntando y escribiendo el campo cuando falta (R14, R62-R65) |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R114 (solo «antes de lanzar al `spec_author` o al `implementer` para una feature, el leader pregunte al humano» por toda feature) | R13, R14 | Toda feature tiene `scope`: el leader lo lee y solo pregunta si falta (`init` falla) o al importar un issue sin scope |
| `28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24` | R7 (solo los commits con archivos fuera del ámbito permitido de la feature de la rama) | R24, R25, R26 | La regla de scope rechaza en la rama de la feature los cambios fuera de su `scope` |
| `28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24` | R15 (solo los cambios de solo scope) | R37 | Un cambio de solo scope no cuenta como carpeta de `specs/` |
| `28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24` | R16 (solo «excepción aprobada por el humano solo por la salida de emergencia», para los cambios de solo scope) | R39 | Los cambios de solo scope se aceptan sin salida de emergencia |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R5, R7, R16, R66 (solo las escrituras fuera del ámbito permitido en la rama de una feature) | R16, R19, R21 | La regla de scope bloquea también al `implementer` y a los demás agentes fuera del `scope` de la feature de la rama |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R17, R19 (solo los commits con archivos fuera del ámbito permitido de la feature de la rama) | R24, R25, R26 | La regla de scope del pre-commit |
| `3-migrar-los-scripts-del-harness-de-python-a-node-js` | R23 (solo los PR con archivos fuera del ámbito permitido de la feature de la rama) | R30 | La regla de scope de la CI |
| `4-agente-merger-para-resolver-conflictos-de-merge` | R48 (solo los PR con archivos fuera del ámbito permitido de la feature de la rama) | R30 | La regla de scope de la CI |
| `11-definir-permisos-modelo-y-effort-de-cada-agente` | R7 (solo las escrituras fuera del ámbito permitido en la rama de una feature) | R16, R19, R21 | La regla de scope bloquea al `implementer` fuera del `scope` de la feature de la rama |
| `202612051440-harness-guard` | R2, R4 (solo las escrituras fuera del ámbito permitido en la rama de una feature) | R16, R19, R21 | La regla de scope bloquea fuera del `scope` de la feature de la rama |
