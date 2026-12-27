# Spec author — feature 34-cerrar-el-hueco-de-sort-o-y-output-en-el-guard-y-sus-falsos-positivos-pendientes

**Resultado:** spec_ready

## Archivos escritos

- `specs/34-…/requirements.md`: R1-R40 en EARS, con la tabla de cobertura de los
  criterios C1-C9 y la sección `## Requisitos reemplazados`.
- `specs/34-…/design.md`: estado de partida medido, diseño del guard, textos de la
  documentación, corpus K01-K99, método del humo, verificación, alternativas y riesgos.
- `specs/34-…/tasks.md`: T1-T12.
- `specs/34-…/feature.json`: `status` → `spec_ready`.
- `specs/34-…/history.md`: entrada nueva en la Bitácora.

Cómo se midió el estado de partida: un arnés fuera del repositorio (scratchpad) lanzó el
`command` real del `PreToolUse` del guard con los 77 casos de `design.md` §6. No se
ejecutó ningún comando del corpus. Las afirmaciones sobre git (`--output`, abreviaturas,
`archive`, `format-patch`, `%(trailers)`, `--grep`) se comprobaron con git 2.51.1 en un
repositorio temporal y en el historial de esta rama (`9078fcc`).

## Requisitos reemplazados

- `24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme` R4 (solo la lista de consumidores de solo texto)
- `24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme` R5 (solo la regla por comando de su glosario: «sin segmentos de solo asignaciones»)
- `24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme` R9 (solo «el comando no contiene `Invoke-Expression`, `iex`, `powershell`, `pwsh` ni `cmd`»)
- `24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme` R23 (solo «se escriben fuera del repositorio en una llamada»)
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R96 (solo su excepción)

Los demás `R<n>` del guard siguen vigentes. Ninguno de estos se contradice: 3 R8 y
R15 y `202612051440-harness-guard` R5 y R6 hablan de **ejecutar** `git commit` o
`git push`, y R13 lo amplía a sustituciones y a `bash -c`. 24 R7 admite enmascarar más
regiones («además de las que ya enmascara»). 24 R22 se amplía con filas nuevas sin
quitar ninguna.

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | Al revisar el guard aparecieron otras escrituras que no ve: `uniq <entrada> <salida>`, `less -o`, `git config --file`, `git init`, `clone`, `worktree add`, `bundle create`, `checkout-index`, `stash`, `reset --hard`, `--pathspec-from-file`, `GIT_TRACE=<ruta>`. También hay programas que ejecutan texto en un comando inerte: `git grep -O`, `rg --pre`. ¿Las corrijo en esta feature? | No. Quedan en «Limitaciones conocidas» (R28) y el implementer comprueba cada ejemplo (R38). Propuesta de issue: «Modelar más escrituras y ejecuciones de los comandos inertes del guard», con criterios: (1) `uniq` con dos operandos, `git config --file`, `git init/clone/worktree add/bundle create` y `git checkout-index --prefix` toman su ruta como destino; (2) `git grep -O`/`--open-files-in-pager` y `rg --pre` hacen el comando no inerte; (3) sin regresiones frente al guard anterior. Se crea solo si lo confirmas |
| Q2 | Criterio «`git … --output`»: ¿incluyo `git archive -o` (el corto de `--output`) y `git format-patch -o`/`--output-directory`? | Sí (R4): escriben igual que `--output`. Probado con git 2.51.1 |
| Q3 | Criterio 2 («una variable con un valor literal»): ¿basta con valores sin espacios ni `<>;&\|`, acentos graves o `$(`, la misma regla que ya rige los prefijos `VAR=`? | Sí (R8, R9). `d=specs/x` pasa y `d='a b'` sigue bloqueando de más (limitación documentada) |
| Q4 | Criterio 3: un texto «que no se ejecuta» = un cuerpo de heredoc de texto o un literal **en un comando inerte**. En un comando no inerte (`node x.mjs "a && git commit"`, `Set-Content … @'…git commit…'@`) se sigue buscando en el texto crudo. ¿Vale? | Sí (R12-R17). Hacerlo también en comandos no inertes reabriría `cat <<'EOF' \| timeout 5 bash` (A2). El método del humo usa `cat`, que es inerte |
| Q5 | El nuevo análisis de los subcomandos de control también **bloquea** cuatro casos que hoy pasan: `echo $(git commit …)`, `echo "$(git merge …)"`, `bash -c 'git push …'` y un heredoc sin entrecomillar con `$(git pull)` (K30, K31, K33, K36). ¿Los incluyo? | Sí (R13). Son ejecuciones reales de un subagente, que hoy pasan por error |
| Q6 | Criterio 8: «corpus completo del guard» = la tabla de `design.md` §6 de esta feature más la de la feature 24, **sin versionar**, porque así lo decidió la feature 26. Límite por archivo del arnés: 6 KB. ¿Vale? | Sí (R31, R32). El reviewer registra el tamaño de cada archivo; si uno de 6 KB se rechaza, es un hallazgo |
| Q7 | Criterio 9: ¿basta con documentar en `docs/protocol.md` cómo leer `Agente:` del cuerpo (`git show -s --format=%B <c> \| grep -m1 '^Agente: '` y `git log --grep`), sin cambiar el formato de los commits? | Sí (R33, R34). Cambiar el formato no arreglaría los commits anteriores (A6) |

Criterios que piden tests: ninguno (no aplica la regla de las features `harness`).
Contradicciones con el código de las entradas de `dev_dirs`: ninguna (la feature no
toca `frontend/` ni `backend/`).

## Motivo del bloqueo (si aplica)

No aplica.
