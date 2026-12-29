# Guía: cargar una user story como issue

> Cómo escribir una user story en GitHub para que `/import-issue` la vuelque a
> `specs/<name>/feature.json` a la primera. Las reglas exactas están en
> `docs/specs.md`, «Formato de una user story»; esta guía es el paso a paso.

## Título y body

- **Título del issue:** el título de la user story, en una línea. Es el `title` de
  la feature y de él sale el slug de su nombre (`<n>-<slug>`).
- **Body del issue:** la historia, sin repetir el título. Todo el body (menos una
  línea `# <título>` inicial, si la hay) queda como `description`.

## Secciones

El body tiene cuatro secciones obligatorias, en este orden recomendado, cada una con
su encabezado (`## Historia`, `## Contexto`, `## Criterios de aceptación`,
`## Orden y dependencias`):

1. **Historia**: **Como** / **quiero** / **para**.
2. **Contexto**: situación actual, problema y referencias.
3. **Criterios de aceptación**: un criterio por línea (ver «Criterios»).
4. **Orden y dependencias**: cuatro líneas, **Scope**, **Orden de carga**,
   **Depende de** y **Bloquea a**. **Scope** es obligatoria y dice dónde se genera el
   desarrollo: `harness` (el propio harness: documentos, agentes, hooks, scripts,
   CI) o `app` (el código del sistema); ver `docs/specs.md`, «Scope de una feature».
   **Depende de** cita cada dependencia como `#<n>` o dice «ninguna»; el texto que
   la acompaña es libre. Puedes citar también un pull request
   (`#26 integrado en main (PR #36)`): el importador lo reconoce y no lo trata como
   dependencia. **Orden de carga** y **Bloquea a** son informativos: el importador no
   los lee.

Se admiten secciones opcionales con cualquier otro título (p. ej. «Notas para el
spec»): quedan solo como texto en `description`. Las reglas de reconocimiento de
cada sección y todos los errores están en `docs/specs.md`, «Formato de una user
story».

## Criterios

Cada línea no vacía de la sección de criterios es un criterio y tiene la forma
`- [ ] <texto>` (viñeta `-`, casilla vacía, un espacio o más y el texto, sin
indentación). El texto que sigue a `- [ ]` pasa a `acceptance`.

Línea aceptada:

```text
- [ ] El importador rechaza un body sin la sección Contexto
```

Líneas rechazadas (el importador no crea nada y las lista con su número de línea):

```text
* [ ] otra viñeta
[ ] sin viñeta
- [x] casilla marcada
  - [ ] indentada
- [ ]
Un párrafo explicativo dentro de la sección
```

Los párrafos explicativos van en «Contexto» o en una sección opcional, no entre los
criterios.

## Crear el issue

En GitHub: *Issues* → *New issue* → plantilla **User story**
(`.github/ISSUE_TEMPLATE/user-story.md`). La plantilla trae las cuatro secciones
como encabezados `##` y un criterio de ejemplo. Escribe el título en el campo de
título del issue, completa cada sección y sustituye el criterio de ejemplo por los
tuyos. En la línea `- **Scope:** harness|app` deja solo uno de los dos valores: con
`harness|app` el importador rechaza el issue por scope no válido.

## Varios issues

Para cargar varias user stories que dependen unas de otras:

1. Crea en GitHub primero los issues de los que otros dependen, para poder citarlos
   como `#<n>` en **Depende de** de los siguientes.
2. Importa con `/import-issue <id>` el que depende de los demás: el importador trae
   su lote, es decir, las dependencias de **Depende de** (de forma transitiva), y
   las crea todas en orden topológico, cada una después de sus dependencias, con
   `order` de 10 en 10 desde el mayor `order` existente + 10. Cada issue del lote
   necesita su propia línea **Scope**.
3. Las dependencias que ya son features importadas (cualquier estado) o issues
   cerrados y los pull requests no se importan: salen como `[SKIP]`. **Bloquea a** y
   **Orden de carga** no se siguen: importar un issue no trae los que dependen de él.

Ejemplo con tres issues A ← B ← C (B depende de A y C de B), con el mayor `order`
existente en 130: al ejecutar `/import-issue` con el id de C se crean, en este orden,

```text
[OK]    feature specs/10-a/ creada desde el issue #10 (pending, order 140)
[OK]    feature specs/11-b/ creada desde el issue #11 (pending, order 150)
[OK]    feature specs/12-c/ creada desde el issue #12 (pending, order 160)
```

Si el importador rechaza alguno de los issues del lote, no crea ninguno.

## Por qué de 10 en 10

Los huecos entre `order` permiten intercalar a mano una feature entre dos importadas
sin renumerar las demás: con features de `order` 140 y 150, una feature nueva con
`order` 145 queda entre ambas. Con valores consecutivos habría que renumerar.

## Importar

Con el issue creado, en Claude Code: `/import-issue <id>` (opcionalmente
`--name <slug>` y `--scope harness|app`, ambos solo para el issue pedido). El leader ejecuta
`node scripts/issue_import.mjs import <id>` y crea `specs/<n>-<slug>/` en estado
`pending`.

`<id>` tiene que ser el número de un issue: si es el de un pull request, el
importador lo rechaza con
`#<id> es un pull request, no un issue: solo se importan issues`.

Si el importador rechaza el issue, el leader te muestra **todos los errores a la
vez**, tal cual los escribe el importador, y no toca `specs/`. Corrige en GitHub
todo lo que lista (completa cada sección que falta y arregla cada línea señalada) y
vuelve a importar. Si una carpeta ya existe, elige otro slug.

Única excepción: si algún issue del lote (el pedido o una dependencia) no define su
scope, no hace falta corregirlo en GitHub. El leader te pregunta «¿harness o app?» por
cada uno y, con tus respuestas, importa primero las dependencias sin scope (cada una
con su `--scope`) y después el issue pedido. `--scope` nunca se aplica a las
dependencias.

## Ejemplo completo

**Título del issue:** `Exportar las notas a CSV`

Body del issue:

```markdown
## Historia

**Como** usuario del sistema de notas,
**quiero** exportar mis notas a un archivo CSV,
**para** analizarlas en una hoja de cálculo.

## Contexto

Hoy las notas solo se ven en la aplicación. El equipo de soporte necesita un
archivo para sus auditorías y la lista de notas ya existe.

## Criterios de aceptación

- [ ] `GET /notes/export` devuelve un CSV con una fila por nota
- [ ] El CSV incluye las columnas `id`, `title` y `created_at`
- [ ] Sin notas, el CSV contiene solo la cabecera

## Orden y dependencias

- **Scope:** app
- **Orden de carga:** 2
- **Depende de:** ninguna.
- **Bloquea a:** ninguna.

## Notas para el spec

Separar con comas y escapar las comillas dobles duplicándolas.
```

`feature.json` resultante (con el mayor `order` existente en 130; `description` es
el body completo; `scope` sale de la línea **Scope**):

```json
{
  "title": "Exportar las notas a CSV",
  "order": 140,
  "scope": "app",
  "acceptance": [
    "`GET /notes/export` devuelve un CSV con una fila por nota",
    "El CSV incluye las columnas `id`, `title` y `created_at`",
    "Sin notas, el CSV contiene solo la cabecera"
  ]
}
```
