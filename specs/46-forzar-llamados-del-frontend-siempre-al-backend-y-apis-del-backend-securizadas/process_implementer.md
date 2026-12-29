# Implementación — feature 46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas

**Resultado:** done

Vuelta 1/3. `scope`: `harness`. T1-T4 marcadas en `tasks.md`. Sin commits. Review
`APPROVED`; `status` en `done` (ver «Cierre»).

## Archivos

| Archivo | Cambio |
|---------|--------|
| `frontend/docs/architecture.md` | Se añade al final `## Acceso a datos` (`design.md` §3.1) |
| `backend/docs/architecture.md` | Se añaden al final `## Seguridad de la API` y `## Datos del exterior` (§3.2) |
| `docs/architecture.md` | Se añade al final `## Pendientes para el inicio de la app` (§3.3) |
| `specs/46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas/tasks.md` | T1-T4 marcadas |
| `specs/46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas/history.md` | Sesión actual: agente, inicio y plan |
| `specs/46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas/process_implementer.md` | Este informe |

Ningún archivo de enforcement cambia: `node scripts/draft_flow.mjs check <name>` sale con
0 (`sin cambios pendientes`).

## Trazabilidad

Comandos en Git Bash desde la raíz. V1-V6 son los de `design.md` §5. «§Seguridad» es
`backend/docs/architecture.md`, `## Seguridad de la API`; «§Acceso» es
`frontend/docs/architecture.md`, `## Acceso a datos`; «§Pendientes» es
`docs/architecture.md`, `## Pendientes para el inicio de la app`.

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido |
|------|-------------------------------------|--------------------|--------------------|
| R1 | V1; lectura de §Acceso, viñeta 1 | Sin salida, código 0; los datos se obtienen y envían llamando a la API del backend | Sin salida, código 0; presente |
| R2 | V1; lectura de §Acceso, viñeta 2 | Sin salida, código 0; prohíbe llamar a otro origen, también por SDK o librería | Sin salida, código 0; presente |
| R3 | V1; lectura de §Acceso, viñeta 3 | Sin salida, código 0; el dato del exterior lo obtiene el backend y el frontend se lo pide | Sin salida, código 0; presente |
| R4 | V2; lectura de `backend/docs/architecture.md`, `## Datos del exterior`, primer párrafo | Sin salida, código 0; el backend obtiene los datos de fuera y los expone en su API | Sin salida, código 0; presente |
| R5 | V2; lectura de §Seguridad, «Token y roles», viñeta 1 | Sin salida, código 0; toda operación, incluidas las nuevas, exige un token válido | Sin salida, código 0; presente |
| R6 | V2; lectura de §Seguridad, «Token y roles», viñeta 3 | Sin salida, código 0; sin token válido se rechaza sin ejecutar ni devolver datos | Sin salida, código 0; presente |
| R7 | V2; lectura de §Seguridad, «Excepciones al token» | Sin salida, código 0; «Solo estas» y cuatro filas: login, registro, recuperación de contraseña y health check | Sin salida, código 0; presente |
| R8 | V2; lectura de §Seguridad, párrafo «Decisión pendiente» | Sin salida, código 0; tipo, caducidad, envío, roles y asignación, rutas y terminación de HTTPS, decididas en la feature que las desarrolle | Sin salida, código 0; presente |
| R9 | V4; `diff <(git show $(git merge-base origin/main HEAD):<f>) <(head -n $(git show $(git merge-base origin/main HEAD):<f> \| wc -l) <f>)` por cada `architecture.md`; `grep -A2 -E "^## (Stack\|Componentes\|Dependencias)$" frontend/docs/architecture.md backend/docs/architecture.md` | Tres líneas con `0` borradas; cada `diff` sin salida, código 0; las seis secciones con `TBD` | `57 0` (backend), `22 0` (docs), `16 0` (frontend); tres `diff` sin salida, código 0; seis `TBD` |
| R10 | V5: `git diff --name-only $(git merge-base origin/main HEAD) -- . ":!specs/46-*"` y `git status --short` | El primero lista solo los tres `architecture.md`; el segundo no muestra archivos sin versionar fuera de `specs/46-*` | Solo los tres `architecture.md`; ningún archivo sin versionar fuera de `specs/46-*` |
| R11 | V6: `./init.sh` | Código 0 y `Entorno listo` | Código 0, `[OK] Entorno listo. Puedes empezar a trabajar.` |
| R12 | V1; lectura de §Acceso, viñeta 2 | Sin salida, código 0; la prohibición es solo de datos, no de fuentes, scripts o estilos | Sin salida, código 0; presente |
| R13 | V1; lectura de §Acceso, viñeta 4 | Sin salida, código 0; llama al backend solo por HTTPS | Sin salida, código 0; presente |
| R14 | V2; lectura de §Seguridad, «HTTPS», viñeta 1 | Sin salida, código 0; toda la API solo por HTTPS, también las excepciones | Sin salida, código 0; presente |
| R15 | V2; lectura de §Seguridad, «HTTPS», viñeta 2 | Sin salida, código 0; sin HTTPS se rechaza sin ejecutar | Sin salida, código 0; presente |
| R16 | V2; lectura de §Seguridad, «Token y roles», viñeta 2 | Sin salida, código 0; acceso explícito: roles concretos o cualquier token válido, con o sin roles | Sin salida, código 0; presente |
| R17 | V2; lectura de §Seguridad, «Token y roles», viñeta 3 | Sin salida, código 0; sin ninguno de los roles exigidos (también sin roles) se rechaza sin ejecutar ni devolver datos | Sin salida, código 0; presente |
| R18 | V2; lectura de §Seguridad, «Renovación del token» | Sin salida, código 0; no es excepción, exige el token sin vencer, con o sin roles | Sin salida, código 0; presente |
| R19 | V2; lectura de §Seguridad, «Renovación del token» | Sin salida, código 0; un token vencido no se renueva y exige un nuevo login | Sin salida, código 0; presente |
| R20 | V3; lectura de §Pendientes, «Comprobar automáticamente que el frontend solo llama al backend y que la API exige token» | Sin salida, código 0; criterios sobre token, acceso declarado (con o sin roles), HTTPS en la API y hacia servicios externos y llamadas del frontend a otro origen | Sin salida, código 0; siete criterios que cubren todo |
| R21 | V3; lectura de §Pendientes, párrafo inicial | Sin salida, código 0; se carga como user story con scope `app` al principio del desarrollo y el `spec_author` de la primera feature `app` lo recuerda | Sin salida, código 0; presente |
| R22 | V2; lectura de §Seguridad, «Token y roles», viñeta 1 | Sin salida, código 0; un token sin roles es válido | Sin salida, código 0; presente |
| R23 | V2; lectura de `backend/docs/architecture.md`, `## Datos del exterior`, segundo párrafo | Sin salida, código 0; servicios externos solo por HTTPS, para obtener y enviar | Sin salida, código 0; presente |

## Salida de las comprobaciones

```text
V1: sin salida, código 0
V2: sin salida, código 0
V3: sin salida, código 0
V4 (base 648fb4976c3cc4c492ed155c82c137c395886087):
57	0	backend/docs/architecture.md
22	0	docs/architecture.md
16	0	frontend/docs/architecture.md
V5, git diff --name-only:
backend/docs/architecture.md
docs/architecture.md
frontend/docs/architecture.md
V6: código 0
[WARN]  frontend/: comando de tests por definir (tbd): no se ejecuta
[WARN]  frontend/: comando de cobertura por definir (tbd): no se ejecuta
[WARN]  frontend/: comando de auditoría por definir (tbd): no se ejecuta
[WARN]  backend/: comando de tests por definir (tbd): no se ejecuta
[WARN]  backend/: comando de cobertura por definir (tbd): no se ejecuta
[WARN]  backend/: comando de auditoría por definir (tbd): no se ejecuta
[OK]    Entorno listo. Puedes empezar a trabajar.
```

## Cierre

Segunda invocación, tras `APPROVED` en la vuelta 1/3 (`process_reviewer.md`).

- `feature.json`: `status` `done`.
- `history.md`: entrada de cierre en la Bitácora, con las cinco intervenciones del humano
  copiadas literalmente; la Sesión actual vuelve a la plantilla.
- Sin `draft/` ni `progress/human_actions/`: no hay nada que borrar.
- `./init.sh` tras el cierre: código 0, `Entorno listo`; los seis `[WARN]` de comandos en
  `tbd` son los de «Salida de las comprobaciones».
- Sin commits.
