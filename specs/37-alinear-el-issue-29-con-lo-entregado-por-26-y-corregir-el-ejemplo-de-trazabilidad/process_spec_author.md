# Spec author — feature 37-alinear-el-issue-29-con-lo-entregado-por-26-y-corregir-el-ejemplo-de-trazabilidad

**Resultado:** spec_ready

## Archivos escritos

- `specs/37-alinear-el-issue-29-con-lo-entregado-por-26-y-corregir-el-ejemplo-de-trazabilidad/requirements.md`:
  R1-R17, con una tabla que cubre C1-C5.
  - **A, texto nuevo del #29 (C1, C2), R1-R7:** formato de user story con
    `Scope: harness`. El criterio `app` admite `## Documentación que se corrige`.
    Se quita lo que entregó el #26. Se conservan la regla de scope del guard y de
    `harness_gate.mjs`, la obligatoriedad con migración y la comprobación por
    `scope`. El criterio `harness` incluye las excepciones de `docs/` y de la
    remediación.
  - **B, publicación (C1), R8-R10:** el `implementer` reemplaza el body del #29 solo
    si `history.md` registra la aprobación, y el título y el estado `CLOSED` no
    cambian.
  - **C, ejemplo (C3-C5), R11-R16:** la comprobación pasa a ser
    `grep -n "[T]ests verdes" docs/specs.md`, en `docs/specs.md` y en la plantilla
    de `reviewer.md`. El cambio de `reviewer.md` va por el draft. Cambia una sola
    línea por archivo.
  - **D, R17:** `./init.sh` verde al cerrar.
- `specs/37-…/design.md`:
  - **§1, estado de partida:** el #29 está cerrado y su feature está en `done`
    (PR 48).
  - **§3:** tabla de qué criterio del #29 se quita y cuál se conserva, con los
    `R<n>` del #26 que ya lo entregaron. El **body nuevo literal del #29** está en
    §3.2: es el texto que confirma el humano al aprobar el spec.
  - **§4:** por qué funciona `[T]ests verdes` (lo probé con `grep`) y el texto actual
    y el nuevo de las dos líneas.
  - **§5:** publicación por tubería
    (`awk … | gh issue edit 29 --body-file -`), sin archivos temporales.
  - **§6:** E1, E2, F1 y V1-V12. Probé en solo lectura F1 sobre el texto propuesto y
    V1 y V2 contra el #29 actual.
  - **§8 y §9:** alternativas A1-A7 y riesgos.
- `specs/37-…/tasks.md`: T1-T7.
- `specs/37-…/feature.json`: `status` → `spec_ready`.
- `specs/37-…/history.md`: entrada de la Bitácora.

## Requisitos reemplazados

ninguno

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | El #37 se escribió para reducir el #29 antes de implementarlo, pero el #29 ya está **cerrado**: su feature está en `done` y se integró con el PR 48. Esa feature ya hizo en el repositorio la alineación que pedía el #37: la regla de scope de `app` admite `## Documentación que se corrige`. C1 y C2 solo pueden cumplirse reescribiendo el body del issue cerrado. ¿Lo reescribimos o prefieres quitar C1 y C2 de la feature (pedido de cambio; se quitan R1-R10)? | Reescribir el body del #29 sin reabrirlo, con el texto literal de `design.md` §3.2, para que el registro del issue coincida con lo que le quedó tras el #26. GitHub conserva el historial de ediciones. Al aprobar el spec confirmas ese texto. |
| Q2 | En el texto nuevo, el criterio `harness` del #29 añade «salvo sus `docs/` y, con un criterio de remediación, la entrada que remedia». C1 y C2 no lo piden expresamente, pero sin ello el criterio contradice lo que fijó el #26 (R55 y R56; `docs/specs.md`, «Scope de una feature»). ¿Lo mantenemos? | Sí, mantenerlo (R7). |
| Q3 | ¿Quién edita el issue #29 en GitHub? | El `implementer` en T4, con el texto aprobado y la feature `in_progress`, para que el reviewer lo verifique antes del cierre (V1-V5). Alternativa: el leader después del cierre, como en la Q7 de la feature 26. En ese caso R8-R10 los verifica el reviewer solo si la edición ocurre antes de su vuelta. |

Observación para el leader: lo que pidió el humano de abrir un issue para que el
importador no trate los PR como dependencias queda fuera de este spec, y no lo
cubre ningún `R<n>`.

## Motivo del bloqueo (si aplica)

No aplica.
