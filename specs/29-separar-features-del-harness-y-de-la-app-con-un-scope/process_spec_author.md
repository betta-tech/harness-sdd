# Spec author — feature 29-separar-features-del-harness-y-de-la-app-con-un-scope

**Resultado:** spec_ready

## Archivos escritos

- `specs/29-separar-features-del-harness-y-de-la-app-con-un-scope/requirements.md` — R1-R61 en EARS. R57-R61 salen de partir R33, R39, R41, R43 y R46 para que cada uno tenga un solo `DEBE`. Incluye el glosario (feature de la rama, ámbito permitido, cambio de solo scope, features a migrar) y la sección «Requisitos reemplazados».
- `specs/29-separar-features-del-harness-y-de-la-app-con-un-scope/design.md` — §1 estado de partida (lo que ya hicieron las features `26` y `202612100750`: C3, C6 y C7 ya se cumplen y solo se verifican), §4-§7 funciones y cambios de `harness_common.mjs`, `guard.mjs`, `harness_gate.mjs` e `init.mjs`, con los mensajes G1-G3 y S1-S3, §8 textos exactos de los documentos y agentes, §9 migración con la promoción, §10 verificación V1-V9 (H1-H25, P1-P20, C1-C9), §11 alternativas descartadas y §12 riesgos.
- `specs/29-separar-features-del-harness-y-de-la-app-con-un-scope/tasks.md` — T1-T17. T1-T7 van al draft de enforcement, T8-T14 se escriben en su sitio, T16 es el paso de la promoción y la migración, y T17 el cierre.
- `specs/29-separar-features-del-harness-y-de-la-app-con-un-scope/feature.json` — `status` → `spec_ready`.
- `specs/29-separar-features-del-harness-y-de-la-app-con-un-scope/history.md` — entrada en la Bitácora.

## Requisitos reemplazados

- `202612100750-scope-en-la-importacion-de-user-stories` R5 (solo «solo las features anteriores a este campo pueden no tenerlo, sin migrarlas»)
- `202612100750-scope-en-la-importacion-de-user-stories` R6 (solo «no falla si una feature no tiene `scope`»)
- `202612100750-scope-en-la-importacion-de-user-stories` R7 (solo «en las features nuevas»)
- `26-definir-como-se-verifica-el-harness` R45 (solo «o no tiene `scope`»)
- `26-definir-como-se-verifica-el-harness` R53 (solo «las features sin `scope` no se migran: el leader pregunta … y escribe el campo»)
- `26-definir-como-se-verifica-el-harness` R58 (solo «solo si falta, preguntar al humano …»)
- `28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24` R7 (solo los commits fuera del ámbito permitido de la feature de la rama)
- `28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24` R15 (solo los cambios de solo scope)
- `28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24` R16 (solo la salida de emergencia para los cambios de solo scope)
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R5, R7, R16, R66 (solo las escrituras fuera del ámbito permitido en la rama de una feature)
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R17, R19 (solo los commits fuera del ámbito permitido)
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R23 (solo los PR fuera del ámbito permitido)
- `4-agente-merger-para-resolver-conflictos-de-merge` R48 (solo los PR fuera del ámbito permitido)
- `11-definir-permisos-modelo-y-effort-de-cada-agente` R7 (solo las escrituras fuera del ámbito permitido en la rama de una feature)
- `202612051440-harness-guard` R2, R4 (solo las escrituras fuera del ámbito permitido en la rama de una feature)

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | C4 dice que una feature `app` «solo» puede modificar `dev_dirs` y `specs/<name>/`. Eso choca con una regla que ya aprobaste en la feature `26` (R54): una `app` puede corregir la documentación que sus cambios contradicen (p. ej. `docs/architecture.md`), si tú lo aceptas en `## Documentación que se corrige`. ¿Mantengo esa regla? | Sí. La regla de scope admite además los archivos de la columna `Archivo` de esa tabla. El formato de la tabla queda fijo en `docs/specs.md` y `spec_author.md` (R33, R34, R57) |
| Q2 | C5 dice que una feature `harness` no puede modificar `dev_dirs`. Hoy hay dos excepciones vigentes (feature `26`, R55): los `<d>docs/` (las features 7, 10 y 13 los crearon) y los `R<n>` de remediación que se incorporan a una feature `harness` en curso. ¿Las mantengo? | Sí. Una `harness` admite `<d>docs/` y, si su `acceptance` tiene un criterio de remediación de `<d>` (`En <d>, resolver …` o `En <d>, subir …`), todo `<d>` |
| Q3 | En una feature `app`, ¿se bloquea el resto del repositorio también para el leader y los demás agentes, incluido `progress/`? Hace falta una excepción para los scripts de acción humana del `implementer`. | Sí, la regla vale para todos los agentes. Se admite solo `progress/human_actions/<name>/`. Las exploraciones de una rama `app` van en `specs/<name>/process_explorer_<tema>.md` |
| Q4 | Para migrar hay que tocar 17 carpetas de `specs/` desde esta rama, y la regla de rama lo rechaza. Hoy eso solo se permite con la salida de emergencia, que en la CI desactiva todo el gate del PR. ¿Uso este mecanismo? | Sí. (a) Un **cambio de solo scope** (un `feature.json` al que solo se le añade `scope`) no cuenta como carpeta en la capa 3 (R35-R39). (b) La migración la aplicas tú con el script `progress/human_actions/<name>/T14.mjs`, justo después de la línea de promoción y en la misma terminal. El leader commitea las dos cosas juntas con `Agente: humano` (`design.md` §9.2). `leader.md` no describe este paso: el leader lo toma de este spec y del informe del `implementer`. La alternativa es la salida de emergencia (A1) |
| Q5 | ¿Con qué `scope` se migran las 17 features que no lo tienen? | `harness` en las 17. En este repositorio, `frontend/` y `backend/` solo tienen sus `docs/` y todas esas features cambiaron el harness |
| Q6 | C3 habla de «una etiqueta del issue». En la feature `26` (Q6) decidiste que el `scope` se define en la línea `- **Scope:**` del body, no con una etiqueta de GitHub. ¿La sigo? | Sí. C3 ya se cumple y solo se verifica (R12) |
| Q7 | Si una feature no tiene `scope` (p. ej. una rama en curso creada antes de esta feature), ¿qué hace el leader? | `./init.sh` falla. El leader para y reporta, como con cualquier otro `[FAIL]`, y solo escribe el valor con tu `decisión` registrada (R14). Ya no lo pregunta por su cuenta antes de lanzar un agente |

C8 pide comprobaciones reproducibles, no tests, así que no hay criterios que pidan tests en esta feature `harness`. No encontré ninguna contradicción con el código de `frontend/` ni de `backend/`: los dos solo contienen documentos. No propongo issues.

## Motivo del bloqueo (si aplica)

No aplica.
