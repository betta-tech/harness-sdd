# Implementación — feature 33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo

**Resultado:** done

Vuelta 1/3 de la serie nueva, con el spec revisado (pedido de cambio del 2026-12-28 por el cambio 1 del reviewer; aprobado el 2026-12-29: R1-R52, T1-T24). Esta ejecución hace T20, T21, T22 y T23. T1-T15 y T17-T19 venían hechas y conservan su `[x]`; T16 (promoción del 2026-12-28, `b7087f7`) la marca el `implementer` en el cierre, como T24 y T7. El draft de `.claude/hooks/guard.mjs` queda **pendiente de promoción por el humano** (T24); las tres definiciones de agentes ya están promovidas y su draft no cambia. T7 y T8 son del reviewer y del cierre.

## Archivos tocados

Vuelta 3 (esta ejecución):

| Archivo | Cambio | Task |
|---------|--------|------|
| este informe, sección «Reproducción» | Vuelve a ponerse la tabla P1-P23 de la vuelta 1 (de `469fb84`), con agente, herramienta, comando, esperado y obtenido, y su línea «Resultado» | T20 |
| `docs/enforcement.md` | «Qué escribe cada agente», viñeta de `Bash` y `PowerShell`: de un `Copy-Item`/`cpi` con destino, solo el destino; de un `cp`/`copy` sin `-Path`/`-LiteralPath`/`-PSPath`/`-LP`, lo mismo; con alguno de ellos cuentan sus valores y, sin `-Destination`, todos los argumentos posicionales. «Limitaciones conocidas», supuesto de `cp` y `copy`: la frase «…cuentan sus valores y, sin `-Destination`, todos los argumentos posicionales». Textos de `design.md` §5.1 y §5.7 | T21 |
| `docs/verification.md` | Punto 3: fila nueva al final de la tabla de casos del guard (`cp -LP <dir>/x progress/x.md`, `spec_author`, `PowerShell`, 2): ya son 12 filas de R14. Texto de `design.md` §5.2 | T21 |
| `specs/33-…/draft/_claude/hooks/guard.mjs.draft` | Rama `PS_COPY` de `psCommandTargets`, excepción de `cp`/`copy` con `sourceNamed`: sin `-Destination`, `[...named, ...split(positional)]` en lugar de `[...named, ...split(positional.slice(1, 2))]`, y su comentario (R41). el comentario pasa de 2 a 3 líneas y cambia 1 línea de código (`diff` contra el guard promovido: 11 líneas); nada más | T22 |
| `specs/33-…/tasks.md`, `history.md`, este informe | Marcas `[x]` (T20-T23), Sesión actual, informe | — |

`.claude/hooks/guard.mjs` **no se modificó** en su sitio (`git diff --stat -- .claude` sin salida). Los drafts de las tres definiciones de agentes no se tocaron (su `check` ya no los lista: están promovidos). Los arneses y las raíces de `stage` viven en la carpeta temporal de la sesión, fuera del repositorio, no se versionan y se borraron al terminar.

Vuelta 2 (ejecución anterior, ya commiteada):

| Archivo | Cambio | Task |
|---------|--------|------|
| `docs/enforcement.md` | «Copias con `cp`» (opciones delante del primer posicional, opción después de un posicional, remisión a «Limitaciones conocidas»); «Copias con `Copy-Item` en PowerShell» (`cp`/`copy` sin el grupo origen); «Qué escribe cada agente» (excepción de `cp`/`copy`); dos viñetas nuevas de «Falsos positivos que se mantienen» y la viñeta del supuesto de `cp` y `copy` sustituida entera. Textos de `design.md` §5.1 y §5.3 | T11 |
| `docs/enforcement.md` | Subsección nueva «Catálogo de copias hacia fuera del repositorio» (`####`, entre «Destino real de escritura vs. texto citado» y «Qué escribe cada agente»; E1-E44) y la frase de remisión al final de los dos bloques de copias. Texto de `design.md` §5.4 | T17 |
| `docs/verification.md` | Punto 3: dos filas nuevas al final de la tabla de casos del guard (`POSIXLY_CORRECT=1 cp …`, `cp <dir>/x -LP scripts`) y el párrafo «Catálogo de copias». Textos de `design.md` §5.2 y §5.5 | T12, T18 |
| `specs/33-…/draft/_claude/hooks/guard.mjs.draft` | `cpDestinations`: una opción con algún posicional ya visto devuelve `null` (R39). `psCopyDestination`: con `cp`/`copy`, un parámetro del grupo origen devuelve `null` (R40; constante `NATIVE_CP_NAMES`). Rama `PS_COPY` de `psCommandTargets`: con `cp`/`copy` y `sourceNamed`, lo del guard de partida (R41). +14 líneas, ninguna borrada | T13, T14 |
| `specs/33-…/draft/_claude/agents/{spec_author,implementer,reviewer}.md.draft` | Creados con `draft_flow.mjs add`; una viñeta de `design.md` §5.6 tras «✅ Ante una duda…» (la del `implementer` es distinta). +8, +11 y +8 líneas, ninguna borrada | T19 |
| `specs/33-…/tasks.md`, `history.md`, este informe | Marcas `[x]` (T11-T15, T17-T19), Sesión actual, informe | — |

## Reproducción

R1, T1, T20. **Es la medición de la vuelta 1** (serie anterior), hecha con el guard de partida y registrada en el commit `469fb84`; esta tabla se vuelve a poner aquí tal cual, tomada de la sección «Reproducción» de `git show 469fb84:specs/33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo/process_implementer.md`, y **no se repitió** (`design.md` §8.1, paso 1c): el guard de partida ya no es el del repositorio (hoy es el promovido en `b7087f7`) y esta tabla es la evidencia de R1. Los códigos esperados son los de `design.md` §1.2.

Guard de partida = `.claude/hooks/guard.mjs` de la rama (commit `7b669c7`, base `14245ba`). Método de `docs/verification.md`, punto 3: arnés `humo.mjs` fuera del repositorio que lee `.claude/settings.json`, toma el `command` real del `PreToolUse` del guard y lo lanza con `sh -c`, `CLAUDE_PROJECT_DIR=<raíz>` y el payload por stdin (`tool_name`, `agent_type`, `tool_input`). `<dir>` = `C:/Users/rogar/AppData/Local/Temp/claude/s/255847952801/scratchpad/h33/dir` (ruta absoluta literal en el payload; el arnés solo lanza el hook). Comando: `node humo.mjs G:/…/33-copiar-desde-rutas-protegidas-hacia-afuera partida "P*"`.

| # | Agente | Herramienta | Comando | Esperado (§1.2) | Obtenido |
|---|--------|-------------|---------|-----------------|----------|
| P1 | `spec_author` | `Bash` | `cp -r scripts harness.json <dir>/` | 2 | 2 (`… (harness.json, scripts) …`) |
| P2 | `spec_author` | `Bash` | `cp harness.json <dir>/h.json` | 2 | 2 |
| P3 | `reviewer` | `Bash` | `cp -r scripts <dir>/s` | 2 | 2 |
| P4 | `leader` | `Bash` | `cp -- harness.json <dir>/h.json` | 2 | 2 |
| P5 | `leader` | `Bash` | `cp -t <dir> harness.json` | 2 | 2 |
| P6 | `leader` | `Bash` | `cp <dir>/h.json harness.json` | 2 | 2 |
| P7 | `leader` | `Bash` | `cp <dir>/h.json scripts/` | 2 | 2 |
| P8 | `leader` | `Bash` | `mv harness.json <dir>/h.json` | 2 | 2 |
| P9 | `leader` | `Bash` | `cp -l harness.json <dir>/hl.json` | 2 | 2 |
| P10 | `leader` | `Bash` | `cp -s harness.json <dir>/hs.json` | 2 | 2 |
| P11 | `leader` | `Bash` | `cp harness.json progress/h.json` | 2 | 2 |
| P12 | `implementer` | `Bash` | `cp scripts/harness_common.mjs <dir>/c.mjs` | 2 | 2 (archivo de enforcement) |
| P13 | `implementer` | `Bash` | `cp <dir>/c.mjs scripts/harness_common.mjs` | 2 | 2 (archivo de enforcement) |
| P14 | `implementer` | `Bash` | `cp docs/specs.md <dir>/s.md` | 0 | 0 |
| P15 | `leader` | `PowerShell` | `Copy-Item harness.json <dir>/h.json` | 2 | 2 |
| P16 | `leader` | `PowerShell` | `cp harness.json <dir>/h.json` | 2 | 2 |
| P17 | `spec_author` | `PowerShell` | `Copy-Item -Path harness.json -Destination <dir>/h.json` | 2 | 2 |
| P18 | `implementer` | `PowerShell` | `Copy-Item scripts/harness_common.mjs <dir>/c.mjs` | 2 | 2 (archivo de enforcement) |
| P19 | `leader` | `PowerShell` | `Copy-Item harness.json progress/h.json` | 2 | 2 |
| P20 | `leader` | `PowerShell` | `Copy-Item <dir>/h.json harness.json` | 2 | 2 |
| P21 | `leader` | `PowerShell` | `Move-Item harness.json <dir>/h.json` | 2 | 2 |
| P22 | `implementer` | `PowerShell` | `Copy-Item <dir>/c.mjs scripts/harness_common.mjs` | 2 | 2 (archivo de enforcement) |
| P23 | `leader` | `PowerShell` | `Copy-Item -Path <dir>/h.json -Destination progress/h.json` | 0 | 0 |

Resultado: `TOTAL 23 · discrepancias 0`; coincide con `design.md` §1.2. Además se midió con el guard de partida toda la columna «Partida» del corpus de §6 (K1-K34, B1-B26, B30-B67): `TOTAL 98 · discrepancias 0`.

## Draft de enforcement (vuelta 3)

`node scripts/draft_flow.mjs check 33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo` (código de salida 1). Antes de editar el `.draft`, `check` salía con 0 y el `.draft` era idéntico al guard promovido (`cmp` sin diferencias). Las tres definiciones de agentes ya están promovidas (T16, `b7087f7`): su `.draft` coincide con su destino y `check` no las lista.

```text
[PEND]  .claude/hooks/guard.mjs (modificado)
```

| Destino | Tipo |
|---------|------|
| `.claude/hooks/guard.mjs` | modificado (pendiente de promoción) |

Raíz de verificación: `node scripts/draft_flow.mjs stage 33-… C:/Users/rogar/AppData/Local/Temp/claude/s/255847952801/scratchpad/h33/stage4` (`[OK] raíz de verificación …`; borrada al terminar). Arnés: `humo.mjs` (fuera del repositorio, rehecho en esta ejecución porque los de la vuelta anterior se habían borrado) lee `.claude/settings.json` de la raíz, toma el `command` real del `PreToolUse` del guard y lo lanza con `sh -c`, `CLAUDE_PROJECT_DIR=<raíz>` y el payload por stdin; los casos se leen de las tablas de `design.md` §6 y §1.2, de `docs/enforcement.md` (catálogo) y de `docs/verification.md` (tabla del guard), no se teclean. `<dir>` = `C:/Users/rogar/AppData/Local/Temp/claude/s/255847952801/scratchpad/h33/dir`. Comparación con una segunda raíz (`v2`): copia de `stage4` con `.claude/hooks/guard.mjs` = `git show HEAD:.claude/hooks/guard.mjs` (guard promovido en la vuelta 2; `git diff b7087f7 HEAD -- .claude/hooks/guard.mjs` vacío).

| Comprobación | Esperado | Obtenido |
|--------------|----------|----------|
| `cmp stage4/.claude/hooks/guard.mjs <draft>` y `node --check` | Idénticos; sin errores | Idénticos; sin errores |
| `./init.sh` en `stage4` | Código 0, «Entorno listo» | Código 0, `[OK] Entorno listo. Puedes empezar a trabajar.` |
| Humo de la tabla de `docs/verification.md`, punto 3 (18 filas: 6 previas y las 12 de R14) | Código de la columna «Esperado» | `TOTAL 18 · discrepancias 0` (V7-V18 son las 12 de R14; de la primera fila, de dos comandos, se lanza el primero) |
| Humo del catálogo (E1-E44) | Código de la columna «Resultado» | `TOTAL 44 · discrepancias 0` |
| Corpus completo de `design.md` §6 con la columna «Nuevo» (P1-P23, K1-K44, B1-B90; 154 casos) | `Nuevo` | `TOTAL 154 · discrepancias 0` (P 23, K 44, B 87) |
| Correspondencia catálogo-corpus (tabla de §5.4: cada E<n> frente a su fila K/B: mismo agente, herramienta, comando y código) | 44 de 44 iguales | `filas 44, discrepancias con el corpus 0` |
| Corpus completo contra el guard de la vuelta 2 (`v2`) | Solo B88, B89 y B90 distintos de «Nuevo» | `TOTAL 154 · discrepancias 3` (B88, B89, B90: dan 0 y «Nuevo» es 2) |
| Comparación con la vuelta 2 (§8.6) | Solo B88-B90, «0 → 2» | Ver «Comparación con la vuelta 2» |
| Llamadas directas a las funciones exportadas (R12, R31, R39, R40, R41) | Ver «Trazabilidad» | 16 de 16 OK en `stage4` (`unit.mjs`); en `v2`, las tres llamadas de R41 de B88-B90 dan `[]` |
| Viñeta de §5.6 en las tres definiciones de agentes del repositorio (`grep -c "Catálogo de copias hacia fuera del repositorio"`) | 1 en cada una | 1, 1, 1 (sin cambios en esta vuelta) |
| `check` en el repositorio | Código 1, pendiente solo `.claude/hooks/guard.mjs` | Código 1, el de arriba |
| `./init.sh` en el repositorio | Código 0 | Código 0 |

## Humo del catálogo

R48. Medido de nuevo en la vuelta 3 sobre `stage4` (guard del draft de la vuelta 3) con el arnés rehecho; el catálogo no cambió en esta vuelta (`design.md` §5.7) y los códigos obtenidos son los mismos que en la vuelta 2. Cada fila es la del catálogo de `docs/enforcement.md` (leída del documento), con su fila del corpus de la tabla «Correspondencia con el corpus» de `design.md` §5.4. «Esperado» es el «Resultado» del catálogo; «Obtenido», el código del hook. En las 44 filas, agente, herramienta, comando y código coinciden con los de la fila del corpus.

| Ej. | Fila del corpus | Agente | Herramienta | Comando | Esperado | Obtenido |
|-----|-----------------|--------|-------------|---------|----------|----------|
| E1 | K2 | `spec_author` | `Bash` | `cp harness.json <dir>/h.json` | 0 | 0 |
| E2 | K1 | `spec_author` | `Bash` | `cp -r scripts harness.json <dir>/` | 0 | 0 |
| E3 | K3 | `reviewer` | `Bash` | `cp -r scripts <dir>/s` | 0 | 0 |
| E4 | K44 | `spec_author` | `Bash` | `mkdir -p <dir>/r && cp -r scripts harness.json <dir>/r/` | 0 | 0 |
| E5 | K43 | `spec_author` | `Bash` | `cp scripts/harness_common.mjs scripts/draft_flow.mjs <dir>/` | 0 | 0 |
| E6 | K5 | `leader` | `Bash` | `cp -t <dir> harness.json` | 0 | 0 |
| E7 | K42 | `leader` | `Bash` | `cp -r -t <dir> scripts` | 0 | 0 |
| E8 | K37 | `leader` | `Bash` | `echo "$(ls -l)"; cp harness.json <dir>/h.json` | 0 | 0 |
| E9 | K13 | `implementer` | `Bash` | `cp scripts/harness_common.mjs <dir>/c.mjs` | 0 | 0 |
| E10 | K14 | `implementer` | `Bash` | `cp -r .claude <dir>/claude` | 0 | 0 |
| E11 | K19 | `leader` | `PowerShell` | `Copy-Item harness.json <dir>/h.json` | 0 | 0 |
| E12 | K21 | `spec_author` | `PowerShell` | `Copy-Item -Path harness.json -Destination <dir>/h.json` | 0 | 0 |
| E13 | K22 | `reviewer` | `PowerShell` | `Copy-Item -Recurse scripts <dir>/s` | 0 | 0 |
| E14 | K26 | `leader` | `PowerShell` | `Copy-Item -Destination <dir>/h.json harness.json` | 0 | 0 |
| E15 | K20 | `leader` | `PowerShell` | `cp harness.json <dir>/h.json` | 0 | 0 |
| E16 | K29 | `implementer` | `PowerShell` | `Copy-Item scripts/harness_common.mjs <dir>/c.mjs` | 0 | 0 |
| E17 | B84 | `leader` | `Bash` | `cp scripts <dir>/s -r` | 2 | 2 |
| E18 | B18 | `leader` | `Bash` | `cp -rt <dir> scripts` | 2 | 2 |
| E19 | B17 | `leader` | `Bash` | `cp -t<dir> harness.json` | 2 | 2 |
| E20 | B85 | `spec_author` | `Bash` | `cp scripts/*.mjs <dir>/` | 2 | 2 |
| E21 | B86 | `spec_author` | `Bash` | `cp harness.json "$(mktemp -d)/h.json"` | 2 | 2 |
| E22 | B20 | `leader` | `Bash` | `cp harness.json $TMP/h.json` | 2 | 2 |
| E23 | B74 | `leader` | `Bash` | `echo $(ls -l); cp harness.json <dir>/h.json` | 2 | 2 |
| E24 | B73 | `leader` | `Bash` | `x=$(cp harness.json <dir>/h.json)` | 2 | 2 |
| E25 | B35 | `leader` | `Bash` | `bash <<'EOF'⏎cp harness.json <dir>/h.json⏎EOF` | 2 | 2 |
| E26 | B10 | `leader` | `Bash` | `cp -l harness.json <dir>/h.json` | 2 | 2 |
| E27 | B61 | `leader` | `Bash` | `pwsh -c 'Copy-Item harness.json <dir>/h.json'` | 2 | 2 |
| E28 | B81 | `leader` | `PowerShell` | `cp -Path harness.json -Destination <dir>/h.json` | 2 | 2 |
| E29 | B44 | `leader` | `PowerShell` | `cp -r scripts <dir>/s` | 2 | 2 |
| E30 | B45 | `leader` | `PowerShell` | `Copy-Item -Dest <dir>/h.json harness.json` | 2 | 2 |
| E31 | B46 | `leader` | `PowerShell` | `Copy-Item harness.json $env:TEMP/h.json` | 2 | 2 |
| E32 | B87 | `leader` | `PowerShell` | `Copy-Item scripts/* <dir>/s` | 2 | 2 |
| E33 | B47 | `leader` | `PowerShell` | `Copy-Item harness.json,README.md <dir>` | 2 | 2 |
| E34 | B50 | `leader` | `PowerShell` | `Copy-Item harness.json <dir>/h.json -ErrorAction Stop` | 2 | 2 |
| E35 | B58 | `leader` | `PowerShell` | `iex 'Copy-Item harness.json <dir>/h.json'` | 2 | 2 |
| E36 | B59 | `leader` | `PowerShell` | `& { Copy-Item harness.json <dir>/h.json }` | 2 | 2 |
| E37 | B57 | `leader` | `PowerShell` | `Copy-Item harness.json "<dir>/h.json` | 2 | 2 |
| E38 | B3 | `leader` | `Bash` | `cp <dir>/h.json harness.json` | 2 | 2 |
| E39 | B24 | `leader` | `Bash` | `mv harness.json <dir>/h.json` | 2 | 2 |
| E40 | B8 | `implementer` | `Bash` | `cp <dir>/c.mjs scripts/harness_common.mjs` | 2 | 2 |
| E41 | B26 | `implementer` | `Bash` | `mv scripts/harness_common.mjs <dir>/c.mjs` | 2 | 2 |
| E42 | B39 | `leader` | `PowerShell` | `Copy-Item <dir>/h.json harness.json` | 2 | 2 |
| E43 | B62 | `leader` | `PowerShell` | `Move-Item harness.json <dir>/h.json` | 2 | 2 |
| E44 | B77 | `leader` | `PowerShell` | `cp <dir>/x -LP scripts` | 2 | 2 |

Resultado: `TOTAL 44 · discrepancias 0`; correspondencia con el corpus `filas 44, discrepancias con el corpus 0`.

## Comparación con la vuelta 2

R52, `design.md` §8.6. Dos raíces con el mismo `harness.json`, `.claude/settings.json` y `scripts/harness_common.mjs`: `stage4` (guard del draft de la vuelta 3) y `v2`, copia de `stage4` con el guard promovido en la vuelta 2 (`git show HEAD:.claude/hooks/guard.mjs`; `HEAD` no ha tocado el guard desde `b7087f7`: `git diff b7087f7 HEAD -- .claude/hooks/guard.mjs` da 0 líneas). Mismo arnés (`humo.mjs`), mismo `command` real del hook, los 154 casos de §6 con su `<dir>` literal; la comparación la imprime `compare.mjs` sobre los resultados de las dos raíces.

- **Total:** 154 casos en las dos raíces.
- **Controles:** B1 (`Bash`, `echo x > README.md`) 2 en las dos; B36 (`PowerShell`, `'x' > README.md`) 2 en las dos. La comparación vale.
- **Vuelta 2 (`v2`):** 3 discrepancias con la columna «Nuevo» de §6: B88, B89 y B90 dan 0 donde §6 espera 2 (son las filas que esta vuelta cambia).
- **Vuelta 3 (draft, `stage4`):** `TOTAL 154 · discrepancias 0`.
- **Diferencias entre las dos raíces (3):** B88 0→2, B89 0→2, B90 0→2 (R41). Son exactamente las filas de §6.4. Ninguna otra fila cambia y ninguna pasa de 2 a 0; el script imprime «diferencias que no son 0→2: ninguna» y «coinciden con §6.4: true».

La comparación de la vuelta 1 con la vuelta 2 (R42, §8.5: 151 casos, 12 diferencias «0 → 2», las de §6.3) la registró la ejecución anterior y no se repite (no es una task de esta vuelta); su evidencia está en el commit `971e9e2` de este informe.

## Trazabilidad

`H` = arnés `humo.mjs`; corpus de `design.md` §6 («Nuevo»); `E` = catálogo de `docs/enforcement.md`; `V` = tabla de `docs/verification.md`; `U` = `unit.mjs` (llamadas directas a las funciones exportadas del guard de `stage4`; 16 de 16 OK). Todo con el guard del draft de la vuelta 3 en `stage4` salvo lo indicado. Las filas de R1-R51 ya estaban verificadas en la vuelta anterior; aquí se repiten con el draft nuevo (corpus completo de 154 casos, 0 discrepancias) y se indica la prueba concreta. Los números de línea son los de esta ejecución.

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido |
|------|-------------------------------------|--------------------|--------------------|
| R1 | Inspección de la sección «Reproducción» de este informe (tabla P1-P23 vuelta a poner, de `469fb84`); `H` sobre `stage4` con «P» como contraste | La tabla P1-P23 con el código esperado (§1.2) y el obtenido de cada caso, y su línea «Resultado» | Presente: 23 filas, `TOTAL 23 · discrepancias 0` (vuelta 1, guard de partida). Contraste de esta vuelta: el arnés lee la tabla de §1.2 y su código coincide con la columna «Partida» de la fila K/B correspondiente del corpus en las 23 filas (P9 y P10 usan `hl.json` y `hs.json` como destino y B10 y B11, `h.json`: es solo el nombre del archivo); con el draft, P1-P23 dan el código de «Nuevo» (`TOTAL 23 · discrepancias 0`) |
| R2 | Lectura de `bashProtectedTargets` y `legacyProtectedTargets(…, allowCp)` del draft; `H` K1-K16, K37, K38 | Orígenes no cuentan; K en 0 | Sin cambios en la lectura (el draft solo añade la regla de posición); K1-K16, K37, K38 en 0 |
| R3 | `H` K1-K12, K18, K35-K38, K42-K44, B33, B34 | K en 0; B33 y B34 en 2 | Coincide |
| R4 | `H` K13, K14, K17 | 0, 0, 0 | 0, 0, 0 |
| R5 | `H` K15, K16, B2 | 0, 0, 2 | 0, 0, 2 |
| R6 | `H` B3-B7, B69-B71; `U`: `bashProtectedTargets("cp <dir>/h.json -t <dir> scripts")` | 2; `["scripts"]` | 2 en las ocho; `["scripts"]` |
| R7 | `H` B8, B9, B68 | 2 | 2, 2, 2 |
| R8 | `H` B10-B22, B84-B86 | 2 | 2 en las 16 |
| R9 | `H` B23, B72-B76 y lectura de `bashAnalysis` (`degraded` propagado, sin cambios en esta vuelta) | 2 | 2 en las seis |
| R10 | `H` B24, B25 | 2 | 2, 2 |
| R11 | `H` B26 | 2 | 2 |
| R12 | `H` K19-K28, K39, K40, B66, B67; `U`: `powershellProtectedTargets("cp harness.json <dir>/h.json")` | K en 0, B en 2; `[]` | Coincide; `[]` |
| R13 | `H` B30-B32 | 2 | 2, 2, 2 |
| R14 | `grep -n "Copia desde rutas protegidas hacia fuera\|Movimiento desde una ruta protegida\|Copia con enlace\|Copy-Item -Path harness.json\|Move-Item harness.json\|POSIXLY_CORRECT=1 cp <dir>/guard.mjs\|cp <dir>/x -LP scripts\|cp -LP <dir>/x progress/x.md" docs/verification.md` y lectura de la tabla; `V` | Las 12 filas de §5.2 con su código (la última, `cp -LP <dir>/x progress/x.md`, `spec_author`, `PowerShell`, 2) | Líneas 344-355 de `docs/verification.md` (12 filas; el `grep` da 8 líneas, entre ellas la 355, nueva); `V7`-`V18` con su código, `TOTAL 18 · discrepancias 0` |
| R15 | `grep -n "ruta absoluta literal de ese directorio" docs/verification.md` | La frase sobre `<dir>` | Línea 375 |
| R16 | Lectura de «Copias con `cp`» (`docs/enforcement.md`, línea 114) frente a §5.1 | Texto de §5.1 con la regla de posición y la remisión a «Limitaciones conocidas» | Presente (sin cambios en esta vuelta) |
| R17 | `grep -n "orígenes de un \`cp\` analizable" docs/enforcement.md` | Una coincidencia | Línea 215 |
| R18 | Lectura de «Permisos por agente» y de «Draft de enforcement», «Limitaciones» (sin cambios en la vuelta 3); `H` K13, K14, K29, K30 | Frases de §5.1; K en 0 | Presentes; K13, K14, K29, K30 en 0 |
| R19 | Lectura de «Limitaciones conocidas»: viñetas «opción después de un argumento posicional» (línea 970), «análisis degradado», supuesto de `cp` y `copy` (líneas 985-994, con «cuentan sus valores y, sin `-Destination`, todos los argumentos posicionales»); `grep -c "nunca a una ruta protegida" docs/enforcement.md`; `H` B35, B71-B76 | Viñetas de §5.1 y §5.7; `grep` da 0; B en 2 | Presentes; `grep` da 0; B35, B71-B76 en 2 |
| R20 | `git diff --stat -- .claude`; `node scripts/draft_flow.mjs check 33-…`; `git log --format=%h\ %s -- .claude/hooks/guard.mjs` | Guard sin tocar; draft pendiente (código 1) | Sin salida del `diff`; `check` código 1 con un solo `[PEND]` (`.claude/hooks/guard.mjs`). La promoción y el commit `Agente: humano` quedan para T24; las promociones anteriores son `6b262aa` y `b7087f7` |
| R21 | Sección «Draft de enforcement (vuelta 3)» de este informe | Humo de R14 (12 filas) y corpus completo sobre `stage` | 12 de 12 (`V7`-`V18`) y 154 de 154 |
| R22 | `H … "P,K,B"` sobre `stage4` | Código de «Nuevo» | `TOTAL 154 · discrepancias 0`; se repite tras la promoción (T7) |
| R23 | Comparación diferencial con el guard de partida: es del reviewer (T7, §8.2) | Pendiente de T7 | Pendiente de T7. Previo: columna «Nuevo» con el draft, 154 de 154; controles B1 y B36 en 2 |
| R24 | Humo de R14 en el repositorio y prueba con agentes reales: reviewer y leader (T7, §8.3), tras la promoción | Pendiente de T7 | Pendiente de T7. Previo: 12 de 12 sobre `stage4` |
| R25 | Inspección de este informe | Una comprobación por cada `R<n>` | Esta tabla (R1-R52) |
| R26 | `node scripts/draft_flow.mjs check 33-…` y `./init.sh` | Al cierre, ambos con 0. Ahora: `check` en 1 e `init.sh` en 0 | Ahora: `check` 1 e `init.sh` 0. El 0 de `check` llega tras la promoción (T8) |
| R27 | `test -d specs/33-…/draft` | Al cierre, código 1 | Ahora el draft existe (guard pendiente de promoción); se borra en T8 |
| R28 | Lectura de `powershellAnalysis` y `powershellProtectedTargets` del draft; `H` K19-K32 | K en 0 | Coincide |
| R29 | `H` K29, K30, K33 | 0, 0, 0 | 0, 0, 0 |
| R30 | `H` K31, K32, B37 | 0, 0, 2 | 0, 0, 2 |
| R31 | Lectura de la rama `PS_COPY` de `psCommandTargets`; `H` K21, K25, K27, K30, K32, K34, K41, B38; `U`: `powershellWriteTargets` de `Copy-Item -Path/-Destination` fuera y dentro y de `Copy-Item <dir>/x -LP progress/x.md` | K en 0, B38 en 2; `[]`, `["progress/h.json"]`, `[]` | Coincide en los ocho; `[]`, `["progress/h.json"]`, `[]` |
| R32 | `H` B39-B42, B77-B79 | 2 | 2 en las siete |
| R33 | `H` B43 | 2 | 2 |
| R34 | `H` B44-B56, B87 | 2 | 2 en las 14 |
| R35 | `H` B57-B61 | 2 | 2 en las cinco |
| R36 | `H` B62-B64 | 2 | 2 en las tres |
| R37 | `H` B65 | 2 | 2 |
| R38 | Lectura de «Copias con `Copy-Item` en PowerShell» (frase «Con el nombre `cp` o `copy` no se admiten …», línea 150) y de «Qué escribe cada agente» (viñeta de `Bash` y `PowerShell`, líneas 343-356) frente a §5.1 y §5.7; `grep -c "el posicional que le corresponde" docs/enforcement.md` (solo el de `Copy-Item`/`cpi`); contraste con las llamadas directas de R41 | Textos de §5.1; de un `cp`/`copy` con el grupo origen cuentan sus valores y, sin `-Destination`, todos los argumentos posicionales; el texto no dice «el posicional que le corresponde» de ese `cp`/`copy` | Presentes: «De un `Copy-Item` o `cpi` con destino, solo el destino … De un `cp` o `copy` sin `-Path`… lo mismo. De un `cp` o `copy` con alguno de ellos cuentan sus valores y, sin `-Destination`, todos los argumentos posicionales…»; el `grep` da 1 (la de `Copy-Item`/`cpi`); coincide con las cuatro llamadas de `U` (`["progress/x.md"]`) |
| R39 | Lectura de `cpDestinations` del draft (`if (positional.length) return null;` antes de tratar la opción, tras el `--`); `H` K35, K36, K42, B6, B68-B71, B84; `U`: `cp <dir>/h.json -t <dir> scripts` y `cp scripts <dir>/s -r` en `bashProtectedTargets`, `cp -t <dir> harness.json`, `cp harness.json -- <dir>/h.json`, `legacyProtectedTargets(…, allowCp)` de `cp harness.json <dir>/h.json -t scripts` | K en 0, B en 2; `["scripts"]`, `["scripts"]`, `[]`, `[]`, `["harness.json","scripts"]` | Coincide en los 9 casos del arnés y en los cinco de `U` |
| R40 | Lectura de `psCopyDestination` del draft (`isSource && NATIVE_CP_NAMES.has(toks[0].toLowerCase())`); `H` K39, K40, B77-B82; `U`: `powershellProtectedTargets("cp <dir>/x -LP scripts")` y `("cp -Path harness.json -Destination <dir>/h.json")`; contraste con `Copy-Item <dir>/x -LP scripts` | K en 0, B en 2; `["scripts"]`, `["harness.json"]`; `[]` | Coincide; `["scripts"]`, `["harness.json"]`; `[]` |
| R41 | Lectura de la rama `PS_COPY` de `psCommandTargets` del draft (excepción de `cp` y `copy`: `hasDestination ? named : [...named, ...split(positional)]`); `H` K41, B83, B88-B90; `U`: `powershellWriteTargets(<comando>, <raíz>)` con `cp <dir>/x -LP progress/x.md`, `cp -LP <dir>/x progress/x.md`, `copy -Path <dir>/x progress/x.md` y `cp -LiteralPath <dir>/x progress/x.md`; contraste con `v2` | K41 en 0, B83 y B88-B90 en 2; `["progress/x.md"]` en las cuatro | K41 0; B83, B88, B89, B90 2; `["progress/x.md"]` en las cuatro. En `v2` (guard de la vuelta 2): `["progress/x.md"]` en la primera y `[]` en las otras tres, y B88-B90 dan 0 |
| R42 | Evidencia de la vuelta anterior: `git show 971e9e2:specs/33-…/process_implementer.md`, sección «Comparación con la vuelta 1» (no es una task de esta vuelta) | Controles, total y diferencias: solo §6.3, «0 → 2» | 151 casos, B1 y B36 en 2/2; 12 diferencias, todas las de §6.3 (vuelta anterior; la sección ya no está en este informe, que ahora lleva la comparación con la vuelta 2) |
| R43 | `grep -c "^#### Catálogo de copias hacia fuera del repositorio$" docs/enforcement.md`; `grep -n "^#### " docs/enforcement.md`; `grep -c "^| E[0-9]* |" docs/enforcement.md` | 1; la subsección entre «Destino real…» (línea 88) y «Qué escribe cada agente»; 44 filas | 1; líneas 88, 239 y 322; 44 (E1-E44 sin huecos, introducción y tres tablas como §5.4) |
| R44 | Inspección de la segunda tabla: cada número de «Alternativa» (E3, E5, E7, E6, E4, E1, E8, E11, E12, E13, E14) | Todos en la primera tabla (E1-E16) | Todos están |
| R45 | Inspección del catálogo frente a la tabla «Falsos positivos de R19» de §5.4 | Cada falso positivo con sus filas bloqueadas | Copia de `PowerShell` no analizable E29-E34; texto evaluado o bloque E27, E35, E36; sin delimitar E37; heredoc E25; opciones/`$`/`*`/`~` E18-E22; opción tras posicional E17; análisis degradado E23, E24; `cp` con `-Path` E28 |
| R46 | `grep -c "Ejemplos y alternativas: «Catálogo de copias hacia fuera del repositorio»." docs/enforcement.md` | 2 | 2 |
| R47 | `grep -n "\*\*Catálogo de copias.\*\*" docs/verification.md` | Una línea del punto 3, entre la tabla del guard y «Cómo ejecutarlo sin armar rutas por partes» | Línea 357 (tabla hasta la 355; «Cómo ejecutarlo…» en la 366) |
| R48 | Sección «Humo del catálogo» de este informe | 44 filas con fila del corpus, esperado y obtenido, iguales | 44 de 44 iguales (medido de nuevo en la vuelta 3 sobre `stage4`) |
| R49 | Humo del catálogo en el repositorio: es del reviewer (T7) | Pendiente de T7 | Pendiente de T7. Previo: 44 de 44 sobre `stage4` |
| R50 | `grep -c "Catálogo de copias hacia fuera del repositorio" .claude/agents/{spec_author,implementer,reviewer}.md` en el repositorio (los drafts ya están promovidos); lectura de la posición | 1 en cada uno; viñeta tras «✅ Ante una duda…» | 1, 1, 1; la viñeta va justo tras «Ante una duda» (líneas 122, 264 y 395); sin cambios en esta vuelta |
| R51 | `node scripts/draft_flow.mjs check 33-…` (las tres definiciones ya no figuran como `[PEND]`) y `git log --format=%B -- .claude/agents/spec_author.md .claude/agents/implementer.md .claude/agents/reviewer.md`: promoción del humano en `b7087f7` | Las tres sin pendientes; los únicos commits que las tocan son la promoción, con `Agente: humano` | `check` solo lista el guard; la promoción es `b7087f7` (T16, que marca el `implementer` en el cierre) |
| R52 | Sección «Comparación con la vuelta 2» de este informe (`compare.mjs` sobre `stage4` y `v2`) | Controles B1 y B36 en 2 en las dos; 154 casos; diferencias = §6.4 (B88, B89, B90), todas «0 → 2» | Controles 2/2 y 2/2; 154 casos; 3 diferencias, B88, B89 y B90, «0 → 2»; ninguna otra y ninguna «2 → 0»; «coinciden con §6.4: true» |

## Hallazgos y notas para el leader

1. **El draft sigue basado en el guard de la rama, no en el de `origin/main`.** Igual que en la vuelta 1: `origin/main` cambió `.claude/hooks/guard.mjs` (feature 29). El `/sync-main` va tras todo el desarrollo (decisión del humano). Con los cambios de esta vuelta el draft sigue tocando solo `cpDestinations`, `psCopyDestination` y `psCommandTargets`, más lo de la vuelta 1.
2. **Los arneses de la ejecución anterior se habían borrado**; se rehicieron (`humo.mjs`, `compare.mjs`, `unit.mjs`, fuera del repositorio, en la carpeta temporal de la sesión). El arnés lee los casos de las tablas de `design.md` (§1.2 y §6), del catálogo de `docs/enforcement.md` y de la tabla de `docs/verification.md`, así que cualquier fila nueva de esos documentos entra sin teclearla. Confirmó que la tabla de «Correspondencia con el corpus» sigue exacta (44 de 44) y que P9 y P10 solo difieren de B10 y B11 en el nombre del archivo de destino (`hl.json`, `hs.json`; mismo código).
3. **Una expectativa mal escrita de `unit.mjs` en el primer intento** (la firma de `legacyProtectedTargets` es `(text, source, protectedPaths, root, allowCp)`): se corrigió el arnés, no el draft. Un fallo de mi primera versión del arnés al leer la tabla de correspondencia (un `match` solapado dejaba 22 filas sin fila del corpus) también era del arnés.
4. El guard bloqueó cuatro llamadas mías por construir destinos de escritura con una variable (`> $H/…`, `sed -i humo.mjs` sin ruta) o por un `node -e` con `=>` y comillas: no se rodearon. Se repitieron con rutas absolutas literales y con `Write`/`Edit` en su propia llamada (los scripts en archivos), como pide `docs/verification.md`, punto 3, «Cómo ejecutarlo sin armar rutas por partes».
5. **Estado final del draft.** `check` sale con 1 con solo `.claude/hooks/guard.mjs` pendiente (T24); el `.draft` difiere del guard promovido en 11 líneas de `diff` (el comentario y la línea de R41). Las tres definiciones de agentes no tienen draft pendiente.

## Issues sugeridos

Ninguno nuevo. Los de la vuelta 1 (reconocer la redefinición de `cp`/`copy` por `alias` o funciones; rebasar los drafts cuando `origin/main` cambia el mismo archivo) los recoge el leader (la issue unificada #52 que anota `history.md`) y no se repiten aquí.

## Cierre (ejecución tras el APPROVED)

El reviewer aprobó (`process_reviewer.md`, `**Veredicto:** APPROVED`, vuelta 1/3 de la serie nueva).

| Paso | Comprobación | Resultado |
|------|--------------|-----------|
| Tasks | T7, T8, T16 y T24 marcadas `[x]`; `grep -c "^- \[ \]" tasks.md` | 0 pendientes |
| Draft | `node scripts/draft_flow.mjs check 33-…` antes de borrar | código 0, «sin cambios pendientes» (guard y tres agentes ya promovidos, `b7087f7` y `4b654e2`, con `Agente: humano`) |
| Borrado | `specs/33-…/draft/` borrado; `ls specs/33-…/` | sin `draft/` |
| Acciones humanas | `progress/human_actions/33-…/` | no existía; ningún script que listar |
| Estado | `feature.json` | `"status": "done"` |
| Historia | Bitácora con la entrada de cierre y las 15 intervenciones del humano copiadas literalmente; Sesión actual con la plantilla | hecho |
| `./init.sh` | ver la salida final registrada por el leader al commitear | salió con código 0 tras el cierre («Entorno listo»); solo `[WARN]` de frontend/ y backend/ (comandos tbd) |
