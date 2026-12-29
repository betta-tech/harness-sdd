# Spec author — feature 37-alinear-el-issue-29-con-lo-entregado-por-26-y-corregir-el-ejemplo-de-trazabilidad

**Resultado:** spec_ready

## Archivos escritos

Relanzamiento por pedido de cambio del humano (2026-12-27): no se modifican los
issues cerrados ni el issue #29. Solo se trabaja el ejemplo de trazabilidad del #37 y
el cierre.

- `specs/37-…/requirements.md`: R1-R7. La tabla de cobertura marca C1 y C2 como
  «Fuera de la feature por decisión del humano del 2026-12-27».
  - **A, ejemplo (C3-C5), R1-R6:** la comprobación del ejemplo pasa a ser
    `grep -n "[T]ests verdes" docs/specs.md`, en `docs/specs.md` y en la plantilla de
    `.claude/agents/reviewer.md`. El cambio de `reviewer.md` va por el draft de
    enforcement. Cambia una sola línea por archivo.
  - **B, cierre, R7:** `./init.sh` con código 0.
  - Se quitaron los antiguos R1-R10 (body nuevo del #29 y su publicación) y el
    glosario del body.
- `specs/37-…/design.md`:
  - **§1:** estado de partida y la nota de alcance: C1 y C2 quedan fuera por decisión
    del humano, porque el #29 está cerrado y su feature en `done`.
  - **§3:** el ejemplo, por qué funciona `[T]ests verdes` y el texto actual y el nuevo
    de las dos líneas.
  - **§5:** verificaciones V1-V7.
  - **§6:** alternativas A1-A3.
  - **§7:** riesgos.
  - Se quitaron el body literal del #29, su publicación con `gh issue edit`, E1, E2,
    F1 y las alternativas sobre el #29.
- `specs/37-…/tasks.md`: T1-T6 (ninguna estaba marcada `[x]`). Se quitó la task de
  edición del #29.
- `specs/37-…/feature.json`: `status` sigue en `spec_ready`.
- `specs/37-…/history.md`: entrada de la Bitácora.

## Requisitos reemplazados

ninguno

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | C1 y C2 siguen en el `acceptance` de `feature.json` (es el texto original del issue #37), pero no tienen `R<n>` por tu decisión. ¿Los dejamos así o el leader los quita del `acceptance`? | Dejarlos. La tabla de cobertura de `requirements.md` y `design.md` §1 registran la exclusión y citan tu decisión, así que el reviewer la encuentra. El issue #37 no se edita. |

Las preguntas anteriores (Q1-Q3: reescribir el #29, las excepciones del criterio
`harness` y quién edita el #29) ya no aplican: el #29 no se toca.

## Motivo del bloqueo (si aplica)

No aplica.
