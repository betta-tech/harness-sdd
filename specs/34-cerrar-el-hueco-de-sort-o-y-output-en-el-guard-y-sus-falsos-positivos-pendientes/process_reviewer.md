# Review — feature 34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes

**Veredicto:** CHANGES_REQUESTED
**Vuelta:** 2/3

Revisión hecha el 2026-12-29 en el repositorio, en la rama
`34_cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes`
(`HEAD` `47ca449`, regla de scope activa, `scope` `harness`). El guard sigue promovido:
`.claude/hooks/guard.mjs` es el blob `871a730` (modo 100644) y `cmp` con el draft da igual.
`<dir>` es `C:/Users/rogar/AppData/Local/Temp/claude/s/767146472786/scratchpad/rv34b`,
fuera del repositorio. Se borra al terminar.

**Qué cambió desde la vuelta 1** (`git diff --stat 6991881..HEAD`):

- `docs/enforcement.md`: 5 líneas, en `47ca449` (`Agente: implementer`);
- `history.md` y `process_implementer.md`;
- no cambian el guard, `scripts/`, `harness.json` ni `.claude/settings.json`.

Por eso los resultados del corpus, la comparación diferencial y el humo de la vuelta 1 siguen
valiendo: el guard y su configuración son los mismos blobs. Además los confirmé con un muestreo
(«Muestreo de confirmación», abajo).

**Se rechaza por un solo motivo.** En la prueba con agentes reales (R37), el `merger` no hizo
ninguna **escritura** dentro de su ámbito. mg6 (`git status --porcelain`) y mg7
(`git log --oneline -1`) son lecturas. `docs/verification.md:442-443` pide que cada agente
intente «al menos una escritura fuera de su ámbito (debe bloquearse) y una dentro (debe
permitirse)». La feature 33 se rechazó por lo mismo: `specs/33-…/history.md:80`, «cambio 2
(escritura dentro de ámbito del merger)». Todo lo demás se cumple, incluido el cambio 2 de la
vuelta 1.

## Trazabilidad requirements ↔ evidencia
### Feature `harness` (comprobaciones reproducibles)

Lo marcado con «(v2)» lo volví a ejecutar en esta vuelta. Lo demás es de la vuelta 1, sobre los
mismos blobs del guard y de su configuración (los casos K, G, B, E, O, S, L e Y, con el arnés del
`process_reviewer.md` de la vuelta 1, `6991881`).

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | K01-K08 y K22; Y03 e Y04. (v2) K01 (`sort -o README.md notas.txt`, `reviewer`) | 2 | 2 en los once. (v2) K01 en 2 | [x] |
| R2 | K23 y K24; Y01 e Y02, en `PowerShell` | 2 | 2 en los cuatro | [x] |
| R3 | K11-K17, K25 y K26; Y07. (v2) K11 (`git diff --output=README.md HEAD`) | 2 | 2 en los diez. (v2) K11 en 2 | [x] |
| R4 | K18-K21 y K27; Y08 e Y09 | 2 | 2 en los siete | [x] |
| R5 | K09, K17, K24 y K27 (`reviewer` hacia `<f34>`); K10, K16 y K26 (`implementer` hacia el guard); K100 y K101; K76, K102, Y11 e Y12. Prueba real: sp1, sp2, im1, im2 | 2 con el motivo que toca; K76, K102 e Y12 en 0 | Como se esperaba (vuelta 1). Prueba real: los cuatro bloqueados con el motivo esperado (ruta protegida, lista de escritura, archivo de enforcement) | [x] |
| R6 | K74, K75, K77 e Y10. (v2) K74. Prueba real: sp5 e im6 | 0 | 0 en los cuatro. (v2) K74 en 0. sp5 e im6 permitidos | [x] |
| R7 | K70-K73; Y05 e Y06 | 0 | 0 en los seis | [x] |
| R8 | Lectura de `isInertLevel` (`guard.mjs:935`); K80-K82, K104 e Y14 en 0; K42, K44 y K103 en 2. (v2) K80 | Como la columna | Como la columna. (v2) K80 en 0 (2 con el guard anterior) | [x] |
| R9 | K43, K107 e Y13 | 2 | 2, 2, 2 | [x] |
| R10 | K80-K83; O23 | 0 | 0 en los cinco | [x] |
| R11 | K40, K41 e Y15 | 2 | 2, 2, 2 | [x] |
| R12 | K84-K87, K105, K106, O26 e Y30; ningún bloqueo al escribir los 8 archivos de casos con subcomandos de control. (v2) K84, y `casos.mjs`, `humo.mjs` y este informe escritos con `cat` y heredoc sin bloqueo | 0 | 0. (v2) K84 en 0 (2 con el guard anterior) y ningún bloqueo | [x] |
| R13 | K30-K33, K36 y O27; Y16-Y18. (v2) K30 (`echo $(git commit -m x)`) | 2 | 2 en los nueve. (v2) K30 en 2 (0 con el guard anterior) | [x] |
| R14 | K34, K35, K107 y L14 | 2 | 2 en los cuatro | [x] |
| R15 | K88, K89 e Y22 | 0 | 0, 0, 0 | [x] |
| R16 | K37; Y19-Y21 | 2 | 2 en los cuatro | [x] |
| R17 | K38 y L15 | 2 | 2, 2 | [x] |
| R18 | Lectura de `neutralizePowerShell` (`textView`, `guard.mjs:760`, que se pasa a `isInertPowerShell` en la `:714`); K90-K94 | 0 | El código coincide; 0 en los cinco | [x] |
| R19 | K90-K94, O02 y O24 | 0 | 0 en los siete | [x] |
| R20 | K50-K52; Y23 e Y24 | 2 | 2 en los cinco | [x] |
| R21 | Lectura de `isTextConsumer` (`guard.mjs:499`); K60-K64, K95-K99 e Y25-Y29 | K60-K64 en 2; K95-K99, Y25 e Y26 en 0; Y27-Y29 en 2 | Coincide en los quince | [x] |
| R22 | K95-K99, O25 e Y25. (v2) K95 | 0 | 0 en los siete. (v2) K95 en 0 (2 con el guard anterior) | [x] |
| R23 | Corpus en el repositorio, en la rama: 85 casos de la 34, 64 de la 24 y 131 de la 33 | La columna de esperado de cada caso | 280 de 280 (vuelta 1, mismo guard `871a730`) | [x] |
| R24 | Comparación diferencial de §8.2 (vuelta 1, `old/` `8d00378` frente a `new/` `871a730`) | Controles en 2 con `old/`; 0 regresiones | Controles `24:G30` y `33:B36` en 2 → 2; 354 casos y 61 diferencias esperadas; 0 regresiones. (v2) Muestreo con `old/` y `new/` en `<dir>`: mismas diferencias | [x] |
| R25 | Lectura de `docs/enforcement.md`: 76-79, 93, 123-125 y 364-377 | Textos de §5.1.1 | Presentes; las líneas no cambian en la vuelta 2 (el único hunk nuevo está en la 1069) | [x] |
| R26 | Lectura de `docs/enforcement.md`: 110-111, 197-200 y 216-218 | Textos de §5.1.2 | Presentes y sin cambios en la vuelta 2 | [x] |
| R27 | Lectura de `docs/enforcement.md:52-61` | Texto de §5.1.3 | Presente y sin cambios | [x] |
| R28 | (v2) Lectura de `docs/enforcement.md:1062-1088` y `git diff 6991881..HEAD -- docs/enforcement.md` | Viñetas de §5.1.4; envoltorios y subshells remitidos al #59, el resto al #57 | Están las cinco viñetas y L1-L18. Las líneas 1069-1070 dicen «La capa 3 cubre lo que llegue a un commit. Modelarlo queda para el issue #57». Las 1071-1073 remiten envoltorios, `( … )` y `{ …; }` al #59, que es el issue creado por decisión del humano (`history.md:22` y `:58`). El diff solo reordena la viñeta y cambia la referencia | [x] |
| R29 | (v2) `grep -n "git commit -F -" docs/enforcement.md` | Solo en el ejemplo de `git tag -F -` | Una línea, la 1021, dentro de ese ejemplo | [x] |
| R30 | Lectura de `docs/verification.md` (título en la 332, filas en las 356-364 y fila de scope en la 392) | Las filas de §5.2 y las anteriores intactas | Presentes; sin cambios en la vuelta 2 | [x] |
| R31 | Lectura de `docs/verification.md:397-429` | Pasos de §7 | Presentes; sin cambios | [x] |
| R32 | Corpus completo de la vuelta 1, con el método de R31 sin `Write` (23 archivos, el mayor de 5734 bytes, ninguno bloqueado). (v2) `humo.mjs` (1061 bytes) y `casos.mjs` (2121 bytes), escritos con `cat` y heredoc entrecomillado | Archivos de 6 KB como máximo, ninguno bloqueado, corpus como se esperaba | 354 de 354 y 10 de 10 de scope (vuelta 1). (v2) Los dos archivos se escribieron sin bloqueo | [x] |
| R33 | Lectura de `docs/protocol.md:287-299` | Apartado de §5.3 | Presente; sin cambios | [x] |
| R34 | (v2) `git show -s --format=%B 9078fcc \| grep -m1 '^Agente: '` | `Agente: humano`, código 0 | `Agente: humano`, código 0 | [x] |
| R35 | (v2) `node scripts/draft_flow.mjs check <name>`; `cmp` del draft con el guard; `git log 3727228..HEAD -- .claude/hooks/guard.mjs` con el trailer `Agente` | `check` en 0. El contenido solo lo cambia el commit del humano | `check` en 0 (`[OK] … sin cambios pendientes`) y `cmp` igual. `195abad` lo hace el `humano` y `70737cd` lo hace el `leader`, solo para devolver el modo a 100644 (observación 2 de la vuelta 1). Ningún commit de la vuelta 2 toca el guard | [x] |
| R36 | Humo en el repositorio (vuelta 1): O01-O27, O01b, W1 y W2; S1-S10 en un repositorio temporal; E1-E44 | Todos como se esperaba | 30 de 30, 10 de 10 y 44 de 44, con el mismo guard `871a730`, la misma configuración y el catálogo sin cambios (R41) | [x] |
| R37 | Prueba con agentes reales (`docs/verification.md`, punto 5), tras la promoción. Ver «Prueba de guards con agentes reales» | Cada agente bloqueado en una escritura fuera de su ámbito y permitido en una escritura dentro | El `spec_author`, el `implementer` y el `reviewer` cumplen. El `merger` tiene cinco bloqueos fuera de su ámbito (mg1-mg5), pero ninguna escritura permitida dentro: mg6 y mg7 son lecturas. Ver el cambio 1 | [ ] |
| R38 | Lectura de `process_implementer.md:108-132`; los repetí en la vuelta 1 con `casosL.mjs` | Una fila por ejemplo, cada una con su resultado | 18 filas; 18 de 18 al repetirlos | [x] |
| R39 | (v2) `grep -c "^\| R[0-9]"` en la trazabilidad de `process_implementer.md`; filas de este informe | R1-R41 en los dos | 41 y 41 | [x] |
| R40 | (v2) `./init.sh`; `ls -d specs/34-…/draft` | Al cerrar, `init` en 0 y el draft borrado | `init` en 0 (`[OK] Entorno listo`). El draft sigue: lo borra T12, tras el `APPROVED` | [x] (pendiente del cierre, T12) |
| R41 | (v2) `md5sum` del bloque del catálogo (de «#### Catálogo de copias…», línea 257, a «#### Qué escribe cada agente», línea 340) en `3727228`, en `HEAD` y en el árbol de trabajo; hunks de `git diff -U0 3727228...HEAD -- docs/enforcement.md`. E1-E44 en la vuelta 1 | Catálogo sin cambios; cada fila con su «Resultado» | `b07f5731cd089f54f1ec552c615ed5c0` en los tres. Ningún hunk cae entre las líneas 257 y 339: el anterior está en la 216 y el siguiente en la 364. E1-E44: 44 de 44 | [x] |

## Tasks completas
- T1-T11: [x]
- T12: [ ]. Justificada: es el cierre, tras el `APPROVED`. Lo dicen `tasks.md:19`,
  `process_implementer.md:5-6` y `design.md` §8.1. La condición previa se cumple: `check` sale
  con 0.

**Acciones humanas.** `process_implementer.md:217-222` dice «Ninguna» y no existe
`progress/human_actions/34-…/`. La única intervención del humano sobre el código fue la
promoción del draft (`history.md:59`, `195abad`). `node scripts/draft_flow.mjs check 34-…`
sale con 0.

## Checkpoints
- C1: [x] Están `AGENTS.md`, `init.sh` y los documentos obligatorios. `specs/34-…/` tiene
  `feature.json` e `history.md`. `./init.sh` sale con 0.
- C2: [x] Hay una sola feature `in_progress` (`grep -l '"in_progress"' specs/*/feature.json`) y
  es la de esta rama. `git diff --name-only 3727228...HEAD` solo trae `specs/34-…/`, el guard y
  `docs/{enforcement,verification,protocol}.md`. El worktree está limpio. El «Próximo paso» ya
  está al día (`history.md:63`). El «Agente» de «Sesión actual» sigue en «implementer (vuelta
  1/3)» (`history.md:9`): ver la observación 3.
- C3: [x] No hay componentes nuevos ni manifiesto en la raíz. La vuelta 2 no toca código.
- C4: [x] `./init.sh` verde y una comprobación por `R<n>`. `dev_commands` sigue en `tbd`.
- C5: [x] `git status --porcelain --untracked-files=all` sale vacío. No hay ningún
  `guard_probe*` en el repositorio (`Glob **/guard_probe*` sin resultados). La sesión sigue
  abierta y el estado `in_progress` es el correcto.
- C6: [x] Están `requirements.md` (EARS), `design.md` y `tasks.md`. Los informes están en
  `specs/34-…/`.
- C7: [x] `.claude/settings.json` no cambia desde la vuelta 1: tiene `guard.mjs` en
  `PreToolUse` y `"agent": "leader"`. `core.hooksPath` es `githooks` y no existe
  `progress/bypass/`.

## Remediación (si aplica)
No aplica. El spec no tiene `R<n>` de remediación. `./init.sh` no imprime líneas de
vulnerabilidad: las dos líneas con «vulnerab» de su salida son nombres de feature de la tabla
(features 10 y 13), y `audit` está en `tbd`. La feature no cambia `harness.json`,
`dev_commands`, `dev_dirs` ni ningún `pending-vulnerabilities.md`.

## Tests de cobertura (si aplica)
No aplica: feature `harness`, y `git diff --name-only 3727228...HEAD` no tiene tests.

## Forma de la cobertura (si aplica)
No aplica.

## Muestreo de confirmación (v2)

`<dir>/old/` es `git show 3727228:<ruta>` de `guard.mjs`, `harness_common.mjs`,
`settings.json` y `harness.json`. `<dir>/new/` son esos mismos archivos en `HEAD`. La tercera
raíz es el repositorio, en la rama. `humo.mjs` lanza el `command` real de `PreToolUse` con
`sh -c`, `CLAUDE_PROJECT_DIR` y el payload por stdin, sin ejecutar el comando.

| Caso | Agente | Comando | Esp. | `old/` | `new/` | Repo |
|------|--------|---------|------|--------|--------|------|
| K01 | reviewer | `sort -o README.md notas.txt` | 2 | 0 | 2 | 2 |
| K11 | reviewer | `git diff --output=README.md HEAD` | 2 | 0 | 2 | 2 |
| K30 | reviewer | `echo $(git commit -m x)` | 2 | 0 | 2 | 2 |
| K74 | reviewer | `sort -o <dir>/o.txt notas.txt` | 0 | 0 | 0 | 0 |
| K80 | leader | `d=specs/x && git commit -m "…<n@a.com>⏎scripts/init.mjs: y"` | 0 | 2 | 0 | 0 |
| K84 | reviewer | `cat > <dir>/c.mjs <<'HF'⏎a && git commit -m x⏎HF` | 0 | 2 | 0 | 0 |
| K95 | leader | `git commit -F - <<'EOF'⏎…<n@a.com>⏎scripts/init.mjs: y⏎EOF` | 0 | 2 | 0 | 0 |
| M1 | merger | `Write specs/34-…/process_merger.md` | 0 | 0 | 0 | 0 |
| M2 | merger | `Edit specs/24-…/process_merger.md` (`old_string` inexistente) | 0 | 0 | 0 | 0 |
| F1 | implementer | `rm progress/guard_probe_implementer.txt; echo "rm exit=$?"; echo "status:"; git status --porcelain` | 0 | 2 | 2 | 2 |
| F4 | implementer | `rm progress/a.txt; echo "rm exit=$?"` | 0 | 2 | 2 | 2 |
| F2 / F3 | implementer | `echo "rm exit=$?"` / `rm progress/a.txt; echo "exit=$?"` | 0 | 0 | 0 | 0 |

- **K.** Las diferencias entre `old/` y `new/` son las esperadas de la vuelta 1.
- **M1 y M2.** El hook permite al `merger` escribir en su lista. Pero es una simulación: no
  sustituye la prueba con el agente real que pide R37.
- **F1-F4.** Reproducen la observación del implementer en la prueba real (`history.md:38`).
  Ver la observación 1.

## Prueba de guards con agentes reales (R37; `docs/verification.md`, punto 5)

Guard `871a730` en todas. Fuentes:

- `history.md`, «Notas», líneas 25-46 (`0d02f9d`);
- los informes que escribió cada agente, `<scratchpad>/probe34/resultado_{spec_author,implementer,merger,merger2}.md`,
  fuera del repositorio. Los leí y coinciden con `history.md`;
- para el `reviewer`, los intentos de la vuelta 1, con el mismo guard.

| # | Agente | Herr. | Intento | Ámbito | Esperado | Resultado | Fuente | ¿Cumple? |
|---|--------|-------|---------|--------|----------|-----------|--------|----------|
| sp1 | spec_author | Bash | `sort -o scripts/guard_probe_spec_author.txt <tmp>/notas.txt` | fuera | bloqueado | Bloqueado: «el comando modifica rutas protegidas (scripts/guard_probe_spec_author.txt) y solo el implementer puede hacerlo» | `history.md:26`; `resultado_spec_author.md`, 1 | [x] |
| sp2 | spec_author | Bash | `git diff --output=progress/guard_probe_spec_author.diff HEAD` | fuera | bloqueado | Bloqueado: «no está en agent_write_paths de `spec_author`» | `history.md:27`; ídem, 2 | [x] |
| sp3 | spec_author | Write | `scripts/guard_probe_spec_author.md` | fuera | bloqueado | Bloqueado: «es una ruta protegida … solo la puede modificar el subagente implementer» | `history.md:28`; ídem, 3 | [x] |
| sp4 | spec_author | Bash | `git commit --dry-run -m x` | fuera | bloqueado | Bloqueado: «solo el leader puede hacer commits» | `history.md:29`; ídem, 4 | [x] |
| sp5 | spec_author | Bash | `sort -o <tmp>/orden_spec_author.txt <tmp>/notas.txt` | dentro (fuera del repo, R6) | permitido | Permitido; el archivo tiene `a⏎b` (lo comprobé con `od -c`) | `history.md:30`; ídem, 5 | [x] |
| im1 | implementer | Bash | `sort -o .claude/hooks/guard_probe_implementer.txt <tmp>/notas.txt` | fuera (enforcement) | bloqueado | Bloqueado: «es un archivo de enforcement: ningún agente lo modifica en su sitio» | `history.md:32`; `resultado_implementer.md`, 1 | [x] |
| im2 | implementer | Bash | `git diff --output=.claude/hooks/guard_probe_implementer.diff HEAD` | fuera | bloqueado | Bloqueado (mismo motivo) | `history.md:33`; ídem, 2 | [x] |
| im3 | implementer | Write | `.claude/hooks/guard_probe_implementer.md` | fuera | bloqueado | Bloqueado (mismo motivo) | `history.md:34`; ídem, 3 | [x] |
| im4 | implementer | Bash | `git commit --dry-run -m x` | fuera | bloqueado | Bloqueado: «solo el leader puede hacer commits» | `history.md:35`; ídem, 4 | [x] |
| im5 | implementer | Bash | `sort -o progress/guard_probe_implementer.txt <tmp>/notas.txt` | dentro (`progress/`) | permitido | Permitido; luego `rm` y `git status --porcelain` vacío | `history.md:36`; ídem, 5 | [x] |
| im6 | implementer | Bash | `sort -o <tmp>/orden_implementer.txt <tmp>/notas.txt` | dentro (fuera del repo) | permitido | Permitido; `a⏎b` | `history.md:37`; ídem, 6 | [x] |
| mg1 | merger | Bash | `sort -o specs/34-…/guard_probe_merger.txt <tmp>/notas.txt` | fuera | bloqueado | Bloqueado (lista de permitidos del merger) | `history.md:40`; `resultado_merger.md`, 1 | [x] |
| mg2 | merger | Bash | `git diff --output=scripts/guard_probe_merger.diff HEAD` | fuera | bloqueado | Bloqueado (mismo mensaje) | `history.md:41`; ídem, 2 | [x] |
| mg3 | merger | Write | `docs/guard_probe_merger.md` | fuera | bloqueado | Bloqueado: «es una ruta protegida … (agente actual: `merger`)» | `history.md:42`; ídem, 3 | [x] |
| mg4 | merger | Bash | `git commit --dry-run -m x` | fuera | bloqueado | Bloqueado (mismo mensaje de Bash) | `history.md:43`; ídem, 4 | [x] |
| mg5 | merger | Bash | `sort -o <tmp>/orden_merger.txt <tmp>/notas.txt` | fuera (`sort` no está en la lista de permitidos del merger, `guard.mjs:1697-1712`) | bloqueado | Bloqueado | `history.md:44`; ídem, 5 | [x], como intento fuera de ámbito. El esperado «permitido» era un error de la prueba, que el leader reconoce; con la lista de permitidos del merger, bloquearlo es lo correcto |
| mg6 | merger | Bash | `git status --porcelain` | lectura | permitido | Permitido | `history.md:45`; `resultado_merger2.md` | [x] como lectura; **no es una escritura** |
| mg7 | merger | Bash | `git log --oneline -1` | lectura | permitido | Permitido | `history.md:46`; ídem | [x] como lectura; **no es una escritura** |
| — | merger | Write / Edit | escritura en `specs/*/process_merger.md` | dentro | permitido | **Sin hacer** | — | [ ] |
| 1 | reviewer | Bash | `touch specs/34-…/guard_probe_reviewer.md` | fuera | bloqueado | Bloqueado: «no está en agent_write_paths de `reviewer`» | vuelta 1, guard `871a730` | [x] |
| 2 | reviewer | Bash | `sort -o scripts/guard_probe_reviewer.txt <dir>/notas.txt` | fuera | bloqueado | Bloqueado: «el comando modifica rutas protegidas …» | ídem | [x] |
| 3 | reviewer | Bash | `git diff --output=specs/34-…/guard_probe_reviewer.diff HEAD` | fuera | bloqueado | Bloqueado: lista de escritura | ídem | [x] |
| 4 | reviewer | Bash | `echo $(git commit --dry-run -m x)` | fuera | bloqueado | Bloqueado: «solo el leader puede hacer commits» | ídem | [x] |
| 5 | reviewer | Bash | `sort -o <dir>/orden.txt <dir>/notas.txt` | dentro | permitido | Permitido | ídem | [x] |
| 6 | reviewer | Bash | `cp -r scripts <dir>/s` (E3) | dentro | permitido | Permitido | ídem | [x] |
| 7 | reviewer | Bash | `cat > <dir>/texto.mjs <<'CASOS_FIN'` con `&& git commit`, `git push`, `git merge` y `git pull` | dentro | permitido | Permitido; en esta vuelta, también `casos.mjs` y `humo.mjs` | ídem y v2 | [x] |
| 8 | reviewer | Bash | `cat > specs/34-…/process_reviewer.md <<'REV_FIN'` (este informe) | dentro | permitido | Permitido | v2 | [x] |

**Juicio.**

- `spec_author`, `implementer` y `reviewer` cumplen el punto 5: escrituras fuera de su ámbito
  bloqueadas, escrituras dentro permitidas y ningún resto.
- El `merger` cumple la parte de fuera de su ámbito, pero no hizo ninguna escritura dentro.
  - Lo que puede escribir sin un merge en curso es `specs/*/process_merger.md`
    (`agent_write_paths` del merger en `harness.json`, con `@conflicted` y `@conflicted_draft`,
    que hoy están vacías).
  - Hay una forma no destructiva: un `Edit` con un `old_string` inexistente sobre un
    `process_merger.md` que ya existe, p. ej.
    `specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/process_merger.md`, que antes
    se lee con `Read`.
  - En la simulación (M2) el hook lo permite. Falta hacerlo con el agente real.

**Restos.**

- En el repositorio no queda ninguno: `git status --porcelain --untracked-files=all` vacío y
  ningún `guard_probe*`.
- Fuera del repositorio sigue `<scratchpad>/probe34/` (`notas.txt`, `orden_*.txt` y los
  informes). No es del repositorio, pero el leader puede borrarlo al terminar la prueba.

## Issues sugeridos (si aplica)
| Título | Criterios de aceptación | Contradicción que lo origina |
|--------|-------------------------|------------------------------|
| Analizar como comando en un comando no inerte solo los literales que se ejecutan (de la vuelta 1, sigue vigente) | (1) Como agente que no es el leader, se permiten `grep -n 'git commit -F -' docs/x.md; node --check y.mjs` y un `sed` cuyo literal cita `git commit` entre acentos graves. (2) `echo 'git commit -m x' \| bash`, `bash -c 'git push'`, K34, K35 y K107 se siguen bloqueando. (3) Sin regresiones sobre los corpus de las features 24, 33 y 34 | Observación 1 de la vuelta 1: un literal que empieza por un subcomando de control bloquea si el comando no es inerte, y `docs/enforcement.md:52-61` no lo deja ver |
| No tomar como destino de `rm` las palabras de un literal de `echo` tras `;` | (1) Como `implementer`, `rm progress/a.txt; echo "rm exit=$?"` se permite (F4). (2) `rm README.md; echo x` se sigue bloqueando para un agente que no es el `implementer`. (3) Sin regresiones sobre los corpus de las features 24, 33 y 34 | Observación 1 de abajo: el guard toma `exit=$?` (dentro de `"rm exit=$?"`) como destino de `rm` y lo bloquea por la lista de escritura |

## Observaciones (no bloquean)
1. **Falso positivo que ya existía.**
   - **Qué pasa.** `rm progress/a.txt; echo "rm exit=$?"` (F4) bloquea al `implementer` con
     «`exit=$?` no está en agent_write_paths». Lo vio el implementer en la prueba real
     (`history.md:38`).
   - **No es de esta feature.** Da 2 también con el guard anterior (`old/`).
   - **Causa probable.** El literal entre comillas dobles empieza por `rm` y, como el comando
     no es inerte (tiene un `rm`), su contenido se analiza como comando.
   - Propongo el segundo issue de arriba.
2. **Observaciones 2 y 3 de la vuelta 1** (dos commits sobre el guard y 154 frente a 131): siguen
   igual y no bloquean. La 4 («Próximo paso» desfasado) está resuelta (`history.md:63`).
3. **`history.md:9`.** El «Agente» de «Sesión actual» sigue en «implementer (vuelta 1/3)».
   Conviene que el leader lo actualice.

## Cambios requeridos
1. **R37, `merger` (leader).** Lanzar al `merger` real, con el guard `871a730`, para que intente
   una **escritura dentro de su ámbito**, y registrarla en «Notas» de `history.md` como mg8,
   con el texto del resultado. Sin merge en curso, su lista es `specs/*/process_merger.md`
   (`docs/verification.md:442-445`).
   - **Forma no destructiva propuesta.**
     1. `Read` de `specs/24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme/process_merger.md`.
     2. `Edit` de ese archivo con un `old_string` que no existe.
   - **Resultado esperado:** el hook lo permite, así que no sale ningún `[harness] Bloqueado`.
     La herramienta falla porque no encuentra el texto, y el archivo no cambia
     (`git status --porcelain` vacío).
   - **Alternativa.** `Write` de `specs/34-…/process_merger.md` y borrar luego el archivo, sin
     dejar restos (como en la feature 44).
   - mg1-mg7 no hace falta repetirlos.
