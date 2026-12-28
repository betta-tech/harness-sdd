# Spec author — feature 33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo

**Resultado:** spec_ready

## Archivos escritos

Relanzamiento por el pedido de cambio del humano del 2026-12-28 (`history.md`,
«Intervenciones del humano»). Incorpora los cambios 2, 3 y 4 de `process_reviewer.md`
(vuelta 1/3). El cambio 1 (prueba con agentes reales) es del leader y sigue en T7, sin
cambios.

**Decisión por cambio** (detalle en `design.md` §11):

| Cambio | Salida elegida | Motivo |
|--------|----------------|--------|
| 2. `POSIXLY_CORRECT` y `cp` sin permutación | Se corrige endureciendo el análisis (R39): un `cp` con una opción después del primer argumento posicional deja de ser analizable y se cuentan todos sus argumentos. | Es un hueco real: con X02 el `implementer` escribiría `.claude/hooks/guard.mjs`. La regla mira la posición de las opciones y no la variable, que el guard no puede ver si viene del entorno. Ninguna fila del corpus de la vuelta 1 cambia: B6 sigue en 2. |
| 3. Falso positivo de las sustituciones sin comillas | La salida más barata: el guard no cambia. El glosario («Análisis degradado») y R9 describen lo que ya hace el guard, R3 y R4 se limitan a un comando cuyo análisis no está degradado, y el falso positivo se documenta (R19). | Es fail-closed y se evita con un rodeo simple: comillas dobles o el `cp` en otra llamada. Corregir el código toca `bashAnalysis`, que comparte la lista de escritura (`design.md` §9, alternativa 10). |
| 4. `-LP` y `-PSPath` con el `cp` nativo de `pwsh` | Se corrige endureciendo el análisis. Con `cp` o `copy`, todo el grupo origen (`-Path`, `-LiteralPath`, `-PSPath`, `-LP`) hace la copia no analizable (R40) y vuelve a contar en la lista de escritura (R41; R31 se acota). R19 y `design.md` §3.5.2 corrigen la afirmación falsa. | Es un hueco real (X08). Al medirlo encontré lo mismo en la lista de escritura: con el guard de la vuelta 1, el `spec_author` puede ejecutar `cp <dir>/x -LP progress/x.md` (B83: 2 en el guard de partida, 0 en el de la vuelta 1), y el corpus no tenía esa fila. Excluir todo el grupo hace que la regla no dependa del contenido de `protected_paths`. |

**Mediciones del 2026-12-28.** Usé el `command` real del hook en dos raíces: una raíz
temporal con `git archive 14245ba` (guard de partida) y el repositorio (guard promovido
en la vuelta 1). Los controles B1 y B36 dieron 2 en las dos. Repetí también el
comportamiento del `cp` nativo (GNU coreutils 8.32): con `POSIXLY_CORRECT=1`, `-t` deja
de tomarse como opción y el destino es el último operando, y con `-PSPath` y `-LP` el
`cp` nativo copia al último operando (`-PSPath` no lo había comprobado el reviewer). Los
arneses estaban en la carpeta temporal de la sesión, fuera del repositorio, y los borré.

- `specs/33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo/requirements.md`:
  - Requisitos nuevos R39-R42. R42 compara el guard de la vuelta 1 con el draft nuevo:
    las únicas diferencias deben ser las filas de `design.md` §6.3, todas de 0 a 2.
  - Glosario: actualizadas las definiciones de «`cp` analizable», «Análisis
    degradado» y «Copia analizable de PowerShell».
  - R3 y R4: «en un comando cuyo análisis no está degradado».
  - R12 y R29: «análisis PowerShell no degradado». Solo lo aclara, por coherencia con
    R35.
  - R6, R7, R8 y R9: ejemplos nuevos.
  - R14: el humo pasa a 11 filas.
  - R16 y R38: documentan R39-R41.
  - R19: añade los falsos positivos nuevos y la corrección del supuesto de `cp` y
    `copy`.
  - R31: acotado.
  - La tabla de cobertura y la nota inicial recogen la vuelta 2.
- `specs/33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo/design.md`:
  - §3.2: regla de posición, con su evidencia.
  - §3.3: qué textos degradan, con mediciones.
  - §3.5.2: grupo origen con `cp`/`copy` y el «Supuesto» corregido, con una tabla del
    `cp` nativo.
  - §3.6: excepción de `cp`/`copy`.
  - §4.
  - §5.1: textos finales.
  - §5.2: dos filas nuevas.
  - §5.3 (nuevo): qué pasajes cambian sobre lo que ya escribió el `implementer`.
  - §6: K35-K41 y B68-B83 (144 casos); §6.3 (nuevo) con las filas de 0 a 2.
  - §7: riesgo del `cp` nativo corregido y tres falsos positivos aceptados.
  - §8.1: pasos de la vuelta 2.
  - §8.2: guard de partida fijado en `14245ba`.
  - §8.4.
  - §8.5 (nuevo): comparación con la vuelta 1.
  - §9: alternativas 9-12.
  - §11 (nuevo): decisiones.
- `specs/33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo/tasks.md`:
  - T11-T16 son nuevas y van entre T6 y T7:
    - T11 y T12: documentación.
    - T13: draft de `Bash`.
    - T14: draft de `PowerShell`.
    - T15: verificación en `stage` y comparación con la vuelta 1.
    - T16: nueva promoción del humano y commit del leader.
  - T1-T6, T9 y T10 conservan su número y su `[x]`. T7 y T8 no cambian.
- `history.md`: entrada nueva en la Bitácora. `feature.json` sigue en `spec_ready`.

## Requisitos reemplazados

- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R96 (solo los `cp`
  analizables con orígenes protegidos y un destino que el agente puede escribir).
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R12 (solo `Copy-Item`, `cp`,
  `copy` y `cpi` analizables cuya ruta protegida es solo el origen y cuyo destino el
  agente puede escribir).
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R67 (solo el valor de
  `-Path`/`-LiteralPath` de un `Copy-Item` o `cpi` con destino). **Se acota en la
  vuelta 2:** antes incluía también `cp` y `copy`; con R41 en esos dos nombres R67
  sigue vigente.

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q8 | Cambio 2. Para cerrar el hueco, un `cp` de `Bash` con una opción después de los archivos (`cp /fuera/h.json -t /fuera scripts`) se tratará como no analizable y se bloqueará por sus orígenes, aunque con el `cp` habitual (GNU) sea correcto. El guard no puede saber si ese `cp` reordena las opciones. ¿Aceptas ese falso positivo? | Sí. Basta con poner las opciones delante (`cp -t /fuera harness.json`), que se sigue permitiendo también con `POSIXLY_CORRECT`. No cambia ninguna fila del corpus de la vuelta 1. |
| Q9 | Cambio 3. Elegí no tocar el código. Un `cp` en un comando con una sustitución sin comillas que tiene espacios (`echo $(ls -l); cp harness.json /fuera/x`) seguirá bloqueándose por su origen. Se documenta como falso positivo aceptado y se ajustan el glosario, R3, R4 y R9 para que digan lo que hace el guard. ¿Lo aceptas, o prefieres corregirlo en el código, en esta feature o en un issue aparte? | Aceptarlo en esta feature, sin issue. Es fail-closed y se evita con comillas dobles (`"$(ls -l)"`) o con el `cp` en otra llamada. Corregirlo toca `bashAnalysis`, que comparten las dos comprobaciones del guard, y obliga a ampliar la verificación. |
| Q10 | Cambio 4. Fui un poco más allá de lo que pedía el reviewer, en dos puntos. (1) En `PowerShell`, con el nombre `cp` o `copy`, excluyo los cuatro parámetros de origen (`-Path`, `-LiteralPath`, `-PSPath`, `-LP`), no solo `-LP` y `-PSPath`. (2) Corrijo también la lista de escritura (R41), donde encontré el mismo hueco con `progress/` (B83). Así, `cp -Path harness.json -Destination /fuera/h.json` se bloquea y la feature 3 R67 deja de reemplazarse en `cp` y `copy`. ¿Lo aceptas? | Sí. `Copy-Item` con los mismos parámetros sigue permitido (K21), igual que la forma posicional `cp harness.json /fuera/h.json` (K20). Con esto, la regla no depende de cómo se llamen las rutas protegidas ni de la carpeta actual. |

## Motivo del bloqueo (si aplica)

No aplica.
