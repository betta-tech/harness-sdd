# Review — feature 46-forzar-llamados-del-frontend-siempre-al-backend-y-apis-del-backend-securizadas

**Veredicto:** APPROVED
**Vuelta:** 1/3

`scope`: `harness`. Revisión sobre `HEAD` = `8e5adce`, base `648fb49` (`origin/main`), con
el worktree limpio. Repetí V1-V6 de `design.md` §5 y leí cada sección contra su `R<n>`.

## Trazabilidad requirements ↔ evidencia
### Feature `harness` (comprobaciones reproducibles)

V1, V2 y V3 son las órdenes de `design.md` §5: sin salida y código 0 en las tres. Los
bloques extraídos de `design.md` no están vacíos (15, 56 y 21 líneas), así que la
comparación es real. «§Acceso» es `frontend/docs/architecture.md`, `## Acceso a datos`;
«§Seguridad» y «§Exterior» son `backend/docs/architecture.md`, `## Seguridad de la API` y
`## Datos del exterior`; «§Pendientes» es `docs/architecture.md`,
`## Pendientes para el inicio de la app`.

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | V1; §Acceso, viñeta 1 | Obtiene y envía todos sus datos por la API del backend | «DEBE obtener y enviar todos sus datos llamando a la API del backend» | [x] |
| R2 | V1; §Acceso, viñeta 2 | Prohíbe otro origen, también por SDK o librería | «NO DEBE llamar a ningún otro origen […] tampoco a través de un SDK o una librería» | [x] |
| R3 | V1; §Acceso, viñeta 3 | El dato del exterior lo obtiene el backend y el frontend se lo pide | Presente, con remisión a §Exterior | [x] |
| R4 | V2; §Exterior, párrafo 1 | El backend obtiene los datos de fuera y los expone en su API | «es el encargado de obtener los datos de fuera […] DEBE exponerlos al frontend en su API» | [x] |
| R5 | V2; §Seguridad, «Token y roles», viñeta 1 | Toda operación, también las nuevas, exige token válido | «Toda operación DEBE exigir un token válido, también cada operación nueva» | [x] |
| R6 | V2; §Seguridad, «Token y roles», viñeta 3 | Sin token válido se rechaza sin ejecutar ni devolver datos | Presente | [x] |
| R7 | V2; §Seguridad, «Excepciones al token» | Solo login (genera el token), registro, recuperación de contraseña y health check | «Solo estas» y esas cuatro filas; login: «Genera el token» | [x] |
| R8 | V2; §Seguridad, «Decisión pendiente» | Seis puntos pendientes, cada uno decidido en la feature que lo desarrolle | Tipo, caducidad, envío, roles y asignación, rutas de las excepciones y terminación de HTTPS; «Cada una se decide en la feature que la desarrolle» | [x] |
| R9 | V4; `diff` de cada archivo de la base con las primeras líneas del actual; `grep -A2 -nE` de Stack, Componentes y Dependencias en los dos proyectos | `0` líneas borradas; `diff` sin salida; seis `TBD` | `57 0`, `22 0`, `16 0`; tres `diff` sin salida, código 0; seis `TBD` | [x] |
| R10 | V5: `git diff --name-only` desde la base sin `specs/46-*`; `git status --short` | Solo los tres `architecture.md`; nada sin versionar | Solo esos tres; `git status` vacío | [x] |
| R11 | V6: `./init.sh` | Código 0 y `Entorno listo` | Código 0, `[OK]    Entorno listo. Puedes empezar a trabajar.` | [x] |
| R12 | V1; §Acceso, viñeta 2 | La prohibición no alcanza a fuentes, scripts ni estilos | «La prohibición es solo de datos: no alcanza a cargar recursos que no lo son (fuentes, scripts o estilos)» | [x] |
| R13 | V1; §Acceso, viñeta 4 | Llama al backend solo por HTTPS | Presente | [x] |
| R14 | V2; §Seguridad, «HTTPS», viñeta 1 | Toda la API solo por HTTPS, también las excepciones | Presente | [x] |
| R15 | V2; §Seguridad, «HTTPS», viñeta 2 | Sin HTTPS se rechaza sin ejecutar | Presente | [x] |
| R16 | V2; §Seguridad, «Token y roles», viñeta 2 | Acceso declarado de forma explícita: roles concretos o cualquier token válido | Las dos opciones, la segunda «tenga o no roles» | [x] |
| R17 | V2; §Seguridad, «Token y roles», viñeta 3 | Sin ninguno de los roles exigidos (también sin roles) se rechaza sin ejecutar ni devolver datos | Presente | [x] |
| R18 | V2; §Seguridad, «Renovación del token» | No es excepción; exige el token sin vencer, con o sin roles | Presente | [x] |
| R19 | V2; §Seguridad, «Renovación del token» | Un token vencido no se renueva; nuevo login | Presente | [x] |
| R20 | V3; §Pendientes, subsección «Comprobar automáticamente que el frontend solo llama al backend y que la API exige token» | Criterios sobre token, acceso declarado (con o sin roles), HTTPS en la API y hacia servicios externos, y llamadas del frontend a otro origen | Siete criterios que cubren los cinco temas | [x] |
| R21 | V3; §Pendientes, párrafo inicial | User story con scope `app` al principio de la app; lo recuerda el `spec_author` de la primera feature `app` | Presente | [x] |
| R22 | V2; §Seguridad, «Token y roles», viñeta 1 | Un token sin roles es válido | «un token sin roles sí lo es» | [x] |
| R23 | V2; §Exterior, párrafo 2 | Servicios externos solo por HTTPS, para obtener y para enviar | Presente | [x] |

Los tres criterios de `acceptance` quedan cubiertos: securización (§Seguridad), excepción
del login (§Seguridad, «Excepciones al token») y frontend siempre contra el backend, que
obtiene los datos del exterior (§Acceso y §Exterior).

## Tasks completas
- T1: [x]
- T2: [x]
- T3: [x]
- T4: [x]

`process_implementer.md` no tiene «Acciones humanas». `node scripts/draft_flow.mjs check
<name>`: código 0, `sin cambios pendientes`.

## Archivos modificados
- `frontend/docs/architecture.md`, `backend/docs/architecture.md` y `docs/architecture.md`:
  respetan `docs/architecture.md` (lo específico del proyecto va en esos documentos,
  principio 1) y `docs/conventions.md` (español, Markdown, tablas). `git diff --check` no
  da errores.
- Los tres textos no se contradicen entre sí, y las remisiones entre ellos apuntan a
  secciones que existen.
- El diff no toca código de `dev_dirs`, `harness.json` ni los listados de
  vulnerabilidades. Los `audit` ya estaban en `tbd` y no hay líneas de vulnerabilidad: no
  aplican «Salidas del `[FAIL]`», «Remediación», «Tests de cobertura» ni «Forma de la
  cobertura».
- R14 de la feature 7 (título y tres secciones TBD en el `architecture.md` de cada
  proyecto) se sigue cumpliendo. El contenido previo de los tres archivos está intacto.

## Checkpoints
- C1: [x]
- C2: [x] — con una desviación heredada de `main`, ajena a esta rama: la «Sesión actual»
  de `specs/26-definir-como-se-verifica-el-harness/history.md` no está en plantilla. Esta
  rama no puede tocar otra feature.
- C3: [x]
- C4: [x]
- C5: [x] — la sesión de implementación sigue abierta en «Sesión actual»; su entrada de la
  Bitácora y el paso a `done` corresponden al cierre, después de este veredicto.
- C6: [x]
- C7: [x] — `node scripts/harness_gate.mjs --range origin/main HEAD --branch <rama>` da hoy
  código 1 solo porque la feature aún no está en `done` con el review aprobado. Hay que
  repetirlo tras el cierre.

## Observaciones (no bloquean)
1. `design.md` §2 dice que el pendiente no viaja a otros proyectos, y es cierto para
   `docs/architecture.md`. Pero `README.md`, «Adoptarlo en un proyecto», paso 3, manda
   crear los documentos de cada proyecto «partiendo de los de `frontend/docs/`»: quien
   adopte el harness copiará también `## Acceso a datos`, que es una regla de este
   proyecto. R10 impide corregirlo aquí; el leader puede plantearlo al humano.
