# Protocolo de trabajo entre agentes

> Fuente única del flujo del harness. `leader`, `spec_author`, `implementer`,
> `reviewer` y `merger` siguen los diagramas y las reglas de este documento. Los
> demás documentos remiten aquí en lugar de repetir el flujo. Las instrucciones de
> cada agente están en `.claude/agents/`; lo que se impone con hooks, en
> `docs/enforcement.md`.

## Diagrama de estados

Estados de una feature (`status` de `specs/<name>/feature.json`) y, dentro de
`in_progress`, los subestados del ciclo. Cada transición indica quién la provoca y,
si aplica, el commit del leader.

```mermaid
stateDiagram-v2
    [*] --> pending: alta · leader
    pending --> spec_ready: spec_author spec_ready · commit
    pending --> blocked: spec_author blocked · commit
    spec_ready --> spec_ready: humano pide cambios · spec_author · commit
    spec_ready --> in_progress: humano aprueba · leader · commit (Harness-Vueltas)
    state in_progress {
        [*] --> implementando: leader lanza implementer, vuelta 1 de la serie
        implementando --> revisando: implementer done sin draft pendiente · commit
        implementando --> promoviendo: implementer done con draft pendiente · commit
        promoviendo --> revisando: el humano promueve, check 0 · commit (humano)
        promoviendo --> implementando: el humano rechaza o check distinto de 0 · leader relanza
        implementando --> accion_humana: implementer human_action · commit
        accion_humana --> implementando: humano ejecuta el script · commit
        revisando --> implementando: reviewer CHANGES_REQUESTED en la vuelta 1 o 2 · commit
        revisando --> cerrando: reviewer APPROVED · commit
        cerrando --> [*]
    }
    in_progress --> done: implementer cierra la sesión · commit
    in_progress --> spec_ready: humano pide cambios al spec o remediación incorporada · leader · commit
    in_progress --> blocked: reviewer CHANGES_REQUESTED en la vuelta 3 · commit · leader pone blocked · commit
    blocked --> in_progress: humano autoriza otra serie · leader · commit (Harness-Vueltas)
    in_progress --> blocked: implementer blocked o humano · commit
    blocked --> pending: humano decide · leader · commit
    blocked --> spec_ready: humano pide cambios al spec o remediación incorporada · leader · commit
    blocked --> in_progress: humano reanuda sin serie nueva · leader · commit
    done --> [*]: leader hace push y PR con confirmación del humano
```

| T | Desde → hacia | Quién y cuándo |
|---|---------------|----------------|
| T1 | `[*]` → `pending` | Alta: el leader (`/import-issue` o a mano) |
| T2 | `pending` → `spec_ready` | `spec_author` (`spec_ready`) · commit |
| T3 | `pending` → `blocked` | `spec_author` (`blocked`) · commit |
| T4 | `spec_ready` → `spec_ready` | El humano pide cambios · `spec_author` · commit |
| T5 | `spec_ready` → `in_progress` | El humano aprueba · leader · commit con trailer de reinicio |
| T6 | `[*]` → `implementando` | El leader lanza al `implementer`, vuelta 1 de la serie |
| T7 | `implementando` → `revisando` | `implementer` (`done`) sin draft pendiente · commit |
| T8 | `implementando` → `accion_humana` | `implementer` (`human_action`) · commit |
| T9 | `accion_humana` → `implementando` | El humano ejecuta el script · commit (`Agente: humano`) |
| T10 | `revisando` → `implementando` | `reviewer` `CHANGES_REQUESTED`, vuelta 1 o 2 · commit |
| T11 | `in_progress` (desde `revisando`) → `blocked` | `reviewer` `CHANGES_REQUESTED` en la vuelta 3 · commit del reviewer · el leader pone `blocked` · commit |
| T12 | `blocked` → `in_progress` | El humano autoriza otra serie · leader · commit con trailer de reinicio |
| T13 | `revisando` → `cerrando` | `reviewer` `APPROVED` · commit |
| T14 | `in_progress` → `done` | El `implementer` cierra la sesión · commit (`Closes #<issue>`) |
| T15 | `in_progress` → `blocked` | `implementer` (`blocked`) o decisión del humano · commit |
| T16 | `blocked` → `pending` / `spec_ready` / `in_progress` | El humano decide · leader · commit sin trailer (la serie continúa). A `spec_ready` también la provoca el leader al incorporar una remediación («Remediación de vulnerabilidades») |
| T17 | `done` → `[*]` | Push y PR, solo con confirmación del humano |
| T18 | `in_progress` → `spec_ready` | El humano pide cambios al spec, o el leader incorpora una remediación · leader · commit sin trailer |
| T19 | `implementando` → `promoviendo` | `implementer` (`done`) con draft pendiente · commit |
| T20 | `promoviendo` → `revisando` | El humano promueve el draft, `check` sale con 0 · commit (`Agente: humano`) |
| T21 | `promoviendo` → `implementando` | El humano rechaza la promoción o `check` no sale con 0 · el leader relanza al `implementer` |

T11 parte del subestado `revisando`; el diagrama la dibuja desde el estado
compuesto `in_progress`. T18 sale de cualquier subestado.

El subestado `promoviendo` solo existe cuando la feature cambia archivos de
enforcement (`docs/enforcement.md`, «Draft de enforcement»).

El flujo se detiene y espera al humano en `spec_ready`, en `promoviendo` y en los
puntos de escalado: `blocked`, `human_action`, la promoción o la neutralización de un
merge, un merge detenido o abortado, una respuesta o
un informe no válido, cambios que no son de ningún agente y las confirmaciones de
push y PR.

## Merge de origin/main

El merge se hace con `/sync-main`. El detalle está en `.claude/agents/leader.md`,
«Sincronizar con main».

```mermaid
stateDiagram-v2
    [*] --> limpio: leader ejecuta /sync-main con worktree limpio y sin merge
    limpio --> [*]: Already up to date
    limpio --> [*]: draft de la feature con pendientes · leader informa al humano
    limpio --> fusionando: leader git merge --no-ff --no-commit origin/main
    fusionando --> neutralizando: conflicto en un archivo de enforcement
    neutralizando --> resolviendo: leader (o humano) git checkout --ours · leader merge-prune 0 · merger
    neutralizando --> detenido: merge-prune distinto de 0
    fusionando --> resolviendo: conflictos solo fuera de enforcement · leader merge-prune 0 · merger
    fusionando --> verificando: sin conflictos · leader merge-prune 0 · ./init.sh
    fusionando --> detenido: merge-prune distinto de 0
    resolviendo --> verificando: merger resolved sin enforcement en conflicto
    resolviendo --> promoviendo: merger resolved con enforcement en conflicto · leader merge-command
    promoviendo --> verificando: humano ejecuta la línea, merge-check 0 · leader ./init.sh
    promoviendo --> resolviendo: merge-command distinto de 0 · merger
    promoviendo --> detenido: humano rechaza, merge-check distinto de 0 o merge-command falla tras relanzar
    resolviendo --> abortado: merger escalate
    resolviendo --> corrigiendo: merger out_of_scope · implementer en modo merge
    corrigiendo --> verificando: implementer done
    corrigiendo --> detenido: implementer blocked
    verificando --> revisando: init verde · reviewer en modo merge
    verificando --> resolviendo: init rojo la primera vez, tras el merger
    verificando --> corrigiendo: init rojo la primera vez, si el merger no puede actuar
    verificando --> detenido: init rojo dos veces seguidas
    revisando --> resolviendo: CHANGES_REQUESTED en la ronda 1 o 2, con conflictos
    revisando --> corrigiendo: CHANGES_REQUESTED en la ronda 1 o 2, sin conflictos
    revisando --> detenido: CHANGES_REQUESTED en la ronda 3 o NEEDS_HUMAN
    revisando --> abortado: ESCALATE
    revisando --> commit: APPROVED · leader crea el commit del merge
    commit --> [*]
```

| M | Desde → hacia | Cuándo |
|---|---------------|--------|
| M1 | `[*]` → `limpio` | `/sync-main`: worktree limpio y sin merge en curso |
| M2 | `limpio` → `[*]` | `Already up to date.` |
| M3 | `limpio` → `fusionando` | El leader ejecuta `git merge --no-ff --no-commit origin/main` |
| M4 | `fusionando` → `neutralizando` | Conflicto en algún archivo de enforcement: el leader lo neutraliza |
| M5 | `fusionando` → `resolviendo` | Conflictos solo fuera de enforcement: el leader ejecuta `merge-prune` (0) y lanza al `merger` |
| M6 | `fusionando` → `verificando` | Sin conflictos: el leader ejecuta `merge-prune` (0) y `./init.sh` |
| M7 | `resolviendo` → `verificando` | `merger` `resolved` sin archivos de enforcement en conflicto |
| M8 | `resolviendo` → `abortado` | `merger` `escalate` |
| M9 | `resolviendo` → `corrigiendo` | `merger` `out_of_scope`: `implementer` en modo merge |
| M10 | `corrigiendo` → `verificando` | `implementer` `done` |
| M11 | `corrigiendo` → `detenido` | `implementer` `blocked` |
| M12 | `verificando` → `revisando` | `./init.sh` verde: `reviewer` en modo merge |
| M13 | `verificando` → `resolviendo` / `corrigiendo` | `./init.sh` rojo por primera vez |
| M14 | `verificando` → `detenido` | `./init.sh` rojo dos veces seguidas |
| M15 | `revisando` → `resolviendo` / `corrigiendo` | `CHANGES_REQUESTED` en la ronda 1 o 2 |
| M16 | `revisando` → `detenido` / `abortado` | `CHANGES_REQUESTED` en la ronda 3 o `NEEDS_HUMAN` (detenido) / `ESCALATE` (abortado) |
| M17 | `revisando` → `commit` | `APPROVED`: el leader crea el commit del merge |
| M18 | `neutralizando` → `resolviendo` | El leader neutraliza (o el humano, si el guard no puede), ejecuta `merge-prune` (0) y lanza al `merger` |
| M19 | `resolviendo` → `promoviendo` | `merger` `resolved` con archivos de enforcement en conflicto: el leader ejecuta `merge-command` |
| M20 | `promoviendo` → `verificando` | El humano ejecuta la línea y `merge-check` sale con 0: el leader ejecuta `./init.sh` |
| M21 | `promoviendo` → `resolviendo` | `merge-command` sale con un código distinto de 0 (la primera vez): `merger` |
| M22 | `promoviendo` → `detenido` | El humano rechaza la línea, `merge-check` no sale con 0 o `merge-command` vuelve a fallar tras relanzar al merger |
| M23 | `limpio` → `[*]` | `check <name>` no sale con 0: el leader informa al humano sin `git merge` |
| M24 | `fusionando` → `detenido` | `merge-prune` no sale con 0 (draft sin promover, draft no válido o fallo de git): el leader consulta al humano sin abortar |
| M25 | `neutralizando` → `detenido` | Ídem, tras la neutralización |

- `neutralizando`: el leader devuelve los archivos de enforcement en conflicto al
  lado propio (`git checkout --ours -- <rutas>`) antes del `merger`; espera al
  humano solo si el guard no puede ejecutar la neutralización.
- `promoviendo` (merge): espera siempre al humano, que ejecuta la línea de
  promoción del merge; no tiene commit propio: los archivos promovidos entran en
  el commit del merge.
- `detenido`: merge en curso sin commit; el leader consulta al humano.
- `abortado`: `git merge --abort` y entrada en la Bitácora; solo desde `resolviendo`
  (`merger` `escalate`) y desde `revisando` (`ESCALATE`).

## Requisitos reemplazados

Una feature declara en la sección `## Requisitos reemplazados` de su
`requirements.md` los `R<n>` de otras features que deja de cumplir (formato en
`docs/specs.md`, «Requisitos reemplazados»). Así el merge distingue un cambio ya
aprobado de una contradicción inesperada.

| Quién | Qué hace |
|-------|----------|
| `spec_author` | Completa la sección al redactar o modificar `requirements.md` (también en relanzamientos por pedido de cambio y por remediación) y la repite en `process_spec_author.md` |
| humano | Aprueba los reemplazos al aprobar el spec en la puerta: el leader le transmite la sección del informe junto con las preguntas abiertas |
| `reviewer` (modo merge) | Consulta la sección antes de emitir `NEEDS_HUMAN` por un `R<n>` que no se cumple y antes de escalar por una contradicción con un `requirements.md` |
| `merger` | La consulta antes de terminar con `escalate` por una resolución que contradice un `R<n>` |

Solo cuentan los reemplazos de una feature con spec aprobado (`in_progress` o
`done`) en el árbol fusionado (o, para el merger, en cualquiera de los dos lados).

**Efecto de un `R<n>` que no se cumple:**

| El `R<n>` | `reviewer` (modo merge) | `merger` |
|-----------|-------------------------|----------|
| Figura en la sección de una feature con spec aprobado | Fila con `reemplazado por <feature> <R<m>>`; sin `NEEDS_HUMAN` ni `ESCALATE` por él | Resuelve, sin `escalate`; cita en la justificación la feature y la fila |
| No figura | `NEEDS_HUMAN` | No aplica la resolución, registra el `R<n>` y termina con `escalate` |

**Filas parciales.** Cuando la fila acota la parte reemplazada («(solo …)»), lo que
dispone la tabla anterior se aplica solo a esa parte del `R<n>`; el resto sigue
vigente.

## Puntos de control

| Momento | Qué se comprueba | Quién lo impone | Si falla |
|---------|------------------|-----------------|----------|
| Lanzar un agente del flujo | Ningún otro agente del flujo en curso en la sesión (registro de agentes en curso) | Hook de protocolo, `PreToolUse` `Agent` | Bloqueo (código 2); el leader espera el aviso de fin y commitea |
| Lanzar un agente | Worktree limpio (salvo explorers con cambios solo de explorers o del agente del flujo en curso, o merge en curso) | Hook de protocolo, `PreToolUse` `Agent` | Bloqueo (código 2); el leader commitea y reintenta |
| Lanzar un implementer | Menos de 3 vueltas `CHANGES_REQUESTED` en la serie de cada feature `in_progress` | Hook de protocolo, `PreToolUse` `Agent` | Bloqueo; el leader pasa la feature a `blocked` (si aún no lo hizo) y consulta al humano |
| Terminar un subagente | Solo quedan cambios de su lista de escritura | Hook de protocolo, `SubagentStop` | El subagente sigue y limpia o anota; a la segunda, aviso al humano |
| Terminar el turno del leader | Worktree limpio en una rama de feature, sin merge ni agente del flujo en curso | Hook de protocolo, `Stop` | El leader sigue y commitea; a la segunda, aviso al humano |
| Promoción del draft | `node scripts/draft_flow.mjs check <name>` sale con 0 y `./init.sh` en verde | Instrucción del leader y el reviewer | No se commitean los destinos y se consulta al humano |
| Promoción en un merge | `node scripts/draft_flow.mjs merge-check <name>` sale con 0 y `./init.sh` en verde | Instrucción del leader y el reviewer; respaldo: pre-commit | El merge queda `detenido` y se consulta al humano |
| Commit | Rutas protegidas con exactamente una feature `in_progress`/`done`; cambios de `specs/<name>/` solo en su rama (regla de rama); merge revisado; con archivos de enforcement en conflicto: fila en `process_merger.md`, draft fuera del índice y sin marcadores; en todo merge: el draft de la feature sin pendientes respecto del índice | Pre-commit (`harness_gate.mjs --staged`) | Commit rechazado |
| Commit tras un agente | Formato del mensaje, solo rutas del agente | Instrucción (`leader.md`) | El reviewer lo detecta en el historial |
| Intervención del humano | Registrada en la Sesión actual antes de actuar | Instrucción (`leader.md`) | — |
| Vuelta | Nota `vuelta <k>/3` y `**Vuelta:**` en el informe del reviewer | Instrucción + hook (límite) | Ver «Lanzar un implementer» |
| Vuelta 3 con `CHANGES_REQUESTED` | La feature pasa a `blocked` y el leader no relanza | Instrucción (`leader.md`); respaldo: hook al lanzar el implementer | Ver «Lanzar un implementer» |
| Reanudar una feature agotada | Intervención del humano registrada y trailer de reinicio en el mismo commit que pone `in_progress` | Instrucción (`leader.md`); respaldo: hook (sin trailer, bloquea) | Bloqueo al lanzar el implementer |
| Commit con rutas protegidas y la feature en `blocked` | La feature debe estar en `in_progress`/`done` | Pre-commit (`harness_gate.mjs --staged`) | Commit rechazado |
| Push y PR | Confirmación del humano | `permissions.ask` + instrucción | Claude Code pide confirmación |
| PR | Feature `done` con `process_reviewer.md` `APPROVED`; merges revisados; la rama del PR es la de su única carpeta de `specs/` (regla de rama) | CI (`--range ... --branch`) | CI roja |
| `init` con solo líneas de vulnerabilidad sin excepción en sus `[FAIL]` | Se inicia la remediación | Instrucción (`leader.md`); respaldo: `init` en la CI | CI roja |
| `./init.sh` de arranque con líneas de excepción por retirar | Se inicia la remediación | Instrucción (`leader.md`) | Son `[WARN]`: la fila sigue en el listado y `init` la vuelve a avisar |
| Spec con un `R<n>` de registrar una excepción | La intervención `decisión` del humano está registrada antes de pasar a `in_progress` | Instrucción (`leader.md`) | La feature sigue en `spec_ready` |

## Informes y respuestas

Los agentes se comunican **solo por sus informes**.

| Agente | Modo | Informe | Línea de resultado | Valores |
|--------|------|---------|--------------------|---------|
| `spec_author` | — | `specs/<name>/process_spec_author.md` (siempre) | `**Resultado:**` | `spec_ready`, `blocked` |
| `implementer` | normal | `specs/<name>/process_implementer.md` | `**Resultado:**` | `done`, `blocked`, `human_action` |
| `implementer` | merge | `specs/<name>/process_implementer_merge.md` | `**Resultado:**` | `done`, `blocked` |
| `reviewer` | normal | `specs/<name>/process_reviewer.md` | `**Veredicto:**` (+ `**Vuelta:** <k>/3`) | `APPROVED`, `CHANGES_REQUESTED` |
| `reviewer` | merge | `specs/<name>/process_reviewer_merge.md` | `**Veredicto:**` | `APPROVED`, `CHANGES_REQUESTED`, `ESCALATE`, `NEEDS_HUMAN` |
| `merger` | merge | `specs/<name>/process_merger.md` | `**Resultado:**` | `resolved`, `escalate`, `out_of_scope` |
| explorer | — | `specs/<name>/process_explorer_<tema>.md` o, sin feature, `progress/explore/<tema>.md` | `**Resultado:**` | `done` |

- La línea de resultado va justo después del título y lleva un solo valor.
- La respuesta por consola de un subagente es **exactamente una línea con la ruta
  de su informe**, relativa a la raíz. Sin estado y sin contenido.
- El leader toma el resultado solo del informe y decide por su línea de resultado.
  Si la respuesta no es la ruta de un informe existente o falta una línea de
  resultado válida, no sigue: lo anota en la Sesión actual y consulta al humano.

## Commits

Solo el leader commitea.

### Cuándo

| Situación | Commit del leader | `Agente:` |
|-----------|-------------------|-----------|
| Termina un subagente (sin merge en curso) | Cambios del agente + nota de fin de agente | el agente |
| Cambios propios (notas, `status`, decisiones) antes de lanzar un agente o de terminar el turno | Sus rutas | `leader` |
| Aprobación del spec (T5) | `status` `in_progress` + intervención + trailer de reinicio | `leader` |
| Límite de 3 vueltas (T11), tras el commit del reviewer | `status` `blocked` + nota «límite de 3 vueltas» | `leader` |
| Reanudar una feature `blocked` (T12, T16) | `status` decidido + intervención; trailer de reinicio solo si el humano autoriza otra serie | `leader` |
| Pedido de cambios al spec con la feature en `in_progress` (T18) | `status` `spec_ready` + intervención, sin trailer | `leader` |
| Remediación incorporada a la feature en curso (T16, T18) | Criterios de remediación + notas + `status` `spec_ready` si estaba en `in_progress` o `blocked`, sin trailer | `leader` |
| Comenzar el desarrollo de una feature `pending` | `specs/<name>/` en su rama, antes del `spec_author` | `leader` |
| El humano ejecutó un script de acción humana con `--apply` | Efectos del script + `history.md` | `humano` |
| El humano promovió el draft | Destinos promovidos + `history.md` | `humano` |
| Cambios de un agente interrumpido que el humano decide conservar | Esos cambios + nota | `<agente> (interrumpido)` |
| Explorers en paralelo | Uno por explorer que termina, con su informe | el explorer |
| **Merge en curso** | **Ninguno por agente**: el único commit es el del merge, tras `**Veredicto:** APPROVED` | — |

La nota de fin de agente va en «Sesión actual» > «Notas»: la de la vuelta para el
reviewer; para los demás,
`- <AAAA-MM-DD> — leader: terminó <agente> — <ruta del informe>`; ninguna si el
agente cerró la sesión.

### Qué entra en el índice

Rutas explícitas (`git add -- <rutas>`, nunca `git add -A` ni `git add .`): los
cambios del worktree que están en la lista de escritura del agente que terminó y
las rutas del propio leader. Si hay cambios fuera de ambas, no se commitean: se
anotan en la Sesión actual y se consulta al humano.

### Formato del mensaje

```text
<tipo>(<name>): <resumen de los cambios>

Agente: <agente>
Informe: <ruta del informe>
Vuelta: <k>/3
Closes #<issue>
```

| Agente | `<tipo>` | Líneas del cuerpo |
|--------|----------|-------------------|
| `spec_author` | `spec` | `Agente`, `Informe` |
| `implementer` | `feat` | `Agente`, `Informe`, `Vuelta` (la ejecución de cierre no lleva `Vuelta`) |
| `reviewer` | `review` | `Agente`, `Informe`, `Vuelta` |
| explorer | `explore` | `Agente`, `Informe` |
| `leader` | `chore` | `Agente` (+ trailer de reinicio al aprobar el spec o autorizar otra serie) |
| `humano` | `chore` | `Agente` |

El commit que deja la feature en `done` incluye `Closes #<issue>` si la feature
tiene `issue`.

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

## Worktree limpio

**Cambios del worktree:** lo que lista
`git status --porcelain=v1 -z --untracked-files=all --no-renames` (modificadas,
añadidas, borradas y sin trackear; los ignorados por git no cuentan), excepto
`.claude/settings.local.json`. **Limpio:** sin cambios.

Lo impone el hook `.claude/hooks/protocol.mjs` (`docs/enforcement.md`):

| Evento | Exige | Excepciones |
|--------|-------|-------------|
| Lanzar un agente (`PreToolUse` `Agent`/`Task`) | Worktree limpio | Merge en curso; un explorer cuando todos los cambios son de explorers o del agente del flujo en curso |
| Terminar un subagente (`SubagentStop`) | Solo quedan cambios de su lista de escritura | Merge en curso |
| Terminar el turno del leader (`Stop`) | Worktree limpio | Merge en curso; ramas que no son de feature; un agente del flujo en curso |

Al terminar un subagente el worktree contiene sus cambios: el leader los commitea
y, antes de lanzar otro agente, el worktree vuelve a estar limpio. El leader lanza
`spec_author`, `implementer`, `reviewer` y `merger` de uno en uno y en primer
plano; solo los explorers van en paralelo (sección siguiente).

## Un agente del flujo a la vez

- **Agente del flujo:** un tipo de subagente con clave propia en
  `agent_write_paths` de `harness.json` (la clave `"*"` no cuenta): `spec_author`,
  `implementer`, `reviewer`, `merger` y `leader`. Sin `agent_write_paths`, todo tipo
  es agente del flujo (fail-closed).
- **Explorer:** un tipo de subagente que no es agente del flujo (usa la lista
  `"*"`; p. ej. `general-purpose` o `Explore`).
- **Regla:** como mucho **un agente del flujo en curso por sesión**. El hook de
  protocolo bloquea (código 2) el lanzamiento de un agente del flujo mientras otro
  de la misma sesión sigue en curso, con un mensaje que explica el motivo. Los
  explorers se lanzan en paralelo entre sí y mientras corre un agente del flujo, y
  no se registran.
- **Registro de agentes en curso:** archivo bajo el directorio git del worktree
  (`harness/agentes_en_curso.json`); no lo ve `git status`. Una entrada nace
  **pendiente** al permitir el lanzamiento, pasa a **iniciada** con el
  `SubagentStart` y se borra con el `SubagentStop`. Una pendiente sin
  `SubagentStart` caduca a los 120 segundos; las iniciadas no caducan. Cada entrada
  lleva la sesión que la lanzó y solo cuenta para ella. El detalle (formato,
  bloqueo y poda) está en `docs/enforcement.md`, «Registro de agentes en curso».
- **Ante el bloqueo**, el leader espera el aviso de fin del agente en curso, hace
  su commit («Tras cada agente» en `.claude/agents/leader.md`) y reintenta. Si el
  bloqueo nombra un agente que ya no está en curso (p. ej. el humano lo
  interrumpió), el humano ejecuta en su terminal, fuera de Claude Code y desde la
  raíz, el **comando de limpieza** `node .claude/hooks/protocol.mjs
  --limpiar-registro`; lo ejecuta solo el humano (con `CLAUDECODE` definida el
  script se niega).
- **Agente parado esperando:** el aviso de fin no es que el agente deje de
  responder. Un agente que lanza trabajo en segundo plano y para esperándolo dispara
  `SubagentStop`, y el hook le quita la entrada hasta que se reanuda (entonces
  `SubagentStart` la vuelve a crear): en esa ventana el hook no lo ve. El leader no
  lanza otro agente del flujo ni commitea hasta el aviso de fin real
  (`docs/enforcement.md`, «Limitaciones»).
- **Plan B:** si la herramienta `Agent` no ofrece `run_in_background`, rige
  `.claude/agents/leader.md`, «Plan B: Agent sin run_in_background»: como mucho un
  agente del flujo por mensaje y ni lanzar otro ni commitear hasta recibir el aviso
  de fin del que está en curso.

## Vueltas implementer ↔ reviewer

- **Vuelta:** una ejecución del `implementer` en modo normal seguida del veredicto
  del `reviewer` en modo normal sobre la misma feature.
- **Máximo 3 vueltas por serie.**
- **Serie:** las vueltas desde el commit más reciente con el **trailer de reinicio**
  de la feature, una línea exacta `Harness-Vueltas: reinicio <name>` en el mensaje
  (o desde el principio, si no lo hay). Solo lo llevan el commit que registra la
  aprobación del spec (T5) y el que registra la autorización de otra serie (T12).
- **No abren una vuelta nueva:** relanzar al implementer para continuar tras
  `human_action`, desde `promoviendo` (T21) o tras un `blocked` reanudado sin
  trailer, la ejecución de cierre tras `APPROVED` y cualquier ejecución en modo
  merge (sus rondas, como máximo 3, se cuentan aparte).
- **Registro:** `vuelta <k>/3` en los prompts del implementer y del reviewer;
  `**Vuelta:** <k>/3` en `process_reviewer.md`; nota
  `- <AAAA-MM-DD> — leader: vuelta <k>/3 — <veredicto> — specs/<name>/process_reviewer.md`
  en la Sesión actual; línea `Vuelta: <k>/3` en los commits.

### Límite

Con `CHANGES_REQUESTED` en la vuelta 1 o 2, el leader lanza al implementer en la
vuelta siguiente. Con `CHANGES_REQUESTED` en la vuelta 3, en este orden:

1. No relanza al implementer.
2. Commitea los cambios del reviewer con la nota de la vuelta 3.
3. Pone `"status": "blocked"` y añade la nota
   `- <AAAA-MM-DD> — leader: límite de 3 vueltas — blocked — specs/<name>/process_reviewer.md`.
4. Commitea esos dos cambios (`Agente: leader`).
5. Consulta al humano, que puede:
   - **Autorizar otra serie** (T12): intervención, `in_progress` y trailer de
     reinicio en un único commit; después, implementer con `vuelta 1/3`.
   - **Pedir cambios al spec:** `spec_ready` y `spec_author`; la nueva aprobación
     lleva el trailer y abre una serie nueva.
   - **Dejarla en `blocked`.**

### Reanudar y selección

Una feature `blocked` no se toma al pedir «la siguiente feature pendiente»; solo
se reanuda cuando el humano lo decide nombrándola. Según su decisión pasa a
`in_progress` (con trailer si autoriza otra serie; sin él la serie continúa y, si
estaba agotada, el hook bloquea al implementer), a `spec_ready` o a `pending`.
La única vez que el leader la mueve sin esa decisión es al incorporarle una
remediación, que la deja en `spec_ready` a la espera de la aprobación del humano
(«Remediación de vulnerabilidades»).

El hook bloquea el lanzamiento del implementer cuando una feature `in_progress`
acumula 3 vueltas `CHANGES_REQUESTED` en la serie y la última sigue así.

## Remediación de vulnerabilidades

Una **remediación** es el trabajo de corregir las vulnerabilidades altas o
críticas que no tienen excepción y de retirar las excepciones que ya no hacen
falta. No tiene estados propios: usa el diagrama de estados. Es trabajo sobre el
código del sistema, así que el leader no pregunta «¿harness o
app?» por ella: la feature de remediación se da de alta con `scope: "app"`
(`docs/specs.md`, «Scope de una feature»).
Los pasos del leader y los textos de los criterios están en
`.claude/agents/leader.md`, «Remediación de vulnerabilidades»; el formato del
informe de auditoría y del listado, en `docs/verification.md`.

`<d>` es una entrada de `dev_dirs`. Las líneas de `init` que la remediación mira:

| Nombre | Línea |
|--------|-------|
| Línea de vulnerabilidad sin excepción | `[FAIL]  <d>: vulnerabilidad <severity> sin excepción: <package>@<version> <id> (versión parcheada: <fixed_version>)` o la misma con `(sin versión parcheada)` |
| Línea de parche disponible | `[WARN]  <d>: ya salió una versión parcheada de una vulnerabilidad con excepción: …: subir la versión y quitar la excepción` |
| Línea de excepción sin vulnerabilidad | `[WARN]  <d>docs/pending-vulnerabilities.md: excepción sin vulnerabilidad en la auditoría: …: quitar la excepción` |

Las dos últimas son las **líneas de excepción por retirar**.

### Las dos salidas

Una vulnerabilidad alta o crítica sin excepción hace fallar `init` desde que se
descubre y en cada ejecución posterior. Solo hay dos salidas:

1. **Subir** el paquete a su **versión de destino**, que ya no la tiene.
2. **Anotarla** en `<d>docs/pending-vulnerabilities.md` a la espera del parche,
   solo si no hay versión que la resuelva y con la autorización del humano.

Nada más la saca del `[FAIL]`: ni dejar el comando `audit` en `tbd`, ni cambiar el
script de auditoría, ni quitar el proyecto de `dev_dirs`, ni anotar una
vulnerabilidad que ya tiene parche (`docs/verification.md`).

La **versión de destino** de un paquete es la primera versión sin
vulnerabilidades: la menor publicada, mayor que la instalada, que no está afectada
por la vulnerabilidad detectada ni por otra alta o crítica conocida. Si no existe,
es la menor versión publicada, mayor o igual que la instalada, en la que ninguna
alta o crítica que la afecta tiene versión parcheada (las que quedan son las
candidatas al listado).

### Detección

- **Un `./init.sh` del leader** (de arranque o cualquier otro, fuera de un merge en
  curso) cuyas líneas `[FAIL]` son todas líneas de vulnerabilidad sin excepción
  (sin contar la del resumen final, `[FAIL]  Entorno NO está listo. …`, que
  acompaña a cualquier fallo): el leader inicia la remediación sin esperar a que el
  humano la pida, e incluye las líneas de excepción por retirar de esa misma
  ejecución. Con cualquier otro `[FAIL]`, para y reporta.
- **El informe del `implementer`** con `**Resultado:** blocked` por líneas de
  vulnerabilidad sin excepción que no cubre ningún `R<n>` de remediación de su
  spec: el leader inicia la remediación.
- **Líneas de excepción por retirar con `init` en verde:** en el `./init.sh` de
  arranque, el leader inicia la remediación sin consultar antes al humano; en
  cualquier otro `./init.sh`, solo se las comunica y las anota en `### Notas` de la
  «Sesión actual», y el siguiente arranque la inicia.
- Durante un merge en curso no se inicia: rige `/sync-main`.
- La excepción vencida no inicia nada: el leader solo la comunica.

### Dónde va

La **feature en curso** es la feature cuya rama (`node scripts/branch_flow.mjs
name <name>`) es la rama actual y cuyo `status` es `pending`, `spec_ready`,
`in_progress` o `blocked`.

| Situación al iniciarla | Dónde | Rama |
|------------------------|-------|------|
| Hay feature en curso | Se **incorpora** a su spec | La actual: no se crea ni se cambia |
| No hay feature en curso | **Feature de remediación** nueva, `<yyyyMMddHHmm>-remediar-vulnerabilidades`, también si solo hay líneas de excepción por retirar | La suya, desde `origin/main` con `node scripts/branch_flow.mjs check` |

La remediación nunca abre una segunda feature en la rama de otra: es la excepción
a «una feature a la vez» (`docs/specs.md`).

**Incorporación a la feature en curso**, en este orden:

1. Si un subagente sigue en curso, el leader espera a que termine y hace su commit.
2. Añade los criterios de remediación al final de su `acceptance`, sin tocar los
   anteriores, y copia las líneas de `init` en `### Notas`.
3. Con la feature en `in_progress` (T18) o `blocked` (T16) la pasa a `spec_ready`;
   en `pending` o `spec_ready` no cambia el `status`.
4. Commitea esos cambios (`Agente: leader`), **sin** trailer de reinicio.
5. Lanza al `spec_author` sobre esa feature.
6. La nueva aprobación lleva el trailer de reinicio y abre una serie nueva de
   vueltas.

La incorporación no es una intervención del humano: se anota como nota del leader.

### Verificación del `spec_author`

Por cada criterio de remediación, el `spec_author` consulta en solo lectura los
datos del gestor de paquetes, fija la versión de destino en un `R<n>` y deja la
evidencia en `design.md`. Si en esa versión queda una vulnerabilidad sin versión
parcheada, redacta además el `R<n>` de registrarla en el listado y pregunta en su
informe por la autorización. Si no puede consultar los datos, termina `blocked`.
Los `R<n>` de remediación son del sistema aunque la feature tenga
`scope: "harness"`.

### Consulta al humano en la puerta

Con una pregunta de autorización, el leader le indica al humano que no hay versión
que resuelva la vulnerabilidad y le pregunta si autoriza registrarla hasta que
salga el parche. Si la autoriza, le pide el motivo, quién la aprueba y la fecha de
revisión, y registra una intervención `decisión` con los ocho datos de la fila.
Sin esa `decisión` la feature no pasa a `in_progress`. Si no la autoriza
(`rechazo`), `init` sigue fallando por esa vulnerabilidad y el leader pregunta cómo
seguir.

### Flujo

Una remediación sigue el flujo completo: `spec_author` → puerta de aprobación
humana → `implementer` (sube versiones o anota la fila, y ejecuta `./init.sh`) →
`reviewer` → `done`. Las vueltas, el draft y las acciones humanas no cambian.

### Ciclo de vida de una excepción

| Fase | Qué pasa |
|------|----------|
| Detección | `init` imprime una línea de vulnerabilidad sin excepción |
| Verificación | La remediación lleva el criterio de resolverla; el `spec_author` fija la versión de destino y, si en ella queda sin parche, pide registrarla y pregunta por la autorización |
| Alta autorizada | Con la `decisión` del humano registrada, el `implementer` añade la fila |
| Revisión continua | Cada ejecución de `init` la vuelve a evaluar: sin parche, no cuenta; con parche, línea de parche disponible; si ya no coincide, línea de excepción sin vulnerabilidad; con la revisión pasada, aviso de vencida (se sigue aplicando) |
| Disparo | El `./init.sh` de arranque con líneas de excepción por retirar inicia una remediación |
| Subida y retirada | El `implementer` sube a la versión de destino y borra la fila; el `reviewer` lo comprueba |

## Intervenciones del humano

Una intervención es una decisión, un pedido de cambio, una aprobación, un rechazo
o una aclaración del humano sobre la feature.

- El leader la registra **antes** de actuar o de transmitirla a un subagente, en la
  subsección `### Intervenciones del humano` de la «Sesión actual» de
  `specs/<name>/history.md`:

  ```markdown
  - <AAAA-MM-DD> — <tipo> — agente: <agente> — <resumen>
  ```

  `<tipo>` es `decisión`, `pedido de cambio`, `aprobación`, `rechazo` o
  `aclaración`; `<agente>` es el agente que la recibe.
- **Sin sesión abierta** (el campo `Agente` es `_—_`): el leader abre la sesión
  (`Agente`, `Inicio`) y la registra ahí, nunca directamente en la Bitácora.
- **Al cerrar la sesión**, la entrada de la Bitácora incluye
  `- **Intervenciones del humano:**` con cada línea copiada literalmente como
  sub-viñeta (o `ninguna`), y la «Sesión actual» vuelve a la plantilla.
- **Quién cierra:** el implementer al pasar la feature a `done`. El leader cuando
  el humano da por terminada la sesión, cuando la feature está en `blocked` y el
  humano decide no reanudarla en esta sesión, y al terminar el flujo de push y PR
  de una feature `done`. Mientras espera la decisión del humano sobre una feature
  `blocked`, la sesión sigue abierta.
