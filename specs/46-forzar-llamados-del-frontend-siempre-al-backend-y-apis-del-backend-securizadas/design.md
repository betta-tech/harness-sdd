# Design — 46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas

> Feature `harness`. Todos los comandos se ejecutan en Git Bash desde la raíz del
> repositorio.

## 1. Estado de partida

- `frontend/docs/architecture.md` y `backend/docs/architecture.md` solo tienen `## Stack`,
  `## Componentes` y `## Dependencias`, las tres en `TBD`. `docs/architecture.md` describe
  el harness, no la app.
- `frontend/` y `backend/` no tienen código: las reglas nuevas no contradicen nada.
- El `spec_author`, el `implementer` y el `reviewer` leen siempre `docs/architecture.md`
  y, además, el `<d>docs/architecture.md` de cada proyecto que toca la feature. El
  `reviewer` comprueba que los cambios lo respetan (`.claude/agents/reviewer.md`, paso 6).
  Con escribir las reglas ahí, se aplican a toda feature `app`, sin cambiar agentes ni
  scripts.

## 2. Archivos

| Archivo | Cambio | R<n> |
|---------|--------|------|
| `frontend/docs/architecture.md` | Se añade al final `## Acceso a datos` (§3.1) | R1, R2, R3, R9, R12, R13 |
| `backend/docs/architecture.md` | Se añaden al final `## Seguridad de la API` y `## Datos del exterior` (§3.2) | R4, R5, R6, R7, R8, R9, R14, R15, R16, R17, R18, R19, R22, R23 |
| `docs/architecture.md` | Se añade al final `## Pendientes para el inicio de la app` (§3.3) | R9, R20, R21 |

Una feature `harness` admite los tres (`docs/` de la raíz y de las entradas de
`dev_dirs`). No son archivos de enforcement: se editan en su sitio, sin draft. No hay
firmas ni excepciones nuevas.

`docs/structure.md` no cambia: los documentos de `frontend/` y `backend/` siguen siendo
«documento TBD» (Stack, Componentes y Dependencias conservan su marca), igual que
`<d>docs/conventions.md`, que ya tiene su sección «Tests» escrita.

### Dónde va el pendiente (Q4)

Va en `docs/architecture.md` por tres motivos:

- **No viaja a otros proyectos.** «Adoptarlo en un proyecto» de `README.md` no lo copia:
  cada proyecto escribe el suyo. El pendiente depende de las reglas de §3.1 y §3.2, que
  son de este proyecto, y el principio 1 de ese mismo archivo lo nombra entre los lugares
  de lo específico del proyecto.
- **Se lee sin buscarlo.** El `spec_author` lo lee antes de redactar cualquier spec, así
  que el de la primera feature `app` lo encuentra. No hay que cambiar agentes ni mapas.
- **Es documentación del harness**, como pidió el humano, y afecta a los dos proyectos.

## 3. Textos

Se añaden tal cual al final de cada archivo, tras una línea vacía. El último párrafo de
§3.1 no es una regla nueva: remite a las del backend para quien solo lee el documento del
frontend.

### 3.1 `frontend/docs/architecture.md`

```markdown frontend
## Acceso a datos

Reglas duras para todo el código de `frontend/`:

- El frontend DEBE obtener y enviar todos sus datos llamando a la API del backend.
- El frontend NO DEBE llamar a ningún otro origen para obtener o enviar datos: ni a una
  API de terceros, ni a una base de datos, ni a un servicio de almacenamiento, tampoco a
  través de un SDK o una librería. La prohibición es solo de datos: no alcanza a cargar
  recursos que no lo son (fuentes, scripts o estilos).
- Si hace falta un dato del exterior, lo obtiene el backend y el frontend se lo pide a él
  (`backend/docs/architecture.md`, «Datos del exterior»).
- El frontend DEBE llamar al backend solo por HTTPS.

Toda llamada al backend lleva el token que exige su API, salvo las excepciones de
`backend/docs/architecture.md`, «Seguridad de la API».
```

### 3.2 `backend/docs/architecture.md`

```markdown backend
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
```

### 3.3 `docs/architecture.md`

```markdown harness
## Pendientes para el inicio de la app

Trabajo decidido que espera a que exista código de la app. Cada pendiente se carga como
user story (`docs/user-stories.md`) con scope `app` al principio del desarrollo de la app.
Si todavía no está cargado, el `spec_author` de la primera feature `app` se lo recuerda al
humano en las preguntas abiertas de su informe. La feature que lo desarrolla lo quita de
aquí (`## Documentación que se corrige` de su `design.md`).

### Comprobar automáticamente que el frontend solo llama al backend y que la API exige token

Hoy las reglas de `frontend/docs/architecture.md`, «Acceso a datos», y
`backend/docs/architecture.md`, «Seguridad de la API» y «Datos del exterior», solo las
comprueba el `reviewer`. Criterios de aceptación:

- [ ] Un test falla si una operación que no es una excepción se ejecuta sin un token válido, incluida la renovación con un token vencido
- [ ] Un test falla si una operación que exige token no declara su acceso (roles concretos o cualquier token válido)
- [ ] Un test falla si una operación que exige roles concretos se ejecuta con un token que no tiene ninguno de ellos, también con un token sin roles
- [ ] Un test falla si una operación abierta a cualquier token válido rechaza un token sin roles
- [ ] Un test falla si la API ejecuta una operación que no llega por HTTPS, también si es una excepción al token
- [ ] Una comprobación falla si el frontend llama a otro origen para obtener o enviar datos, o al backend sin HTTPS
- [ ] Una comprobación falla si el backend llama a un servicio externo sin HTTPS
```

## 4. Alternativas descartadas

| Alternativa | Por qué no |
|-------------|------------|
| A1. Escribir todas las reglas en `docs/architecture.md` | Son reglas del código de cada proyecto. Cada una queda en el documento del proyecto que la cumple, contra el que el `reviewer` evalúa sus cambios |
| A2. Imponer ya las reglas con un script, el guard o la CI | Sin stack ni código no hay nada que analizar. Mientras tanto las comprueba el `reviewer`, y la automatización queda como pendiente (§3.3) |
| A3. Fijar ya el mecanismo (p. ej. JWT en una cabecera, código 401) | El humano no lo pidió y el stack está por definir |
| A4. Redirigir de HTTP a HTTPS en lugar de rechazar | La primera petición, con su token o su contraseña, ya habría viajado sin cifrar |
| A5. Renovar un token vencido con otro de mayor duración (refresh token) | El humano decidió que un token vencido exige un nuevo login |
| A6. Guardar el pendiente en un archivo nuevo de `docs/` | Ningún agente lo leería sin cambiar además `AGENTS.md` o los agentes |
| A7. Guardar el pendiente en `docs/structure.md`, junto a la decisión pendiente de «Tests» | Se copia a otros proyectos, que no tienen estas reglas |
| A8. Guardar el pendiente en `backend/docs/` o `frontend/docs/` | Afecta a los dos proyectos, y quien trabaje solo en uno no vería el del otro |
| A9. Dar a todo token al menos un rol básico, para que toda operación exija roles | El humano decidió que puede haber tokens sin roles |
| A10. Abrir a cualquier token válido las operaciones que no declaran su acceso | Un olvido dejaría abierta una operación que debía exigir un rol |

## 5. Verificación

| V | R<n> | Comprobación | Resultado esperado |
|---|------|--------------|--------------------|
| V1 | R1, R2, R3, R12, R13 | Orden V1 | Sin salida, código 0 |
| V2 | R4, R5, R6, R7, R8, R14, R15, R16, R17, R18, R19, R22, R23 | Orden V2 | Sin salida, código 0 |
| V3 | R20, R21 | Orden V3 | Sin salida, código 0 |
| V4 | R9 | `git diff --numstat $(git merge-base origin/main HEAD) -- docs frontend/docs backend/docs` | Tres líneas, una por `architecture.md`, con `0` en la segunda columna (líneas borradas) |
| V5 | R10 | `git diff --name-only $(git merge-base origin/main HEAD) -- . ":!specs/46-*"` y `git status --short` | El primero lista solo los tres `architecture.md`; el segundo no muestra archivos sin versionar fuera de `specs/46-*` |
| V6 | R11 | `./init.sh` | Código 0 y `Entorno listo` |

V1, V2 y V3 comparan el texto de §3 con el final de cada archivo, desde su primer
encabezado nuevo:

```bash
# V1
diff <(awk '/^```markdown frontend$/{f=1;next} /^```$/{f=0} f' specs/46-*/design.md) \
     <(awk '/^## Acceso a datos$/{f=1} f' frontend/docs/architecture.md)
# V2
diff <(awk '/^```markdown backend$/{f=1;next} /^```$/{f=0} f' specs/46-*/design.md) \
     <(awk '/^## Seguridad de la API$/{f=1} f' backend/docs/architecture.md)
# V3
diff <(awk '/^```markdown harness$/{f=1;next} /^```$/{f=0} f' specs/46-*/design.md) \
     <(awk '/^## Pendientes para el inicio de la app$/{f=1} f' docs/architecture.md)
```

Que el texto de §3 cumple cada `R<n>` se comprueba leyendo la sección que cita.
