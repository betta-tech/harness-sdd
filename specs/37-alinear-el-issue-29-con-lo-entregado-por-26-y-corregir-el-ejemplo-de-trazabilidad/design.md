# Design — 37-alinear-el-issue-29-con-lo-entregado-por-26-y-corregir-el-ejemplo-de-trazabilidad

> Feature `harness`. En las órdenes de este documento,
> `N=37-alinear-el-issue-29-con-lo-entregado-por-26-y-corregir-el-ejemplo-de-trazabilidad`.
> Todos los comandos se ejecutan en Git Bash desde la raíz del repositorio.

## 1. Estado de partida

Medido el 2026-12-27, en solo lectura (`gh issue view`, `grep`, lectura de
`specs/`):

| Hecho | Evidencia |
|-------|-----------|
| El issue #29 está **cerrado** (2026-12-27T19:06:31Z) y su body es el original, con ocho criterios | `gh issue view 29 --json state,closedAt,body` |
| La feature `29-separar-features-del-harness-y-de-la-app-con-un-scope` está en `done` y se integró en `main` con el PR 48 | `specs/29-…/feature.json` (`"status": "done"`); `git log`: `6ef561c Merge pull request #48 …` |
| La regla de scope de una feature `app` ya admite los archivos de `## Documentación que se corrige` | `docs/enforcement.md:244`; `scripts/harness_common.mjs` (`CORRECTED_DOCS_HEADING`); R19-R20 de la feature 29 |
| `scope` ya es obligatorio y las features anteriores se migraron | `docs/specs.md`, «Scope de una feature», viñeta **Obligatorio** |
| El ejemplo con «Tests verdes» está en dos sitios | `docs/specs.md:618` y `.claude/agents/reviewer.md:164` (`grep -rn "Tests verdes" docs .claude AGENTS.md README.md CHECKPOINTS.md`) |

Consecuencia: el #37 se escribió para reducir el #29 **antes** de implementarlo, y
el #29 se implementó y se cerró antes que el #37. La feature 29 ya hizo, en el
repositorio, la alineación que pedía el #37 (su `design.md` y su spec parten de lo
entregado por el #26). Lo único que queda de C1 y C2 es el **texto del issue #29 en
GitHub**, que sigue pidiendo lo que ya entregó el #26. Este diseño lo reescribe
(issue cerrado, sin reabrirlo) para que el registro del #29 coincida con lo que le
quedó tras el #26. Si el humano prefiere no tocar un issue cerrado, la alternativa
está en §8 (A1) y en la pregunta Q1.

## 2. Archivos

| Archivo | Cambio | Cómo | R<n> |
|---------|--------|------|------|
| `docs/specs.md` | Una línea: la fila de ejemplo del formato `harness` de «Trazabilidad (regla dura)» (§4.2) | Edit en su sitio (ruta protegida, no de enforcement) | R11, R12, R16 |
| `.claude/agents/reviewer.md` | Una línea: la fila de ejemplo de la tabla `harness` de «Formato del veredicto» (§4.3) | Draft de enforcement: `specs/$N/draft/_claude/agents/reviewer.md.draft` | R13, R14, R15, R16 |
| Issue #29 de GitHub (no es un archivo del repositorio) | Body reemplazado por el de §3.2 | `gh issue edit 29 --body-file -`, con el body por tubería (§5) | R1-R10 |
| `specs/$N/tasks.md`, `process_implementer.md`, `history.md`, `feature.json` | Lo habitual del `implementer` | — | — |

No se crean scripts, firmas ni excepciones nuevas. No se toca ninguna entrada de
`dev_dirs` ni la carpeta de otra feature. `docs/index.md` no cambia: no se añade ni
retira ningún término (`docs/conventions.md`, «Índice de referencias»).

## 3. Issue #29

### 3.1 Qué se quita, qué se conserva y por qué

| # | Criterio original del #29 | En el body nuevo | Motivo | R<n> |
|---|---------------------------|------------------|--------|------|
| 1 | `feature.json` tiene un campo obligatorio `scope` (`harness` o `app`), documentado en la tabla de campos de `docs/specs.md` | Se funde con el 2: queda solo la obligatoriedad | El campo y su documentación los entregó el #26 (sus R40-R45, R52) | R3, R5 |
| 2 | `scripts/init.mjs` falla si una feature no tiene `scope` o tiene un valor no válido, y las features existentes se migran | Se conserva (criterio 1 nuevo) | Pendiente según C2 | R5 |
| 3 | `/import-issue` asigna `scope` (por una etiqueta o preguntando al humano) y el leader deja de preguntar cuando el campo existe | Se quita | Lo entregó el #26 (R46-R51, R58, R60, R73), con la línea **Scope** del body en lugar de una etiqueta | R3 |
| 4 | En una feature `app` solo se pueden modificar los directorios de `dev_dirs` y su carpeta `specs/<name>/`; el guard y `harness_gate.mjs` lo imponen | Se conserva, admitiendo la documentación corregida (criterio 2 nuevo) | C1: el #26 (R54) fijó que una feature `app` corrige documentación con la aceptación del humano | R2, R4 |
| 5 | En una feature `harness` no se pueden modificar los directorios de `dev_dirs`; el guard y `harness_gate.mjs` lo imponen | Se conserva, con las excepciones de `docs/` y de la remediación (criterio 3 nuevo) | El #26 (R55, R56) fijó esas excepciones; sin ellas el criterio contradice `docs/specs.md`. Ver Q2 | R4, R7 |
| 6 | Las features de remediación se crean con `scope: app`, sin preguntar | Se quita | Lo entregó el #26 (R56, R59) | R3 |
| 7 | El reviewer aplica la verificación que corresponde al `scope` | Se quita | Lo entregó el #26 (R8, R63, R70, R71) | R3 |
| 8 | Hay una comprobación reproducible de un cambio bloqueado y uno permitido para cada `scope` | Se conserva (criterio 4 nuevo) | Es la verificación del enforcement pendiente | R6 |

Además de los criterios:

- **Contexto:** dice qué entregó el #26 (citado como «issue #26 (PR 36)», sin `#36`,
  porque el 36 es un PR) y qué queda pendiente, y que el texto lo redujo el #37.
- **Orden y dependencias:** se añade la línea `- **Scope:** harness` (el scope de la
  feature 29, decidido por el humano el 2026-12-26), obligatoria en el formato
  vigente. **Orden de carga**, **Depende de** y **Bloquea a** no cambian; **Depende
  de** sigue citando `#13` y `#26`.
- **Historia** y la línea final `_Generated by …_` no cambian.
- Las casillas siguen vacías (`- [ ]`): el formato de user story no admite `- [x]`
  (`docs/specs.md`, «Criterio válido»). Que el #29 esté cerrado ya dice que se
  entregó.

### 3.2 Body nuevo (texto literal que confirma el humano al aprobar el spec)

````markdown issue-29
## Historia

**Como** humano que usa el harness para desarrollar un sistema,
**quiero** que cada feature declare si cambia el harness o la app y que solo pueda tocar los archivos de ese ámbito,
**para** que una feature de la app no modifique el harness por accidente, y al revés.

## Contexto

`docs/verification.md` distingue dos ámbitos: el harness (documentos, agentes, hooks, `scripts/`, `githooks/`, CI) y el sistema (los directorios de `dev_dirs`, hoy `frontend/` y `backend/`).

El issue #26 (PR 36) ya entregó parte de lo que pedía este issue: el campo `scope` (`harness` o `app`) en `feature.json`, documentado en `docs/specs.md` y validado por `init`; su lectura de la línea **Scope** del body al importar un issue, preguntando al humano si falta; el alta de las features de remediación con `scope: app`; y la verificación del reviewer según el `scope` (test o comprobación reproducible). También fijó que una feature `app` puede corregir archivos de arquitectura o de documentación cuando sus cambios internos contradigan lo que dicen, con la aceptación del humano (sección `## Documentación que se corrige` de su `design.md`), y que una feature `harness` puede modificar los `docs/` de las entradas de `dev_dirs` y, con un criterio de remediación, la entrada que remedia.

Queda pendiente que `scope` sea obligatorio, con la migración de las features existentes, y que el guard y `harness_gate.mjs` impongan los límites de cada `scope`: el guard limita por agente (`agent_write_paths`), no por feature.

El issue #37 redujo este texto para no repetir lo que entregó el #26.

## Criterios de aceptación

- [ ] `scope` es obligatorio en `feature.json`: `scripts/init.mjs` falla si una feature no tiene `scope` o tiene un valor no válido, y las features existentes se migran.
- [ ] En una feature `app` solo se pueden modificar los directorios de `dev_dirs`, su propia carpeta `specs/<name>/` y los archivos de arquitectura o de documentación cuya corrección aceptó el humano (los de `## Documentación que se corrige` de su `design.md`); el guard y `harness_gate.mjs` lo imponen.
- [ ] En una feature `harness` no se pueden modificar los directorios de `dev_dirs`, salvo sus `docs/` y, con un criterio de remediación, la entrada que remedia; el guard y `harness_gate.mjs` lo imponen.
- [ ] Hay una comprobación reproducible de un cambio bloqueado y uno permitido para cada `scope`.

## Orden y dependencias

- **Scope:** harness
- **Orden de carga:** 6
- **Depende de:** issue #13 integrado en `main`; verificación del harness (#26).
- **Bloquea a:** —

---
_Generated by [Claude Code](https://claude.ai/code)_
````

Comprobado al redactar el spec con E1 | F1 (§6): la salida esperada de F1.

## 4. Ejemplo de trazabilidad

### 4.1 Por qué `[T]ests verdes`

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

### 4.2 `docs/specs.md`, «Trazabilidad (regla dura)», formato `harness` (línea 618)

| | Texto |
|-|-------|
| Actual | ``| R1 | `grep -n "Tests verdes" docs/specs.md` | Sin salida, código 1 | Sin salida, código 1 |`` |
| Nuevo | ``| R1 | `grep -n "[T]ests verdes" docs/specs.md` | Sin salida, código 1 | Sin salida, código 1 |`` |

### 4.3 `.claude/agents/reviewer.md`, «Formato del veredicto», tabla `harness` (línea 164)

| | Texto |
|-|-------|
| Actual | ``| R3 | `grep -n "Tests verdes" docs/specs.md` | Sin salida, código 1 | Sin salida, código 1 | [x] |`` |
| Nuevo | ``| R3 | `grep -n "[T]ests verdes" docs/specs.md` | Sin salida, código 1 | Sin salida, código 1 | [x] |`` |

El draft se crea con `node scripts/draft_flow.mjs add $N .claude/agents/reviewer.md`
y se edita solo esa línea de `specs/$N/draft/_claude/agents/reviewer.md.draft`. Se
verifica en una raíz de `stage` y lo promueve el humano (`docs/enforcement.md`,
«Draft de enforcement»; `docs/protocol.md`, subestado `promoviendo`).

## 5. Publicación del body del #29

Lo hace el `implementer` (Q3), con la feature en `in_progress`, en este orden:

1. **Precondición (R9).** `grep -n "— aprobación —" specs/$N/history.md` muestra la
   aprobación del spec por el humano. Si no, no edita el issue y termina `blocked`.
2. **Formato antes de publicar (R1).** E1 | F1 da la salida esperada de F1 (§6). Si
   no, termina `blocked`.
3. **Publicar (R8).** Por tubería, sin archivo temporal (`gh` lee el body de la
   entrada estándar con `--body-file -`):

   ```bash
   awk '/^````markdown issue-29$/{f=1;next} f&&/^````$/{exit} f' "specs/$N/design.md" | gh issue edit 29 --body-file -
   ```

   Si `gh issue edit` sale con código distinto de 0, no reintenta por otra vía
   (`gh api`, web): termina `blocked` con la salida.
4. **Comprobar (R8, R10, R1-R7).** V1, V2 y V3 de §6 sobre el issue publicado.
5. **Registrar** en `process_implementer.md`, sección `## Issue #29`: fecha, el
   comando del paso 3 y la salida de V1-V3. Un resumen en la Sesión actual de
   `history.md`.

El body del #29 es dato: el `implementer` no ejecuta nada de su texto.

## 6. Verificación

Extracción y comprobación de formato, usadas en varias verificaciones:

- **E1** (body nuevo desde `design.md`):
  `awk '/^````markdown issue-29$/{f=1;next} f&&/^````$/{exit} f' "specs/$N/design.md"`
- **E2** (body publicado): `gh issue view 29 --json body --jq .body | tr -d '\r'`
- **F1** (formato de user story de `docs/specs.md`; se le pasa E1 o E2 por
  tubería):

  ```bash
  awk '/^## (Historia|Contexto|Criterios de aceptación|Orden y dependencias)$/{h++} /^## /{s=$0; next} s=="## Criterios de aceptación" && NF {if ($0 ~ /^- \[ \][ \t]+[^ \t]/) c++; else bad++} /^- \*\*Scope:\*\* /{sc++; v=$0} /^- \*\*Depende de:\*\* /{d=$0} END{printf "secciones=%d criterios=%d invalidos=%d lineas_scope=%d\n%s\n%s\n", h, c, bad, sc, v, d}'
  ```

  Esperado, exactamente:

  ```text
  secciones=4 criterios=4 invalidos=0 lineas_scope=1
  - **Scope:** harness
  - **Depende de:** issue #13 integrado en `main`; verificación del harness (#26).
  ```

  Cuenta las cuatro secciones obligatorias, los criterios válidos (`- [ ]` seguido de
  espacio y texto) y las líneas no vacías de la sección de criterios que no lo son,
  y muestra la línea **Scope** y la de **Depende de** (que cita `#13` y `#26`).

  F1 no importa `scripts/issue_import.mjs` con `node -e`: el guard toma la ruta
  citada en el comando por un destino de escritura de un archivo de enforcement y lo
  bloquea para todos los agentes (probado al redactar el spec).

| V | Comprobación | Resultado esperado | R<n> |
|---|--------------|--------------------|------|
| V1 | `diff <(printf '%s\n' "$(E2)") <(printf '%s\n' "$(E1)")` (E1 y E2 escritos completos) | Sin salida, código 0 | R8 |
| V2 | `gh issue view 29 --json state,title --jq '.state + " - " + .title'` | `CLOSED - Separar features del harness y de la app con un scope` | R10 |
| V3 | E2 \| F1 | La salida esperada de F1 | R1 |
| V4 | E2 \| `awk '/^## Criterios de aceptación$/{f=1;next} /^## /{f=0} f && NF'` y lectura de los cuatro criterios que imprime | 1.º: `scope` obligatorio, `init` falla sin él o con un valor no válido y migración. 2.º (`app`): `dev_dirs`, `specs/<name>/` y `## Documentación que se corrige`, impuesto por el guard y `harness_gate.mjs`. 3.º (`harness`): exceptúa `docs/` y la remediación, impuesto por el guard y `harness_gate.mjs`. 4.º: comprobación de un cambio bloqueado y uno permitido por `scope`. Ninguno pide la importación, `/import-issue`, el reviewer, la remediación con `scope: app` ni la tabla de campos de `docs/specs.md` | R2, R3, R4, R5, R6, R7 |
| V5 | `grep -n "— aprobación —" specs/$N/history.md` y lectura de `process_implementer.md`, `## Issue #29` | Una intervención `aprobación` del spec; la edición registrada después, en la fase `in_progress` | R9 |
| V6 | `grep -nF 'grep -n "[T]ests verdes" docs/specs.md' docs/specs.md` | Una línea, en «Trazabilidad (regla dura)»: la de §4.2 «Nuevo» | R11 |
| V7 | `grep -n "[T]ests verdes" docs/specs.md; echo "rc=$?"` | Solo `rc=1` | R12 |
| V8 | `grep -nF 'grep -n "[T]ests verdes" docs/specs.md' .claude/agents/reviewer.md` (antes de la promoción, sobre `specs/$N/draft/_claude/agents/reviewer.md.draft`) | Una línea, en «Formato del veredicto»: la de §4.3 «Nuevo» | R13 |
| V9 | `grep -n "[T]ests verdes" .claude/agents/reviewer.md; echo "rc=$?"` (antes de la promoción, sobre el draft) | Solo `rc=1` | R14 |
| V10 | `node scripts/draft_flow.mjs check $N`: antes de la promoción y después | Antes: código 1 y solo `[PEND]  .claude/agents/reviewer.md (modificado)`. Después: código 0 | R15 |
| V11 | `git diff --numstat origin/main...HEAD -- docs/specs.md .claude/agents/reviewer.md` (tras la promoción) | `1	1	docs/specs.md` y `1	1	.claude/agents/reviewer.md` | R16 |
| V12 | `./init.sh; echo "rc=$?"` (en la raíz de `stage` antes de la promoción; en el repositorio al cerrar) | `rc=0` | R17 |

En V1, «E1» y «E2» se sustituyen por sus comandos completos. Los `\r` se quitan y
`"$(…)"` descarta los saltos de línea finales, así que V1 no depende de cómo guarda
GitHub el final del body.

## 7. Plan de commits (leader)

Sin cambios respecto al flujo: commit tras el `implementer` (con el draft
pendiente), commit de la promoción con `Agente: humano`, commit tras el `reviewer` y
commit de cierre con `Closes #37`. La edición del #29 no produce commit: su
evidencia es la sección `## Issue #29` de `process_implementer.md`.

## 8. Alternativas descartadas

| # | Alternativa | Por qué se descarta |
|---|-------------|---------------------|
| A1 | No tocar el #29 (está cerrado y su feature ya hizo la alineación) y pedir al humano que quite C1 y C2 | Es una decisión del humano sobre los criterios: el spec no puede dejar criterios sin cubrir. Queda como opción en Q1; si la elige, es un pedido de cambio y se quitan R1-R10 |
| A2 | Añadir un comentario al #29 en lugar de reescribir el body | C1 pide que el issue «quede reescrito»; un comentario deja el body con los criterios que ya entregó el #26 |
| A3 | Que el leader edite el #29 tras cerrar la feature (como la Q7 de la feature 26) | La edición es el entregable de C1: si la hace el leader fuera del flujo, el reviewer no la verifica antes del cierre. Queda como opción en Q3 |
| A4 | Cambiar el ejemplo a otra cadena literal (p. ej. `grep -n "Tests en verde"`) | El propio ejemplo contiene la cadena: cualquier `grep` literal la encuentra (§4.1) |
| A5 | `grep -n "Tests\sverdes"` | `\s` no es POSIX: depende de GNU grep. `[T]` es POSIX |
| A6 | Que el ejemplo busque en otro archivo (p. ej. `AGENTS.md`) | C3 pide que el `grep` del ejemplo no encuentre la cadena «en el documento» (`docs/specs.md`), y C5 lo comprueba en `docs/specs.md` |
| A7 | Marcar `- [x]` los criterios del #29 por estar cerrado | El formato de user story rechaza `- [x]` (`docs/specs.md`, «Criterio válido»); el estado `CLOSED` ya lo dice |

## 9. Riesgos

- **Issue cerrado.** Editar el body no reabre el issue; V2 lo comprueba. GitHub
  guarda el historial de ediciones del body, así que el texto original sigue
  disponible.
- **El guard y `<(…)`.** Al redactar el spec, el guard permitió V1 y V2 (en solo
  lectura, con el body actual: V1 dio diferencias y código 1, como se espera antes de
  publicar). Si el guard bloqueara V1 por la sustitución de procesos, el agente no lo
  rodea: anota el bloqueo y compara por inspección la salida de E2 con
  §3.2 (o el leader ejecuta V1), registrando ambas salidas. Ningún paso de este
  diseño escribe archivos temporales.
- **Antes de publicar.** V3 y V4 se ejecutan también sobre E1, en el paso 2 de §5,
  para no publicar un texto con un problema de formato.
- **Una línea del draft.** `draft_flow add` copia el archivo actual; el `implementer`
  solo edita la línea de §4.3, y V11 lo comprueba tras la promoción.
