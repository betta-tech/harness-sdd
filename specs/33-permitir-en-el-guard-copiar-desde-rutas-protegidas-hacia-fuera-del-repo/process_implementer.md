# Implementación — feature 33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo

**Resultado:** done

Vuelta 1/3. El draft de `.claude/hooks/guard.mjs` queda **pendiente de promoción por el humano** (T7 y T8 son del reviewer y del cierre).

## Archivos tocados

| Archivo | Cambio | Task |
|---------|--------|------|
| `docs/enforcement.md` | Viñetas de `Bash` y `PowerShell` de «Permisos por agente»; bloques «Copias con `cp`» y «Copias con `Copy-Item` en PowerShell»; frase de «Análisis con el algoritmo del guard original»; viñeta de «Qué escribe cada agente»; viñeta de «Limitaciones» de «Draft de enforcement»; viñetas de «Limitaciones conocidas». Textos de `design.md` §5.1 | T2 |
| `docs/verification.md` | Título del bloque de casos del guard, nueve filas nuevas (seis `Bash`, tres `PowerShell`) y frase sobre `<dir>` del paso 1 del método. Textos de `design.md` §5.2 | T3 |
| `specs/33-…/draft/_claude/hooks/guard.mjs.draft` | Versión completa del guard (partida: `.claude/hooks/guard.mjs` de la rama) con `cpDestinations`, `allowCp`, `degraded` en `bashAnalysis`, `nested`/`degraded` en `powershellAnalysis`, `psCopyDestination` y la rama `PS_COPY` de `psCommandTargets` | T4, T5, T9, T10 |
| `specs/33-…/tasks.md`, `history.md`, este informe | Marcas `[x]`, Sesión actual, informe | — |

`.claude/hooks/guard.mjs` **no se modificó** en su sitio (`git diff --stat -- .claude/hooks/guard.mjs` sin salida). Los arneses y la raíz de `stage` viven en la carpeta temporal de la sesión, fuera del repositorio, y se borraron al terminar.

## Reproducción

R1, T1. Guard de partida = `.claude/hooks/guard.mjs` de la rama (commit `7b669c7`, base `14245ba`). Método de `docs/verification.md`, punto 3: arnés `humo.mjs` fuera del repositorio que lee `.claude/settings.json`, toma el `command` real del `PreToolUse` del guard y lo lanza con `sh -c`, `CLAUDE_PROJECT_DIR=<raíz>` y el payload por stdin (`tool_name`, `agent_type`, `tool_input`). `<dir>` = `C:/Users/rogar/AppData/Local/Temp/claude/s/255847952801/scratchpad/h33/dir` (ruta absoluta literal en el payload; el arnés solo lanza el hook). Comando: `node humo.mjs G:/…/33-copiar-desde-rutas-protegidas-hacia-afuera partida "P*"`.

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

## Draft de enforcement

`node scripts/draft_flow.mjs check 33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo`:

```text
[PEND]  .claude/hooks/guard.mjs (modificado)      (código de salida 1)
```

| Destino | Tipo |
|---------|------|
| `.claude/hooks/guard.mjs` | modificado (pendiente de promoción) |

Raíz de verificación: `node scripts/draft_flow.mjs stage 33-… C:/Users/rogar/AppData/Local/Temp/claude/s/255847952801/scratchpad/h33/stage1` (`[OK] raíz de verificación …`; borrada al terminar). Comprobaciones en esa raíz:

| Comprobación | Esperado | Obtenido |
|--------------|----------|----------|
| `node --check stage1/.claude/hooks/guard.mjs` | Sin errores | Sin errores |
| `./init.sh` en `stage1` | Código 0, «Entorno listo» | Código 0, `[OK] Entorno listo. Puedes empezar a trabajar.` |
| Humo del hook, casos de R14 (nueve filas de `docs/verification.md`) | `spec_author` `cp -r scripts harness.json <dir>/` 0; `implementer` `cp scripts/harness_common.mjs <dir>/c.mjs` 0; `leader` `cp <dir>/h.json harness.json` 2; `implementer` `cp <dir>/c.mjs scripts/harness_common.mjs` 2; `leader` `mv harness.json <dir>/h.json` 2; `leader` `cp -l harness.json <dir>/h.json` 2; `spec_author` (`PowerShell`) `Copy-Item -Path harness.json -Destination <dir>/h.json` 0; `leader` (`PowerShell`) `Copy-Item <dir>/h.json harness.json` 2; `leader` (`PowerShell`) `Move-Item harness.json <dir>/h.json` 2 | Los nueve coinciden (K1/P1, K13, B3, B8, B24, B10, K21, B39, B62) |
| Humo del corpus completo (P1-P23, K1-K34, B1-B26, B30-B67) con la columna «Nuevo» | 121 casos con su código de §6 | `TOTAL 121 · discrepancias 0` |
| Casos obligatorios preexistentes (commit multilínea ×3, `grep '<n>'`, `Select-String '<n>'`, redirección real ×2) | 0, 0, 0, 0, 0, 2, 2 | `TOTAL 7 · discrepancias 0` |
| Comprobaciones directas de las funciones exportadas (`legacyProtectedTargets` con y sin `allowCp`, `bashProtectedTargets` con `eval` ×3 y ×4, `powershellProtectedTargets` normal y `evaluated`, `powershellWriteTargets`) | Ver «Trazabilidad» | 17 de 17 OK |
| `node scripts/draft_flow.mjs check 33-…` en el repositorio | Código 1 con solo `.claude/hooks/guard.mjs` pendiente | Código 1, solo `[PEND] .claude/hooks/guard.mjs (modificado)` |
| `./init.sh` en el repositorio (antes y después del cambio) | Código 0 | Código 0 en los dos |

Las filas «2 → 0» observadas (partida 2, nuevo 0) son exactamente las de §6.1 con esa marca; ninguna fila de §6.2 cambia. Las diferencias de código entre las columnas del corpus: K1-K16, K19-K32 (todas «2 → 0»); el resto coinciden.

## Trazabilidad

`H` = arnés `humo.mjs`; corpus de `design.md` §6; `U` = `unit.mjs` (llamadas directas a las funciones exportadas del guard de `stage1`). Todo se ejecutó con el guard del draft en `stage1` salvo lo indicado.

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido |
|------|-------------------------------------|--------------------|--------------------|
| R1 | Sección «Reproducción» de este informe; `H … partida "P*"` sobre la raíz del repositorio (guard de partida) | P1-P23 con el código de §1.2 | 23 de 23 coinciden |
| R2 | Lectura del draft: `bashProtectedTargets` (uso de `cpDestinations` con `allowCp`) y `legacyProtectedTargets(…, allowCp)`; `U`: `legacyProtectedTargets("cp harness.json /fuera/h.json", …)` sin `allowCp` y con `allowCp`; `bashProtectedTargets` del mismo comando; `H` K1-K16 | Sin `allowCp`: `["harness.json"]` (port literal); con `allowCp` y en `bashProtectedTargets`: `[]`; K1-K16 en 0 | Coincide; K1-K16 en 0 |
| R3 | `H` K1-K12, K18, B33, B34 | K en 0; B33 y B34 en 2 | Coincide |
| R4 | `H` K13, K14, K17 | 0, 0, 0 | 0, 0, 0 |
| R5 | `H` K15, K16, B2 | 0, 0, 2 (lista de escritura) | 0, 0, 2 (`progress/h.json` no está en `agent_write_paths` de `spec_author`) |
| R6 | `H` B3-B7 | 2 | 2 en las cinco |
| R7 | `H` B8, B9 | 2 | 2, 2 |
| R8 | `H` B10-B22; `U`: `cp -l harness.json /fuera/h.json` | 2; `["harness.json","harness.json"]` | 2 en las 13; `["harness.json","harness.json"]` |
| R9 | `H` B23; lectura de `bashAnalysis` (`degraded`); `U`: `eval ×4 cp harness.json /fuera/h.json` (nivel 4) frente a `eval ×3` | B23: 2; nivel 4: `["harness.json"]`; nivel 3: `[]` | B23: 2; `["harness.json"]`; `[]` |
| R10 | `H` B24, B25 | 2 | 2, 2 |
| R11 | `H` B26 | 2 | 2 |
| R12 | `H` K19-K28, B66, B67 | K en 0; B66 y B67 en 2 | Coincide |
| R13 | `H` B30-B32 | 2 | 2, 2, 2 |
| R14 | `grep -n "Copia desde rutas protegidas hacia fuera\|Movimiento desde una ruta protegida\|Copia con enlace\|Copy-Item -Path harness.json\|Move-Item harness.json" docs/verification.md` y lectura de la tabla | Las nueve filas | Líneas 344-352 de `docs/verification.md`: las cinco coincidencias del patrón y, en la tabla, las nueve filas con sus códigos |
| R15 | Lectura de `docs/verification.md`, «Cómo ejecutarlo sin armar rutas por partes», paso 1 (`grep -n "ruta absoluta literal de ese directorio" docs/verification.md`) | La frase sobre `<dir>` y que el arnés no ejecuta el comando | Línea 363, texto de §5.2 |
| R16 | Lectura de `docs/enforcement.md`, «Destino real de escritura vs. texto citado», bloque «Copias con `cp`» (`grep -n "Copias con \`cp\`" docs/enforcement.md`) | Destino real, lista de opciones, fail-closed | Línea 114: texto de §5.1 |
| R17 | `grep -n "orígenes de un \`cp\` analizable" docs/enforcement.md` | Una coincidencia en «Análisis con el algoritmo del guard original» | Línea 205 |
| R18 | Lectura de «Permisos por agente» (viñetas de `Bash` y `PowerShell`, líneas 69 y 78) y de «Limitaciones» de «Draft de enforcement» (línea 738); `H` K13, K14, K29, K30 | Frases de §5.1; el `implementer` copia a fuera o a su draft | Presentes; K13, K14, K29, K30 en 0 |
| R19 | Lectura de «Limitaciones conocidas» (`grep -n "no es analizable, que va\|se bloquea por su origen\|copian los enlaces simbólicos\|supone que \`cp\` y \`copy\`" docs/enforcement.md`); `H` B35 | Las cuatro viñetas; B35 en 2 | Líneas 863, 868, 873 y 878; B35 en 2 |
| R20 | `git diff --stat -- .claude/hooks/guard.mjs` y `node scripts/draft_flow.mjs check 33-…` | Guard sin tocar; draft pendiente (código 1) | Sin salida; código 1 con `[PEND] .claude/hooks/guard.mjs (modificado)`. La promoción y el commit `Agente: humano` quedan para el humano (T7) |
| R21 | Sección «Draft de enforcement» de este informe | Humo de R14 y corpus completo sobre `stage` | 9 de 9 y 121 de 121 |
| R22 | `H … nuevo "P*,K*,B*"` sobre `stage1` | Código de la columna «Nuevo» de §6 | `TOTAL 121 · discrepancias 0`; se repite tras la promoción (T7) |
| R23 | Comparación diferencial: es del reviewer (T7, `design.md` §8.2). Evidencia previa: columna «Partida» del corpus medida con el guard de partida (98 de 98) y columna «Nuevo» con el draft (121 de 121) | Diferencias solo en las filas «2 → 0» | Diferencias solo en K1-K16 y K19-K32; controles B1 y B36 en 2 con el guard de partida |
| R24 | Humo de R14 en el repositorio y prueba con agentes reales: son del reviewer y del leader (T7, §8.3), tras la promoción | Pendiente de T7 | Pendiente de T7. Previo: humo de R14 sobre `stage1`, 9 de 9 |
| R25 | Inspección de este informe | Una comprobación por cada `R<n>` | Esta tabla (R1-R38) |
| R26 | `node scripts/draft_flow.mjs check 33-…` y `./init.sh` | Al cierre, ambos con 0. Ahora: `check` en 1 (draft pendiente) e `init.sh` en 0 | Ahora: `check` 1 e `init.sh` 0. El 0 de `check` llega tras la promoción (T8) |
| R27 | `test -d specs/33-…/draft` | Al cierre, código 1 | Ahora el draft existe (pendiente de promoción); se borra en T8 |
| R28 | Lectura de `powershellAnalysis` (`nested`, `degraded`) y `powershellProtectedTargets` del draft; `H` K19-K32; `U`: `Copy-Item harness.json /fuera/h.json` | K en 0; `[]` | Coincide |
| R29 | `H` K29, K30, K33 | 0, 0, 0 | 0, 0, 0 |
| R30 | `H` K31, K32, B37 | 0, 0, 2 (lista de escritura) | 0, 0, 2 |
| R31 | Lectura de la rama `PS_COPY` de `psCommandTargets`; `H` K21, K25, K27, K30, K32, K34, B38; `U`: `powershellWriteTargets` de `-Path`/`-Destination` fuera, dentro, posicional, `-Path` con posicional, sin destino, `-Destination:valor` y `Move-Item` | K en 0, B38 en 2; `[]`, `["progress/h.json"]`, `[]`, `["progress/h.json"]`, `["harness.json"]`, `["progress/h.json"]`, `["harness.json","progress/h.json"]` | Coincide en los siete |
| R32 | `H` B39-B42 | 2 | 2 en las cuatro |
| R33 | `H` B43 | 2 | 2 |
| R34 | `H` B44-B56; `U` no aplica | 2 | 2 en las 13 |
| R35 | `H` B57-B61; `U`: `powershellProtectedTargets("Copy-Item harness.json /fuera/h.json", …, evaluated = true)` | 2; `["harness.json"]` | 2 en las cinco; `["harness.json"]` |
| R36 | `H` B62-B64 | 2 | 2 en las tres |
| R37 | `H` B65 | 2 | 2 |
| R38 | Lectura de «Copias con `Copy-Item` en PowerShell» (línea 133) y de «Qué escribe cada agente» (línea 255) frente a §5.1 | Textos de §5.1 | Presentes |

## Hallazgos y notas para el leader

1. **El draft está basado en el guard de la rama, no en el de `origin/main`.** Desde la base de la rama (`14245ba`), `origin/main` avanzó hasta `6ef561c` (PR #48, feature 29: regla de scope) y cambia `.claude/hooks/guard.mjs` (+47 −4: importa `branchFeature`, `scopeRule`, etc., y añade la regla de scope en `decide`) y `scripts/harness_common.mjs`. Si se promueve este draft **sin** sincronizar antes, pisaría esos cambios. La secuencia segura es `/sync-main` primero (el `merger` resuelve el conflicto sobre el draft) y promover después. Comprobado: una fusión de tres vías (`git merge-file`, base = guard de la rama, «nuestro» = el draft, «suyo» = guard de `origin/main`) sale sin conflictos (código 0), porque el draft solo toca `bashAnalysis`, `bashProtectedTargets`, `legacyProtectedTargets`, `powershellAnalysis`, `powershellProtectedTargets`, `psCommandTargets` y funciones nuevas. La comparación diferencial de `design.md` §8.2 usa `git show origin/main:.claude/hooks/guard.mjs` como guard de partida: tras el merge es el de `main` más la regla de scope.
2. **Endurecimiento no escrito en `design.md` §3.5.2.** `psCopyDestination` devuelve `null` (se cuentan todos los argumentos) si el segmento tiene un número impar de `'` o de `"`. Motivo: PowerShell se parte en segmentos por `;`, `|` y saltos de línea sin respetar comillas (el comando no es inerte), de modo que `Copy-Item harness.json "<dir>/a;b"` se parte dentro de una cadena y sus tokens no son fiables. Solo añade bloqueos (fail-closed, mismo criterio que R34/R35); ningún caso del corpus cambia. Medido: ese comando, con el `leader`, da 2.
3. **Riesgo no cubierto en `design.md` §7: redefinir el comando.** La regla se aplica por el nombre del comando. `Set-Alias copy Move-Item; copy harness.json <dir>/h.json` (PowerShell) o `cp() { mv "$@"; }; cp harness.json <dir>/x` (Bash) harían que la «copia» mueva el origen. Hoy se bloquean por contar todos los argumentos; con esta feature se permitirían. Requiere una redefinición deliberada en el mismo comando; la capa 3 (pre-commit y CI) sigue bloqueando el cambio resultante. No lo he cambiado (el spec no lo pide); el reviewer y el humano deciden si se acepta o se abre un issue.
4. Los arneses se escribieron con `Write` en su propia llamada y se ejecutaron en otra, como pide el método. El guard bloqueó dos veces una llamada mía por usar `$S` (variable sin expandir) como ruta de destino y una vez por un `node -e` que citaba `harness.json`: no se rodearon, se repitieron con rutas literales y con `Edit`.

## Issues sugeridos

1. **Reconocer en el guard la redefinición de comandos (`alias`, funciones) antes de aplicar una excepción por nombre de comando.**
   Criterios de aceptación: (a) un comando que redefine `cp`, `copy`, `cpi` o `Copy-Item` (`alias`, `Set-Alias`, `New-Alias`, `function`, `cp() {…}`) en el mismo comando que una copia analizable no recibe la regla de «solo el destino»; (b) la comprobación reproducible del guard (`docs/verification.md`) incluye un caso de `Bash` y uno de `PowerShell`; (c) `docs/enforcement.md` documenta la limitación o su cierre.
2. **Rebasar los drafts de enforcement pendientes antes de promoverlos cuando `origin/main` cambia el mismo archivo.**
   Criterios de aceptación: (a) `draft_flow.mjs check` avisa si el destino cambió en `origin/main` desde la base del draft; (b) `docs/enforcement.md`, «Draft de enforcement», describe el paso; (c) comprobación reproducible con un draft cuyo destino cambió en `main`.
