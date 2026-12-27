# Requirements — 37-alinear-el-issue-29-con-lo-entregado-por-26-y-corregir-el-ejemplo-de-trazabilidad

> **Ámbito: harness** (`scope` de `feature.json`). La evidencia de cada `R<n>` es una
> comprobación reproducible (`design.md` §6), no un test.
>
> **Estado de partida** (`design.md` §1, medido el 2026-12-27 en solo lectura):
>
> - **El issue #29 ya está cerrado y entregado.** Su feature
>   `29-separar-features-del-harness-y-de-la-app-con-un-scope` está en `done` y se
>   integró en `main` con el PR 48 (commit `6ef561c`). Lo que este issue pedía
>   conservar del #29 (`scope` obligatorio con migración y la regla de scope en el
>   guard y en `harness_gate.mjs`) ya está en `main`, y la regla de scope de una
>   feature `app` ya admite los archivos de `## Documentación que se corrige`
>   (`docs/enforcement.md`, «Regla de scope»). El body del issue #29 en GitHub sigue
>   siendo el original, con los ocho criterios.
> - Por eso los criterios C1 y C2 solo pueden cumplirse reescribiendo el body del
>   issue #29 **cerrado**, para que describa lo que le quedó tras el #26. Este spec
>   los cubre así (R1-R10) y pregunta al humano si lo quiere o prefiere quitar C1 y
>   C2 (pregunta Q1 de `process_spec_author.md`).
> - El ejemplo con «Tests verdes» sigue en `docs/specs.md:618` y en
>   `.claude/agents/reviewer.md:164`, y son sus dos únicas apariciones fuera de
>   `specs/`.
>
> **Confirmación del texto del #29.** El texto nuevo del body está completo y literal
> en `design.md` §3.2. Al aprobar el spec, el humano confirma ese texto; un cambio al
> texto es un pedido de cambio al spec.

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`) | Requirements |
|---|-------------------------|--------------|
| C1 | El issue #29 queda reescrito (con la confirmación del humano sobre el texto): el criterio de `dev_dirs` admite las correcciones de arquitectura y documentación aceptadas por el humano, y se quita lo que ya hizo el #26 (campo `scope`, importación, verificación del reviewer). | R1, R2, R3, R7, R8, R9, R10 |
| C2 | El texto nuevo del #29 conserva lo pendiente: que el guard y `harness_gate.mjs` impongan los límites de cada `scope`, y la obligatoriedad de `scope` con migración de las features existentes. | R4, R5, R6 |
| C3 | El ejemplo del formato `harness` de «Trazabilidad (regla dura)» en `docs/specs.md` usa una cadena que su propio `grep` no encuentra en el documento. | R11, R12, R16 |
| C4 | La plantilla de `.claude/agents/reviewer.md` usa el mismo ejemplo corregido (se cambia por el draft de enforcement). | R13, R15, R16 |
| C5 | Una comprobación reproducible confirma que `grep -n` de la cadena del ejemplo corregido no devuelve salida en `docs/specs.md` ni en `.claude/agents/reviewer.md`. | R12, R14 |
| — | Transversal: cierre | R17 |

## Glosario

- **Body nuevo del #29:** el contenido del único bloque de código de `design.md`
  §3.2, el de la etiqueta `markdown issue-29` (cercado con cuatro comillas
  invertidas), sin sus dos líneas de cerco. Lo extrae el comando E1 de `design.md`
  §6.
- **Cadena del ejemplo corregido:** el patrón `[T]ests verdes`. Como expresión
  regular de `grep` encuentra el texto «Tests verdes», pero no se encuentra a sí
  mismo, porque tras «[T» no viene «ests verdes» (`design.md` §4.1).
- **Comprobación del ejemplo corregido:** el comando
  `grep -n "[T]ests verdes" docs/specs.md`.

## A — Texto nuevo del issue #29 (C1, C2)

### R1
El body nuevo del #29 DEBE seguir el formato de una user story de `docs/specs.md`,
«Formato de una user story», sin ningún problema de formato y con la línea
**Scope** `harness`.

### R2
El criterio de la feature `app` del body nuevo del #29 DEBE admitir, además de las
entradas de `dev_dirs` y de la carpeta `specs/<name>/` de la feature, los archivos
de arquitectura o de documentación cuya corrección aceptó el humano (los de
`## Documentación que se corrige` de su `design.md`).

### R3
Los criterios de aceptación del body nuevo del #29 NO DEBEN pedir lo que entregó el
issue #26: el campo `scope` y su documentación en la tabla de campos de
`docs/specs.md`, la asignación de `scope` al importar un issue, el alta de las
features de remediación con `scope: app` ni la verificación del reviewer según el
`scope`.

### R4
Los criterios de aceptación del body nuevo del #29 DEBEN exigir, para cada `scope`
(`app` y `harness`), que el guard y `harness_gate.mjs` impongan sus límites.

### R5
Los criterios de aceptación del body nuevo del #29 DEBEN exigir que `scope` sea
obligatorio en `feature.json`, que `scripts/init.mjs` falle si una feature no lo
tiene o tiene un valor no válido y que las features existentes se migren.

### R6
Los criterios de aceptación del body nuevo del #29 DEBEN conservar el criterio de
una comprobación reproducible de un cambio bloqueado y uno permitido para cada
`scope`.

### R7
El criterio de la feature `harness` del body nuevo del #29 DEBE exceptuar los
`docs/` de las entradas de `dev_dirs` y, con un criterio de remediación, la entrada
que remedia, como fijó el issue #26 (`docs/specs.md`, «Scope de una feature»).

## B — Publicación del texto en GitHub (C1)

### R8
CUANDO la feature está `in_progress`, el `implementer` DEBE reemplazar el body del
issue #29 en GitHub por el body nuevo del #29, sin otra diferencia que los saltos de
línea finales y los `\r`.

### R9
El `implementer` NO DEBE editar el issue #29 en GitHub si `history.md` de esta
feature no registra la intervención `aprobación` del humano sobre el spec que
contiene el body nuevo del #29.

### R10
SI se edita el body del issue #29 ENTONCES su título y su estado (`CLOSED`) NO DEBEN
cambiar.

## C — Ejemplo de trazabilidad (C3, C4, C5)

### R11
La fila de ejemplo del formato `harness` de `docs/specs.md`, «Trazabilidad (regla
dura)», DEBE tener como comprobación la comprobación del ejemplo corregido, con el
resultado esperado y el obtenido «Sin salida, código 1».

### R12
La comprobación del ejemplo corregido, ejecutada desde la raíz, DEBE terminar sin
salida y con código 1.

### R13
La fila de ejemplo de la tabla `harness` de la plantilla del veredicto de
`.claude/agents/reviewer.md` («Formato del veredicto») DEBE tener como comprobación
la comprobación del ejemplo corregido.

### R14
`grep -n "[T]ests verdes" .claude/agents/reviewer.md`, ejecutado desde la raíz, DEBE
terminar sin salida y con código 1.

### R15
El cambio de `.claude/agents/reviewer.md` DEBE llegar a su destino por el draft de
enforcement (`docs/enforcement.md`, «Draft de enforcement»), promovido por el
humano.

### R16
Los cambios de esta feature en `docs/specs.md` y en `.claude/agents/reviewer.md`
DEBEN limitarse a una línea en cada archivo: la fila de ejemplo de R11 y la de R13.

## D — Cierre

### R17
CUANDO la feature pasa a `done`, `./init.sh` DEBE terminar con código 0.

## Requisitos reemplazados

Esta feature no reemplaza requisitos de features anteriores.
