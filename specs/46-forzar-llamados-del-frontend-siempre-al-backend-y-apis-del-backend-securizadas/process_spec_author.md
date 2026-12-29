# Spec author — feature 46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas

**Resultado:** spec_ready

## Archivos escritos

- `requirements.md`: R1-R11. Acceso a datos del frontend (R1-R4), seguridad de la API del
  backend (R5-R8), alcance y cierre (R9-R11).
- `design.md`: textos exactos que se añaden a `frontend/docs/architecture.md` y
  `backend/docs/architecture.md` (§3), alternativas (§4) y comprobaciones (§5).
- `tasks.md`: T1-T3.
- `feature.json`: `status` pasa a `spec_ready`.
- `history.md`: entrada de la Bitácora.

Las comprobaciones V1 y V2 se probaron con copias de los dos archivos fuera del
repositorio: con los textos añadidos no dan diferencias. V1, probada también con el
archivo actual del frontend, falla, como se espera antes de implementar.

## Requisitos reemplazados

ninguno

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | El issue habla de «datos». ¿La regla del frontend prohíbe también cargar recursos de terceros que no son datos (fuentes, scripts o estilos desde un CDN)? | No: el texto solo prohíbe obtener o enviar datos a otro origen, también con un SDK (p. ej. analítica o mapas). Si quieres prohibirlos, se añade una regla. |
| Q2 | ¿«Securizada» significa que toda operación exige un token válido? El issue no menciona permisos por rol ni HTTPS. | Sí, solo eso (R5, R6). El tipo de token, su caducidad, cómo se envía y la ruta del login quedan como decisión pendiente (R8). |
| Q3 | ¿El login es de verdad la única excepción? Quedarían con token obligatorio el registro de usuarios, la recuperación de contraseña, la renovación del token y un endpoint de estado (health check). | Sí, como dice el issue (R7). Añadir otra excepción más adelante exige cambiar esa sección con tu aprobación. |
| Q4 | Hoy las reglas las hace cumplir el `reviewer` al revisar cada feature `app`; no hay código que comprobar de forma automática. ¿Se crea un issue para automatizarlo cuando se defina el stack? | Sí, después de definir el stack. Título: «Comprobar automáticamente que el frontend solo llama al backend y que la API exige token». Criterios: un test falla si una operación distinta del login responde sin token; una comprobación falla si el frontend llama a otro origen. |

## Motivo del bloqueo (si aplica)

No aplica.
