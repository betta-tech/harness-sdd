# Spec author — feature 46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas

**Resultado:** spec_ready

## Archivos escritos

- `requirements.md`: R1-R23. En este pedido cambian R7, R16, R17, R18 y R20, y se añaden
  R22 y R23.
- `design.md`: cambian los textos para `backend/docs/architecture.md` (§3.2) y
  `docs/architecture.md` (§3.3); el del frontend (§3.1) queda igual. Se añaden dos
  alternativas descartadas (A9 y A10).
- `tasks.md`: T1-T4, con R22 y R23 en T2 y T4.
- `history.md`: entrada de la Bitácora. `feature.json` sigue en `spec_ready`.

## Cómo queda cada cambio pedido

| Pedido | Cómo queda | R<n> |
|--------|------------|------|
| Q6: puede haber tokens sin roles | Un token sin roles es válido. Cada operación que exige token declara su acceso: unos roles concretos, o cualquier token válido. Un token sin roles no puede usar una operación que exige roles concretos | R16, R17, R22 |
| Q7: HTTPS también en las llamadas a aplicaciones externas | El backend llama a los servicios externos solo por HTTPS, para obtener datos y para enviarlos | R23 |
| Q5 y Q8, sin respuesta | Queda la propuesta por defecto: HTTPS sin excepciones, también en el desarrollo local y en el health check; y el `spec_author` de la primera feature `app` recuerda el pendiente | R14, R21 |

El pendiente de `docs/architecture.md` pasa de cuatro a siete criterios. Los nuevos
comprueban que cada operación declara su acceso, que una operación abierta a cualquier
token válido acepta uno sin roles y que el backend llama a los servicios externos por
HTTPS. El de los roles incluye ahora el token sin roles.

## Comprobaciones hechas

- Cada `R<n>` está en la tabla de cobertura, en la verificación de `design.md` y en al
  menos una task.
- La orden V2 extrae completo el texto nuevo del backend y hoy da diferencias, como se
  espera antes de implementar.
- `./init.sh` termina con código 0 y `Entorno listo`.
- Ningún requisito de otra feature deja de cumplirse: los que citan los
  `architecture.md` piden contenido que esta feature conserva (R9).

## Requisitos reemplazados

ninguno

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q9 | ¿Es correcta esta lectura de Q6: un token sin roles es válido, pero solo sirve para las operaciones declaradas como abiertas a cualquier token válido? | Sí. Cada operación tiene que declarar una de las dos opciones; no declarar ninguna es un error, no un acceso abierto. |
| Q10 | ¿Un token sin roles se puede renovar? | Sí, mientras no haya vencido. Si no, quien no tiene roles tendría que hacer login cada vez que vence su token. |
| Q11 | ¿Hay servicios externos que no funcionen por HTTPS y que quieras permitir? El caso probable es el correo de la recuperación de contraseña, que por SMTP no va por HTTPS. | No se permite ninguno: el correo se enviaría con un proveedor que tenga API por HTTPS. La regla no alcanza a la base de datos del propio sistema, que no es una aplicación externa. |

## Motivo del bloqueo (si aplica)

No aplica.
