# Spec author — feature 46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas

**Resultado:** spec_ready

## Archivos escritos

- `requirements.md`: R1-R21. Cambian R7, R8, R9 y R10, y se añaden R12-R21.
- `design.md`: textos exactos que se añaden a `frontend/docs/architecture.md`,
  `backend/docs/architecture.md` y `docs/architecture.md` (§3), alternativas (§4) y
  comprobaciones (§5).
- `tasks.md`: T1-T4.
- `history.md`: entrada de la Bitácora. `feature.json` sigue en `spec_ready`.

## Cómo queda cada cambio pedido

| Pedido | Cómo queda | R<n> |
|--------|------------|------|
| Q1: la prohibición es solo de datos | El texto del frontend lo dice: cargar fuentes, scripts o estilos de terceros no está prohibido | R12 |
| Q2: token válido, roles correctos y HTTPS | Toda operación exige un token válido y un rol autorizado. Toda la API se atiende solo por HTTPS, también las excepciones al token; una petición sin HTTPS se rechaza, no se redirige | R5, R6, R13-R17 |
| Q3: excepciones | Login, registro, recuperación de contraseña y health check. La renovación exige el token sin vencer; si venció, nuevo login. Esto descarta los refresh tokens que renuevan un token ya vencido | R7, R18, R19 |
| Q4: pendiente en lugar de issue | Sección nueva «Pendientes para el inicio de la app» en `docs/architecture.md`, con cuatro criterios que ya incluyen las excepciones, los roles y HTTPS. Ese archivo no se copia a otros proyectos y el `spec_author` lo lee antes de cada spec (`design.md` §2) | R10, R20, R21 |

## Comprobaciones hechas

- V1, V2 y V3 se probaron en memoria: con los textos añadidos no dan diferencias; con los
  archivos actuales fallan, como se espera antes de implementar.
- Cada `R<n>` está en la verificación de `design.md` y en al menos una task.
- `./init.sh` termina con `Entorno listo`.

## Requisitos reemplazados

ninguno

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q5 | ¿HTTPS es obligatorio también en el desarrollo local y en las consultas internas al health check? | Sí, sin excepciones, porque pediste «todo por HTTPS obligatoriamente». Obliga a usar un certificado local para desarrollar. |
| Q6 | ¿Qué pasa con las operaciones que valen para cualquier usuario con sesión, como renovar el token? | También definen sus roles: en ese caso, todos. Así ninguna operación queda sin roles por olvido. |
| Q7 | ¿La obligación de HTTPS alcanza a las llamadas del backend hacia servicios externos? | No: la regla es solo para la API del backend. Si quieres incluirlas, se añade a «Datos del exterior». |
| Q8 | El pendiente no tiene issue, así que hace falta que alguien lo recuerde. ¿Te sirve que lo haga el `spec_author` de la primera feature `app`, en sus preguntas abiertas? | Sí. El texto de `docs/architecture.md` lo indica y tú decides entonces cuándo cargarlo como user story. |

## Motivo del bloqueo (si aplica)

No aplica.
