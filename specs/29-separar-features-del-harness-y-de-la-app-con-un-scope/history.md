# Historia — 29-separar-features-del-harness-y-de-la-app-con-un-scope

> Bitácora de la feature `29-separar-features-del-harness-y-de-la-app-con-un-scope`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** _—_
- **Inicio:** _—_

### Plan

_—_

### Notas

_—_

### Intervenciones del humano

_—_

### Próximo paso

_—_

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

### 2026-12-27 — 29-separar-features-del-harness-y-de-la-app-con-un-scope (cierre)
- **Agente:** implementer (ejecución de cierre, tras el APPROVED del reviewer en la vuelta 2/3).
- **Cambios:** feature `harness` cerrada: `scope` obligatorio en `feature.json` (documentado en `docs/specs.md`), `init` falla ante una feature sin `scope` o con valor no válido, 17 `feature.json` migrados con `"scope": "harness"`, regla de scope en el guard y en `harness_gate.mjs` (cambio de solo scope incluido), agentes `leader`, `implementer` y `spec_author` actualizados, documentos (`docs/specs.md`, `conventions.md`, `enforcement.md`, `verification.md`, `index.md`, `AGENTS.md`, `CHECKPOINTS.md`) y casos de verificación por scope. T1-T17 marcadas. Draft de enforcement promovido por el humano: la comprobación `check` de draft_flow sale con 0 y `specs/<name>/draft/` queda borrado. El arranque de entorno sigue en verde; `feature.json` conserva `"scope": "harness"`.
- **Scripts de acción humana borrados** (`progress/human_actions/29-separar-features-del-harness-y-de-la-app-con-un-scope/`): `progress/human_actions/29-separar-features-del-harness-y-de-la-app-con-un-scope/T14.mjs`, hash `495795c8a56d3394b8c4de117d89a321be7940bb`, task T14, ejecutado con `--apply` por el humano el 2026-12-27.
- **Intervenciones del humano:**
  - 2026-12-26 — decisión — agente: leader — el issue #29 no define scope; el humano responde `harness` (se importa con `--scope harness`)
  - 2026-12-26 — pedido de cambio — agente: leader — sobre Q7: `./init.sh` falla ante una feature sin `scope`, pero si el humano define el scope, debe anotarse en algún lado (registro) y la feature continúa con ese scope. Aprobará el spec tras el cambio si no quedan otras dudas (aún no aprueba)
  - 2026-12-26 — aprobación — agente: leader — el humano aprueba el spec (Q1-Q7 con las propuestas por defecto, Q7 con su cambio) y acepta los requisitos reemplazados declarados en `process_spec_author.md`
  - 2026-12-27 — aprobación — agente: leader — el humano ejecutó en su terminal la línea de promoción del draft (7 destinos) y `progress/human_actions/29-separar-features-del-harness-y-de-la-app-con-un-scope/T14.mjs --apply` (hash 495795c8a56d3394b8c4de117d89a321be7940bb); pide revisar el cambio. Comprobado: `draft_flow check` → 0, `./init.sh` → 0 y las 17 migraciones añaden solo `"scope": "harness"`
  - 2026-12-27 — aclaración — agente: leader — el humano pega la salida de su ejecución: la línea de promoción (7 `cp` encadenados + `node scripts/draft_flow.mjs check`) imprimió `[OK]    draft de 29-…: sin cambios pendientes` (esa línea solo sale con `check` en código 0) y `node progress/human_actions/29-separar-features-del-harness-y-de-la-app-con-un-scope/T14.mjs --apply` imprimió 17 líneas `[OK]    replace specs/<n>/feature.json` y ninguna línea de error. Su terminal no muestra los códigos de salida; no se ejecutó la prueba sin argumentos de T14 antes de `--apply`. No se suponen más códigos: la postcondición la comprobó el reviewer (vuelta 1) con `T14.mjs` sin argumentos → 17 `[SKIP]`, código 0
- **Próximo:** push y PR solo si el humano lo pide o lo confirma.

### 2026-12-27 — 29-separar-features-del-harness-y-de-la-app-con-un-scope (push, PR e issue sugerido)
- **Agente:** leader.
- **Cambios:** issue #47 creado a partir del issue sugerido por el reviewer («Resolver en el guard las rutas absolutas de Git Bash»); push de la rama `29_separar-features-del-harness-y-de-la-app-con-un-scope` y PR a `main`.
- **Intervenciones del humano:**
  - 2026-12-27 — decisión — agente: leader — el humano pide hacer el push de la rama `29_separar-features-del-harness-y-de-la-app-con-un-scope` y crear el PR
  - 2026-12-27 — decisión — agente: leader — el humano pide crear el issue sugerido por el reviewer («Resolver en el guard las rutas absolutas de Git Bash») con el formato de user story
  - 2026-12-27 — aclaración — agente: leader — el humano da por terminada la sesión de trabajo
- **Próximo:** revisión y merge del PR por el humano.
