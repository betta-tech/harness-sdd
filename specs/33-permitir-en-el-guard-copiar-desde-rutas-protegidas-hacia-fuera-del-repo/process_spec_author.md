# Spec author — feature 33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo

**Resultado:** spec_ready

## Archivos escritos

Me relanzaron por el pedido de cambio del humano del 2026-12-28 (`history.md`,
«Intervenciones del humano»): ejemplos o modelos de comandos que los agentes puedan
tomar. Se suma a la vuelta 2 (cambios 2, 3 y 4 del reviewer), que aún no está
implementada. Las preguntas Q8-Q10 de esa revisión siguen pendientes y van abajo sin
cambios.

**¿Lo contemplaba ya el spec?** No del todo. `docs/enforcement.md` tenía ejemplos
sueltos en la prosa («Así `cp -r scripts harness.json /fuera/` se permite…») y los
rodeos de algunos falsos positivos en «Limitaciones conocidas». Faltaban tres cosas:

- una lista que el agente pueda tomar, con la forma bloqueada **y** su alternativa
  permitida, en `Bash` y `PowerShell`;
- el resultado del guard en cada ejemplo;
- un vínculo con alguna verificación: los ejemplos usan `/fuera/` y no son casos del
  humo ni del corpus.

**Qué añado** (detalle en `design.md` §12):

| Pieza | Dónde | R |
|-------|-------|---|
| «Catálogo de copias hacia fuera del repositorio», con tres tablas. Formas permitidas (E1-E16). Formas bloqueadas con su motivo y su alternativa permitida (E17-E37), entre ellas todos los falsos positivos de copia de R19 y formas comunes como `scripts/*.mjs`, `"$(mktemp -d)"`, `-r` al final o `-rt`. Bloqueos correctos, que no se rodean (E38-E44) | `docs/enforcement.md`, subsección `####` entre «Destino real de escritura vs. texto citado» y «Qué escribe cada agente», más una frase de remisión en «Copias con `cp`» y en «Copias con `Copy-Item`». Se edita en su sitio: `docs/` es protegida pero no de enforcement | R43-R46 |
| Sincronía en esta feature. Cada fila del catálogo es una fila del corpus, con el mismo agente, herramienta y comando, y el código «Nuevo» (`design.md` §5.4, «Correspondencia con el corpus»). El `implementer` y el reviewer ejecutan el humo de las 44 filas | `design.md` §5.4 y §6; `process_implementer.md` y `process_reviewer.md` | R48, R49 |
| Sincronía después. Cuando una feature cambia el guard, `harness_common.mjs`, `protected_paths`/`agent_write_paths` o el `PreToolUse`, el humo incluye el catálogo, y si una fila cambia de resultado, se actualiza en la misma feature | `docs/verification.md`, punto 3, párrafo «Catálogo de copias» | R47 |
| Viñeta en «Reglas duras» que remite al catálogo antes de copiar y dice qué hacer si el guard bloquea: usar la alternativa o reescribir con una forma permitida; nunca cambiar el destino ni armar rutas; no rodear un bloqueo de una forma permitida | `.claude/agents/spec_author.md`, `implementer.md` y `reviewer.md`, por el **draft** (son de enforcement) y en la misma promoción que el guard (T16) | R50, R51 |

**Mediciones del 2026-12-28.** Usé el `command` real del hook en dos raíces: una
raíz temporal con `git archive 14245ba` (guard de partida) y el repositorio (guard de
la vuelta 1). Los controles B1 y B36 dieron 2 en las dos. Filas nuevas del corpus:

- K42-K44 y B84: 0 con el guard de la vuelta 1. B84 (`cp scripts <dir>/s -r`) pasa a
  2 en la vuelta 2 por R39 y entra en §6.3.
- B85-B87: 2 en las dos raíces.

El corpus pasa de 144 a 151 casos. El arnés y la raíz temporal estaban en la carpeta
temporal de la sesión, y los borré.

Nota para el leader: `docs/enforcement.md` no es de enforcement (`ENFORCEMENT_PATHS`
no incluye `docs/`), así que va en su sitio. Las definiciones de agentes sí van por el
draft.

- `requirements.md`:
  - nota inicial;
  - tabla de cobertura;
  - glosario: «Catálogo» y los tres tipos de fila;
  - sección K nueva, con R43-R51.
- `design.md`:
  - nota inicial;
  - §2, con los agentes y la aclaración sobre `docs/`;
  - §5.3, con filas nuevas;
  - §5.4 (nuevo): el texto del catálogo, las remisiones, la correspondencia con el
    corpus y la tabla de falsos positivos de R19;
  - §5.5 (nuevo): el párrafo de `docs/verification.md`;
  - §5.6 (nuevo): las viñetas de los agentes;
  - §6: K42-K44, B84-B87 y §6.3;
  - §8.1, pasos 2b-5b;
  - §8.4: R3, R8, R34 y R39 ampliados, y R43-R51 nuevos;
  - §8.5: 151 casos;
  - §9: alternativas 13-17;
  - §12 (nuevo).
- `tasks.md`:
  - T17-T19 son nuevas;
  - T15, T16 y T7 se amplían (humo del catálogo, 151 casos, agentes pendientes en
    `check` y en la promoción);
  - el orden va en la nota inicial;
  - T1-T6, T9 y T10 conservan su número y su `[x]`.
- `history.md`: entrada nueva en la Bitácora. `feature.json` sigue en `spec_ready`.

## Requisitos reemplazados

- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R96 (solo los `cp`
  analizables con orígenes protegidos y un destino que el agente puede escribir).
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R12 (solo `Copy-Item`, `cp`,
  `copy` y `cpi` analizables cuya ruta protegida es solo el origen y cuyo destino el
  agente puede escribir).
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R67 (solo el valor de
  `-Path`/`-LiteralPath` de un `Copy-Item` o `cpi` con destino).

Sin cambios en esta revisión. Busqué en los `requirements.md` de las demás features
requisitos sobre el contenido de «Reglas duras» de los agentes y sobre el humo
(p. ej. la feature 24, R22, y la feature 3, R96 y R12). Añadir filas al humo y una
viñeta a los agentes no deja ninguno sin cumplir.

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q8 | Cambio 2. Para cerrar el hueco, un `cp` de `Bash` con una opción después de los archivos (`cp /fuera/h.json -t /fuera scripts`) se tratará como no analizable y se bloqueará por sus orígenes, aunque con el `cp` habitual (GNU) sea correcto. El guard no puede saber si ese `cp` reordena las opciones. ¿Aceptas ese falso positivo? | Sí. Basta con poner las opciones delante (`cp -t /fuera harness.json`), que se sigue permitiendo también con `POSIXLY_CORRECT`. No cambia ninguna fila del corpus de la vuelta 1. |
| Q9 | Cambio 3. Elegí no tocar el código. Un `cp` en un comando con una sustitución sin comillas que tiene espacios (`echo $(ls -l); cp harness.json /fuera/x`) seguirá bloqueándose por su origen. Se documenta como falso positivo aceptado y se ajustan el glosario, R3, R4 y R9 para que digan lo que hace el guard. ¿Lo aceptas, o prefieres corregirlo en el código, en esta feature o en un issue aparte? | Aceptarlo en esta feature, sin issue. Es fail-closed y se evita con comillas dobles (`"$(ls -l)"`) o con el `cp` en otra llamada. Corregirlo toca `bashAnalysis`, que comparten las dos comprobaciones del guard, y obliga a ampliar la verificación. |
| Q10 | Cambio 4. Fui un poco más allá de lo que pedía el reviewer, en dos puntos. (1) En `PowerShell`, con el nombre `cp` o `copy`, excluyo los cuatro parámetros de origen (`-Path`, `-LiteralPath`, `-PSPath`, `-LP`), no solo `-LP` y `-PSPath`. (2) Corrijo también la lista de escritura (R41), donde encontré el mismo hueco con `progress/` (B83). Así, `cp -Path harness.json -Destination /fuera/h.json` se bloquea y la feature 3 R67 deja de reemplazarse en `cp` y `copy`. ¿Lo aceptas? | Sí. `Copy-Item` con los mismos parámetros sigue permitido (K21), igual que la forma posicional `cp harness.json /fuera/h.json` (K20). Con esto, la regla no depende de cómo se llamen las rutas protegidas ni de la carpeta actual. |
| Q11 | Ejemplos de comandos: lugar. El catálogo va en `docs/enforcement.md`, que se edita en su sitio. Además, una viñeta en las definiciones del `spec_author`, el `implementer` y el `reviewer` manda usarlo antes de copiar. Esas definiciones son de enforcement: van por el draft y las promueves tú en la misma línea que el guard (T16). No la pongo en el `leader` (coordina y no prueba copias) ni en el `merger` (su `Bash` está limitado). ¿Lo aceptas? | Sí. La viñeta solo nombra la subsección, así que no se desincroniza. Es lo que hace que el agente elija la forma antes de intentar la copia. Si prefieres no tocar los agentes, se quitan R50, R51 y T19, y el catálogo queda solo en `docs/enforcement.md`. |
| Q12 | Ejemplos de comandos: cuándo se verifican. Cada fila del catálogo es un caso del humo del hook. Propongo exigirlo solo cuando una feature cambia el guard, `scripts/harness_common.mjs`, `protected_paths`/`agent_write_paths` o el `PreToolUse`: son los únicos cambios que pueden alterar un resultado, y los mismos que ya exigen la prueba con agentes reales. ¿O prefieres que el humo incluya el catálogo siempre? | Solo con esos cambios. Siempre sumaría 44 casos a features que no pueden cambiar ningún resultado. |
| Q13 | Ejemplos de comandos: mensaje de bloqueo. Que el mensaje `[harness] Bloqueado:` de una copia remita al catálogo llevaría al agente a él justo cuando lo necesita. Pero cambia los mensajes, que esta feature no toca (`design.md` §10) y que el humo y el corpus comparan, y obliga a detectar «una copia» también cuando no es analizable. ¿Lo quieres? | No en esta feature. Si lo quieres, un issue aparte: «Remitir al catálogo de copias en el mensaje de bloqueo del guard», con dos criterios: un bloqueo cuyo comando contiene `cp` o `Copy-Item`/`cp`/`copy`/`cpi` añade una línea con la subsección del catálogo, y el humo comprueba esa línea. |

## Motivo del bloqueo (si aplica)

No aplica.
