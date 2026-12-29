# Implementación — feature 30-crear-una-skill-de-handoff-para-retomar-sesiones

**Resultado:** done

Cierre, tras el `APPROVED` de la vuelta 2/3 (sin vuelta nueva). T1-T11 hechas, feature en `done`
y sesión cerrada en `history.md`. No hay commits.

## Cierre (T11)

| Comprobación | Resultado esperado | Resultado obtenido |
|--------------|--------------------|--------------------|
| `node scripts/draft_flow.mjs check <name>`, antes de borrar el draft | Código 0 | `[OK]    draft de <name>: sin cambios pendientes`, código 0 |
| Borrado de `specs/<name>/draft/` | Solo borrados en esa carpeta | `git status --porcelain` mostraba solo los cinco `.draft` borrados |
| `./init.sh` sin el draft, antes de marcar `done` | Código 0 | `[OK]    Entorno listo. Puedes empezar a trabajar.`, código 0; solo los `[WARN]` de los comandos `tbd` |
| `./init.sh` final, con la feature en `done` y la sesión cerrada | Código 0 | `25 features válidas`, la feature `done`, `[OK]    Entorno listo. Puedes empezar a trabajar.`, código 0; solo los `[WARN]` de los comandos `tbd` |
| Intervenciones de la Bitácora comparadas con las de la «Sesión actual» de `HEAD` (`diff`) | Idénticas | Idénticas (12 líneas) |
| `progress/human_actions/<name>/` | No hay scripts que borrar | La carpeta no existe |

Archivos del cierre: `tasks.md` (T11 marcada), `feature.json` (`done`), `history.md`, este
informe y el borrado de `draft/`.

El guard bloqueó una vez un script en heredoc que iba a reescribir `history.md`, porque su texto
citaba rutas de enforcement. No se ejecutó nada; `history.md` se escribió con `Write`.

## Vuelta 2/3

| Archivo | Cambio | Pedido |
|---------|--------|--------|
| `docs/architecture.md` | fila «Handoff» en la tabla «Componentes», aparte de «Enforcement» | cambio requerido 1 |
| `docs/installation.md` | `.claude/hooks/handoff.mjs` entre los lugares que comprueban la versión de Node.js | cambio requerido 2 |
| `docs/verification.md` | `handoff.mjs` entre los hooks sin tests automáticos («Tests automáticos del harness») | segunda observación |

| Comprobación | Resultado esperado | Resultado obtenido |
|--------------|--------------------|--------------------|
| `grep -n "handoff" docs/architecture.md docs/installation.md docs/verification.md` | Las tres menciones | `architecture.md:18`, `installation.md:26`, `verification.md:521` |
| `grep` de `26\b` en hooks, `scripts/`, `githooks/`, `init.sh`, `settings.json` y CI | Ningún otro lugar con la versión mínima que falte en la lista de `installation.md` | De los hooks, `guard.mjs:18`, `protocol.mjs:19` y `handoff.mjs:190`; los demás lugares ya estaban en la lista |
| `node scripts/draft_flow.mjs check <name>` | Código 0 | `[OK]    draft de <name>: sin cambios pendientes`, código 0 |
| `./init.sh` | Código 0 | `[OK]    docs/index.md: 148 enlaces locales apuntan a archivos existentes`, `[OK]    Entorno listo. Puedes empezar a trabajar.`, código 0; solo los `[WARN]` de los comandos `tbd` |

El resto de este informe es de la vuelta 1/3, salvo las filas R21, R32 y R35, «Desviaciones
del diseño», «Sin probar» y «Para el leader», actualizadas en esta vuelta.

## Archivos (vuelta 1/3)

| Archivo | Cambio |
|---------|--------|
| `specs/<name>/draft/_claude/skills/handoff/SKILL.md.draft` | nuevo: la skill (`design.md` §3) |
| `specs/<name>/draft/_claude/hooks/handoff.mjs.draft` | nuevo: el hook de `Stop` (§4.6) |
| `specs/<name>/draft/_claude/agents/leader.md.draft` | sección «Handoff automático» (§4.5) |
| `specs/<name>/draft/_claude/settings.json.draft` | hook en `Stop` y permisos (§4.7) |
| `specs/<name>/draft/scripts/init.mjs.draft` | dos líneas en `BASE_FILES` (§4.1) |
| `README.md` | sección «Retomar en una sesión nueva» y dos líneas del árbol |
| `AGENTS.md` | fila `.claude/skills/` |
| `docs/index.md` | entradas `/handoff` y `handoff.mjs` |
| `docs/enforcement.md` | sección «Hook de handoff `handoff.mjs`» |
| `specs/<name>/tasks.md`, `history.md` | tasks marcadas; plan y nota de la sesión |

`<name>` = `30-crear-una-skill-de-handoff-para-retomar-sesiones`.

Precisiones del hook que `design.md` no fijaba:

- La marca de R38 se busca como el encabezado `> Lo escribió el hook` a principio de línea, para
  que un handoff de la skill que solo mencione la frase no cuente como del hook.
- El commit citado puede ser abreviado o completo: basta con que `HEAD` empiece por él.
- «Sin commitear» sale de `git status --porcelain` (como en la skill: una carpeta nueva se lista
  entera), sin `.claude/settings.local.json`.
- El `<name>` sale de `branchFeature` (`harness_common.mjs`), además de `onFeatureBranch`.

## Draft de enforcement

`node scripts/draft_flow.mjs check 30-crear-una-skill-de-handoff-para-retomar-sesiones` (código 1):

```text
[PEND]  .claude/agents/leader.md (modificado)
[PEND]  .claude/hooks/handoff.mjs (nuevo)
[PEND]  .claude/settings.json (modificado)
[PEND]  .claude/skills/handoff/SKILL.md (nuevo)
[PEND]  scripts/init.mjs (modificado)
```

Directorio de `stage`: `<T>/principal`, con `<T>` =
`C:/Users/rogar/AppData/Local/Temp/claude/s/199055248803/scratchpad/t` (borrado al terminar, con
los arneses). Los resultados de las comprobaciones hechas allí están en «Trazabilidad».

`./init.sh` en el repositorio, antes de la promoción: código 1, el `[FAIL]` esperado
(`design.md` §2, «Orden»). Es el único:

```text
[FAIL]  docs/index.md:133: enlace roto: ../.claude/skills/handoff/SKILL.md
[FAIL]  Entorno NO está listo. Resuelve los errores antes de avanzar.
```

`node scripts/init.mjs` en `<S>` (promoción aplicada): código 0, con
`[OK]    Existe .claude/skills/handoff/SKILL.md`, `[OK]    Existe .claude/hooks/handoff.mjs` y
`[OK]    Entorno listo. Puedes empezar a trabajar.`

## Trazabilidad

`<S>` = `<T>/principal`, en la rama de la feature; `<wt>` = `<T>/otra/wt`. «Handoff» =
`<T>/handoff_principal_30-crear-una-skill-de-handoff-para-retomar-sesiones.md`. Las V son las de
`design.md` §6. La «simulación» es seguir `SKILL.md` a mano: no es una invocación real.

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido |
|------|-------------------------------------|--------------------|--------------------|
| R1 | V1: `head -6 <S>/.claude/skills/handoff/SKILL.md` | `name: handoff`, `argument-hint: <name>` | Presentes |
| R2 | V1 | `disable-model-invocation: true` | Presente |
| R3 | V2: paso 1 sin parámetro, con `../x` y con `1-no-existe` (forma y existencia de `feature.json` evaluadas en `<S>`) | Ninguno válido; ningún archivo nuevo en `<T>` | Los tres no válidos (forma o existencia); `ls <T>` igual antes y después |
| R4 | V3: `git rev-parse --path-format=absolute --git-common-dir` en `<S>` y `<wt>` | La misma ruta | `<T>/principal/.git` en los dos |
| R5 | V4: simulación desde `<S>` y después desde `<wt>` | Un solo handoff, reemplazado | Uno, en `<T>`; la segunda lo reemplazó (línea «Rama» con `wt`) |
| R6 | V3 y V4; `ls <T> <T>/otra` | Mismo lugar; nada en `<T>/otra` | `<T>/otra` solo tiene `wt` |
| R7 | V5: el comando en `<T>` (no es un repositorio); lectura del paso 2 | git falla; la skill manda no escribir y mostrar la salida | `fatal: not a git repository`, código 128; el paso 2 lo dice |
| R8 | V6: lectura del handoff de V4 | Todos los datos de R8 | Presentes |
| R9 | V7: draft de `leader.md` distinto en `<S>`; `draft_flow.mjs command` y simulación | La línea, idéntica | Idéntica (comparación por línea: `true`) |
| R10 | V6 | `Ninguna.` en las secciones sin contenido | En acciones y en decisiones |
| R11 | V8: archivo sin trackear en `<S>` y simulación | «Sin commitear» lo nombra | Nombra `nota-sin-trackear.txt` y el draft cambiado |
| R12 | V9: extensión del handoff; `grep -n "300 palabras" SKILL.md` | ≤ 40 líneas y ≤ 300 palabras; declarado | V4: 22 líneas y 91 palabras; con comandos excluidos, 25 y 94 (V7); línea 78 |
| R13 | V10: lectura del handoff de V4 | Cita por ruta, sin copiar | Cita `history.md` («Sesión actual») y `tasks.md`; ningún párrafo copiado |
| R14 | V11: `git status --porcelain` y `git rev-parse HEAD` en `<S>` y `<wt>` antes y después de la simulación y del hook | Sin diferencias | Sin diferencias (en `<S>`, solo los cambios de prueba hechos a mano) |
| R15 | V12: sección «Retomar en una sesión nueva» de `README.md` comparada con el bloque de §4.2 | Comando, nombre y lugar | Igual |
| R16 | V12 | Carpeta y frase para retomar | Igual |
| R17 | V12 | Vale el repositorio; no sustituye aprobaciones | Igual |
| R18 | V13: `grep -n "skills/" README.md AGENTS.md` | Línea del árbol y fila del mapa | `README.md:132`, `AGENTS.md:46` |
| R19 | V14: `grep -n "/handoff" docs/index.md` | Entrada en «Comandos y skills del leader» | Línea 133, bajo ese encabezado (127-140) |
| R20 | V15: en `<S>`, mover `SKILL.md` fuera y `node scripts/init.mjs`; restaurar | `[FAIL]` que lo nombra, código 1 | `[FAIL]  Falta archivo base: .claude/skills/handoff/SKILL.md` (más el enlace roto de `docs/index.md`), código 1 |
| R21 | V16: `node scripts/init.mjs` en `<S>`; `./init.sh` en el repositorio tras la promoción | Código 0 | `<S>`: 0. Repositorio, ya promovido (vuelta 2/3): 0 |
| R22 | V17: sección del draft de `leader.md` comparada con el bloque de §4.5 | La ausencia como único caso | Igual |
| R23 | V17 | Registro `aclaración` y momento del handoff | Igual |
| R24 | V17 | Sin agentes, en el mismo turno | Igual |
| R25 | V17 | La ausencia no autoriza nada | Igual |
| R32 | V24: `git diff --no-index -- .claude/settings.json <draft>` | Solo lo de §4.7 | El hook en `Stop` y los 6 permisos; ningún hook quitado. V27: cumple (nota del leader en `history.md`) |
| R33 | V25: en `<S>`, mover `handoff.mjs` fuera y `node scripts/init.mjs`; restaurar | `[FAIL]` que lo nombra, código 1 | `[FAIL]  Falta archivo base: .claude/hooks/handoff.mjs`, código 1 |
| R34 | V26: textos de `README.md`, `docs/index.md` (comparados con §4.2 y §4.4) y lectura de `docs/enforcement.md` | Los tres lo explican | README e índice iguales; la sección cubre los puntos de §4.8 |
| R35 | V18: `command` real de `Stop` del `settings.json` de `<S>`, sin handoff previo | Código 0, stdout vacío, archivo escrito | `rc=0 stdout=""`; archivo en la ruta de V4. V27: cumple (nota del leader en `history.md`) |
| R36 | V18, con un subagente y una tarea `shell` en `background_tasks`, archivo sin trackear y draft pendiente; V19 | Todos los datos; línea de promoción idéntica; corte a 5000 | Presentes; solo el subagente en «En curso»; línea idéntica. 6000: `[…]` y los últimos 5000; 4000: entero. Extra: con dos notas de vuelta, `vuelta 2/3, APPROVED`; con «Próximo paso» `_—_`, `sin dato` |
| R37 | V18: encabezado | Lo escribió el hook, fecha y hora, vale el repositorio | Presentes |
| R38 | V20: `Stop` tras un handoff de la skill (`git hash-object` antes y después); repetido con un commit citado que no es `HEAD` | Igual; después, reemplazado | `86301ba…` sin cambios; después, de `1846238…` a `d2c5862…`, el del hook. Ver «Desviaciones» |
| R39 | V21: rama `otra`; `CLAUDE_PROJECT_DIR=<T>`; repositorio con `--separate-git-dir` en la rama `30_prueba` | Nada escrito; con ruta que no sirve, código 1 | Rama `otra` y `<T>`: código 0, sin archivo. Ruta que no sirve: código 1, `[harness] Handoff: git no dio la carpeta .git común: …`, sin archivo |
| R40 | V22: stdin que no es JSON; directorio en la ruta del handoff | Código 1, stdout vacío, causa en stderr | Los dos: código 1, stdout vacío, una línea `[harness] Handoff: …` (la segunda, `EISDIR`) |
| R41 | V23: `HARNESS_HANDOFF_AUTO=0` | Código 0, ningún archivo | `rc=0`, sin archivo. Además, otro evento (`SubagentStop`): código 0, sin archivo |
| R42 | V17: primer párrafo de «Handoff automático» | El mensaje final queda en el handoff; nombrar lo que se necesita | Igual |

## Desviaciones de la verificación

- **V20, segunda parte.** `design.md` pide repetir «tras un commit nuevo en `<S>`». El guard
  bloqueó ese `git commit` (`[harness] Bloqueado: solo el leader puede hacer commits (agente
  actual: \`implementer\`).`) y no se rodeó. Se probó la misma condición (el commit citado no es
  `HEAD`) cambiando en el handoff de la skill el hash citado por `1111111`. El reviewer tendrá el
  mismo bloqueo. El caso con un commit real se ve en V27: al hacer el leader un commit, el hook
  del turno siguiente reemplaza el handoff de la skill.
- **V21, `CLAUDE_PROJECT_DIR=<T>`.** El `command` de `settings.json` usa esa variable para hallar
  el script, así que ese caso y el de la ruta que no sirve ejecutaron el `handoff.mjs` de `<S>`
  directamente con `node`.
- **Falso positivo del guard.** Tras `cd <S>` (fuera del repositorio), un `> nota-sin-trackear.txt`
  con ruta relativa se bloqueó por `agent_write_paths`: la resuelve contra la raíz del proyecto.
  El archivo se creó con `Write` y su ruta absoluta.

## Desviaciones del diseño

- **Vuelta 2/3.** `design.md` §2 no lista `docs/architecture.md`, `docs/installation.md` ni
  `docs/verification.md`. Se cambiaron por el pedido del reviewer (los dos primeros) y por su
  observación (el tercero). Ninguno es de enforcement.

## Sin probar

- El comportamiento del leader ante una ausencia anunciada (R22-R25): solo se comprobó el texto.
- La línea de `merge-command` en el hook (con un merge en curso): no hay V para ella y armar el
  merge exige commits.

V27 (el hook dentro de Claude Code) y la invocación real de `/handoff` por el humano ya están
registradas en `history.md`.

## Para el leader

1. Commit del cierre.
2. Preguntar al humano por el push y el PR.
3. `origin/main` (PR #56) también cambia `docs/enforcement.md`. En el cierre no se comprobó el
   estado de la sincronización ni se hizo merge o rebase.
