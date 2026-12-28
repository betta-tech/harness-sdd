# Implementación — feature 33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo

**Resultado:** done

Vuelta 1/3 de la serie nueva (pedido de cambio del 2026-12-28: cambios 2, 3 y 4 del reviewer y catálogo de ejemplos). Hechas T11, T12, T13, T14, T15, T17, T18 y T19; T1-T6, T9 y T10 venían hechas. Los drafts de `.claude/hooks/guard.mjs`, `.claude/agents/spec_author.md`, `.claude/agents/implementer.md` y `.claude/agents/reviewer.md` quedan **pendientes de promoción por el humano** (T16); T7 y T8 son del reviewer y del cierre.

## Archivos tocados

| Archivo | Cambio | Task |
|---------|--------|------|
| `docs/enforcement.md` | «Copias con `cp`» (opciones delante del primer posicional, opción después de un posicional, remisión a «Limitaciones conocidas»); «Copias con `Copy-Item` en PowerShell» (`cp`/`copy` sin el grupo origen); «Qué escribe cada agente» (excepción de `cp`/`copy`); dos viñetas nuevas de «Falsos positivos que se mantienen» y la viñeta del supuesto de `cp` y `copy` sustituida entera. Textos de `design.md` §5.1 y §5.3 | T11 |
| `docs/enforcement.md` | Subsección nueva «Catálogo de copias hacia fuera del repositorio» (`####`, entre «Destino real de escritura vs. texto citado» y «Qué escribe cada agente»; E1-E44) y la frase de remisión al final de los dos bloques de copias. Texto de `design.md` §5.4 | T17 |
| `docs/verification.md` | Punto 3: dos filas nuevas al final de la tabla de casos del guard (`POSIXLY_CORRECT=1 cp …`, `cp <dir>/x -LP scripts`) y el párrafo «Catálogo de copias». Textos de `design.md` §5.2 y §5.5 | T12, T18 |
| `specs/33-…/draft/_claude/hooks/guard.mjs.draft` | `cpDestinations`: una opción con algún posicional ya visto devuelve `null` (R39). `psCopyDestination`: con `cp`/`copy`, un parámetro del grupo origen devuelve `null` (R40; constante `NATIVE_CP_NAMES`). Rama `PS_COPY` de `psCommandTargets`: con `cp`/`copy` y `sourceNamed`, lo del guard de partida (R41). +14 líneas, ninguna borrada | T13, T14 |
| `specs/33-…/draft/_claude/agents/{spec_author,implementer,reviewer}.md.draft` | Creados con `draft_flow.mjs add`; una viñeta de `design.md` §5.6 tras «✅ Ante una duda…» (la del `implementer` es distinta). +8, +11 y +8 líneas, ninguna borrada | T19 |
| `specs/33-…/tasks.md`, `history.md`, este informe | Marcas `[x]` (T11-T15, T17-T19), Sesión actual, informe | — |

`.claude/hooks/guard.mjs` y las tres definiciones de agentes **no se modificaron** en su sitio (`git diff --stat -- .claude` sin salida). Los arneses y las raíces de `stage` viven en la carpeta temporal de la sesión, fuera del repositorio, y se borraron al terminar.

## Reproducción

Hecha en la vuelta 1 (T1, R1): P1-P23 con el guard de partida, `TOTAL 23 · discrepancias 0`, y la columna «Partida» del corpus de entonces (98 de 98). No se repite en la vuelta 2 (no es una task de esta vuelta).

## Draft de enforcement (vuelta 2)

`node scripts/draft_flow.mjs check 33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo` (código de salida 1):

```text
[PEND]  .claude/agents/implementer.md (modificado)
[PEND]  .claude/agents/reviewer.md (modificado)
[PEND]  .claude/agents/spec_author.md (modificado)
[PEND]  .claude/hooks/guard.mjs (modificado)
```

| Destino | Tipo |
|---------|------|
| `.claude/hooks/guard.mjs` | modificado (pendiente de promoción) |
| `.claude/agents/spec_author.md` | modificado (pendiente de promoción) |
| `.claude/agents/implementer.md` | modificado (pendiente de promoción) |
| `.claude/agents/reviewer.md` | modificado (pendiente de promoción) |

Raíz de verificación: `node scripts/draft_flow.mjs stage 33-… C:/Users/rogar/AppData/Local/Temp/claude/s/255847952801/scratchpad/h33/stage3` (`[OK] raíz de verificación …`; borrada al terminar). Se hizo una primera raíz (`stage2`) y, tras reflujar la viñeta del `implementer` (hallazgo 2), una segunda (`stage3`); lo que sigue es de `stage3` y `stage2` dio lo mismo. Arnés: `humo.mjs` (fuera del repositorio) lee `.claude/settings.json` de la raíz, toma el `command` real del `PreToolUse` del guard y lo lanza con `sh -c`, `CLAUDE_PROJECT_DIR=<raíz>` y el payload por stdin; los casos se leen de las tablas de `design.md` §6, de `docs/enforcement.md` (catálogo) y de `docs/verification.md` (tabla del guard), no se teclean. `<dir>` = `C:/Users/rogar/AppData/Local/Temp/claude/s/255847952801/scratchpad/h33/dir`.

| Comprobación | Esperado | Obtenido |
|--------------|----------|----------|
| `cmp stage3/.claude/hooks/guard.mjs <draft>` y `node --check` | Idénticos; sin errores | Idénticos; sin errores |
| `./init.sh` en `stage3` | Código 0, «Entorno listo» | Código 0, `[OK] Entorno listo. Puedes empezar a trabajar.` |
| Humo de la tabla de `docs/verification.md`, punto 3 (17 filas: 6 previas y las 11 de R14) | Código de la columna «Esperado» | `TOTAL 17 · discrepancias 0` (V7-V17 son las 11 de R14) |
| Humo del catálogo (E1-E44) | Código de la columna «Resultado» | `TOTAL 44 · discrepancias 0` |
| Corpus completo de `design.md` §6 con la columna «Nuevo» (P1-P23, K1-K44, B1-B87; 151 casos) | `Nuevo` | `TOTAL 151 · discrepancias 0` |
| Correspondencia catálogo-corpus (tabla de §5.4: cada E<n> frente a su fila K/B: mismo agente, herramienta, comando, código esperado y obtenido) | 44 de 44 iguales | 44 de 44 iguales |
| Comparación con la vuelta 1 (§8.5) | Solo las filas de §6.3, «0 → 2» | Ver «Comparación con la vuelta 1» |
| Llamadas directas a las funciones exportadas (R12, R31, R39, R40, R41) | Ver «Trazabilidad» | 15 de 15 OK |
| Viñeta de §5.6 en las tres definiciones de `stage3` (`grep -c "Catálogo de copias hacia fuera del repositorio"`) | 1 en cada una; solo líneas añadidas | 1, 1, 1; +8, +11, +8 líneas y 0 borradas respecto a `HEAD` |
| `check` en el repositorio | Código 1, pendientes solo los cuatro destinos | Código 1, los cuatro de arriba |
| `./init.sh` en el repositorio | Código 0 | Código 0 |

## Humo del catálogo

R48. Cada fila es la del catálogo de `docs/enforcement.md` (leída del documento), con su fila del corpus de la tabla «Correspondencia con el corpus» de `design.md` §5.4. «Esperado» es el «Resultado» del catálogo; «Obtenido», el código del hook. En las 44 filas, agente, herramienta, comando y código coinciden con los de la fila del corpus.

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

## Comparación con la vuelta 1

R42, `design.md` §8.5. Dos raíces con el mismo `harness.json`, `.claude/settings.json` y `scripts/harness_common.mjs`: `stage3` (guard del draft) y una raíz con el guard promovido en la vuelta 1 (`git show HEAD:.claude/hooks/guard.mjs`; `HEAD` es posterior al commit `6b262aa` y no ha tocado el guard). Mismo arnés, mismo `command` real del hook, los 151 casos de §6 con su `<dir>` literal.

- **Total:** 151 casos en las dos raíces.
- **Controles:** B1 (`Bash`, `echo x > README.md`) 2 en las dos; B36 (`PowerShell`, `'x' > README.md`) 2 en las dos. La comparación vale.
- **Vuelta 1:** 12 discrepancias con la columna «Nuevo» de §6, todas en filas que esta vuelta cambia (dan 0 donde §6 espera 2).
- **Vuelta 2 (draft):** `TOTAL 151 · discrepancias 0`.
- **Diferencias entre las dos raíces (12):** B68 0→2, B69 0→2, B70 0→2, B71 0→2, B84 0→2 (R39); B77 0→2, B78 0→2, B79 0→2, B80 0→2, B81 0→2, B82 0→2 (R40); B83 0→2 (R41). Son exactamente las filas de §6.3. Ninguna otra fila cambia y ninguna pasa de 2 a 0; el script de comparación imprime «diferencias que no son 0→2: ninguna» y «coinciden con §6.3: true».

## Trazabilidad

`H` = arnés `humo.mjs`; corpus de `design.md` §6 («Nuevo»); `E` = catálogo de `docs/enforcement.md`; `V` = tabla de `docs/verification.md`; `U` = `unit.mjs` (llamadas directas a las funciones exportadas del guard de `stage3`; 15 de 15 OK). Todo con el guard del draft en `stage3` salvo lo indicado. Las filas de R1-R38 ya estaban verificadas en la vuelta 1 con el draft anterior; aquí se repiten con el draft nuevo (corpus completo, 0 discrepancias) y se indica la prueba concreta.

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido |
|------|-------------------------------------|--------------------|--------------------|
| R1 | Sección «Reproducción» (vuelta 1) | P1-P23 con el código de §1.2 | 23 de 23 (vuelta 1) |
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
| R14 | `grep -n "Copia desde rutas protegidas hacia fuera\|…\|POSIXLY_CORRECT=1 cp <dir>/guard.mjs\|cp <dir>/x -LP scripts" docs/verification.md`; `V` | Las 11 filas de §5.2 con su código | Líneas 344-354 de `docs/verification.md` (11 filas); `V7`-`V17` con su código, 17 de 17 |
| R15 | `grep -n "ruta absoluta literal de ese directorio" docs/verification.md` | La frase sobre `<dir>` | Línea 374 |
| R16 | Lectura de «Copias con `cp`» (`docs/enforcement.md`, línea 114) frente a §5.1 | Texto de §5.1 con la regla de posición y la remisión a «Limitaciones conocidas» | Presente |
| R17 | `grep -n "orígenes de un \`cp\` analizable" docs/enforcement.md` | Una coincidencia | Línea 215 |
| R18 | Lectura de «Permisos por agente» y de «Draft de enforcement», «Limitaciones» (sin cambios en la vuelta 2); `H` K13, K14, K29, K30 | Frases de §5.1; K en 0 | Presentes; K13, K14, K29, K30 en 0 |
| R19 | Lectura de «Limitaciones conocidas»: viñetas «opción después de un argumento posicional» (línea 968), «análisis degradado», supuesto de `cp` y `copy` (línea 985); `grep -c "nunca a una ruta protegida" docs/enforcement.md`; `H` B35, B71-B76 | Viñetas de §5.1; `grep` da 0; B en 2 | Presentes; `grep` da 0; B35, B71-B76 en 2 |
| R20 | `git diff --stat -- .claude` y `node scripts/draft_flow.mjs check 33-…` | Guard y agentes sin tocar; draft pendiente (código 1) | Sin salida; código 1 con los cuatro `[PEND]`. La promoción y el commit `Agente: humano` quedan para T16 |
| R21 | Sección «Draft de enforcement (vuelta 2)» de este informe | Humo de R14 y corpus completo sobre `stage` | 11 de 11 y 151 de 151 |
| R22 | `H … "P,K,B"` sobre `stage3` | Código de «Nuevo» | `TOTAL 151 · discrepancias 0`; se repite tras la promoción (T7) |
| R23 | Comparación diferencial con el guard de partida: es del reviewer (T7, §8.2) | Pendiente de T7 | Pendiente de T7. Previo: columna «Nuevo» con el draft, 151 de 151; controles B1 y B36 en 2 |
| R24 | Humo de R14 en el repositorio y prueba con agentes reales: reviewer y leader (T7, §8.3), tras la promoción | Pendiente de T7 | Pendiente de T7. Previo: 11 de 11 sobre `stage3` |
| R25 | Inspección de este informe | Una comprobación por cada `R<n>` | Esta tabla (R1-R51) |
| R26 | `node scripts/draft_flow.mjs check 33-…` y `./init.sh` | Al cierre, ambos con 0. Ahora: `check` en 1 e `init.sh` en 0 | Ahora: `check` 1 e `init.sh` 0. El 0 de `check` llega tras la promoción (T8) |
| R27 | `test -d specs/33-…/draft` | Al cierre, código 1 | Ahora el draft existe (pendiente de promoción); se borra en T8 |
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
| R38 | Lectura de «Copias con `Copy-Item` en PowerShell» (frase «Con el nombre `cp` o `copy` no se admiten …») y de «Qué escribe cada agente» (excepción de `cp`/`copy`) frente a §5.1 | Textos de §5.1 | Presentes |
| R39 | Lectura de `cpDestinations` del draft (`if (positional.length) return null;` antes de tratar la opción, tras el `--`); `H` K35, K36, K42, B6, B68-B71, B84; `U`: `cp <dir>/h.json -t <dir> scripts` y `cp scripts <dir>/s -r` en `bashProtectedTargets`, `cp -t <dir> harness.json`, `cp harness.json -- <dir>/h.json`, `legacyProtectedTargets(…, allowCp)` de `cp harness.json <dir>/h.json -t scripts` | K en 0, B en 2; `["scripts"]`, `["scripts"]`, `[]`, `[]`, `["harness.json","scripts"]` | Coincide en los 9 casos del arnés y en los cinco de `U` |
| R40 | Lectura de `psCopyDestination` del draft (`isSource && NATIVE_CP_NAMES.has(toks[0].toLowerCase())`); `H` K39, K40, B77-B82; `U`: `powershellProtectedTargets("cp <dir>/x -LP scripts")` y `("cp -Path harness.json -Destination <dir>/h.json")`; contraste con `Copy-Item <dir>/x -LP scripts` | K en 0, B en 2; `["scripts"]`, `["harness.json"]`; `[]` | Coincide; `["scripts"]`, `["harness.json"]`; `[]` |
| R41 | Lectura de la rama `PS_COPY` de `psCommandTargets` (excepción de `cp` y `copy`); `H` K41, B83; `U`: `powershellWriteTargets("cp <dir>/x -LP progress/x.md", <raíz>)` | K41 en 0, B83 en 2; `["progress/x.md"]` | K41 0, B83 2; `["progress/x.md"]` |
| R42 | Sección «Comparación con la vuelta 1» de este informe | Controles, total y diferencias: solo §6.3, «0 → 2» | 151 casos, B1 y B36 en 2/2; 12 diferencias, todas las de §6.3 |
| R43 | `grep -c "^#### Catálogo de copias hacia fuera del repositorio$" docs/enforcement.md`; `grep -n "^#### " docs/enforcement.md`; `grep -c "^| E[0-9]* |" docs/enforcement.md` | 1; la subsección entre «Destino real…» (línea 88) y «Qué escribe cada agente»; 44 filas | 1; líneas 88, 239 y 322; 44 (E1-E44 sin huecos, introducción y tres tablas como §5.4) |
| R44 | Inspección de la segunda tabla: cada número de «Alternativa» (E3, E5, E7, E6, E4, E1, E8, E11, E12, E13, E14) | Todos en la primera tabla (E1-E16) | Todos están |
| R45 | Inspección del catálogo frente a la tabla «Falsos positivos de R19» de §5.4 | Cada falso positivo con sus filas bloqueadas | Copia de `PowerShell` no analizable E29-E34; texto evaluado o bloque E27, E35, E36; sin delimitar E37; heredoc E25; opciones/`$`/`*`/`~` E18-E22; opción tras posicional E17; análisis degradado E23, E24; `cp` con `-Path` E28 |
| R46 | `grep -c "Ejemplos y alternativas: «Catálogo de copias hacia fuera del repositorio»." docs/enforcement.md` | 2 | 2 |
| R47 | `grep -n "\*\*Catálogo de copias.\*\*" docs/verification.md` | Una línea del punto 3, entre la tabla del guard y «Cómo ejecutarlo sin armar rutas por partes» | Línea 356 (tabla hasta la 354; «Cómo ejecutarlo…» en la 365) |
| R48 | Sección «Humo del catálogo» de este informe | 44 filas con fila del corpus, esperado y obtenido, iguales | 44 de 44 iguales |
| R49 | Humo del catálogo en el repositorio: es del reviewer (T7) | Pendiente de T7 | Pendiente de T7. Previo: 44 de 44 sobre `stage3` |
| R50 | `grep -c "Catálogo de copias hacia fuera del repositorio" .claude/agents/{spec_author,implementer,reviewer}.md` en `stage3`; `diff` contra `HEAD`; lectura de la posición | 1 en cada uno; viñeta tras «✅ Ante una duda…» | 1, 1, 1; +8, +11, +8 líneas, 0 borradas; la viñeta va justo tras «Ante una duda» (líneas 124, 266 y 397) |
| R51 | `node scripts/draft_flow.mjs check 33-…` con 0 tras la promoción y `git log` de los tres archivos: es del humano y del leader (T16) | Pendiente de T16 | Pendiente de T16. Ahora: las tres definiciones figuran como `[PEND]` en `check` |

## Hallazgos y notas para el leader

1. **El draft sigue basado en el guard de la rama, no en el de `origin/main`.** Igual que en la vuelta 1: `origin/main` cambió `.claude/hooks/guard.mjs` (feature 29). El `/sync-main` va tras todo el desarrollo (decisión del humano). Con los cambios de esta vuelta el draft sigue tocando solo `cpDestinations`, `psCopyDestination` y `psCommandTargets`, más lo de la vuelta 1.
2. **El texto de §5.6 del `implementer` incumple la comprobación de R50 tal cual está escrito, y la frase de remisión de R46 también si se parte entre líneas.** En `design.md` §5.6 la viñeta del `implementer` parte «Catálogo de copias hacia fuera del repositorio» entre dos líneas, y `grep -c` de §8.4 daría 0. Se reajustaron los saltos de línea de esa viñeta (mismo texto, sin ninguna palabra cambiada) para que la frase quede en una sola línea; lo mismo con la frase «Ejemplos y alternativas: …» de «Copias con `cp`», que `grep -c` de R46 exige en una sola línea. Sin cambio de contenido. Para el futuro: al redactar textos que se comprueban con `grep`, no partir la frase buscada entre líneas.
3. **Dos comprobaciones de `U` del primer intento del arnés eran expectativas mal escritas, no fallos del draft:** `Copy-Item <dir>/x -LP scripts` da `[]` porque con el cmdlet `scripts` es el origen y `<dir>/x` el destino (es el contraste de R40); y `bashProtectedTargets` une el análisis actual con el del guard original y repite el candidato (`["scripts","scripts"]`). Se corrigió el arnés (ver `U` arriba).
4. Los arneses se escribieron con `Write`/`Edit` en su propia llamada y se ejecutaron en otra. El guard bloqueó tres llamadas mías por usar variables sin expandir (`$S`) o rutas relativas al directorio de trabajo (`sed -i unit.mjs`, `tee emap_out.txt`) como destino de escritura, y una por un `python3 -c` que citaba `.claude/settings.json`: no se rodearon, se repitieron con rutas absolutas literales y con `Read`/`Edit`.

## Issues sugeridos

Ninguno nuevo. Los de la vuelta 1 (reconocer la redefinición de `cp`/`copy` por `alias` o funciones; rebasar los drafts cuando `origin/main` cambia el mismo archivo) los recoge el leader (la issue unificada #52 que anota `history.md`) y no se repiten aquí.
