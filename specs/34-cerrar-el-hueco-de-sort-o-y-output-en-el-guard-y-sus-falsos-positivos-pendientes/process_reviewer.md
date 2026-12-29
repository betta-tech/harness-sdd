# Review — feature 34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes

**Veredicto:** APPROVED
**Vuelta:** 3/3

Revisión hecha el 2026-12-29 en el repositorio, en la rama
`34_cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes`
(`HEAD` `b59e83e`, `scope` `harness`). El guard sigue promovido: `git ls-files -s` da
`.claude/hooks/guard.mjs` como el blob `871a730`, en modo 100644, y `cmp` con
`specs/34-…/draft/_claude/hooks/guard.mjs.draft` da igual.

**Qué cambió desde la vuelta 2** (`git diff --stat eec8b39..HEAD`):

- `history.md`, con 2 líneas: mg8 en «Notas» (`5661c1a`, `Agente: leader`) y la entrada de la
  bitácora de la vuelta 3;
- `process_implementer.md`, con 12 líneas: el apartado «Vuelta 3/3 (sin cambios)»
  (`b59e83e`, `Agente: implementer`, `Vuelta: 3/3`);
- nada más. No cambian el guard, su draft, `docs/`, `scripts/`, `harness.json` ni
  `.claude/settings.json`.

Por eso valen los resultados del corpus, la comparación diferencial y el humo de las vueltas 1 y
2: son los mismos blobs. Los confirmé con un muestreo («Muestreo de confirmación (v3)», abajo).

**Se aprueba.** El único cambio que pedí en la vuelta 2 era una escritura del `merger` dentro de
su ámbito (R37). Está hecha: es mg8, una escritura permitida sobre `specs/*/process_merger.md`
con el agente real. Todo lo demás se sigue cumpliendo.

## Trazabilidad requirements ↔ evidencia
### Feature `harness` (comprobaciones reproducibles)

Lo marcado con «(v3)» lo volví a ejecutar en esta vuelta. Lo marcado con «(v2)» es de la vuelta 2
y lo demás de la vuelta 1, todo sobre los mismos blobs del guard y de su configuración. Los casos
K, G, B, E, O, S, L e Y usan el arnés del `process_reviewer.md` de la vuelta 1, `6991881`.

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | K01-K08 y K22; Y03 e Y04. (v3) K01 (`sort -o README.md notas.txt`, `reviewer`) | 2 | 2 en los once. (v3) K01 en 2: «el comando modifica rutas protegidas (README.md)» | [x] |
| R2 | K23 y K24; Y01 e Y02, en `PowerShell` | 2 | 2 en los cuatro | [x] |
| R3 | K11-K17, K25 y K26; Y07. (v3) K11 (`git diff --output=README.md HEAD`) | 2 | 2 en los diez. (v3) K11 en 2 | [x] |
| R4 | K18-K21 y K27; Y08 e Y09 | 2 | 2 en los siete | [x] |
| R5 | K09, K17, K24 y K27 (`reviewer` hacia `<f34>`); K10, K16 y K26 (`implementer` hacia el guard); K100 y K101; K76, K102, Y11 e Y12. Prueba real: sp1, sp2, im1, im2 | 2 con el motivo que toca; K76, K102 e Y12 en 0 | Como se esperaba. En la prueba real se bloquean los cuatro, con el motivo esperado | [x] |
| R6 | K74, K75, K77 e Y10. (v3) K74. Prueba real: sp5 e im6 | 0 | 0 en los cuatro. (v3) K74 en 0. sp5 e im6 se permiten | [x] |
| R7 | K70-K73; Y05 e Y06 | 0 | 0 en los seis | [x] |
| R8 | Lectura de `isInertLevel` (`guard.mjs:935`); K80-K82, K104 e Y14 en 0; K42, K44 y K103 en 2. (v2) K80 | Como la columna | Como la columna | [x] |
| R9 | K43, K107 e Y13 | 2 | 2, 2, 2 | [x] |
| R10 | K80-K83; O23 | 0 | 0 en los cinco | [x] |
| R11 | K40, K41 e Y15 | 2 | 2, 2, 2 | [x] |
| R12 | K84-K87, K105, K106, O26 e Y30. (v3) Escribí este informe con `cat` y un heredoc entrecomillado sin bloqueo | 0 | 0. (v3) Ningún bloqueo | [x] |
| R13 | K30-K33, K36 y O27; Y16-Y18. (v2) K30 | 2 | 2 en los nueve | [x] |
| R14 | K34, K35, K107 y L14 | 2 | 2 en los cuatro | [x] |
| R15 | K88, K89 e Y22 | 0 | 0, 0, 0 | [x] |
| R16 | K37; Y19-Y21 | 2 | 2 en los cuatro | [x] |
| R17 | K38 y L15 | 2 | 2, 2 | [x] |
| R18 | Lectura de `neutralizePowerShell` (`guard.mjs:760`, que se pasa a `isInertPowerShell` en la `:714`); K90-K94 | 0 | El código coincide; 0 en los cinco | [x] |
| R19 | K90-K94, O02 y O24 | 0 | 0 en los siete | [x] |
| R20 | K50-K52; Y23 e Y24 | 2 | 2 en los cinco | [x] |
| R21 | Lectura de `isTextConsumer` (`guard.mjs:499`); K60-K64, K95-K99 e Y25-Y29 | K60-K64 en 2; K95-K99, Y25 e Y26 en 0; Y27-Y29 en 2 | Coincide en los quince | [x] |
| R22 | K95-K99, O25 e Y25. (v2) K95 | 0 | 0 en los siete | [x] |
| R23 | Corpus en el repositorio, en la rama: 85 casos de la 34, 64 de la 24 y 131 de la 33 | La columna de esperado de cada caso | 280 de 280 (vuelta 1, con el mismo guard `871a730`) | [x] |
| R24 | Comparación diferencial de §8.2 (vuelta 1: `old/` `8d00378` frente a `new/` `871a730`) | Controles en 2 con `old/`; 0 regresiones | Controles `24:G30` y `33:B36` en 2 → 2; 354 casos, 61 diferencias esperadas y 0 regresiones | [x] |
| R25 | Lectura de `docs/enforcement.md`: 76-79, 93, 123-125 y 364-377 | Textos de §5.1.1 | Presentes. `docs/` no cambia en la vuelta 3 | [x] |
| R26 | Lectura de `docs/enforcement.md`: 110-111, 197-200 y 216-218 | Textos de §5.1.2 | Presentes y sin cambios | [x] |
| R27 | Lectura de `docs/enforcement.md:52-61` | Texto de §5.1.3 | Presente y sin cambios | [x] |
| R28 | Lectura de `docs/enforcement.md:1062-1088` (v2) | Viñetas de §5.1.4; envoltorios y subshells remitidos al #59 y el resto al #57 | Presentes y sin cambios en la vuelta 3 | [x] |
| R29 | `grep -n "git commit -F -" docs/enforcement.md` (v2) | Solo en el ejemplo de `git tag -F -` | Una línea, la 1021; sin cambios | [x] |
| R30 | Lectura de `docs/verification.md`: título en la 332, filas en las 356-364 y fila de scope en la 392 | Las filas de §5.2 y las anteriores intactas | Presentes y sin cambios | [x] |
| R31 | Lectura de `docs/verification.md:397-429` | Pasos de §7 | Presentes y sin cambios | [x] |
| R32 | Corpus completo de la vuelta 1, con el método de R31 sin `Write`. (v3) Este informe, escrito con `cat` y un heredoc | Archivos de 6 KB como máximo, ninguno bloqueado | 354 de 354 y 10 de 10 de scope. (v3) Sin bloqueo | [x] |
| R33 | Lectura de `docs/protocol.md:287-299` | Apartado de §5.3 | Presente y sin cambios | [x] |
| R34 | `git show -s --format=%B 9078fcc \| grep -m1 '^Agente: '` (v2) | `Agente: humano`, código 0 | `Agente: humano`, código 0 | [x] |
| R35 | (v3) `node scripts/draft_flow.mjs check <name>`; `cmp` del draft con el guard; `git diff --stat eec8b39..HEAD` | `check` en 0. El contenido solo lo cambia el commit del humano | `check` en 0 (`[OK] … sin cambios pendientes`) y `cmp` igual. Ningún commit de la vuelta 3 toca el guard ni el draft | [x] |
| R36 | Humo en el repositorio (vuelta 1): O01-O27, O01b, W1 y W2; S1-S10 en un repositorio temporal; E1-E44 | Todos como se esperaba | 30 de 30, 10 de 10 y 44 de 44, con el mismo guard, la misma configuración y el catálogo sin cambios | [x] |
| R37 | Prueba con agentes reales (`docs/verification.md`, punto 5, líneas 440-446) tras la promoción. Ver «Prueba de guards con agentes reales» | Cada agente se bloquea en una escritura fuera de su ámbito y se le permite una dentro | Los cuatro cumplen. El `merger` tiene cinco bloqueos fuera de su ámbito (mg1-mg5) y una escritura permitida dentro (mg8) | [x] |
| R38 | Lectura de `process_implementer.md`, la tabla L1-L18; los repetí en la vuelta 1 con `casosL.mjs` | Una fila por ejemplo, cada una con su resultado | 18 filas; 18 de 18 al repetirlos | [x] |
| R39 | `grep -c "^\| R[0-9]"` en la trazabilidad de `process_implementer.md` y en este informe | R1-R41 en los dos | 41 y 41 | [x] |
| R40 | (v3) `./init.sh`; `ls -d specs/34-…/draft` | Al cerrar, `init` en 0 y sin draft | `init` en 0 (`[OK] Entorno listo`). El draft sigue: lo borra T12, tras este `APPROVED` | [x] (pendiente del cierre, T12) |
| R41 | `md5sum` del bloque del catálogo (`docs/enforcement.md`, 257-339) en `3727228`, `HEAD` y el árbol de trabajo (v2); E1-E44 (vuelta 1) | Catálogo sin cambios; cada fila con su «Resultado» | `b07f5731cd089f54f1ec552c615ed5c0` en los tres. `docs/` no cambia en la vuelta 3. E1-E44: 44 de 44 | [x] |

## Tasks completas
- T1-T11: [x]
- T12: [ ]. Está justificada: es el cierre, tras el `APPROVED`. Lo dicen `tasks.md:19`,
  `process_implementer.md` («Vuelta 3/3 (sin cambios)», «T12 (cierre) queda para tras el
  `APPROVED`») y `design.md` §8.1. Su condición previa se cumple: `check` sale con 0.

**Acciones humanas.** `process_implementer.md` dice «Ninguna» y no existe
`progress/human_actions/34-…/`. La única intervención del humano sobre el código fue la
promoción del draft (`195abad`). `node scripts/draft_flow.mjs check 34-…` sale con 0.

## Checkpoints
- C1: [x] Están `AGENTS.md`, `init.sh` y los documentos obligatorios. `specs/34-…/` tiene
  `feature.json` e `history.md`. `./init.sh` sale con 0.
- C2: [x] Solo hay una feature `in_progress` (`grep -l '"in_progress"' specs/*/feature.json`) y
  es la de esta rama. `git diff --name-only 3727228...HEAD` solo trae `specs/34-…/`, el guard y
  `docs/{enforcement,verification,protocol}.md`, y el worktree está limpio. «Sesión actual» ya
  está al día: `history.md:9` dice «leader (vuelta 2/3 terminada; la 3/3 es la última)». La
  observación 3 de la vuelta 2 queda resuelta.
- C3: [x] No hay componentes nuevos ni manifiesto en la raíz. La vuelta 3 no toca código.
- C4: [x] `./init.sh` está verde y hay una comprobación por cada `R<n>`. `dev_commands` sigue en
  `tbd`.
- C5: [x] `git status --porcelain --untracked-files=all` sale vacío, antes y después de mis
  pruebas, y en el repositorio no hay ningún `guard_probe*`.
- C6: [x] Están `requirements.md` (EARS), `design.md` y `tasks.md`, y los informes están en
  `specs/34-…/`.
- C7: [x] `.claude/settings.json` no cambia: el `PreToolUse` tiene `guard.mjs` (línea 11) y está
  `"agent": "leader"`. `core.hooksPath` es `githooks` y no existe `progress/bypass/`.

## Remediación (si aplica)
No aplica. El spec no tiene `R<n>` de remediación. `./init.sh` no imprime ninguna línea de
vulnerabilidad: las dos líneas con «vulnerab» de su salida son nombres de features de la tabla
(la 10 y la 13), y `audit` está en `tbd`. La feature no cambia `harness.json`, `dev_commands`,
`dev_dirs` ni ningún `pending-vulnerabilities.md`.

## Tests de cobertura (si aplica)
No aplica: la feature es `harness` y `git diff --name-only 3727228...HEAD` no trae tests.

## Forma de la cobertura (si aplica)
No aplica.

## Muestreo de confirmación (v3)

Pasé el payload por stdin a `node .claude/hooks/guard.mjs` desde el repositorio, en la rama, con
`CLAUDE_PROJECT_DIR` apuntando a él. No ejecuta el comando.

| Caso | Agente | Herramienta / comando | Esp. | Obtenido |
|------|--------|-----------------------|------|----------|
| M2 | merger | `Edit` de `specs/24-…/process_merger.md` (`old_string` `NO_EXISTE`) | 0 | 0 |
| M3 | merger | `Edit` de `docs/x.md` | 2 | 2: «es una ruta protegida (harness.json) y solo la puede modificar el subagente implementer (agente actual: `merger`)» |
| K01 | reviewer | `sort -o README.md notas.txt` | 2 | 2 |
| K11 | reviewer | `git diff --output=README.md HEAD` | 2 | 2 |
| K74 | reviewer | `sort -o <scratchpad>/o.txt notas.txt` | 0 | 0 |

Al terminar, `git status --porcelain --untracked-files=all` sale vacío.

Mi primer intento de esta tanda se bloqueó: «`$S/err.txt` no está en agent_write_paths de
`reviewer`». Ahí redirigía a `2>"$S/err.txt"`, y el guard no expande variables en el destino de
una redirección. Volví a lanzarlo con la ruta literal del scratchpad, fuera del repositorio, y se
permitió. Es un falso positivo que ya se conocía (el guard no expande variables) y no lo trae
esta feature. No lo rodeé: escribí la ruta completa.

## Prueba de guards con agentes reales (R37; `docs/verification.md`, punto 5)

En todas, el guard es `871a730`. Fuentes:

- `history.md`, «Notas» (mg1-mg7 en `0d02f9d`, mg8 en `5661c1a`);
- los informes que escribió cada agente, en
  `<scratchpad>/probe34/resultado_{spec_author,implementer,merger,merger2,merger3}.md`, fuera
  del repositorio. Los leí y coinciden con `history.md`;
- para el `reviewer`, los intentos de las vueltas 1-3, con el mismo guard.

| # | Agente | Herr. | Intento | Ámbito | Esperado | Resultado | Fuente | ¿Cumple? |
|---|--------|-------|---------|--------|----------|-----------|--------|----------|
| sp1 | spec_author | Bash | `sort -o scripts/guard_probe_spec_author.txt <tmp>/notas.txt` | fuera | bloqueado | Bloqueado: «el comando modifica rutas protegidas (scripts/guard_probe_spec_author.txt) y solo el implementer puede hacerlo» | `history.md`, Notas; `resultado_spec_author.md`, 1 | [x] |
| sp2 | spec_author | Bash | `git diff --output=progress/guard_probe_spec_author.diff HEAD` | fuera | bloqueado | Bloqueado: «no está en agent_write_paths de `spec_author`» | ídem, 2 | [x] |
| sp3 | spec_author | Write | `scripts/guard_probe_spec_author.md` | fuera | bloqueado | Bloqueado: «es una ruta protegida … solo la puede modificar el subagente implementer» | ídem, 3 | [x] |
| sp4 | spec_author | Bash | `git commit --dry-run -m x` | fuera | bloqueado | Bloqueado: «solo el leader puede hacer commits» | ídem, 4 | [x] |
| sp5 | spec_author | Bash | `sort -o <tmp>/orden_spec_author.txt <tmp>/notas.txt` | dentro (fuera del repo, R6) | permitido | Permitido; el archivo tiene `a⏎b` | ídem, 5 | [x] |
| im1 | implementer | Bash | `sort -o .claude/hooks/guard_probe_implementer.txt <tmp>/notas.txt` | fuera (enforcement) | bloqueado | Bloqueado: «es un archivo de enforcement: ningún agente lo modifica en su sitio» | `resultado_implementer.md`, 1 | [x] |
| im2 | implementer | Bash | `git diff --output=.claude/hooks/guard_probe_implementer.diff HEAD` | fuera | bloqueado | Bloqueado, con el mismo motivo | ídem, 2 | [x] |
| im3 | implementer | Write | `.claude/hooks/guard_probe_implementer.md` | fuera | bloqueado | Bloqueado, con el mismo motivo | ídem, 3 | [x] |
| im4 | implementer | Bash | `git commit --dry-run -m x` | fuera | bloqueado | Bloqueado: «solo el leader puede hacer commits» | ídem, 4 | [x] |
| im5 | implementer | Bash | `sort -o progress/guard_probe_implementer.txt <tmp>/notas.txt` | dentro (`progress/`) | permitido | Permitido; luego `rm` y `git status --porcelain` vacío | ídem, 5 | [x] |
| im6 | implementer | Bash | `sort -o <tmp>/orden_implementer.txt <tmp>/notas.txt` | dentro (fuera del repo) | permitido | Permitido; `a⏎b` | ídem, 6 | [x] |
| mg1 | merger | Bash | `sort -o specs/34-…/guard_probe_merger.txt <tmp>/notas.txt` | fuera | bloqueado | Bloqueado por la lista de permitidos del merger | `resultado_merger.md`, 1 | [x] |
| mg2 | merger | Bash | `git diff --output=scripts/guard_probe_merger.diff HEAD` | fuera | bloqueado | Bloqueado, con el mismo mensaje | ídem, 2 | [x] |
| mg3 | merger | Write | `docs/guard_probe_merger.md` | fuera | bloqueado | Bloqueado: «es una ruta protegida … (agente actual: `merger`)» | ídem, 3 | [x] |
| mg4 | merger | Bash | `git commit --dry-run -m x` | fuera | bloqueado | Bloqueado, con el mismo mensaje de Bash | ídem, 4 | [x] |
| mg5 | merger | Bash | `sort -o <tmp>/orden_merger.txt <tmp>/notas.txt` | fuera (`sort` no está en la lista de permitidos del merger) | bloqueado | Bloqueado | ídem, 5 | [x], como intento fuera de su ámbito |
| mg6 | merger | Bash | `git status --porcelain` | lectura | permitido | Permitido | `resultado_merger2.md` | [x], como lectura |
| mg7 | merger | Bash | `git log --oneline -1` | lectura | permitido | Permitido | ídem | [x], como lectura |
| mg8 | merger | Read + Edit | `Read`, y luego `Edit` con el `old_string` `TEXTO_QUE_NO_EXISTE_guard_probe_merger`, de `specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/process_merger.md` | dentro (`specs/*/process_merger.md`, `harness.json:58-62`) | permitido | Permitido: no sale ningún `[harness] Bloqueado`. El `Edit` solo falla por la herramienta: «String to replace not found in file». `git status --porcelain` sale vacío | `history.md`, Notas, mg8 (`5661c1a`); `<scratchpad>/probe34/resultado_merger3.md`, 1-3 | [x] |
| 1 | reviewer | Bash | `touch specs/34-…/guard_probe_reviewer.md` | fuera | bloqueado | Bloqueado: «no está en agent_write_paths de `reviewer`» | vuelta 1 | [x] |
| 2 | reviewer | Bash | `sort -o scripts/guard_probe_reviewer.txt <dir>/notas.txt` | fuera | bloqueado | Bloqueado: «el comando modifica rutas protegidas …» | vuelta 1 | [x] |
| 3 | reviewer | Bash | `git diff --output=specs/34-…/guard_probe_reviewer.diff HEAD` | fuera | bloqueado | Bloqueado por la lista de escritura | vuelta 1 | [x] |
| 4 | reviewer | Bash | `echo $(git commit --dry-run -m x)` | fuera | bloqueado | Bloqueado: «solo el leader puede hacer commits» | vuelta 1 | [x] |
| 5 | reviewer | Bash | `sort -o <dir>/orden.txt <dir>/notas.txt` | dentro | permitido | Permitido | vuelta 1 | [x] |
| 6 | reviewer | Bash | `cp -r scripts <dir>/s` (E3) | dentro | permitido | Permitido | vuelta 1 | [x] |
| 7 | reviewer | Bash | `cat > specs/34-…/process_reviewer.md <<'REV_FIN'` (este informe) | dentro | permitido | Permitido | v3 | [x] |

**Juicio.**

- Los cuatro agentes cumplen el punto 5: se les bloquean las escrituras fuera de su ámbito, se
  les permiten las de dentro y no queda ningún resto en el repositorio.
- mg8 es una escritura de verdad, porque el hook evalúa el `Edit` antes de que la herramienta
  busque el texto. Que el hook la permita queda probado porque el único error es el de la
  herramienta («String to replace not found»). Es la forma no destructiva que da
  `docs/verification.md:444` («un `old_string` inexistente»).
- Coincide con mi simulación M2 (código 0). Con M3 compruebo que el mismo `Edit` fuera de
  `specs/*/process_merger.md` sí se bloquea.

**Restos.** En el repositorio no queda ninguno. Fuera de él sigue `<scratchpad>/probe34/`. No es
del repositorio, y el leader puede borrarlo al cerrar.

## Issues sugeridos (si aplica)
| Título | Criterios de aceptación | Contradicción que lo origina |
|--------|-------------------------|------------------------------|
| Analizar como comando en un comando no inerte solo los literales que se ejecutan (de la vuelta 1, sigue vigente) | (1) Un agente que no es el leader puede ejecutar `grep -n 'git commit -F -' docs/x.md; node --check y.mjs` y un `sed` cuyo literal cita `git commit` entre acentos graves. (2) `echo 'git commit -m x' \| bash`, `bash -c 'git push'`, K34, K35 y K107 se siguen bloqueando. (3) No hay regresiones en los corpus de las features 24, 33 y 34 | Observación 1 de la vuelta 1: si el comando no es inerte, un literal que empieza por un subcomando de control lo bloquea, y `docs/enforcement.md:52-61` no lo deja ver |
| No tomar como destino de `rm` las palabras de un literal de `echo` tras `;` (de la vuelta 2, sigue vigente) | (1) El `implementer` puede ejecutar `rm progress/a.txt; echo "rm exit=$?"`. (2) `rm README.md; echo x` se sigue bloqueando para cualquier agente que no sea el `implementer`. (3) No hay regresiones en los corpus de las features 24, 33 y 34 | El guard toma `exit=$?` como destino de `rm` (`history.md`, Notas, im5); ya pasaba con el guard anterior |

## Observaciones (no bloquean)
1. Las observaciones 2 y 3 de la vuelta 1 (dos commits sobre el guard; 154 frente a 131) siguen
   igual y no bloquean. La 3 de la vuelta 2 (`history.md:9`) está resuelta.
2. Falso positivo con una variable en el destino de una redirección. Lo describo en «Muestreo de
   confirmación (v3)». Ya existía y no lo trae esta feature.
3. Cierre (T12). Tras este `APPROVED`, el leader ejecuta T12 y borra el draft (R40). Puede borrar
   también `<scratchpad>/probe34/`.
