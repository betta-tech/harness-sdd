# Requirements — 46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas

> **Ámbito: harness** (`scope` de `feature.json`). La evidencia de cada `R<n>` es una
> comprobación reproducible (`design.md` §5), no un test. La feature solo cambia
> documentos: no hay código de la app que modificar.
>
> **Pedidos de cambio del 2026-12-29** (`history.md`). Primero: cambian R7, R8, R9 y R10,
> y se añaden R12-R21. Segundo: cambian R7, R16, R17, R18 y R20, y se añaden R22 y R23.
> Los demás conservan su número y su texto.
>
> **Términos.**
>
> - **Otro origen:** cualquier servicio que no es la API del backend (API de terceros,
>   base de datos, almacenamiento…).
> - **Operación:** cada acción que la API del backend expone a quien la llama.
> - **Login:** la operación con la que un usuario entra al sistema y que genera el token.
> - **Token válido:** el que el backend acepta; un token vencido no es válido.
> - **Servicio externo:** una aplicación de fuera del sistema (una API de terceros u otro
>   servicio). La base de datos del propio sistema no lo es.
> - **Recuperación de contraseña:** las operaciones con las que quien no recuerda su
>   contraseña pide recuperarla y fija una nueva. Cambiarla con la sesión iniciada no lo es.
> - **Health check:** la operación que informa si el backend funciona.

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`, resumido) | Requirements |
|---|-----------------------------------|--------------|
| C1 | Algún `architecture.md` habla de la securización del backend | R5, R6, R8, R14, R15, R16, R17, R18, R19, R22 |
| C2 | Algún `architecture.md` habla de la excepción para el login inicial | R7 |
| C3 | Algún `architecture.md` dice que el frontend siempre DEBE llamar al backend y que los datos del exterior los obtiene el backend | R1, R2, R3, R4, R12, R13, R23 |
| — | Pedido de cambio (Q4): el pendiente en la documentación del harness | R20, R21 |
| — | Transversal: lo que se conserva, alcance y cierre | R9, R10, R11 |

## A — Acceso a datos del frontend (C3)

### R1
`frontend/docs/architecture.md`, en la sección `## Acceso a datos`, DEBE establecer que
el frontend obtiene y envía todos sus datos llamando a la API del backend.

### R2
`frontend/docs/architecture.md`, en la misma sección, DEBE prohibir que el frontend
llame a otro origen para obtener o enviar datos, también a través de un SDK o una
librería.

### R12
`frontend/docs/architecture.md`, en la misma sección, DEBE aclarar que la prohibición de
R2 es solo de obtener o enviar datos, y no de cargar recursos que no son datos (fuentes,
scripts o estilos).

### R3
`frontend/docs/architecture.md`, en la misma sección, DEBE establecer que los datos del
exterior que necesita el frontend los obtiene el backend y el frontend se los pide a él.

### R13
`frontend/docs/architecture.md`, en la misma sección, DEBE establecer que el frontend
llama al backend solo por HTTPS.

### R4
`backend/docs/architecture.md`, en la sección `## Datos del exterior`, DEBE establecer
que el backend es el encargado de obtener los datos de fuera del sistema y de exponerlos
al frontend en su API.

### R23
`backend/docs/architecture.md`, en la misma sección, DEBE establecer que el backend llama
a los servicios externos solo por HTTPS, tanto para obtener datos como para enviarlos.

## B — Seguridad de la API del backend (C1, C2)

### R14
`backend/docs/architecture.md`, en la sección `## Seguridad de la API`, DEBE establecer
que toda la API, incluidas las excepciones de R7, se atiende solo por HTTPS.

### R15
`backend/docs/architecture.md`, en la misma sección, DEBE establecer que una petición que
no llega por HTTPS se rechaza sin ejecutar la operación.

### R5
`backend/docs/architecture.md`, en la sección `## Seguridad de la API`, DEBE establecer
que toda operación de la API, incluidas las nuevas, exige un token válido.

### R6
`backend/docs/architecture.md`, en la misma sección, DEBE establecer que una petición sin
un token válido se rechaza sin ejecutar la operación ni devolver sus datos.

### R22
`backend/docs/architecture.md`, en la misma sección, DEBE establecer que un token sin
roles es válido.

### R16
`backend/docs/architecture.md`, en la misma sección, DEBE establecer que toda operación
que exige token declara de forma explícita su acceso: unos roles concretos, o cualquier
token válido, tenga o no roles.

### R17
`backend/docs/architecture.md`, en la misma sección, DEBE establecer que una petición a
una operación que exige roles concretos, con un token válido que no tiene ninguno de ellos
(también un token sin roles), se rechaza sin ejecutar la operación ni devolver sus datos.

### R7
`backend/docs/architecture.md`, en la misma sección, DEBE establecer que las únicas
operaciones que no exigen token son el login (porque genera el token), el registro, la
recuperación de contraseña y el health check.

### R18
`backend/docs/architecture.md`, en la misma sección, DEBE establecer que la renovación del
token no es una excepción: exige el token sin vencer, tenga o no roles.

### R19
`backend/docs/architecture.md`, en la misma sección, DEBE establecer que un token vencido
no se renueva y que el usuario tiene que hacer un nuevo login.

### R8
`backend/docs/architecture.md`, en la misma sección, DEBE marcar como `Decisión pendiente`
el tipo de token, su caducidad, cómo se envía, qué roles hay y cómo se asignan, las rutas
de las excepciones y en qué punto de la infraestructura termina HTTPS, e indicar que cada
una se decide en la feature que la desarrolle.

## C — Pendiente para el inicio de la app

### R20
`docs/architecture.md`, en la sección `## Pendientes para el inicio de la app`, DEBE
contener el pendiente «Comprobar automáticamente que el frontend solo llama al backend y
que la API exige token», con criterios de aceptación que cubran el token, el
acceso que declara cada operación (con roles o sin ellos), HTTPS en la API y en las
llamadas a servicios externos, y las llamadas del frontend a otro origen.

### R21
`docs/architecture.md`, en la misma sección, DEBE indicar que el pendiente se carga como
user story con scope `app` al principio del desarrollo de la app y que el `spec_author`
de la primera feature `app` se lo recuerda al humano si todavía no está cargado.

## D — Alcance y cierre

### R9
Los tres `architecture.md` modificados DEBEN conservar sin cambios su contenido anterior,
incluidas, en los de `frontend/` y `backend/`, las secciones `## Stack`, `## Componentes`
y `## Dependencias` con su marca `TBD`.

### R10
La feature NO DEBE modificar, fuera de `specs/<name>/`, ningún archivo distinto de
`frontend/docs/architecture.md`, `backend/docs/architecture.md` y `docs/architecture.md`.

### R11
CUANDO el implementer termina, `./init.sh` DEBE terminar con código 0.

## Requisitos reemplazados

Esta feature no reemplaza requisitos de features anteriores.
