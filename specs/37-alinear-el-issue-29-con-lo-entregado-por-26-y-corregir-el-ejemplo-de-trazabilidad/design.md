# Design — 37-alinear-el-issue-29-con-lo-entregado-por-26-y-corregir-el-ejemplo-de-trazabilidad

> Feature `harness`. En las órdenes de este documento,
> `N=37-alinear-el-issue-29-con-lo-entregado-por-26-y-corregir-el-ejemplo-de-trazabilidad`.
> Todos los comandos se ejecutan en Git Bash desde la raíz del repositorio.

## 1. Estado de partida y alcance

Medido el 2026-12-27, en solo lectura (`gh issue view`, `grep`, lectura de
`specs/`):

| Hecho | Evidencia |
|-------|-----------|
| El issue #29 está **cerrado** y su feature `29-separar-features-del-harness-y-de-la-app-con-un-scope` está en `done`, integrada en `main` con el PR 48 | `gh issue view 29 --json state`; `specs/29-…/feature.json` (`"status": "done"`); `git log`: `6ef561c Merge pull request #48 …` |
| El ejemplo con «Tests verdes» está en dos sitios | `docs/specs.md:618` y `.claude/agents/reviewer.md:164` (`grep -rn "Tests verdes" docs .claude AGENTS.md README.md CHECKPOINTS.md`) |

**C1 y C2 quedan fuera por decisión del humano.** El 2026-12-27 el humano decidió
que los issues cerrados no se modifican y que el issue #29 no se modifica de ninguna
forma: solo se trabaja lo que dice el #37 sobre el ejemplo de trazabilidad
(`history.md`, «Intervenciones del humano», Q1 y Q3, y el pedido de cambio). El #29
ya está cerrado y su feature en `done`, así que reescribir su body era lo único que
quedaba de C1 y C2. Esta feature no edita el #29 en GitHub, no tiene `R<n>` para C1
ni C2 y no toca la carpeta `specs/29-…/`.

## 2. Archivos

| Archivo | Cambio | Cómo | R<n> |
|---------|--------|------|------|
| `docs/specs.md` | Una línea: la fila de ejemplo del formato `harness` de «Trazabilidad (regla dura)» (§3.2) | Edit en su sitio (ruta protegida, no de enforcement) | R1, R2, R6 |
| `.claude/agents/reviewer.md` | Una línea: la fila de ejemplo de la tabla `harness` de «Formato del veredicto» (§3.3) | Draft de enforcement: `specs/$N/draft/_claude/agents/reviewer.md.draft` | R3, R4, R5, R6 |
| `specs/$N/tasks.md`, `process_implementer.md`, `history.md`, `feature.json` | Lo habitual del `implementer` | — | — |

No se crean scripts, firmas ni excepciones nuevas. No se toca ninguna entrada de
`dev_dirs`, la carpeta de otra feature ni ningún issue de GitHub. `docs/index.md` no
cambia: no se añade ni retira ningún término (`docs/conventions.md`, «Índice de
referencias»).

## 3. Ejemplo de trazabilidad

### 3.1 Por qué `[T]ests verdes`

Cualquier cadena literal que el ejemplo busque en `docs/specs.md` aparece en la propia
línea del ejemplo, así que un `grep` literal siempre la encuentra (es el defecto de
V13 de la feature 26). La salida es buscar con una expresión regular que **no se
encuentre a sí misma**: `[T]ests verdes` encuentra «Tests verdes», pero en la línea
del ejemplo el texto es «[T]ests verdes», donde a «T» le sigue «]» y no «ests
verdes». Es el modismo habitual de `ps | grep [n]ombre`, solo con sintaxis POSIX
(funciona igual en GNU grep y en el de Git Bash).

Se conserva el significado del ejemplo: la feature 26 (R13) quitó la expresión
«Tests verdes» de la regla fija de cierre; el ejemplo comprueba que no aparece.
Tras el cambio no queda ninguna «Tests verdes» en `docs/specs.md` ni en
`.claude/agents/reviewer.md`, así que el resultado esperado («Sin salida, código 1»)
es el real.

Probado al redactar el spec, con la línea nueva por tubería:
`grep -n "[T]ests verdes"` → sin salida, código 1; `grep -nF "[T]ests verdes"` → la
línea; `printf 'Tests verdes\n' | grep -c "[T]ests verdes"` → `1`.

### 3.2 `docs/specs.md`, «Trazabilidad (regla dura)», formato `harness` (línea 618)

| | Texto |
|-|-------|
| Actual | ``| R1 | `grep -n "Tests verdes" docs/specs.md` | Sin salida, código 1 | Sin salida, código 1 |`` |
| Nuevo | ``| R1 | `grep -n "[T]ests verdes" docs/specs.md` | Sin salida, código 1 | Sin salida, código 1 |`` |

### 3.3 `.claude/agents/reviewer.md`, «Formato del veredicto», tabla `harness` (línea 164)

| | Texto |
|-|-------|
| Actual | ``| R3 | `grep -n "Tests verdes" docs/specs.md` | Sin salida, código 1 | Sin salida, código 1 | [x] |`` |
| Nuevo | ``| R3 | `grep -n "[T]ests verdes" docs/specs.md` | Sin salida, código 1 | Sin salida, código 1 | [x] |`` |

El draft se crea con `node scripts/draft_flow.mjs add $N .claude/agents/reviewer.md`
y se edita solo esa línea de `specs/$N/draft/_claude/agents/reviewer.md.draft`. Se
verifica en una raíz de `stage` y lo promueve el humano (`docs/enforcement.md`,
«Draft de enforcement»; `docs/protocol.md`, subestado `promoviendo`).

## 4. Plan de commits (leader)

Sin cambios respecto al flujo: commit tras el `implementer` (con el draft
pendiente), commit de la promoción con `Agente: humano`, commit tras el `reviewer` y
commit de cierre con `Closes #37`.

## 5. Verificación

| V | Comprobación | Resultado esperado | R<n> |
|---|--------------|--------------------|------|
| V1 | `grep -nF 'grep -n "[T]ests verdes" docs/specs.md' docs/specs.md` | Una línea, en «Trazabilidad (regla dura)»: la de §3.2 «Nuevo» | R1 |
| V2 | `grep -n "[T]ests verdes" docs/specs.md; echo "rc=$?"` | Solo `rc=1` | R2 |
| V3 | `grep -nF 'grep -n "[T]ests verdes" docs/specs.md' .claude/agents/reviewer.md` (antes de la promoción, sobre `specs/$N/draft/_claude/agents/reviewer.md.draft`) | Una línea, en «Formato del veredicto»: la de §3.3 «Nuevo» | R3 |
| V4 | `grep -n "[T]ests verdes" .claude/agents/reviewer.md; echo "rc=$?"` (antes de la promoción, sobre el draft) | Solo `rc=1` | R4 |
| V5 | `node scripts/draft_flow.mjs check $N`: antes de la promoción y después | Antes: código 1 y solo `[PEND]  .claude/agents/reviewer.md (modificado)`. Después: código 0 | R5 |
| V6 | `git diff --numstat origin/main...HEAD -- docs/specs.md .claude/agents/reviewer.md` (tras la promoción) | `1	1	docs/specs.md` y `1	1	.claude/agents/reviewer.md` | R6 |
| V7 | `./init.sh; echo "rc=$?"` (en la raíz de `stage` antes de la promoción; en el repositorio al cerrar) | `rc=0` | R7 |

## 6. Alternativas descartadas

| # | Alternativa | Por qué se descarta |
|---|-------------|---------------------|
| A1 | Cambiar el ejemplo a otra cadena literal (p. ej. `grep -n "Tests en verde"`) | El propio ejemplo contiene la cadena: cualquier `grep` literal la encuentra (§3.1) |
| A2 | `grep -n "Tests\sverdes"` | `\s` no es POSIX: depende de GNU grep. `[T]` es POSIX |
| A3 | Que el ejemplo busque en otro archivo (p. ej. `AGENTS.md`) | C3 pide que el `grep` del ejemplo no encuentre la cadena «en el documento» (`docs/specs.md`), y C5 lo comprueba en `docs/specs.md` |

## 7. Riesgos

- **Una línea del draft.** `draft_flow add` copia el archivo actual; el `implementer`
  solo edita la línea de §3.3, y V6 lo comprueba tras la promoción.
- **C1 y C2 sin `R<n>`.** El `acceptance` de `feature.json` conserva C1 y C2 (es el
  original del issue). El reviewer encuentra su exclusión en la tabla de cobertura de
  `requirements.md` y en §1, con la referencia a la decisión del humano.
