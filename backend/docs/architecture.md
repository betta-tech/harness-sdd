# Arquitectura — backend

> Proyecto `backend/` (entrada de `dev_dirs` de `harness.json`). Estructura: `docs/structure.md`.

## Stack

TBD

## Componentes

TBD

## Dependencias

TBD

## Seguridad de la API

Reglas duras para toda la API de `backend/`. Una operación es cada acción que la API
expone a quien la llama.

**HTTPS**

- Toda la API DEBE atenderse solo por HTTPS, también las excepciones al token.
- Si una petición no llega por HTTPS, el backend DEBE rechazarla sin ejecutar la
  operación.

**Token y roles**

- Toda operación DEBE exigir un token válido, también cada operación nueva. Un token
  vencido no es válido; un token sin roles sí lo es.
- Toda operación que exige token DEBE declarar de forma explícita su acceso, con una de
  estas dos opciones:
  - **Roles concretos:** solo la usa un token que tiene al menos uno de esos roles.
  - **Cualquier token válido:** la usa todo token válido, tenga o no roles.
- Si una petición llega sin un token válido, o la operación exige roles concretos y el
  token no tiene ninguno de ellos (también si no tiene roles), el backend DEBE rechazarla
  sin ejecutar la operación ni devolver sus datos.

**Excepciones al token**

Solo estas:

| Operación | Por qué no exige token |
|-----------|------------------------|
| Login inicial al entrar al sistema | Genera el token |
| Registro | Quien se registra todavía no tiene usuario |
| Recuperación de contraseña (pedirla y fijar la nueva) | Quien la olvidó no puede hacer login. Cambiarla con la sesión iniciada sí exige token |
| Health check | Informa si el backend funciona; lo consulta la infraestructura, que no tiene usuario |

Para añadir otra excepción hay que cambiar antes esta tabla, con la aprobación del humano.

**Renovación del token**

No es una excepción: exige el token sin vencer. Su acceso es «cualquier token válido»: un
token sin roles también se renueva. Un token vencido NO DEBE renovarse: el usuario tiene
que hacer un nuevo login.

**Decisión pendiente:** el tipo de token, su caducidad, cómo se envía, qué roles hay y
cómo se asignan, las rutas de las excepciones y en qué punto de la infraestructura termina
HTTPS. Cada una se decide en la feature que la desarrolle y se registra aquí.

## Datos del exterior

El backend es el encargado de obtener los datos de fuera del sistema (APIs de terceros u
otros servicios). DEBE exponerlos al frontend en su API, con las reglas de «Seguridad de
la API»: el frontend no los pide directamente a su origen
(`frontend/docs/architecture.md`, «Acceso a datos»).

El backend DEBE llamar a los servicios externos solo por HTTPS, tanto para obtener datos
como para enviarlos. Un servicio externo es una aplicación de fuera del sistema; la base
de datos del propio sistema no lo es.
