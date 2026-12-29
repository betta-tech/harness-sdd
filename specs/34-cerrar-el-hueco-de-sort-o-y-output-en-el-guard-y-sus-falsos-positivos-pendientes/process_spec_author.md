# Spec author — feature 34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes

**Resultado:** spec_ready

## Archivos escritos

Revisión del 2026-12-29 por pedido de cambio del humano: reanalizar el spec contra lo
integrado de `origin/main` `3727228` (merge `238709e`: features 29, 33, 37, 46 y 49).

- `specs/34-…/requirements.md`: R1-R41 (R41 nuevo; R5, R14, R17, R24, R30, R31, R36 y
  R39 ajustados), estado de partida medido de nuevo, glosario y corpus ampliados.
- `specs/34-…/design.md`: §1 y §1.1 nuevos, §3.1, §3.2, §3.3, §3.6, §3.7 nuevo, §5.1-§5.2,
  §6 (K100-K107), §7, §8, A9-A10 y riesgos.
- `specs/34-…/tasks.md`: T1-T12 (ninguna estaba marcada; T2, T4, T7, T8, T9 y T11
  ajustadas, sin tasks nuevas).
- `specs/34-…/history.md`: entrada nueva en la Bitácora.
- `specs/34-…/feature.json`: sin cambios (`status` ya en `spec_ready`).

### Qué cambió por lo nuevo

**Estado de partida medido de nuevo.** El 2026-12-29 lancé el `command` real del
`PreToolUse` sobre `HEAD` `4580bff` (guard igual al de `origin/main` `3727228`), en el
repositorio y en la rama de la feature, desde un arnés en la carpeta temporal de la
sesión. No ejecuté ningún comando del corpus. Los 77 casos de la primera redacción dan
el mismo código que sobre `14245ba`: los cinco hallazgos siguen igual. Con los 8 casos
nuevos, 31 de 85 coinciden con el esperado. Control de la regla de scope:
`touch backend/src/a.js` del `implementer` → 2, `regla de scope`. Con una copia del
guard fuera del repositorio comprobé `degraded` y los segmentos que ve el análisis en
los casos de §3.3 (el diseño de `controlSegments` se mantiene: `cat <<'EOF' | timeout 5
bash` no tiene el `git commit` en el análisis y necesita el texto crudo).

**Solapes y ajustes:**

| Lo nuevo | Ajuste en el spec |
|----------|-------------------|
| Regla de scope de la 29 sobre los destinos de `Bash`/`PowerShell` | R5 la incluye; K100-K102; fila nueva en «scope de la feature» (§5.2); el implementer activa la rama de la feature en la raíz de `stage` (la de `stage` está en otra rama y la regla no se aplicaría); la comparación diferencial no la ve (§8.2) |
| `degraded` de la 33 en `bashAnalysis`/`powershellAnalysis` | R14 y R17: con el análisis degradado, también el texto crudo (fail-closed, como `allowCp`); K107 |
| `cpDestinations`, `allowCp`, nueva firma de `legacyProtectedTargets` | §3.1 (paso propio, sin depender de `allowCp`), §3.6; K103 y K104 |
| «Catálogo de copias» E1-E44 y su humo obligatorio | R36 y R41 nuevo (ninguna fila cambia, §3.7); ejemplos de limitaciones renumerados L1-L18 para no chocar con E1-E44 |
| Título «texto citado, redirección real y copias» y frases de 33 R15 en el método | §5.2 pasa a «…, copias y opciones de salida» sin perder «copias» (observación 1 del `process_reviewer_merge.md`); R31 y §7 conservan las dos frases |
| Casos obligatorios de copias y de scope en `docs/verification.md` | R36 los nombra (observación 2 del `process_reviewer_merge.md`) |
| Corpus de la 33 (154 casos, K y B) | Entra en el corpus completo y en la comparación diferencial; los casos de otras features se citan con prefijo (`33:B36`); control de PowerShell `33:B36` además de `24:G30` |
| «Guard anterior» = `git merge-base origin/main HEAD` | Hoy `3727228` (observación 3 del `process_reviewer_merge.md`) |
| Anclas de `docs/enforcement.md` reescritas por la 33 | §5.1.1 y §5.1.4 apuntan al texto actual y conservan el `;` de la subviñeta de `git commit -F -` |
| Features 37, 46 y 49 | Sin efecto |

## Requisitos reemplazados

- `24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme` R4 (solo la lista de consumidores de solo texto)
- `24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme` R5 (solo la regla por comando de su glosario: «sin segmentos de solo asignaciones»)
- `24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme` R9 (solo «el comando no contiene `Invoke-Expression`, `iex`, `powershell`, `pwsh` ni `cmd`»)
- `24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme` R23 (solo «se escriben fuera del repositorio en una llamada»)
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R96 (solo su excepción)

Revisados de nuevo con lo integrado: la lista no cambia. Los `R<n>` de las features
29, 33, 37, 46 y 49 siguen vigentes: 33 R14 y R15 (filas y frases del método) se
conservan; 33 R43-R49 (catálogo) se cumplen con R41; 29 R16-R26 (regla de scope) ya
dicen que la regla usa los destinos que el guard detecta, y esta feature solo añade
destinos. El reemplazo de 3 R96 no choca con el de la 33 sobre la misma `R<n>`: cada
uno acota otra parte («solo …»). 3 R8 y R15 y `202612051440-harness-guard` R5 y R6
siguen sin contradecirse (hablan de ejecutar `git commit`/`git push`).

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | Al revisar el guard aparecieron otras escrituras que no ve: `uniq <entrada> <salida>`, `less -o`, `git config --file`, `git init`, `clone`, `worktree add`, `bundle create`, `checkout-index`, `stash`, `reset --hard`, `--pathspec-from-file`, `GIT_TRACE=<ruta>`. También hay programas que ejecutan texto en un comando inerte: `git grep -O`, `rg --pre`. Con la regla de scope, tampoco las ve ella (`uniq notas.txt backend/src/a.js` del `implementer` se permite en esta rama, L18). ¿Las corrijo en esta feature? | No. Quedan en «Limitaciones conocidas» (R28) y el implementer comprueba cada ejemplo (R38). Propuesta de issue: «Modelar más escrituras y ejecuciones de los comandos inertes del guard», con criterios: (1) `uniq` con dos operandos, `git config --file`, `git init/clone/worktree add/bundle create` y `git checkout-index --prefix` toman su ruta como destino, también para la lista de escritura y la regla de scope; (2) `git grep -O`/`--open-files-in-pager` y `rg --pre` hacen el comando no inerte; (3) sin regresiones frente al guard anterior. Se crea solo si lo confirmas |
| Q2 | Criterio «`git … --output`»: ¿incluyo `git archive -o` (el corto de `--output`) y `git format-patch -o`/`--output-directory`? | Sí (R4): escriben igual que `--output`. Probado con git 2.51.1 |
| Q3 | Criterio 2 («una variable con un valor literal»): ¿basta con valores sin espacios ni `<>;&\|`, acentos graves o `$(`, la misma regla que ya rige los prefijos `VAR=`? | Sí (R8, R9). `d=specs/x` pasa y `d='a b'` sigue bloqueando de más (limitación documentada) |
| Q4 | Criterio 3: un texto «que no se ejecuta» = un cuerpo de heredoc de texto o un literal **en un comando inerte**. En un comando no inerte o con el análisis degradado (`node x.mjs "a && git commit"`, `Set-Content … @'…git commit…'@`, `x=$(ls -l) && echo 'a && git commit'`) se sigue buscando en el texto crudo. ¿Vale? | Sí (R12-R17). Hacerlo también en comandos no inertes reabriría `cat <<'EOF' \| timeout 5 bash` (A2). El método del humo usa `cat`, que es inerte |
| Q5 | El nuevo análisis de los subcomandos de control también **bloquea** cuatro casos que hoy pasan: `echo $(git commit …)`, `echo "$(git merge …)"`, `bash -c 'git push …'` y un heredoc sin entrecomillar con `$(git pull)` (K30, K31, K33, K36; siguen pasando con el guard de `3727228`). ¿Los incluyo? | Sí (R13). Son ejecuciones reales de un subagente, que hoy pasan por error |
| Q6 | Criterio 8: «corpus completo del guard» = las tablas de `design.md` §6 de esta feature, de la 24 y, desde el merge, de la 33 (154 casos), **sin versionar** (decisión de la feature 26). Unos 300 casos más E1-E44, en archivos del arnés de como máximo 6 KB. ¿Vale? | Sí (R31, R32). El reviewer registra el tamaño de cada archivo; si uno de 6 KB se rechaza, es un hallazgo |
| Q7 | Criterio 9: ¿basta con documentar en `docs/protocol.md` cómo leer `Agente:` del cuerpo (`git show -s --format=%B <c> \| grep -m1 '^Agente: '` y `git log --grep`), sin cambiar el formato de los commits? | Sí (R33, R34). Cambiar el formato no arreglaría los commits anteriores (A6). Comprobado de nuevo el 2026-12-29: `9078fcc` imprime `Agente: humano` |
| Q8 | Nueva. Con la regla de scope de la 29, los destinos de `sort -o` y `git … --output` pasan también por ella: en la rama de una feature `harness`, `sort -o backend/src/a.js` del `implementer` se bloquea con `regla de scope` (K100, K101), y `sort -o backend/docs/x.md` se permite (K102). ¿Lo incluyo en R5 y en los casos obligatorios de scope? | Sí (R5, §5.2). Es la consecuencia directa de tratarlos como destinos, y la regla dice que usa «los destinos de escritura que el guard detecta» |
| Q9 | Nueva. La feature 33 exige pasar por el humo cada fila del «Catálogo de copias» (E1-E44) cuando cambia el guard, y actualizar el catálogo si alguna cambia. Este diseño no cambia ninguna (§3.7). ¿Fijo como requisito que el catálogo no se toca y que, si una fila cambia, se corrige el draft? | Sí (R41). Si el humo mostrara una fila distinta, el implementer corrige el draft y, si no puede sin cambiar la fila, termina `blocked` en lugar de reescribir el catálogo |
| Q10 | Nueva. La raíz de `stage` es un repositorio git en otra rama, así que el guard no aplica allí la regla de scope de esta feature. ¿Pido al implementer que active la rama de la feature en esa raíz (`git -C <dir> switch -c <rama>`) antes del humo y del corpus? | Sí (§8.1, T7). Así K100-K102 dan lo mismo en `stage` y en el repositorio. La alternativa (medirlos solo el reviewer tras la promoción) dejaría el draft sin verificar en ese punto |

Criterios que piden tests: ninguno (no aplica la regla de las features `harness`).
Contradicciones con el código de las entradas de `dev_dirs`: ninguna (la feature no
toca `frontend/` ni `backend/`; K100-K102 y L18 solo lanzan el hook con esas rutas).

## Motivo del bloqueo (si aplica)

No aplica.
