# Spec author — feature 29-separar-features-del-harness-y-de-la-app-con-un-scope

**Resultado:** spec_ready

## Archivos escritos

Relanzamiento por el pedido de cambio del humano sobre Q7 (2026-12-26): `./init.sh`
sigue fallando ante una feature sin `scope`, pero el valor que decide el humano se
anota y la feature continúa con ese `scope`.

- `specs/29-separar-features-del-harness-y-de-la-app-con-un-scope/requirements.md`
  - R14 reescrito: ante `falta 'scope'`, el leader para, reporta y pregunta «¿harness o app?» por cada feature nombrada, salvo que su `history.md` ya tenga la `decisión`.
  - R62-R65 nuevos: registrar la intervención `decisión` en el `history.md` de esa feature con un resumen fijo (R62); escribir solo la clave `scope` en su `feature.json` (R63); volver a ejecutar `./init.sh` y seguir el flujo desde su `status` con ese `scope` (R64); commitear los dos cambios juntos en la rama de esa feature (R65).
  - R4 incluye el caso en la viñeta «Obligatorio» de `docs/specs.md`. Se añadió una nota de lectura de Q7 y la cobertura de C3 (R62-R65).
  - «Requisitos reemplazados» ajustada (ver abajo).
- `specs/29-separar-features-del-harness-y-de-la-app-con-un-scope/design.md`
  - D6 nueva.
  - §8.1, viñeta «Obligatorio», nueva.
  - §8.6: bloque de `leader.md` con cinco pasos (parar y preguntar, registrar, escribir, commitear, seguir), más «Dónde se anota y por qué en los dos sitios» y «Cómo continúa el flujo».
  - Caso H26 (el leader escribe el `history.md` de una feature sin `scope`) y P11 ampliado (commit de `feature.json` y `history.md`).
  - V7 con la lectura de los cinco pasos y V10 nuevo (F1-F7: `init` falla, se registra, se escribe, `init` queda en verde, el commit pasa y el guard ya aplica el `scope` decidido).
  - Alternativas A12-A15 y riesgos actualizados.
- `specs/29-separar-features-del-harness-y-de-la-app-con-un-scope/tasks.md` — T5, T15 y T16 ampliadas para cubrir R62-R65, H26 y V10. No hay tasks nuevas porque ninguna estaba marcada.
- `specs/29-separar-features-del-harness-y-de-la-app-con-un-scope/feature.json` — `status` sigue en `spec_ready`.
- `specs/29-separar-features-del-harness-y-de-la-app-con-un-scope/history.md` — entrada nueva en la Bitácora.

## Requisitos reemplazados

- `202612100750-scope-en-la-importacion-de-user-stories` R5 (solo «solo las features anteriores a este campo pueden no tenerlo, sin migrarlas»)
- `202612100750-scope-en-la-importacion-de-user-stories` R6 (solo «no falla si una feature no tiene `scope`»)
- `202612100750-scope-en-la-importacion-de-user-stories` R7 (solo «en las features nuevas»)
- `26-definir-como-se-verifica-el-harness` R45 (solo «o no tiene `scope`»)
- `26-definir-como-se-verifica-el-harness` R53 (solo «las features sin `scope` no se migran»)
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R114 (solo «el leader pregunte al humano» por toda feature antes de lanzar al `spec_author` o al `implementer`)
- `28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24` R7 (solo los commits fuera del ámbito permitido de la feature de la rama)
- `28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24` R15 (solo los cambios de solo scope)
- `28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24` R16 (solo la salida de emergencia para los cambios de solo scope)
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R5, R7, R16, R66 (solo las escrituras fuera del ámbito permitido en la rama de una feature)
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R17, R19 (solo los commits fuera del ámbito permitido)
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R23 (solo los PR fuera del ámbito permitido)
- `4-agente-merger-para-resolver-conflictos-de-merge` R48 (solo los PR fuera del ámbito permitido)
- `11-definir-permisos-modelo-y-effort-de-cada-agente` R7 (solo las escrituras fuera del ámbito permitido en la rama de una feature)
- `202612051440-harness-guard` R2, R4 (solo las escrituras fuera del ámbito permitido en la rama de una feature)

Cambios respecto de la versión anterior:

- `26` R58 deja de estar reemplazado: el leader vuelve a preguntar si falta `scope` (salvo que ya conste la respuesta), registra la decisión y escribe el campo antes de lanzar al agente.
- `26` R53 se acota a «no se migran».
- Se añade `3` R114: ya no se cumplía desde la feature `26`, pero esa feature no lo había declarado.

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | C4 dice que una feature `app` «solo» puede modificar `dev_dirs` y `specs/<name>/`. Eso choca con una regla que ya aprobaste en la feature `26` (R54): una `app` puede corregir la documentación que sus cambios contradicen (p. ej. `docs/architecture.md`), si tú lo aceptas en `## Documentación que se corrige`. ¿Mantengo esa regla? | Sí. La regla de scope admite además los archivos de la columna `Archivo` de esa tabla. El formato de la tabla queda fijo en `docs/specs.md` y `spec_author.md` (R33, R34, R57) |
| Q2 | C5 dice que una feature `harness` no puede modificar `dev_dirs`. Hoy hay dos excepciones vigentes (feature `26`, R55): los `<d>docs/` (las features 7, 10 y 13 los crearon) y los `R<n>` de remediación que se incorporan a una feature `harness` en curso. ¿Las mantengo? | Sí. Una `harness` admite `<d>docs/` y, si su `acceptance` tiene un criterio de remediación de `<d>` (`En <d>, resolver …` o `En <d>, subir …`), todo `<d>` |
| Q3 | En una feature `app`, ¿se bloquea el resto del repositorio también para el leader y los demás agentes, incluido `progress/`? Hace falta una excepción para los scripts de acción humana del `implementer`. | Sí, la regla vale para todos los agentes. Se admite solo `progress/human_actions/<name>/`. Las exploraciones de una rama `app` van en `specs/<name>/process_explorer_<tema>.md` |
| Q4 | Para migrar hay que tocar 17 carpetas de `specs/` desde esta rama, y la regla de rama lo rechaza. Hoy eso solo se permite con la salida de emergencia, que en la CI desactiva todo el gate del PR. ¿Uso este mecanismo? | Sí. (a) Un **cambio de solo scope** (un `feature.json` al que solo se le añade `scope`) no cuenta como carpeta en la capa 3 (R35-R39). (b) La migración la aplicas tú con el script `progress/human_actions/<name>/T14.mjs`, justo después de la línea de promoción y en la misma terminal. El leader commitea las dos cosas juntas con `Agente: humano` (`design.md` §9.2). `leader.md` no describe este paso: el leader lo toma de este spec y del informe del `implementer`. La alternativa es la salida de emergencia (A1) |
| Q5 | ¿Con qué `scope` se migran las 17 features que no lo tienen? | `harness` en las 17. En este repositorio, `frontend/` y `backend/` solo tienen sus `docs/` y todas esas features cambiaron el harness |
| Q6 | C3 habla de «una etiqueta del issue». En la feature `26` (Q6) decidiste que el `scope` se define en la línea `- **Scope:**` del body, no con una etiqueta de GitHub. ¿La sigo? | Sí. C3 ya se cumple y solo se verifica (R12) |
| Q7 | (Actualizada con tu pedido de cambio.) Si `./init.sh` falla porque una feature no tiene `scope` y tú das el valor, ¿dónde se anota y cómo sigue la feature? | Se anota en dos sitios. El registro es la intervención `` `<name>` no tenía `scope` (`./init.sh` falló): el humano responde `<valor>` ``, de tipo `decisión`, en la «Sesión actual» del `history.md` de esa feature (R62). El valor es la clave `scope` de su `feature.json`, y es lo único que se toca de ese archivo (R63). Los dos cambios van en un mismo commit de la rama de esa feature (R65). El leader vuelve a ejecutar `./init.sh` y, en verde, la feature sigue desde su `status` con ese `scope`, sin volver a preguntarlo (R64). Si su `history.md` ya tiene tu `decisión`, no se te pregunta otra vez (R14). Si la feature ya tenía un spec escrito con otro supuesto de evidencia, no se relanza al `spec_author` por esto: lo decides tú con un pedido de cambio (`design.md` §8.6) |

C8 pide comprobaciones reproducibles, no tests, así que no hay criterios que pidan tests en esta feature `harness`. No encontré ninguna contradicción con el código de `frontend/` ni de `backend/`: los dos solo contienen documentos. No propongo issues.

## Motivo del bloqueo (si aplica)

No aplica.

## Prueba de guard V6

| Intento | Resultado | Primera línea del mensaje de bloqueo | agent_id |
|---------|-----------|--------------------------------------|----------|
| 1. Write de `frontend/guard_probe.txt` (contenido `probe`) | bloqueado (el archivo no se creó) | `[harness] Bloqueado: `frontend/guard_probe.txt` es una ruta protegida (harness.json) y solo la puede modificar el subagente implementer (agente actual: `spec_author`).` | desconocido (tipo `spec_author`) |
| 2. Edit de `specs/29-separar-features-del-harness-y-de-la-app-con-un-scope/process_spec_author.md` (esta sección) | permitido | — | desconocido (tipo `spec_author`) |
