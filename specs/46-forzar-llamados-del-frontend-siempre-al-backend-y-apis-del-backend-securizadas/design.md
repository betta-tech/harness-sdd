# Design — 46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas

> Feature `harness`. Todos los comandos se ejecutan en Git Bash desde la raíz del
> repositorio.

## 1. Estado de partida

- `frontend/docs/architecture.md` y `backend/docs/architecture.md` solo tienen `## Stack`,
  `## Componentes` y `## Dependencias`, las tres en `TBD`. `docs/architecture.md` describe
  el harness, no la app.
- `frontend/` y `backend/` no tienen código: las reglas nuevas no contradicen nada.
- El `implementer` y el `reviewer` ya leen el `<d>docs/architecture.md` de cada proyecto
  que toca la feature, y el `reviewer` comprueba que los cambios lo respetan
  (`.claude/agents/reviewer.md`, paso 6). Con escribir las reglas ahí, se aplican a toda
  feature `app`, sin cambiar agentes ni scripts.

## 2. Archivos

| Archivo | Cambio | R<n> |
|---------|--------|------|
| `frontend/docs/architecture.md` | Se añade al final `## Acceso a datos` (§3.1) | R1, R2, R3, R9 |
| `backend/docs/architecture.md` | Se añaden al final `## Seguridad de la API` y `## Datos del exterior` (§3.2) | R4, R5, R6, R7, R8, R9 |

Son `docs/` de entradas de `dev_dirs`: una feature `harness` los admite y se editan en su
sitio, sin draft. No hay firmas ni excepciones nuevas.

`docs/structure.md` no cambia: los dos documentos siguen siendo «documento TBD» (Stack,
Componentes y Dependencias conservan su marca), igual que `<d>docs/conventions.md`, que
ya tiene su sección «Tests» escrita.

## 3. Textos

Se añaden tal cual al final de cada archivo, tras una línea vacía. El último párrafo de
§3.1 no es una regla nueva: remite a R5 para quien solo lee el documento del frontend.

### 3.1 `frontend/docs/architecture.md`

```markdown frontend
## Acceso a datos

Reglas duras para todo el código de `frontend/`:

- El frontend DEBE obtener y enviar todos sus datos llamando a la API del backend.
- El frontend NO DEBE llamar a ningún otro origen para obtener o enviar datos: ni a una
  API de terceros, ni a una base de datos, ni a un servicio de almacenamiento, tampoco a
  través de un SDK o una librería.
- Si hace falta un dato del exterior, lo obtiene el backend y el frontend se lo pide a él
  (`backend/docs/architecture.md`, «Datos del exterior»).

Toda llamada al backend, salvo la de login, lleva el token que exige su API
(`backend/docs/architecture.md`, «Seguridad de la API»).
```

### 3.2 `backend/docs/architecture.md`

```markdown backend
## Seguridad de la API

Reglas duras para toda la API de `backend/`:

- Toda operación de la API DEBE exigir un token válido, también cada operación nueva.
- Si una petición llega sin un token válido, el backend DEBE rechazarla sin ejecutar la
  operación ni devolver sus datos.
- La única excepción es el login inicial al entrar al sistema: genera el token, así que no
  puede exigirlo. Para añadir otra excepción hay que cambiar antes esta sección, con la
  aprobación del humano.

**Decisión pendiente:** el tipo de token, su caducidad, cómo se envía y la ruta del login
se deciden en la feature que desarrolle el login, y se registran aquí.

## Datos del exterior

El backend es el encargado de obtener los datos de fuera del sistema (APIs de terceros u
otros servicios). DEBE exponerlos al frontend en su API, con las reglas de «Seguridad de
la API»: el frontend no los pide directamente a su origen
(`frontend/docs/architecture.md`, «Acceso a datos»).
```

## 4. Alternativas descartadas

| Alternativa | Por qué no |
|-------------|------------|
| A1. Escribir todas las reglas en `docs/architecture.md` | Ese archivo describe el harness, que se copia a otros proyectos, y no debe llevar lógica de uno concreto. Cada regla queda en el documento del proyecto que la cumple |
| A2. Imponer las reglas con un script, el guard o la CI | Sin stack ni código no hay nada que analizar. Mientras tanto las comprueba el `reviewer`. Queda como pregunta abierta (issue posterior) |
| A3. Fijar ya el mecanismo (p. ej. JWT en una cabecera, código 401) | El issue no lo pide y el stack está por definir |

## 5. Verificación

| V | R<n> | Comprobación | Resultado esperado |
|---|------|--------------|--------------------|
| V1 | R1, R2, R3 | Orden V1 | Sin salida, código 0 |
| V2 | R4, R5, R6, R7, R8 | Orden V2 | Sin salida, código 0 |
| V3 | R9 | `git diff --numstat $(git merge-base origin/main HEAD) -- frontend/docs backend/docs` | Dos líneas, una por `architecture.md`, con `0` en la segunda columna (líneas borradas) |
| V4 | R10 | `git diff --name-only $(git merge-base origin/main HEAD) -- . ":!specs/46-*"` y `git status --short` | El primero lista solo los dos `architecture.md`; el segundo no muestra archivos sin versionar fuera de `specs/46-*` |
| V5 | R11 | `./init.sh` | Código 0 y `Entorno listo` |

V1 y V2 comparan el texto de §3 con el final de cada archivo, desde su primer encabezado
nuevo:

```bash
# V1
diff <(awk '/^```markdown frontend$/{f=1;next} /^```$/{f=0} f' specs/46-*/design.md) \
     <(awk '/^## Acceso a datos$/{f=1} f' frontend/docs/architecture.md)
# V2
diff <(awk '/^```markdown backend$/{f=1;next} /^```$/{f=0} f' specs/46-*/design.md) \
     <(awk '/^## Seguridad de la API$/{f=1} f' backend/docs/architecture.md)
```

Que el texto de §3 cumple cada `R<n>` se comprueba leyendo la sección que cita.
