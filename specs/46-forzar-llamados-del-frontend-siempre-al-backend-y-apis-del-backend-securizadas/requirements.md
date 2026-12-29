# Requirements — 46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas

> **Ámbito: harness** (`scope` de `feature.json`). La evidencia de cada `R<n>` es una
> comprobación reproducible (`design.md` §5), no un test. La feature solo cambia
> documentos: no hay código de la app que modificar.
>
> **Términos.**
>
> - **Otro origen:** cualquier servicio que no es la API del backend (API de terceros,
>   base de datos, almacenamiento…).
> - **Operación:** cada acción que la API del backend expone a quien la llama.
> - **Login:** la operación con la que un usuario entra al sistema y que genera el token.

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`, resumido) | Requirements |
|---|-----------------------------------|--------------|
| C1 | Algún `architecture.md` habla de la securización del backend | R5, R6, R8 |
| C2 | Algún `architecture.md` habla de la excepción para el login inicial | R7 |
| C3 | Algún `architecture.md` dice que el frontend siempre DEBE llamar al backend y que los datos del exterior los obtiene el backend | R1, R2, R3, R4 |
| — | Transversal: lo que se conserva, alcance y cierre | R9, R10, R11 |

## A — Acceso a datos del frontend (C3)

### R1
`frontend/docs/architecture.md`, en la sección `## Acceso a datos`, DEBE establecer que
el frontend obtiene y envía todos sus datos llamando a la API del backend.

### R2
`frontend/docs/architecture.md`, en la misma sección, DEBE prohibir que el frontend
llame a otro origen para obtener o enviar datos, también a través de un SDK o una
librería.

### R3
`frontend/docs/architecture.md`, en la misma sección, DEBE establecer que los datos del
exterior que necesita el frontend los obtiene el backend y el frontend se los pide a él.

### R4
`backend/docs/architecture.md`, en la sección `## Datos del exterior`, DEBE establecer
que el backend es el encargado de obtener los datos de fuera del sistema y de exponerlos
al frontend en su API.

## B — Seguridad de la API del backend (C1, C2)

### R5
`backend/docs/architecture.md`, en la sección `## Seguridad de la API`, DEBE establecer
que toda operación de la API, incluidas las nuevas, exige un token válido.

### R6
`backend/docs/architecture.md`, en la misma sección, DEBE establecer que una petición sin
un token válido se rechaza sin ejecutar la operación ni devolver sus datos.

### R7
`backend/docs/architecture.md`, en la misma sección, DEBE establecer que la única
excepción es el login, porque genera el token.

### R8
`backend/docs/architecture.md`, en la misma sección, DEBE marcar como `Decisión pendiente`
el tipo de token, su caducidad, cómo se envía y la ruta del login, e indicar que se
deciden en la feature que desarrolle el login.

## C — Alcance y cierre

### R9
Los dos `architecture.md` modificados DEBEN conservar sin cambios su contenido anterior,
incluidas las secciones `## Stack`, `## Componentes` y `## Dependencias` con su marca
`TBD`.

### R10
La feature NO DEBE modificar, fuera de `specs/<name>/`, ningún archivo distinto de
`frontend/docs/architecture.md` y `backend/docs/architecture.md`.

### R11
CUANDO el implementer termina, `./init.sh` DEBE terminar con código 0.

## Requisitos reemplazados

Esta feature no reemplaza requisitos de features anteriores.
