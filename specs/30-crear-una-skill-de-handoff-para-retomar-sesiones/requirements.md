# Requirements — 30-crear-una-skill-de-handoff-para-retomar-sesiones

> **Ámbito: harness** (`scope` de `feature.json`). La evidencia de cada `R<n>` es una
> comprobación reproducible (`design.md` §6), no un test.
>
> **Términos.**
>
> - **La skill:** `.claude/skills/handoff/SKILL.md`. La ejecuta el leader en la sesión
>   principal, cuando el humano la invoca con `/handoff <name>` o en un handoff automático.
> - **Handoff automático:** el que hace el leader sin que el humano invoque la skill, cuando
>   avisa que va a estar ausente (sección G).
> - **El hook de handoff:** `.claude/hooks/handoff.mjs`. Escribe el mismo archivo al final
>   de cada turno, sin usar el modelo (sección H).
> - **`<name>`:** el identificador de la feature (`docs/specs.md`, «Convenciones de
>   nombres»), igual a su carpeta `specs/<name>/`.
> - **Repo principal:** la carpeta que contiene el directorio `.git` común a todos los
>   worktrees. **`<repo>`:** el nombre de esa carpeta. **Carpeta madre:** la carpeta que
>   contiene al repo principal.
> - **El handoff:** el archivo de R5. Las secciones A a C tratan del que escribe la skill;
>   la H, del que escribe el hook.
>
> **Números retirados.** R26-R31 describían un aviso que despertaba al leader a los 55
> minutos. Se quitaron antes de aprobar el spec (`design.md` §7) y sus números no se
> reutilizan.

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`, resumido) | Requirements |
|---|-----------------------------------|--------------|
| C1 | Skill en `.claude/skills/`, invocada por nombre, con un parámetro `<name>` | R1, R2, R3 |
| C2 | Escribe `handoff_<repo>_<name>.md` en la carpeta madre del repo principal, igual desde cualquier worktree | R4, R5, R6, R7, R35 |
| C3 | Corto y con el contenido pedido | R8, R9, R10, R11, R12 |
| C4 | Remite a `history.md` y a los informes en lugar de copiarlos | R13 |
| C5 | No modifica archivos dentro del repo | R14 |
| C6 | `README.md` explica cómo generar el handoff y cómo retomar | R15, R16, R17 |
| — | Coherencia con el harness (`docs/conventions.md`, archivos base de `init`) | R18, R19, R20, R21, R32, R33, R34 |
| — | Handoff por ausencia del humano (pedido de cambio sobre Q4, 2026-12-29) | R22, R23, R24, R25 |
| — | Handoff listo antes de que venza la caché y en cada devolución del control (pedidos de cambio sobre Q4 y Q6, 2026-12-29) | R35-R42 |

## A — Invocación (C1)

## R1
El sistema DEBE tener la skill `.claude/skills/handoff/SKILL.md`, con `name: handoff` y
`argument-hint: <name>` en su front matter.

## R2
El front matter de la skill DEBE tener `disable-model-invocation: true`, de modo que
ningún agente la cargue por iniciativa propia: aparte del humano, solo la ejecuta el
leader en el caso de R22.

## R3
SI el parámetro falta, no tiene la forma de un `<name>` o no existe
`specs/<name>/feature.json` en el worktree actual ENTONCES la skill DEBE terminar sin
escribir ningún archivo y pedir al humano un `<name>` válido.

## B — Destino (C2)

## R4
La skill DEBE obtener el repo principal de la salida de
`git rev-parse --path-format=absolute --git-common-dir`.

## R5
CUANDO la skill se ejecuta con un `<name>` válido, la skill DEBE escribir el handoff
en `<carpeta madre>/handoff_<repo>_<name>.md`, reemplazándolo entero si ya existe.

## R6
CUANDO la skill se invoca con el mismo `<name>` desde el repo principal o desde
cualquiera de sus worktrees, la ruta del handoff DEBE ser la misma.

## R7
SI la salida del comando de R4 no es una única ruta absoluta terminada en `/.git`
ENTONCES la skill DEBE terminar sin escribir ningún archivo y mostrar esa salida al
humano.

## C — Contenido del handoff de la skill (C3, C4)

## R8
El handoff DEBE contener: la rama y su worktree, la feature con su `status` y su vuelta
implementer ↔ reviewer, el último paso hecho con su commit, el próximo paso, las acciones
pendientes del humano, las decisiones pendientes y los archivos a leer primero.

## R9
DONDE hay acciones pendientes del humano, el handoff DEBE incluir el comando exacto de
cada una que tenga comando, copiado de su fuente (`scripts/draft_flow.mjs` para la
promoción de un draft) y no redactado por el leader.

## R10
SI no hay acciones pendientes del humano o no hay decisiones pendientes ENTONCES el
handoff DEBE decir `Ninguna.` en esa sección, sin omitirla.

## R11
SI el worktree tiene cambios sin commitear ENTONCES el handoff DEBE nombrar sus rutas
junto al último paso.

## R12
La skill DEBE fijar como extensión orientativa del handoff un máximo de 300 palabras y
40 líneas, sin contar los comandos.

## R13
El handoff DEBE remitir por su ruta a `specs/<name>/history.md` y a los informes
`process_<agente>.md` que hagan falta para retomar, sin copiar su contenido.

## D — Sin efectos en el repo (C5)

## R14
La skill y el hook de handoff NO DEBEN crear, modificar ni borrar archivos dentro del repo
principal ni de sus worktrees, ni hacer commits.

## E — Documentación (C6)

## R15
`README.md` DEBE explicar cómo generar el handoff: el comando `/handoff <name>`, el
nombre del archivo y dónde queda.

## R16
`README.md` DEBE explicar cómo retomar en una sesión nueva: en qué carpeta abrirla y qué
pedirle al leader.

## R17
`README.md` DEBE decir que, si el handoff difiere del repositorio, vale el repositorio, y
que el handoff no sustituye ninguna aprobación del humano.

## F — Coherencia con el harness

## R18
El árbol de la sección «Estructura» de `README.md` y el mapa de `AGENTS.md` DEBEN
mencionar `.claude/skills/` con `/handoff`.

## R19
`docs/index.md` DEBE tener la entrada `/handoff` en «Comandos y skills del leader», con
un enlace a la skill.

## R20
SI falta `.claude/skills/handoff/SKILL.md` ENTONCES `init` DEBE imprimir `[FAIL]` y
terminar con código 1, como con los demás archivos base del harness.

## R21
CUANDO se ejecuta `./init.sh` con la feature completa, el sistema DEBE terminar con
código 0.

## G — Ausencia del humano

## R22
`.claude/agents/leader.md` DEBE ordenar al leader hacer el handoff sin que el humano lo
invoque en un único caso, la ausencia anunciada por el humano, siguiendo los pasos de
`.claude/skills/handoff/SKILL.md` con la feature de la rama actual como `<name>`.

## R23
CUANDO el humano dice que va a estar ausente, el leader DEBE registrarlo como intervención
`aclaración` y hacer el handoff al terminar el último agente: después del commit de ese
agente, cuando no puede seguir sin una decisión o una acción del humano.

## R24
SI el humano dice que va a estar ausente y no hay ningún agente en curso ni por lanzar
ENTONCES el leader DEBE hacer el handoff en ese mismo turno.

## R25
MIENTRAS el humano está ausente, el leader NO DEBE saltarse ninguna aprobación ni
confirmación del humano: la ausencia no autoriza nada.

## H — Handoff en cada turno, sin usar el modelo

## R32
`.claude/settings.json` DEBE registrar el hook de handoff en `Stop`, sin quitar los hooks
actuales, y permitir sin confirmación la lectura y la escritura de archivos
`handoff_*_*.md` y los comandos de solo lectura de `scripts/` que usa la skill.

## R33
SI falta `.claude/hooks/handoff.mjs` ENTONCES `init` DEBE imprimir `[FAIL]` y terminar con
código 1.

## R34
`README.md` DEBE explicar el handoff que escribe el hook, el handoff por ausencia y sus
límites; `docs/enforcement.md`, el hook de handoff; y `docs/index.md` DEBE tener su
entrada.

## R35
CUANDO el leader termina un turno en la rama de una feature, el hook de handoff DEBE
escribir el handoff de esa feature en la ruta de R5, sin llamar al modelo.

## R36
El handoff del hook DEBE contener: la rama y su worktree, la feature con su `status` y su
última vuelta, el último commit, los cambios sin commitear, los subagentes en curso, el
próximo paso anotado en `history.md`, el comando de promoción si hay un draft pendiente,
los archivos a leer primero y el último mensaje del leader.

## R37
El handoff del hook DEBE decir en su encabezado que lo escribió el hook, la fecha y la
hora, y que, si difiere del repositorio, vale el repositorio.

## R38
SI el handoff existente lo escribió la skill y el commit que cita sigue siendo el último
de la rama ENTONCES el hook de handoff NO DEBE reemplazarlo.

## R39
SI la rama no es de una feature o la carpeta madre no se puede calcular (R7) ENTONCES el
hook de handoff NO DEBE escribir ningún archivo.

## R40
SI el hook de handoff encuentra un error ENTONCES DEBE terminar con un código distinto de
2 y sin escribir en stdout, de modo que no bloquee el fin del turno.

## R41
DONDE la variable de entorno `HARNESS_HANDOFF_AUTO` vale `0`, el hook de handoff NO DEBE
escribir ningún archivo.

## R42
`.claude/agents/leader.md` DEBE decirle al leader que el mensaje final de cada turno queda
copiado en el handoff y que nombre en él lo que necesita del humano.

## Requisitos reemplazados

Esta feature no reemplaza requisitos de features anteriores.
