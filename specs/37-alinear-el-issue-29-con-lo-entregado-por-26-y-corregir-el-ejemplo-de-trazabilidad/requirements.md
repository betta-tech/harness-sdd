# Requirements — 37-alinear-el-issue-29-con-lo-entregado-por-26-y-corregir-el-ejemplo-de-trazabilidad

> **Ámbito: harness** (`scope` de `feature.json`). La evidencia de cada `R<n>` es una
> comprobación reproducible (`design.md` §5), no un test.
>
> **Alcance por decisión del humano (2026-12-27, `history.md`, «Intervenciones del
> humano»):** los issues cerrados no se modifican y el issue #29 no se modifica de
> ninguna forma; solo se trabaja lo que dice el #37 sobre el ejemplo de trazabilidad.
> Por eso los criterios C1 y C2 (reescribir el body del #29) quedan **fuera** de esta
> feature y no tienen `R<n>` (`design.md` §1).
>
> **Estado de partida** (`design.md` §1, medido el 2026-12-27 en solo lectura): el
> ejemplo con «Tests verdes» está en `docs/specs.md:618` y en
> `.claude/agents/reviewer.md:164`, y son sus dos únicas apariciones fuera de
> `specs/`.

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`) | Requirements |
|---|-------------------------|--------------|
| C1 | El issue #29 queda reescrito (con la confirmación del humano sobre el texto): el criterio de `dev_dirs` admite las correcciones de arquitectura y documentación aceptadas por el humano, y se quita lo que ya hizo el #26 (campo `scope`, importación, verificación del reviewer). | Fuera de la feature por decisión del humano del 2026-12-27 (`design.md` §1) |
| C2 | El texto nuevo del #29 conserva lo pendiente: que el guard y `harness_gate.mjs` impongan los límites de cada `scope`, y la obligatoriedad de `scope` con migración de las features existentes. | Fuera de la feature por decisión del humano del 2026-12-27 (`design.md` §1) |
| C3 | El ejemplo del formato `harness` de «Trazabilidad (regla dura)» en `docs/specs.md` usa una cadena que su propio `grep` no encuentra en el documento. | R1, R2, R6 |
| C4 | La plantilla de `.claude/agents/reviewer.md` usa el mismo ejemplo corregido (se cambia por el draft de enforcement). | R3, R5, R6 |
| C5 | Una comprobación reproducible confirma que `grep -n` de la cadena del ejemplo corregido no devuelve salida en `docs/specs.md` ni en `.claude/agents/reviewer.md`. | R2, R4 |
| — | Transversal: cierre | R7 |

## Glosario

- **Cadena del ejemplo corregido:** el patrón `[T]ests verdes`. Como expresión
  regular de `grep` encuentra el texto «Tests verdes», pero no se encuentra a sí
  mismo, porque tras «[T» no viene «ests verdes» (`design.md` §3.1).
- **Comprobación del ejemplo corregido:** el comando
  `grep -n "[T]ests verdes" docs/specs.md`.

## A — Ejemplo de trazabilidad (C3, C4, C5)

### R1
La fila de ejemplo del formato `harness` de `docs/specs.md`, «Trazabilidad (regla
dura)», DEBE tener como comprobación la comprobación del ejemplo corregido, con el
resultado esperado y el obtenido «Sin salida, código 1».

### R2
La comprobación del ejemplo corregido, ejecutada desde la raíz, DEBE terminar sin
salida y con código 1.

### R3
La fila de ejemplo de la tabla `harness` de la plantilla del veredicto de
`.claude/agents/reviewer.md` («Formato del veredicto») DEBE tener como comprobación
la comprobación del ejemplo corregido.

### R4
`grep -n "[T]ests verdes" .claude/agents/reviewer.md`, ejecutado desde la raíz, DEBE
terminar sin salida y con código 1.

### R5
El cambio de `.claude/agents/reviewer.md` DEBE llegar a su destino por el draft de
enforcement (`docs/enforcement.md`, «Draft de enforcement»), promovido por el
humano.

### R6
Los cambios de esta feature en `docs/specs.md` y en `.claude/agents/reviewer.md`
DEBEN limitarse a una línea en cada archivo: la fila de ejemplo de R1 y la de R3.

## B — Cierre

### R7
CUANDO la feature pasa a `done`, `./init.sh` DEBE terminar con código 0.

## Requisitos reemplazados

Esta feature no reemplaza requisitos de features anteriores.
