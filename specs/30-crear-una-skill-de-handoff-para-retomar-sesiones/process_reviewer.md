# Review — feature 30-crear-una-skill-de-handoff-para-retomar-sesiones

**Veredicto:** CHANGES_REQUESTED
**Vuelta:** 1/3

La skill, el hook y los textos cumplen todos los requirements y no encontré fallos de
funcionamiento. Rechazo por dos documentos que la feature deja incompletos (checkpoint C3 y
«Cambios requeridos»). Son dos ediciones de documentación, sin draft ni promoción.

## Trazabilidad requirements ↔ evidencia
### Feature `harness` (comprobaciones reproducibles)

Las repetí en mis propias carpetas: `<S>` = raíz creada con `draft_flow.mjs stage`, en la rama de
la feature; `<wt>` = un worktree de `<S>` en otra carpeta; `<T>` = la carpeta madre de `<S>`. El
hook se ejecutó con el `command` real de `Stop` leído de `<S>/.claude/settings.json`. La
«simulación» sigue los pasos de `SKILL.md` con un script propio: no es una invocación real.
R26-R31 están retirados.

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | V1: front matter de `SKILL.md`; `diff` del archivo con `design.md` §3 | `name: handoff`, `argument-hint: <name>`; sin diferencias | Igual | [x] |
| R2 | V1 | `disable-model-invocation: true` | Presente | [x] |
| R3 | V2: validación del paso 1 con parámetro vacío, `../x` y `1-no-existe`; lectura del paso 1 | Los tres no válidos; no escribe y pide un `<name>` | Los tres no válidos; el paso 1 lo ordena | [x] |
| R4 | V3: `git rev-parse --path-format=absolute --git-common-dir` en `<S>` y `<wt>` | La misma ruta | `<T>/principal/.git` en los dos | [x] |
| R5 | V4: simulación desde `<S>` y después desde `<wt>` | Un solo handoff, reemplazado | Uno en `<T>`; la segunda lo reemplazó | [x] |
| R6 | V3 y V4; `ls` de `<T>` y `<T>/otra` | Mismo lugar; nada en `<T>/otra` | `<T>/otra` solo tiene `wt` | [x] |
| R7 | V5: el comando en `<T>`, que no es un repositorio; lectura del paso 2 | git falla; no escribir y mostrar la salida | Código 128; el paso 2 lo ordena | [x] |
| R8 | V6: lectura del handoff simulado | Todos los datos | Presentes | [x] |
| R9 | V7: simulación con un draft pendiente en `<S>` | La línea de `command`, idéntica | Idéntica | [x] |
| R10 | V6: simulación sin acciones ni decisiones | `Ninguna.` en las dos secciones | En las dos | [x] |
| R11 | V8: archivo sin trackear en `<S>` | «Sin commitear» lo nombra | Lo nombra | [x] |
| R12 | V9: extensión sin comandos; lectura de `SKILL.md:78` | Hasta 40 líneas y 300 palabras, declarado | 26 líneas y 90 palabras; declarado | [x] |
| R13 | V10: lectura del handoff y del paso 4 | Rutas, sin copiar | Cita `history.md` y `process_implementer.md` | [x] |
| R14 | V11: estado y `HEAD` de `<S>` y `<wt>` antes y después de la simulación y del hook; `git status` del repositorio tras la ejecución real | Sin diferencias | Sin diferencias; repositorio limpio | [x] |
| R15 | V12: `diff` de `README.md:53-80` con `design.md` §4.2 | Comando, nombre y lugar | Igual | [x] |
| R16 | V12 | Carpeta y frase para retomar | Igual | [x] |
| R17 | V12 | Vale el repositorio; no sustituye aprobaciones | Igual | [x] |
| R18 | V13: `grep -n "skills/" README.md AGENTS.md` | Árbol y mapa | `README.md:132`, `AGENTS.md:46` | [x] |
| R19 | V14: `grep -n "/handoff" docs/index.md` | Entrada en «Comandos y skills del leader» | Línea 133, con enlace | [x] |
| R20 | V15: `init` en `<S>` sin `SKILL.md` | `[FAIL]` que lo nombra, código 1 | `Falta archivo base: .claude/skills/handoff/SKILL.md`, código 1 | [x] |
| R21 | V16: `init` en `<S>`; `./init.sh` en el repositorio, ya promovido | Código 0 | 0 en los dos | [x] |
| R22 | V17: `diff` de la sección de `leader.md` con `design.md` §4.5 | La ausencia como único caso | Igual | [x] |
| R23 | V17 | Registro `aclaración` y momento del handoff | Igual | [x] |
| R24 | V17 | Sin agentes, en el mismo turno | Igual | [x] |
| R25 | V17 | La ausencia no autoriza nada | Igual | [x] |
| R32 | V24: `git diff origin/main...HEAD -- .claude/settings.json` | Solo lo de `design.md` §4.7 | El hook y los 6 permisos; ningún hook quitado | [x] |
| R33 | V25: `init` en `<S>` sin `handoff.mjs` | `[FAIL]` que lo nombra, código 1 | `Falta archivo base: .claude/hooks/handoff.mjs`, código 1 | [x] |
| R34 | V26: `diff` de `README.md` y `docs/index.md` con §4.2 y §4.4; lectura de `docs/enforcement.md:461-498` | Los tres lo explican | Iguales; la sección cubre §4.8 | [x] |
| R35 | V18, sin handoff previo; archivo real de la carpeta madre (ver «Sin probar») | Código 0, stdout vacío, archivo en la ruta de R5 | Así en `<S>`; el real existe | [x] |
| R36 | V18 con un subagente y una tarea `shell`, un archivo sin trackear y un draft pendiente; V19 | Todos los datos; corte a 5000 | Presentes; la tarea `shell` no sale; promoción idéntica; 6000 cortado con `[…]`, 4000 entero; con dos notas, `vuelta 2/3, APPROVED`; sin `history.md`, `sin dato` | [x] |
| R37 | V18: encabezado | Hook, fecha y hora, vale el repositorio | Presentes | [x] |
| R38 | V20: `Stop` tras la simulación (`git hash-object`); repetido con un commit citado que no es `HEAD` | Igual; después, reemplazado | Igual; reemplazado | [x] |
| R39 | V21: rama `otra`; carpeta sin repositorio; repositorio con `--separate-git-dir` | Nada escrito; en el tercero, código 1 | 0, 0 y 1; ningún archivo | [x] |
| R40 | V22: stdin que no es JSON; directorio en la ruta del handoff | Código 1, stdout vacío, causa en stderr | Los dos así (el segundo, `EISDIR`) | [x] |
| R41 | V23: `HARNESS_HANDOFF_AUTO=0` | Código 0, ningún archivo | Así; con `SubagentStop`, también | [x] |
| R42 | V17: primer párrafo de «Handoff automático» | El mensaje queda en el handoff; nombrar lo que se necesita | Igual | [x] |

## Sin probar

- **V27, el hook dentro de Claude Code.** Hay evidencia favorable, pero el leader la tiene que
  confirmar y anotar en `history.md`: existe
  `G:/proyectos/github/handoff_harness-sdd_30-crear-una-skill-de-handoff-para-retomar-sesiones.md`,
  de las 13:15:18 (10 segundos después del commit `4ac3e05`), con la marca del hook, el mensaje
  final del leader y `reviewer (Revisar la feature 30)` en «En curso». Yo solo vi el archivo, no
  el evento que lo escribió.
- **La invocación real de `/handoff`,** a cargo del humano. Tampoco se probó que los permisos
  `Read(//**/handoff_*_*.md)` y `Edit(//**/handoff_*_*.md)` eviten la confirmación en Windows:
  conviene mirarlo en esa misma prueba.
- **El comportamiento del leader ante una ausencia anunciada** (R22-R25): solo se comprobó el texto.
- **El hook con un merge en curso** (`merge-command`): solo leí el código. Armarlo exige commits.
- **V20 con un commit nuevo real:** se probó la condición equivalente, cambiando el hash citado.

## Tasks completas
- T1-T10: [x]
- T11: [ ] justificada: es del cierre, tras `APPROVED` (`process_implementer.md`, «Resultado»).

## Draft y `./init.sh`

- `node scripts/draft_flow.mjs check 30-crear-una-skill-de-handoff-para-retomar-sesiones`: código 0,
  sin cambios pendientes. Con `cmp`, los cinco destinos son iguales a su draft.
- `./init.sh`: código 0, `Entorno listo`. Solo los `[WARN]` de los comandos `tbd`.
- La promoción está registrada en `history.md` («Ya está promovido»). No hay «Acciones humanas».
- Salidas del `[FAIL]`: no aplica. `audit` es `tbd`, no hay líneas de vulnerabilidad y el diff no
  toca `harness.json` ni los listados de pendientes.
- Tests y forma de la cobertura: no aplica. No hay tests ni cambios de cobertura.

## Checkpoints
- C1: [x]
- C2: [x] una feature `in_progress` en la rama; solo su carpeta y las rutas de su spec; worktree limpio.
- C3: [ ]
  - [ ] Solo existen los componentes previstos en `docs/architecture.md`: faltan
    `.claude/hooks/handoff.mjs` y `.claude/skills/` (cambio 1).
  - [x] Sin manifiesto en la raíz.
  - [x] Sin trazas de depuración ni TODO.
- C4: [x]
- C5: [x]
- C6: [x]
- C7: [x]

## Cambios requeridos

1. **`docs/architecture.md`, tabla «Componentes» (líneas 10-20).** Añadir el hook
   `.claude/hooks/handoff.mjs` y la skill `.claude/skills/handoff/SKILL.md` con su responsabilidad.
   La fila «Enforcement» nombra los hooks uno a uno y el nuevo no está en ninguna. Mejor una fila
   propia que esa, porque el hook no impone nada (`docs/enforcement.md`, «Hook de handoff
   `handoff.mjs`»). Las features 6, 7, 9, 11 y 12 añadieron ahí sus componentes nuevos.
2. **`docs/installation.md`, «Versión de Node.js» (líneas 21-28).** Añadir
   `.claude/hooks/handoff.mjs` a los lugares que comprueban la versión. El texto dice que son
   «todos los lugares que la piden» y nombra `guard.mjs` y `protocol.mjs`; `handoff.mjs:189-190`
   también tiene el 26 escrito. Sin esto, quien suba la mínima se lo salta.

`design.md` §2 no lista ninguno de los dos archivos: el implementer lo anota como desviación en su
informe. Al no ser de enforcement, no hace falta otra promoción.

## Observaciones (no bloquean)

- **«Próximo paso» desactualizado.** El handoff real dice «Implementación (`implementer`, vuelta
  1/3)» con la implementación terminada, porque el hook copia `history.md` y ahí sigue ese texto.
  El leader debería actualizarlo tras cada agente.
- **`docs/verification.md:520-521`** nombra `guard.mjs` y `protocol.mjs` como los hooks sin tests
  automáticos. Se puede añadir `handoff.mjs` en la misma edición.
- **`origin/main` (PR #56)** no está sincronizado y también cambia `docs/enforcement.md`.
  `git merge-tree` entre `HEAD` y `origin/main` no da conflictos; el merge pasa igual por su revisión.
