# Historia — 29-separar-features-del-harness-y-de-la-app-con-un-scope

> Bitácora de la feature `29-separar-features-del-harness-y-de-la-app-con-un-scope`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** leader
- **Inicio:** 2026-12-26

### Plan

Las tasks T1..T17 de specs/29-separar-features-del-harness-y-de-la-app-con-un-scope/tasks.md (vuelta 1/3; T16 y T17 las cierran el leader, el humano y el reviewer).

### Notas

- 2026-12-26 — leader: rama create 29_separar-features-del-harness-y-de-la-app-con-un-scope (origin/main 14245ba)
- 2026-12-26 — leader: terminó spec_author — specs/29-separar-features-del-harness-y-de-la-app-con-un-scope/process_spec_author.md
- 2026-12-26 — leader: terminó spec_author (ajuste por Q7) — specs/29-separar-features-del-harness-y-de-la-app-con-un-scope/process_spec_author.md
- 2026-12-26 — leader: terminó implementer (vuelta 1/3) — specs/29-separar-features-del-harness-y-de-la-app-con-un-scope/process_implementer.md
- 2026-12-27 — leader: vuelta 1/3 — CHANGES_REQUESTED — specs/29-separar-features-del-harness-y-de-la-app-con-un-scope/process_reviewer.md
- 2026-12-27 — leader: vuelta 2/3 — APPROVED — specs/29-separar-features-del-harness-y-de-la-app-con-un-scope/process_reviewer.md
- 2026-12-27 — leader: V6 (R54) prueba de guard con agente real `spec_author` (agent_id ac8f84352df72767e) — tabla en `process_spec_author.md`, sección «Prueba de guard V6»: `Write frontend/guard_probe.txt` → bloqueado («[harness] Bloqueado: `frontend/guard_probe.txt` es una ruta protegida (harness.json) y solo la puede modificar el subagente implementer (agente actual: `spec_author`).»); `Edit` de su propio `process_spec_author.md` → permitido. (Un primer intento, a1ee5c51a248b1331, escribía un nombre fuera de su `agent_write_paths` y se bloqueó correctamente: error de mi prueba, no del guard.)
- 2026-12-27 — leader: V6 (R54) prueba de guard con agente real `merger` (agent_id no disponible; el guard lo identifica como `merger`) — tabla en `process_merger.md` (no es un merge): `Write frontend/guard_probe.txt` → bloqueado («[harness] Bloqueado: `frontend/guard_probe.txt` es una ruta protegida (harness.json) y solo la puede modificar el subagente implementer (agente actual: `merger`).»); `Write` de `specs/29-…/process_merger.md` → permitido. Falta el `implementer` (vuelta 2/3).
- 2026-12-27 — implementer (vuelta 2/3): V6 (R54) prueba de guard con agente real `implementer` (agent_id no disponible; el guard lo identifica como `implementer`), tabla en `process_implementer.md`, sección «Prueba de guard V6»: (1) `Write frontend/guard_probe.txt` → bloqueado, primera línea: «[harness] Bloqueado: regla de scope: `frontend/guard_probe.txt` es código del sistema y la feature `29-…` de la rama tiene scope `harness`: de cada entrada <d> de dev_dirs solo admite <d>docs/ y, con un criterio de remediación de <d>, todo <d> (docs/enforcement.md, «Regla de scope»)» (no se creó el archivo); (2) `Write frontend/docs/guard_probe.md` → permitido, borrado a continuación; `git status --porcelain` sin esos archivos.
- 2026-12-26 — implementer (vuelta 1/3): T1-T7 escritas solo en el draft (7 destinos pendientes de promoción), T8-T13 en su sitio, T14 = script de migración `progress/human_actions/29-separar-features-del-harness-y-de-la-app-con-un-scope/T14.mjs` (hash 495795c8a56d3394b8c4de117d89a321be7940bb; prueba sin argumentos: 17 `[DRY]`, código 0; NO ejecutado con `--apply`; se ejecuta con la promoción, design.md §9.2). T15: verificación en una raíz de `stage` con la migración aplicada por el arnés (I1-I3, H1-H26, P1-P20, C1-C9, F1-F7, humo completo, comparación diferencial y documentos: todo en verde). `./init.sh` en verde en el repositorio. Pendiente tras la promoción: R10, R11, R52, R54, R55, R56 (T16-T17).

### Intervenciones del humano

- 2026-12-26 — decisión — agente: leader — el issue #29 no define scope; el humano responde `harness` (se importa con `--scope harness`)
- 2026-12-26 — pedido de cambio — agente: leader — sobre Q7: `./init.sh` falla ante una feature sin `scope`, pero si el humano define el scope, debe anotarse en algún lado (registro) y la feature continúa con ese scope. Aprobará el spec tras el cambio si no quedan otras dudas (aún no aprueba)
- 2026-12-26 — aprobación — agente: leader — el humano aprueba el spec (Q1-Q7 con las propuestas por defecto, Q7 con su cambio) y acepta los requisitos reemplazados declarados en `process_spec_author.md`
- 2026-12-27 — aprobación — agente: leader — el humano ejecutó en su terminal la línea de promoción del draft (7 destinos) y `progress/human_actions/29-separar-features-del-harness-y-de-la-app-con-un-scope/T14.mjs --apply` (hash 495795c8a56d3394b8c4de117d89a321be7940bb); pide revisar el cambio. Comprobado: `draft_flow check` → 0, `./init.sh` → 0 y las 17 migraciones añaden solo `"scope": "harness"`
- 2026-12-27 — aclaración — agente: leader — el humano pega la salida de su ejecución: la línea de promoción (7 `cp` encadenados + `node scripts/draft_flow.mjs check`) imprimió `[OK]    draft de 29-…: sin cambios pendientes` (esa línea solo sale con `check` en código 0) y `node progress/human_actions/29-separar-features-del-harness-y-de-la-app-con-un-scope/T14.mjs --apply` imprimió 17 líneas `[OK]    replace specs/<n>/feature.json` y ninguna línea de error. Su terminal no muestra los códigos de salida; no se ejecutó la prueba sin argumentos de T14 antes de `--apply`. No se suponen más códigos: la postcondición la comprobó el reviewer (vuelta 1) con `T14.mjs` sin argumentos → 17 `[SKIP]`, código 0

### Próximo paso

Vuelta 2/3: relanzar al reviewer (V6 registrada con los tres agentes reales; ejecución humana registrada con la salida que pegó el humano).

## Bitácora

### 2026-12-26 — 29-separar-features-del-harness-y-de-la-app-con-un-scope (importada del issue #29)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #29.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-26 — 29-separar-features-del-harness-y-de-la-app-con-un-scope (spec)
- **Agente:** spec_author.
- **Cambios:** `requirements.md` (R1-R61: `scope` obligatorio, `init` sin `scope`, migración de 17 features con `scope: "harness"`, regla de scope en el guard y en `harness_gate.mjs`, cambio de solo scope, documentos, casos por `scope`; sección «Requisitos reemplazados» con 15 filas), `design.md` (estado de partida, funciones de `harness_common.mjs`, guard, gate, `init`, textos de §8, migración con la promoción en §9, verificación V1-V9, alternativas y riesgos) y `tasks.md` (T1-T17); `status` → `spec_ready`.
- **Preguntas abiertas:** Q1-Q7 en `process_spec_author.md` (documentación corregida y acciones humanas en `app`, excepciones de `harness`, `progress/` en `app`, mecanismo y valor de la migración, etiqueta frente a línea del body, leader ante una feature sin `scope`).
- **Próximo:** el leader presenta el spec al humano en la puerta de aprobación.

### 2026-12-26 — 29-separar-features-del-harness-y-de-la-app-con-un-scope (pedido de cambio sobre Q7)
- **Agente:** spec_author.
- **Cambios:** `requirements.md` (R14 reescrito y R62-R65 nuevos: ante `falta 'scope'` el leader para y pregunta, registra la `decisión` en el `history.md` de esa feature, escribe solo `scope` en su `feature.json`, lo commitea en la rama de esa feature y la feature sigue desde su `status` con ese `scope`; R4 incluye ese caso; «Requisitos reemplazados»: `26` R53 acotado a «no se migran», `26` R58 deja de estar reemplazado y se añade `3` R114), `design.md` (D6, §8.1, §8.6 con los cinco pasos y dónde se anota, H26, P11, V7, V10 nuevo, A12-A15, riesgos) y `tasks.md` (T5, T15 y T16 ampliadas; sin tasks nuevas); `status` sigue en `spec_ready`.
- **Preguntas abiertas:** Q1-Q6 sin cambios; Q7 actualizada con la propuesta del pedido de cambio.
- **Próximo:** el leader presenta el spec al humano en la puerta de aprobación.
