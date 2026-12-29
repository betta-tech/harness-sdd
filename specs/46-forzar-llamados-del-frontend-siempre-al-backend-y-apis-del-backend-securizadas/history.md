# Historia — 46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas

> Bitácora de la feature `46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** implementer
- **Inicio:** 2026-12-29

### Plan

Plan: las tasks T1..T4 de specs/46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas/tasks.md

### Notas

- 2026-12-28 — leader: rama create `46_forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas` (origin/main 648fb49)
- 2026-12-28 — leader: terminó spec_author — specs/46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas/process_spec_author.md

- 2026-12-29 — leader: terminó spec_author — specs/46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas/process_spec_author.md

- 2026-12-29 — leader: terminó spec_author — specs/46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas/process_spec_author.md

- 2026-12-29 — leader: rama resume `46_forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas` (origin/main 648fb49); inicio de la implementación
- 2026-12-29 — leader: terminó implementer — specs/46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas/process_implementer.md
- 2026-12-29 — leader: vuelta 1/3 — APPROVED — specs/46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas/process_reviewer.md

### Intervenciones del humano

- 2026-12-28 — decisión — agente: leader — comenzar el desarrollo del issue #46 con scope `harness`
- 2026-12-29 — pedido de cambio — agente: leader — no aprueba el spec y pide cambios: Q1 ok (propuesta por defecto); Q2: toda operación exige token válido y roles correctos, y todo va obligatoriamente por HTTPS; Q3: excepciones al token: login, registro, recuperación de contraseña y health check; la renovación del token se hace con el token sin vencer y, si venció, hay que hacer un nuevo login; Q4: no crear ningún issue, sino guardar su contenido como pendiente en la documentación del harness, para desarrollarlo al principio del desarrollo de la app
- 2026-12-29 — pedido de cambio — agente: leader — Q6: además puede haber tokens que no posean roles; Q7: HTTPS obligatorio también en las llamadas a aplicaciones externas; Q5 y Q8 quedan con la propuesta por defecto (no respondidas)
- 2026-12-29 — aclaración — agente: leader — aprobación condicionada del spec: «si no hay más preguntas, dejo mi aprobación»; el informe del spec_author trae Q9-Q11, así que la feature sigue en `spec_ready` hasta que las responda
- 2026-12-29 — aprobación — agente: leader — acepta las propuestas por defecto de Q9, Q10 y Q11 («acepto las tres propuestas»): se cumple la condición y el spec queda aprobado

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
