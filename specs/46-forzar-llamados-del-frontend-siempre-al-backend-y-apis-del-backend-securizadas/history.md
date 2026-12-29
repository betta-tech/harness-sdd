# Historia — 46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas

> Bitácora de la feature `46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas`. La sección **Sesión actual** refleja el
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

### 2026-12-28 — 46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas (importada del issue #46)
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en `pending` importada del issue #46.
- **Próximo:** el leader lanza el `spec_author`.

### 2026-12-28 — 46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas (spec)
- **Agente:** spec_author.
- **Cambios:** `requirements.md` (R1-R11), `design.md` y `tasks.md` (T1-T3); `status` pasa a `spec_ready`. Informe con las preguntas Q1-Q4 en `process_spec_author.md`.
- **Próximo:** el humano aprueba el spec o pide cambios.

### 2026-12-29 — 46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas (spec, pedido de cambio)
- **Agente:** spec_author.
- **Cambios:** se aplica el pedido de cambio del 2026-12-29: roles, HTTPS, cuatro excepciones al token, renovación solo con el token sin vencer y el pendiente en `docs/architecture.md`. `requirements.md` (cambian R7-R10, se añaden R12-R21), `design.md` y `tasks.md` (T1-T4); `status` sigue en `spec_ready`. Informe con las preguntas Q5-Q8 en `process_spec_author.md`.
- **Próximo:** el humano aprueba el spec o pide cambios.

### 2026-12-29 — 46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas (spec, segundo pedido de cambio)
- **Agente:** spec_author.
- **Cambios:** se aplica el segundo pedido de cambio del 2026-12-29: tokens válidos sin roles, acceso declarado por cada operación y HTTPS en las llamadas a servicios externos; el pendiente de `docs/architecture.md` se alinea con ambos. `requirements.md` (cambian R7, R16, R17, R18 y R20, se añaden R22 y R23), `design.md` y `tasks.md` (T1-T4); `status` sigue en `spec_ready`. Informe con las preguntas Q9-Q11 en `process_spec_author.md`.
- **Próximo:** el humano aprueba el spec o pide cambios.

### 2026-12-29 — 46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas (implementación y cierre)
- **Agente:** implementer.
- **Cambios:** T1-T4: `## Acceso a datos` en `frontend/docs/architecture.md`, `## Seguridad de la API` y `## Datos del exterior` en `backend/docs/architecture.md`, y `## Pendientes para el inicio de la app` en `docs/architecture.md`. Review `APPROVED` en la vuelta 1/3; `status` pasa a `done`.
- **Intervenciones del humano:**
  - 2026-12-28 — decisión — agente: leader — comenzar el desarrollo del issue #46 con scope `harness`
  - 2026-12-29 — pedido de cambio — agente: leader — no aprueba el spec y pide cambios: Q1 ok (propuesta por defecto); Q2: toda operación exige token válido y roles correctos, y todo va obligatoriamente por HTTPS; Q3: excepciones al token: login, registro, recuperación de contraseña y health check; la renovación del token se hace con el token sin vencer y, si venció, hay que hacer un nuevo login; Q4: no crear ningún issue, sino guardar su contenido como pendiente en la documentación del harness, para desarrollarlo al principio del desarrollo de la app
  - 2026-12-29 — pedido de cambio — agente: leader — Q6: además puede haber tokens que no posean roles; Q7: HTTPS obligatorio también en las llamadas a aplicaciones externas; Q5 y Q8 quedan con la propuesta por defecto (no respondidas)
  - 2026-12-29 — aclaración — agente: leader — aprobación condicionada del spec: «si no hay más preguntas, dejo mi aprobación»; el informe del spec_author trae Q9-Q11, así que la feature sigue en `spec_ready` hasta que las responda
  - 2026-12-29 — aprobación — agente: leader — acepta las propuestas por defecto de Q9, Q10 y Q11 («acepto las tres propuestas»): se cumple la condición y el spec queda aprobado
- **Próximo:** el leader commitea el cierre. Queda sin resolver la observación 1 de `process_reviewer.md` (`README.md`, «Adoptarlo en un proyecto», paso 3: quien adopte el harness copiará también `## Acceso a datos`).

### 2026-12-29 — 46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas (push y PR)
- **Agente:** leader.
- **Cambios:** push de la rama a `origin` y PR https://github.com/Emanuel5325/harness-sdd/pull/54 contra `main`.
- **Intervenciones del humano:**
  - 2026-12-29 — decisión — agente: leader — pide el push de la rama de la feature («hace el push»)
  - 2026-12-29 — aprobación — agente: leader — confirma la creación del PR contra `main` («sí, creá el PR»)
- **Próximo:** el humano revisa y mergea el PR.

### 2026-12-29 — 46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas (push del cierre)
- **Agente:** leader.
- **Cambios:** push de los commits de cierre a la rama del PR #54.
- **Intervenciones del humano:**
  - 2026-12-29 — decisión — agente: leader — pide el push de los commits de cierre («hace el push»)
- **Próximo:** el humano revisa y mergea el PR.

### 2026-12-29 — 46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas (issue sobre los bloqueos del guard)
- **Agente:** leader.
- **Cambios:** carga de un issue para documentar en el harness cómo evitar dos bloqueos del guard vistos en esta feature.
- **Intervenciones del humano:**
  - 2026-12-29 — decisión — agente: leader — confirma crear el issue y pide que, si las dos lecciones deben estar en la documentación del harness y no en la memoria, se carguen ambas en el mismo issue
  - 2026-12-29 — decisión — agente: leader — pide el push del registro del issue #55 («hace el push»)
- **Próximo:** el humano revisa y mergea el PR.
