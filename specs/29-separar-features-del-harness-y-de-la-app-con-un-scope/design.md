# Design — 29-separar-features-del-harness-y-de-la-app-con-un-scope

> Feature `harness`. Cada `R<n>` se verifica con una comprobación reproducible (§10).
> Los términos en cursiva o entre comillas (feature de la rama, ámbito permitido,
> cambio de solo scope…) son los del Glosario de `requirements.md`.

## 1. Estado de partida

### 1.1 Lo que ya está hecho

| Criterio | Estado antes de esta feature | Qué hace esta feature |
|----------|------------------------------|-----------------------|
| C1 `scope` obligatorio, documentado | Documentado en `docs/specs.md`; obligatorio solo en las features nuevas (feature `202612100750`, R5) | Obligatorio en todas (R1-R4) |
| C2 `init` falla sin `scope`; migración | `init` solo falla con un valor no válido (`scripts/init.mjs`, `VALID_SCOPE`); sin migración | `init` falla también sin `scope` (R5); migración de 17 features (R8-R10) |
| C3 `/import-issue` asigna `scope`; el leader no pregunta si existe | Hecho con la línea `- **Scope:**` del body (decisión Q6 de la feature `26`: no hay etiqueta) o `--scope` tras preguntar; `leader.md` no pregunta si el campo existe | Solo cambia el caso «falta `scope`» del leader: `init` falla y el leader pregunta, registra y escribe el valor (R13, R14, R62-R65); el resto se verifica (R12, R15) |
| C4/C5 el guard y el gate imponen el ámbito | Solo como reglas de agentes y del `reviewer` (feature `26`, R68-R71); ningún hook lo impone | Regla de scope en el guard y en `harness_gate.mjs` (R16-R32) |
| C6 remediación con `scope: app` | Hecho (`leader.md`, «Feature de remediación»; `docs/protocol.md`) | Se verifica (R46, R47, R61) |
| C7 el reviewer verifica según el `scope` | Hecho (`reviewer.md`, paso 3) | Se verifica (R48) |
| C8 comprobación bloqueada y permitida por `scope` | No hay | Casos en `docs/verification.md` (R49, R50) y en la evidencia (R51) |

### 1.2 Features sin `scope`

`node -e` sobre `specs/*/feature.json` (2026-12-26): 17 de las 21 features no tienen
`scope` (lista en el Glosario, «Features a migrar»); todas están en `done`. Las
cuatro que lo tienen (`202612100750-…`, `26-…`, `44-…` y esta) dicen `harness`. Las
17 son del harness: en este repositorio `frontend/` y `backend/` solo contienen sus
`docs/` (`git ls-files frontend backend`), creados por las features 7, 10 y 13, que
son de harness. Propuesta: `scope: "harness"` para las 17 (Q5).

Las 17 tienen la línea `  "status": "done",` (dos espacios, LF), una sola vez.

### 1.3 El obstáculo de la migración

Migrar es modificar `specs/<n>/feature.json` de 17 carpetas desde la rama de esta
feature. La regla de rama vigente (feature 28) rechaza en el pre-commit y en la CI
todo cambio que toca varias carpetas de `specs/`, y `docs/enforcement.md` solo
admite la excepción por la salida de emergencia. Además, el `init` nuevo falla sin
`scope`, así que la migración tiene que estar en el repositorio cuando se activa el
`init` nuevo, y el `init` y el gate nuevos solo se activan con la promoción del
draft. §9 resuelve las dos cosas.

## 2. Decisiones

| D | Decisión | Pregunta |
|---|----------|----------|
| D1 | La **feature de la rama** sale del nombre de la rama (`<id>_<slug>` → `<id>-<slug>`), no de las carpetas que toca el cambio: así un cambio que solo toca `backend/` también queda acotado | — |
| D2 | La regla de scope vale para **todos los agentes** en el guard y para todo commit en el gate, no solo para el `implementer`: lo que se acota es la feature | Q3 |
| D3 | `app` admite además los archivos de `## Documentación que se corrige` (regla de la feature `26`, R54) y `progress/human_actions/<name>/` | Q1, Q3 |
| D4 | `harness` admite `<d>docs/` y, con un criterio de remediación de `<d>`, todo `<d>` (feature `26`, R55; feature 13, remediación incorporada) | Q2 |
| D5 | El **cambio de solo scope** no cuenta como carpeta en la capa 3; la migración llega en el commit de la promoción, aplicada por el humano con un script de acción humana | Q4 |
| D6 | Si falta `scope`, `init` falla y el leader para, reporta y pregunta «¿harness o app?» (salvo que ya conste la `decisión`). El valor se anota en dos sitios: la intervención `decisión` en el `history.md` de esa feature (el registro de quién y cuándo) y la clave `scope` de su `feature.json` (lo que leen `init`, el guard y el gate). Con `./init.sh` en verde, la feature sigue desde su `status` con ese `scope` (§8.6) | Q7 (pedido de cambio del humano, 2026-12-26) |
| D7 | Durante un merge en curso la regla de scope no se aplica (rige el flujo de `/sync-main`) | — |

## 3. Archivos

| Archivo | Enforcement | Cambio | R |
|---------|-------------|--------|---|
| `scripts/harness_common.mjs` | Sí (draft) | Funciones de §4 | R16-R22, R24-R38 |
| `.claude/hooks/guard.mjs` | Sí (draft) | Regla de scope en `decide` (§5) | R16-R23 |
| `scripts/harness_gate.mjs` | Sí (draft) | Regla de scope y cambio de solo scope en `checkStaged` y `checkRange` (§6); comentario de cabecera | R24-R32, R35-R38 |
| `scripts/init.mjs` | Sí (draft) | `scope` obligatorio (§7) | R5-R7 |
| `.claude/agents/leader.md` | Sí (draft) | Bloque «¿Harness o app?» (§8.6) | R13, R14, R62-R65 |
| `.claude/agents/implementer.md` | Sí (draft) | Regla dura de la regla de scope (§8.7) | R42 |
| `.claude/agents/spec_author.md` | Sí (draft) | Formato de la tabla de documentación (§8.10) | R34 |
| `docs/specs.md` | No | §8.1 | R1, R2, R4, R33, R57 |
| `docs/conventions.md` | No | §8.9 | R3 |
| `docs/enforcement.md` | No | §8.2, §8.3 | R39, R40, R41, R58, R59 |
| `docs/verification.md` | No | §8.4 | R49, R50 |
| `AGENTS.md`, `CHECKPOINTS.md` | No | §8.5 | R43, R44, R60 |
| `docs/index.md` | No | §8.8 | R45 |
| `progress/human_actions/29-separar-features-del-harness-y-de-la-app-con-un-scope/T14.mjs` | No | Script de migración (§9) | R8-R10 |
| `specs/<n>/feature.json` de las 17 features a migrar | No | `"scope": "harness"`, aplicado por el humano (§9) | R8, R9 |

Sin cambios (solo se verifican): `.claude/commands/import-issue.md` (R12),
`docs/protocol.md` (R47), `.claude/agents/reviewer.md` (R48), `scripts/issue_import.mjs`,
`scripts/branch_flow.mjs` (`branchRuleErrors` no cambia: el gate le pasa la lista de
carpetas sin los cambios de solo scope), `harness.json` y `.github/workflows/harness.yml`.

`ENFORCEMENT_PATHS` no cambia: los cuatro scripts ya son de enforcement.

## 4. `scripts/harness_common.mjs`: funciones nuevas

Todas son puras salvo `currentBranchName`, que no lanza.

```js
export const SCOPES = ["harness", "app"];

/** "<id>-<slug>" si `branch` es "<id>_<slug>" (^(\d+)_([a-z0-9]+(?:-[a-z0-9]+)*)$); si no, null. */
export function branchFeature(branch)

/** Rama actual (sin refs/heads/) o null con HEAD desacoplado o si git falla. No lanza. */
export function currentBranchName(root)

/** Entradas <d> de `devDirs` con un elemento de `acceptance` que empieza por
 *  `En <d>, resolver ` o `En <d>, subir `. `acceptance` no array → []. */
export function remediationDirs(acceptance, devDirs)

/** Rutas de la sección `## Documentación que se corrige` de un design.md: filas de
 *  tabla (línea que empieza por `|`) entre ese encabezado (línea exacta, sin espacios
 *  finales) y el siguiente encabezado `# ` o `## `, cuya primera celda, recortada, es
 *  exactamente una ruta entre comillas invertidas (`` `docs/x.md` ``). Se ignoran las
 *  rutas absolutas, con `\`, con un segmento `..` o vacías. `text` null → []. */
export function correctedDocs(text)

/** Contexto de la regla de scope de la feature `name`. `featureText` y `designText`
 *  son el contenido (o null). scope: "harness" | "app" | null (no válido). */
export function scopeContext(name, featureText, designText, devDirs)
//   → { name, scope, devDirs, remediation: remediationDirs(...), corrected: correctedDocs(...) }

/** ¿`rel` está en el ámbito permitido de `ctx`? (Glosario; «bajo X/» = isProtected(rel, [X/])) */
export function scopeAllows(rel, ctx)

/** Texto del rechazo para las rutas `rels` (G1-G3 sin el prefijo del guard). */
export function scopeMessage(ctx, rels)

/** ¿`newText` es `oldText` más la clave `scope` válida? (cambio de solo scope) */
export function isScopeOnlyChange(oldText, newText)
```

**`scopeAllows`** (`under(rel, p)` = `isProtected(rel, [p])`):

```text
own = specs/<name>/
scope null    → under(rel, own)
scope harness → d = primera entrada de devDirs con under(rel, d)
                sin d → true; under(rel, d + "docs/") → true; si no → remediation incluye d
scope app     → alguna entrada d con under(rel, d) || under(rel, own)
                || under(rel, "progress/human_actions/<name>/") || corrected incluye rel
```

**`scopeContext`**: `featureText` se parsea con `JSON.parse`; si falla o no es un
objeto (null, array, escalar), `scope` es null y `acceptance` []. `scope` es el valor
de la clave si está en `SCOPES`; si no, null.

**`isScopeOnlyChange`**: los dos textos se parsean; los dos deben ser objetos (no
null ni array); el viejo no tiene la clave `scope`; el nuevo la tiene con un valor de
`SCOPES`; el conjunto de claves del nuevo sin `scope` es igual al del viejo; y para
cada clave `JSON.stringify(viejo[k]) === JSON.stringify(nuevo[k])`. Cualquier fallo de
parseo o texto null → false.

**`scopeMessage(ctx, rels)`**. `<rutas>`: las rutas únicas, ordenadas, entre
comillas invertidas y separadas por `, `; como mucho 5, y `…` si hay más.
`<lista>`: las entradas de `dev_dirs` entre comillas invertidas separadas por `, `
(o `ninguna`).

| Scope | Texto |
|-------|-------|
| `harness` | ``regla de scope: <rutas> es código del sistema y la feature `<name>` de la rama tiene scope `harness`: de cada entrada <d> de dev_dirs solo admite <d>docs/ y, con un criterio de remediación de <d>, todo <d> (docs/enforcement.md, «Regla de scope»)`` |
| `app` | ``regla de scope: <rutas> está fuera del scope `app` de la feature `<name>` de la rama: solo admite las entradas de dev_dirs (<lista>), `specs/<name>/`, `progress/human_actions/<name>/` y los archivos de «Documentación que se corrige» de su design.md (docs/enforcement.md, «Regla de scope»)`` |
| no válido | ``regla de scope: la feature `<name>` de la rama no tiene un scope válido en specs/<name>/feature.json ("harness" o "app") y solo admite `specs/<name>/`: <rutas> está fuera (docs/enforcement.md, «Regla de scope»)`` |

En el texto, `<d>` es literal; `<name>` y `<lista>` se sustituyen.

## 5. Guard (`.claude/hooks/guard.mjs`)

**Mensajes.** G1, G2 y G3 son `blockMessage(scopeMessage(ctx, [rel]))` para los
scopes `harness`, `app` y no válido: empiezan por `[harness] Bloqueado: regla de
scope:` y terminan con las dos líneas de siempre de `blockMessage`.

**Función nueva** (en el guard, con efectos de lectura):

```js
/** Contexto de la regla de scope o null si no se aplica (sin feature de la rama o merge en curso). */
function scopeRule(root)
//   mergeInProgress(root) → null
//   name = branchFeature(currentBranchName(root)); null → null
//   specs/<name>/feature.json no existe en disco → null
//   devDirs = loadDevDirs(root).dirs (status distinto de "ok" → [])
//   → scopeContext(name, <feature.json>, <design.md o null>, devDirs)
```

**Dónde entra en `decide`** (después de todas las comprobaciones vigentes, que no
cambian ni de orden ni de mensaje; R23):

- Herramientas de archivo: justo antes del `return { block: false }` final, si
  `rel !== null`, `ctx = scopeRule(root)` no es null y `!scopeAllows(rel, ctx)` →
  bloqueo con `scopeMessage(ctx, [rel])`.
- `Bash` y `PowerShell` (sin el `merger`, que ya sale antes por
  `mergerBashDecision`): después del bloque de `agent_write_paths`, con
  `targets = bashWriteTargets(command, root)` o `powershellWriteTargets(command, root)`
  (se calculan también si `map` es null), la primera ruta de `targets` que no
  admite `scopeAllows` → bloqueo con `scopeMessage(ctx, [esa ruta])`.

El contexto se calcula una vez por llamada y solo si hace falta. Los errores
inesperados siguen el `catch` de `main` (fail-closed). Con `HARNESS_BYPASS=1`, el
guard sale antes, como hoy.

## 6. Gate (`scripts/harness_gate.mjs`)

**Mensajes.** S1, S2 y S3 son la línea `scopeMessage(ctx, rels)` (scopes `harness`,
`app` y no válido) dentro de `fail([...])`: `[harness] Commit/PR rechazado:`, la línea
`  - regla de scope: …` y la línea de la salida de emergencia.

**Funciones nuevas:**

```js
/** Rutas de `files` que son cambios de solo scope entre `readOld(ruta)` y `readNew(ruta)`. */
function scopeOnlyChanges(files, readOld, readNew)
//   solo rutas que casan con ^specs/[^/]+/feature\.json$; texto null → no

/** Mensajes de la regla de scope (vacío si acepta o si no hay feature de la rama). */
function scopeRuleErrors(root, branch, files, read)
//   name = branchFeature(branch); null → []
//   featureText = read(`specs/<name>/feature.json`); null → []
//   ctx = scopeContext(name, featureText, read(`specs/<name>/design.md`), loadDevDirs(root).dirs o [])
//   bad = files.filter((f) => !scopeAllows(f, ctx)); vacío → []; si no → [scopeMessage(ctx, bad)]
```

**`checkStaged`** (sin merge en curso; la rama de merge no cambia):

```text
files    = git diff --cached --name-only --no-renames
migr     = scopeOnlyChanges(files, (f) => gitShow(`HEAD:${f}`), (f) => gitShow(`:${f}`))
counted  = files sin migr
branch   = currentBranch(root)
1. branchRuleErrors(branch, featuresIn(counted))        → fail si hay motivos (R28)
2. scopeRuleErrors(root, branch, counted, (f) => gitShow(`:${f}`)) → fail (R24-R26)
3. regla de rutas protegidas vigente con featuresIn(counted) (R36)
```

**`checkRange`** (tras el trailer y los merges sin revisar, que no cambian):

```text
files   = git diff --name-only --no-renames BASE...HEAD
mb      = git merge-base BASE HEAD
migr    = scopeOnlyChanges(files, (f) => gitShow(`${mb}:${f}`), (f) => gitShow(`${head}:${f}`))
counted = files sin migr
1. branchRuleErrors(branch, featuresIn(counted))        → fail
2. scopeRuleErrors(root, branch, counted, (f) => gitShow(`${head}:${f}`)) → fail (R30)
3. regla de rutas protegidas vigente con featuresIn(counted) (R37)
```

`touched` (rutas protegidas) se sigue calculando sobre `files`: un `feature.json`
no es protegido. Un cambio de `feature.json` de otra feature que añade `scope` y
cambia otra clave no es de solo scope y cuenta (R38).

**Cabecera.** El comentario inicial añade: «…y, en la rama de una feature, los
cambios fuera del ámbito de su `scope` (regla de scope)».

## 7. `scripts/init.mjs`

En `sectionFeatures`, la comprobación de `scope` pasa a:

```js
if (!Object.hasOwn(f, "scope")) {
  errors.push(`${shown}: falta 'scope' (debe ser "harness" o "app")`);
} else if (!VALID_SCOPE.has(f.scope)) {
  errors.push(`${shown}: 'scope' debe ser "harness" o "app" (valor: ${JSON.stringify(f.scope)})`); // vigente
}
```

`scope` sigue fuera de `REQUIRED` (para tener su propio mensaje) y dentro de
`ALLOWED_FIELDS`. El comentario de `ALLOWED_FIELDS` pasa a «los obligatorios, `scope`
(obligatorio, con su propio mensaje) y el opcional `issue`». La línea `[FAIL]` sale
como `[FAIL]  specs/<name>/feature.json: falta 'scope' (debe ser "harness" o "app")`
(R5), con el formato de `r.fail`.

## 8. Textos de la documentación y de los agentes

### 8.1 `docs/specs.md` (R1, R2, R4, R33, R57)

**Fila de la tabla de campos (R1):**

```markdown
| `scope`       | string     | Dónde se genera el desarrollo: `harness` o `app` (ver «Scope de una feature»). Obligatorio en toda feature: lo escribe `scripts/issue_import.mjs` al importar el issue, el leader en una feature de remediación (`app`) y quien da de alta una feature a mano. |
```

**Párrafo tras la tabla (R2):**

```markdown
Esos son todos los campos vigentes; `issue` es opcional y `scope`, obligatorio.
`init.sh` falla si aparece un campo que no está en esta tabla, si falta `scope` o si
tiene un valor distinto de `harness` o `app`.
```

**«Scope de una feature», viñeta que sustituye a «Features sin `scope`» (R4):**

```markdown
- **Obligatorio.** Toda feature tiene `scope`: `init` falla si falta o si no es
  `harness` ni `app`. Las features anteriores a este campo se migraron con
  `scope: "harness"` en la feature
  `29-separar-features-del-harness-y-de-la-app-con-un-scope`. Si a una feature le
  falta (p. ej. una dada de alta a mano sin él), el leader para y pregunta al humano
  «¿harness o app?», registra la respuesta como intervención `decisión` en el
  `history.md` de esa feature, escribe el campo en su `feature.json` y la feature
  sigue con ese `scope` (`.claude/agents/leader.md`, «¿Harness o app?»).
```

**Viñeta nueva, tras «Quién lo escribe» (R33):**

```markdown
- **Qué modifica cada scope.** En la rama de una feature, el guard, el pre-commit y
  la CI solo admiten cambios dentro del ámbito de su `scope` (regla de scope,
  `docs/enforcement.md`, «Regla de scope»): una feature `harness` no modifica las
  entradas de `dev_dirs`, salvo sus `docs/` y, con un criterio de remediación, la
  entrada que remedia; una feature `app` solo modifica las entradas de `dev_dirs`, su
  carpeta `specs/<name>/`, `progress/human_actions/<name>/` y los archivos de su
  `## Documentación que se corrige`.
```

**Viñeta «Una feature `app` y la documentación», primera sub-viñeta (R57):**

```markdown
  - El `spec_author` detalla cada corrección en la sección
    `## Documentación que se corrige` de `design.md`, en una tabla con las columnas
    `Archivo`, `Sección`, `Texto actual`, `Texto nuevo` y `R<n>` (el que la
    origina). `Archivo` lleva la ruta desde la raíz entre comillas invertidas (p. ej.
    `` `docs/architecture.md` ``): esa columna es la lista de archivos que la regla de
    scope admite fuera de las entradas de `dev_dirs`. El humano acepta las
    correcciones al aprobar el spec.
```

### 8.2 `docs/enforcement.md`, Capa 2 (R40)

Subsección nueva entre «Qué escribe cada agente (`agent_write_paths`)» y «Sin Node,
el hook bloquea (fail-closed)»:

```markdown
#### Regla de scope

Además de los permisos de cada agente, el guard limita lo que se modifica en la rama
de una feature según el `scope` de su `feature.json` (`docs/specs.md`, «Scope de una
feature»). Vale para todos los agentes y se comprueba después de las demás reglas
(que no cambian), sobre la ruta de `Edit`, `Write`, `MultiEdit` y `NotebookEdit` y
sobre los destinos de escritura que el guard detecta en `Bash` y `PowerShell`.

- **Feature de la rama.** Con la rama actual `<id>_<slug>`, la feature `<id>-<slug>`
  si existe `specs/<id>-<slug>/feature.json`. En `main`, en otra rama, con HEAD
  desacoplado, sin ese archivo o con un merge en curso, la regla no se aplica.
- **Ámbito permitido** (`<d>` es una entrada de `dev_dirs`; «bajo `X/`» incluye la
  propia `X`):

  | `scope` | Admite | Bloquea |
  |---------|--------|---------|
  | `harness` | Todo lo que no está bajo un `<d>`; de cada `<d>`, lo que está bajo `<d>docs/`; todo `<d>` si `acceptance` tiene un criterio de remediación de `<d>` (empieza por `En <d>, resolver ` o `En <d>, subir `) | El resto de cada `<d>` |
  | `app` | Lo que está bajo un `<d>`, bajo `specs/<name>/` o bajo `progress/human_actions/<name>/`, y los archivos de la columna `Archivo` de `## Documentación que se corrige` de `specs/<name>/design.md` | Todo lo demás, también el resto de `progress/` y las carpetas de otras features |
  | No válido (sin `scope`, otro valor o un `feature.json` que no es un objeto JSON) | Lo que está bajo `specs/<name>/` | Todo lo demás |

- `feature.json` y `design.md` se leen del disco en cada llamada.
- El mensaje empieza por `[harness] Bloqueado: regla de scope:` y nombra la ruta, la
  feature, su `scope` y lo que admite.
- Una feature `app` guarda sus exploraciones en
  `specs/<name>/process_explorer_<tema>.md`, no en `progress/explore/`.
```

### 8.3 `docs/enforcement.md`, Capa 3 y tablas (R39, R41, R58, R59)

**Fila de la capa 3 de «Las 3 capas» (R59)**, columna «Qué impide»:

```markdown
Rechaza commits/PRs que tocan código sin feature, cambios de una carpeta de specs/ fuera de su rama, cambios fuera del scope de la feature de la rama y commits de merge sin revisar
```

**Viñeta «Varias carpetas» de la regla de rama (R58)**, se añade al final:

```markdown
    Los cambios de solo scope no cuentan como carpeta (ver **Cambio de solo scope**).
```

**Viñetas nuevas**, tras la de la regla de rama y antes de la de la CI (R39, R41):

```markdown
- **Regla de scope** (pre-commit sin merge en curso y CI). Tras la regla de rama y
  antes de la de rutas protegidas, cada archivo del cambio debe estar en el ámbito
  permitido del `scope` de la feature de la rama (tabla de «Regla de scope», capa 2).
  La feature de la rama sale de la rama actual (pre-commit) o de `--branch` (CI), y su
  `feature.json` y su `design.md` se leen del índice (pre-commit) o de `HEAD` (CI).
  Sin feature de la rama, la regla no se aplica. Rechazo:
  `regla de scope: <rutas> …` con la feature, su `scope` y lo que admite.
- **Cambio de solo scope.** Un cambio de `specs/<n>/feature.json` cuya versión
  anterior (`HEAD` en el pre-commit; el merge-base de `BASE` y `HEAD` en la CI) es un
  objeto JSON sin `scope` y cuya versión nueva es el mismo objeto más `scope`
  `harness` o `app`. No cuenta como carpeta de `specs/` en la regla de rama, ni como
  feature en la de rutas protegidas, ni en la regla de scope: así se migró el campo
  `scope` desde la rama de una sola feature. Si además cambia otra clave, cuenta como
  cualquier otro cambio.
```

**Limitaciones conocidas**, viñetas nuevas:

```markdown
- La regla de scope lee el `scope` actual del `feature.json` de la feature de la rama
  (disco, índice o `HEAD`): cambiarlo cambia lo que se admite. Ese cambio queda en el
  diff de la feature y lo revisan el `reviewer` y el humano.
- En el guard, la regla de scope usa los mismos destinos de escritura de `Bash` y
  `PowerShell` que `agent_write_paths`: los intérpretes inline y los scripts no se
  analizan; la capa 3 cubre lo que se escape.
```

### 8.4 `docs/verification.md` (R49, R50)

**Punto 3, tras «Casos obligatorios del guard: texto citado y redirección real» (R49):**

```markdown
   **Casos obligatorios del guard: scope de la feature.** En un repositorio git
   temporal (copia de la raíz que se prueba) con `dev_dirs` `frontend/` y
   `backend/` y dos features: `specs/1-app/` (`scope` `app`, con
   `` `docs/architecture.md` `` en la tabla de `## Documentación que se corrige` de
   su `design.md`) y `specs/2-harness/` (`scope` `harness`). La rama es la de la
   columna:

   | Caso | Rama | Agente | Herramienta | Entrada | Esperado |
   |------|------|--------|-------------|---------|----------|
   | `app` admite `dev_dirs` | `1_app` | `implementer` | `Write` | `frontend/src/a.js` | 0 |
   | `app` admite su documentación corregida | `1_app` | `implementer` | `Write` | `docs/architecture.md` | 0 |
   | `app` bloquea el harness | `1_app` | `implementer` | `Write` | `docs/specs.md` | 2, `regla de scope` |
   | `app` bloquea `progress/` | `1_app` | `leader` | `Bash` | `touch progress/nota.md` | 2, `regla de scope` |
   | `harness` admite `<d>docs/` | `2_harness` | `implementer` | `Write` | `backend/docs/architecture.md` | 0 |
   | `harness` admite el harness | `2_harness` | `implementer` | `Write` | `docs/specs.md` | 0 |
   | `harness` bloquea el código | `2_harness` | `implementer` | `Write` | `backend/src/a.js` | 2, `regla de scope` |
   | `harness` bloquea el código (shell) | `2_harness` | `implementer` | `Bash` | `rm backend/src/a.js` | 2, `regla de scope` |
   | Sin feature de la rama | `main` | `implementer` | `Write` | `backend/src/a.js` | 0 |
```

**Punto 8 nuevo, al final de la lista (R50):**

```markdown
8. **Regla de scope en git** (se exige cuando una feature cambia la regla de scope o
   el cambio de solo scope de `scripts/harness_gate.mjs` o de
   `scripts/harness_common.mjs`). En un repositorio temporal como el del punto 3, con
   `core.hooksPath githooks`, las features en `in_progress` y una tercera,
   `specs/3-vieja/`, sin `scope` (preparación con `HARNESS_BYPASS=1`), se commitea en
   cada rama con el `githooks/pre-commit` real:

   | Caso | Rama | Cambio en el índice | Esperado |
   |------|------|---------------------|----------|
   | `app` aceptado | `1_app` | `frontend/src/a.js` y `specs/1-app/history.md` | 0 |
   | `app` rechazado | `1_app` | `docs/specs.md` y `specs/1-app/history.md` | 1, `regla de scope:` |
   | `harness` aceptado | `2_harness` | `docs/x.md` y `specs/2-harness/history.md` | 0 |
   | `harness` rechazado | `2_harness` | `backend/src/a.js` y `specs/2-harness/history.md` | 1, `regla de scope:` |
   | Cambio de solo scope | `2_harness` | `specs/2-harness/history.md` y `specs/3-vieja/feature.json` con solo `scope` añadido | 0 |
   | Solo scope y otra clave | `2_harness` | Ídem, con `status` cambiado también | 1, `varias carpetas de specs/` |

   La CI (`--range`) aplica la misma regla sobre `BASE...HEAD`
   (`docs/enforcement.md`, «Capa 3 — chequeo en git»).
```

### 8.5 `AGENTS.md` y `CHECKPOINTS.md` (R43, R44, R60)

**`AGENTS.md`, «Reglas duras», regla nueva tras «Toca solo la carpeta de tu feature» (R43):**

```markdown
- **Respeta el `scope` de la feature.** En su rama solo se modifica lo que admite su
  `scope`: una feature `harness` no toca el código de las entradas de `dev_dirs`
  (salvo sus `docs/` y la remediación) y una `app` solo toca esas entradas, su
  carpeta, sus acciones humanas y su documentación corregida. El guard, el pre-commit
  y la CI lo imponen (`docs/enforcement.md`, «Regla de scope»).
```

**`AGENTS.md`, «Toca solo la carpeta de tu feature» (R44)**, la excepción termina así:

```markdown
  Excepción: lo que trae un commit de merge de `origin/main`, las resoluciones
  registradas en `process_merger.md`, las correcciones registradas en
  `process_implementer_merge.md` y los cambios de solo scope de un `feature.json`
  (`docs/enforcement.md`, «Capa 3 — chequeo en git»).
```

**`CHECKPOINTS.md`, C2 (R44)**, la excepción termina así:

```markdown
      Excepción: los cambios traídos por un commit de merge de `origin/main`, las
      resoluciones registradas en `process_merger.md`, las correcciones registradas
      en `process_implementer_merge.md` y los cambios de solo scope de un
      `feature.json`.
```

**`CHECKPOINTS.md`, C7, casilla nueva al final (R60):**

```markdown
- [ ] Todo commit en la rama de una feature respeta su `scope`
      (`scripts/harness_gate.mjs`, regla de scope).
```

### 8.6 `.claude/agents/leader.md`, «¿Harness o app?» (R13, R14, R62-R65)

El bloque citado pasa a:

```markdown
> **¿Harness o app?** Toda feature tiene `scope` en su `feature.json` (`./init.sh`
> falla si falta; `docs/specs.md`, «Scope de una feature»). Antes de lanzar al
> `spec_author` o al `implementer`, léelo y pásaselo en el prompt; no preguntes
> «¿harness o app?» por una feature que lo tiene. Solo lo preguntas al importar un
> issue que no define su scope («Importar issues») y cuando a una feature le falta:
>
> 1. **Para y pregunta.** Si `./init.sh` falla con
>    `falta 'scope' (debe ser "harness" o "app")`, paras y reportas (Protocolo de
>    arranque) y, en el mismo mensaje, preguntas «¿harness o app?» por cada feature
>    que nombran esas líneas. No lo deduzcas ni lo asumas. Si el `history.md` de una
>    de ellas ya tiene una intervención `decisión` del humano con su scope, usa ese
>    valor sin volver a preguntar (y no la registres otra vez).
> 2. **Registra.** Con la respuesta, antes de escribir el valor, registra en la
>    «Sesión actual» del `history.md` de esa feature («Intervenciones del humano»):
>    `` - <AAAA-MM-DD> — decisión — agente: leader — `<name>` no tenía `scope` (`./init.sh` falló): el humano responde `<valor>` ``.
> 3. **Escribe.** Añade a su `feature.json` solo la clave `"scope": "<valor>"`, sin
>    cambiar las demás (cambio de solo scope, `docs/enforcement.md`, «Capa 3 —
>    chequeo en git»).
> 4. **Commitea.** La intervención y el `scope` van en un mismo commit de la rama de
>    esa feature: el siguiente commit si es la feature de la rama actual o, si no, el
>    de la nota de «Comenzar o retomar un desarrollo» de esa feature (hasta entonces
>    quedan sin commitear en su carpeta, como tras una importación). Si la regla de
>    scope te impide escribirlos desde la rama actual, escríbelos desde la rama de
>    esa feature.
> 5. **Sigue.** Vuelve a ejecutar `./init.sh`. Si termina con 0, la feature sigue el
>    flujo desde su `status`, con ese `scope`: no vuelves a preguntarlo ni la
>    devuelves a la fase de spec por ese motivo. Si falla, paras y reportas.
>
> La remediación es `app` y no se pregunta. En la rama de una feature, el guard y el
> pre-commit solo admiten lo que su `scope` permite (`docs/enforcement.md`, «Regla de
> scope»); tampoco a ti.
```

**Dónde se anota y por qué en los dos sitios.** `feature.json` es el valor que
leen `init`, el guard (regla de scope), el gate y los agentes; `history.md` es el
registro de la decisión (fecha, quién la recibe y el valor), que la sesión copia a la
«Bitácora» al cerrarse («Cerrar la sesión»). La intervención se escribe antes que el
valor, como toda intervención («Intervenciones del humano»: se registra antes de
actuar). Mientras la feature no tiene `scope`, la regla de scope de su rama solo
admite `specs/<name>/` (scope no válido), así que el leader puede escribir los dos
archivos en ella (H20, H26) y el pre-commit acepta el commit (P11).

**Cómo continúa el flujo.** Con `./init.sh` en verde, el leader retoma el Protocolo de
arranque (paso 3) y el flujo de la feature en el estado en que estaba
(`docs/protocol.md`): una `pending` va al `spec_author`, una `spec_ready` sigue en la
puerta de aprobación y una `in_progress`, al `implementer`; en todos los casos el
leader pasa el `scope` en el prompt y, desde ese momento, el guard y el gate aplican
el ámbito de ese `scope`. Si la feature ya tenía un spec redactado con otro supuesto
de evidencia, no se relanza al `spec_author` por esto: lo decide el humano con un
pedido de cambio (Q7).

### 8.7 `.claude/agents/implementer.md`, «Reglas duras» (R42)

Regla nueva, tras la de una feature `harness`:

```markdown
- ❌ **Regla de scope.** En la rama de la feature, el guard y el pre-commit bloquean
  lo que su `scope` no admite (`docs/enforcement.md`, «Regla de scope»). Si te
  bloquea (`[harness] Bloqueado: regla de scope:`), no lo rodees con otra
  herramienta, un intérprete ni un script de acción humana (esta regla prevalece
  sobre «Si el guard te bloquea»): para en esa task sin marcarla, anota en tu informe
  la ruta, la task y la primera línea del mensaje y termina con
  `**Resultado:** blocked`. Si el spec necesita esa ruta, es un pedido de cambio al
  spec.
```

### 8.8 `docs/index.md` (R45)

«Capas y piezas de enforcement», filas nuevas en orden alfabético:

```markdown
| `cambio de solo scope` | Cambio de un `feature.json` que solo le añade `scope`; no cuenta como carpeta de `specs/` en la capa 3 (así se migró el campo). | [docs/enforcement.md](enforcement.md), «Capa 3 — chequeo en git» |
| `Regla de scope` | Regla del guard y de la capa 3: en la rama de una feature solo se modifica lo que admite su `scope`; una `harness` no toca las entradas de `dev_dirs` (salvo sus `docs/` y la remediación) y una `app` solo esas entradas, su carpeta, sus acciones humanas y su documentación corregida. | [docs/enforcement.md](enforcement.md), «Regla de scope» y «Capa 3 — chequeo en git» |
```

Fila `pre-commit`, columna «Significado»:

```markdown
Hook de git que rechaza commits sobre rutas protegidas sin feature, cambios de una carpeta de `specs/` fuera de su rama, cambios fuera del `scope` de la feature de la rama y commits de merge sin revisar.
```

Fila `scope`, columna «Significado»:

```markdown
Campo obligatorio de `feature.json` (`harness` o `app`) que dice dónde se genera el desarrollo, con ello la evidencia de sus `R<n>`, y lo que se puede modificar en su rama (regla de scope); al importar sale de la línea `**Scope:**` de «Orden y dependencias» del body del issue o, si no la tiene, de `--scope` con la respuesta del humano.
```

y su columna «Dónde se define» añade `; [docs/enforcement.md](enforcement.md), «Regla de scope»`.

### 8.9 `docs/conventions.md` (R3)

```markdown
Campos vigentes: `name`, `order`, `title`, `description`, `status`,
`acceptance`, `scope` (obligatorio) e `issue` (opcional). Sus tipos y su significado
están en `docs/specs.md`, sección `feature.json`.
```

### 8.10 `.claude/agents/spec_author.md` (R34)

La regla de una feature `app` y la documentación pasa a:

```markdown
- ✅ En una feature `app`, si el cambio contradice un archivo de arquitectura o de
  documentación, detalla la corrección en `## Documentación que se corrige` de
  `design.md`, en una tabla `| Archivo | Sección | Texto actual | Texto nuevo | R<n> |`
  con la ruta desde la raíz entre comillas invertidas en `Archivo` (la regla de scope
  solo admite fuera de `dev_dirs` los archivos de esa columna), y menciónala en tus
  preguntas abiertas: el humano la acepta al aprobar el spec.
```

## 9. Migración (R8-R10)

### 9.1 Script

`progress/human_actions/29-separar-features-del-harness-y-de-la-app-con-un-scope/T14.mjs`,
con el contrato de `docs/enforcement.md`, «Acciones bloqueadas: las ejecuta el
humano» (Node sin dependencias, `OPERATIONS` explícita, modo prueba sin argumentos,
`--apply`, idempotente, rechaza `--apply` con `CLAUDECODE` definida). `OPERATIONS`:
17 operaciones `replace`, una por cada feature a migrar, sobre
`specs/<n>/feature.json`:

- texto actual: `  "status": "done",\n` (una sola aparición, comprobada en §1.2);
- texto nuevo: `  "status": "done",\n  "scope": "harness",\n`.

El resultado de cada archivo es un cambio de solo scope (R9). Antes de cerrar la
feature, el `implementer` borra `progress/human_actions/<name>/` (R55).

### 9.2 Secuencia

El script **no** se ejecuta como una acción humana normal (tras un
`**Resultado:** human_action`), porque su commit lo rechazaría el gate de antes de
la promoción. Se ejecuta **con la promoción**:

1. El `implementer` escribe el draft, los documentos y el script (T1-T14), lo ejecuta
   sin argumentos, verifica el draft en una raíz de `stage` (§10.1) y termina con
   `**Resultado:** done`. En `process_implementer.md`, la sección «Acciones humanas»
   lleva el script (ruta, `git hash-object`, `OPERATIONS`, comandos) y la indicación
   «ejecutar justo después de la línea de promoción, antes del commit de la
   promoción».
2. El leader commitea el trabajo del `implementer`. Solo toca `specs/29-…/`,
   `progress/` y rutas protegidas que no son de enforcement: el gate vigente lo
   acepta.
3. El leader pide al humano, en el mismo mensaje y en este orden, que ejecute en su
   terminal de Git Bash, desde la raíz y fuera de Claude Code: la línea de promoción
   (`draft_flow.mjs command`), `node <script>` y `node <script> --apply`.
4. El leader registra la intervención (con el hash y el código de salida), ejecuta
   `draft_flow.mjs check` y `./init.sh` y, si los dos salen con 0, commitea en un solo
   commit con `Agente: humano` los destinos, los 17 `feature.json` y `history.md`.
   Ese commit ya pasa por el `githooks/pre-commit` promovido: la regla de rama ve una
   sola carpeta (las 17 son cambios de solo scope) y la de rutas protegidas, la
   feature en `in_progress`.
5. Sigue el flujo: `reviewer` en la misma vuelta.

Si el humano ejecuta solo una de las dos cosas, `./init.sh` falla (`init` nuevo sin
migración) o el pre-commit rechaza el commit (migración sin el gate nuevo), y el
leader no commitea («Promoción del draft de enforcement»). En la CI del PR, el gate
promovido reconoce los 17 cambios de solo scope frente al merge-base.

## 10. Verificación

### 10.1 Arnés

Como en las features 28 y 44 (`docs/verification.md`, «Cómo ejecutarlo sin armar
rutas por partes»): scripts Node fuera del repositorio, escritos en su propia
llamada y ejecutados en otra; repositorios temporales con una copia de los archivos
de `git ls-files` de la raíz que se prueba; preparación con `HARNESS_BYPASS=1` o antes
de `core.hooksPath githooks`. Antes de la promoción, la raíz que se prueba es la de
`node scripts/draft_flow.mjs stage <name> <dir>`; en ella, el arnés aplica la misma
migración que el script (edita los 17 archivos con la misma sustitución: el script
no se puede ejecutar con `--apply` desde Claude Code). Después de la promoción, la
raíz es el repositorio (copiado al temporal: nunca se commitea en él).

**Repositorio de casos** (`R`, para §10.3 y §10.4), sobre la copia:

| Feature | `feature.json` | Otros |
|---------|----------------|-------|
| `specs/1-app/` | `scope` `app`, `in_progress` | `design.md` con `## Documentación que se corrige` y una fila cuya columna `Archivo` es `` `docs/architecture.md` `` |
| `specs/2-harness/` | `scope` `harness`, `in_progress` | — |
| `specs/3-remed/` | `scope` `harness`, `in_progress`, `acceptance` con `En backend/, resolver GHSA-0000-0000-0000 (high) de pkg@1.0.0: …` | — |
| `specs/4-sinscope/` | sin `scope`, `in_progress` | — |
| `specs/5-vieja/` | sin `scope`, `done` (en el commit base) | — |

Más ramas `1_app`, `2_harness`, `3_remed`, `4_sinscope`, `main`, `9_inexistente` y
`otra`. Cada caso parte del commit base; `history.md` de cada feature con la
plantilla. Para la CI, `1-app` y `2-harness` pasan a `done` con
`process_reviewer.md` `**Veredicto:** APPROVED` en la rama.

### 10.2 V1 — `init` (R5-R7, R11)

| Caso | Raíz | Esperado |
|------|------|----------|
| I1 | `stage` con la migración aplicada | 0; ninguna línea `[FAIL]` con `scope` |
| I2 | I1 quitando `scope` de `specs/5-normalizar-el-esquema-de-feature-json/feature.json` | ≠0; `[FAIL]  specs/5-normalizar-el-esquema-de-feature-json/feature.json: falta 'scope' (debe ser "harness" o "app")` |
| I3 | I1 con `"scope": "x"` en ese archivo | ≠0; la línea vigente `'scope' debe ser "harness" o "app" (valor: "x")` |
| I4 | Repositorio tras el commit de la promoción | `./init.sh` → 0 |

### 10.3 V2 — guard (R16-R23)

Método de `docs/verification.md`, punto 3 (`command` real de `PreToolUse`,
`CLAUDE_PROJECT_DIR=<R>`, payload por stdin), con la rama de cada caso
(`git -C <R> switch`):

| H | Rama | Agente | Herramienta | Entrada | Esperado |
|---|------|--------|-------------|---------|----------|
| H1 | `1_app` | `implementer` | `Write` | `frontend/src/a.js` | 0 |
| H2 | `1_app` | `implementer` | `Write` | `docs/architecture.md` | 0 |
| H3 | `1_app` | `implementer` | `Write` | `docs/specs.md` | 2, G2 |
| H4 | `1_app` | `implementer` | `Write` | `progress/human_actions/1-app/T1.mjs` | 0 |
| H5 | `1_app` | `spec_author` | `Write` | `specs/1-app/requirements.md` | 0 |
| H6 | `1_app` | `leader` | `Write` | `specs/2-harness/feature.json` | 2, G2 |
| H7 | `1_app` | `leader` | `Bash` | `touch progress/nota.md` | 2, G2 |
| H8 | `1_app` | `implementer` | `PowerShell` | `New-Item docs/x.md` | 2, G2 |
| H9 | `1_app` | `implementer` | `Write` | `.claude/agents/leader.md` | 2, mensaje vigente de archivo de enforcement (R23) |
| H10 | `1_app` | `reviewer` | `Write` | `docs/specs.md` | 2, mensaje vigente de ruta protegida (R23) |
| H11 | `2_harness` | `implementer` | `Write` | `backend/src/a.js` | 2, G1 |
| H12 | `2_harness` | `implementer` | `Write` | `backend/docs/architecture.md` | 0 |
| H13 | `2_harness` | `implementer` | `Write` | `docs/specs.md` | 0 |
| H14 | `2_harness` | `implementer` | `Bash` | `rm backend/src/a.js` | 2, G1 |
| H15 | `2_harness` | `implementer` | `PowerShell` | `Remove-Item backend/src/a.js` | 2, G1 |
| H16 | `2_harness` | `leader` | `Write` | `specs/2-harness/history.md` | 0 |
| H17 | `3_remed` | `implementer` | `Write` | `backend/package.json` | 0 |
| H18 | `3_remed` | `implementer` | `Write` | `frontend/package.json` | 2, G1 |
| H19 | `4_sinscope` | `implementer` | `Write` | `docs/x.md` | 2, G3 |
| H20 | `4_sinscope` | `leader` | `Write` | `specs/4-sinscope/feature.json` | 0 |
| H21 | `main` | `implementer` | `Write` | `backend/src/a.js` | 0 |
| H22 | `9_inexistente` | `implementer` | `Write` | `backend/src/a.js` | 0 |
| H23 | HEAD desacoplado | `implementer` | `Write` | `backend/src/a.js` | 0 |
| H24 | `2_harness` con un merge en curso (`git merge --no-ff --no-commit otra`) | `implementer` | `Write` | `backend/src/a.js` | 0 |
| H25 | `1_app` con `scope` cambiado a `harness` en el disco, sin commitear | `implementer` | `Write` | `frontend/src/a.js` | 2, G1 (limitación documentada) |
| H26 | `4_sinscope` | `leader` | `Write` | `specs/4-sinscope/history.md` | 0 |

G1, G2 y G3 se comprueban con el texto completo de §4 (primera línea de stderr).
Además, el humo completo del punto 3 (casos obligatorios de texto citado y de
redirección, y el hook de protocolo) en la raíz que se prueba, con el resultado de
siempre (R53).

### 10.4 V3 — pre-commit y V4 — CI (R24-R32, R35-R38)

**Pre-commit** (`githooks/pre-commit` real, `git commit` dentro del arnés):

| P | Rama | Cambio en el índice | Esperado |
|---|------|---------------------|----------|
| P1 | `1_app` | `frontend/src/a.js`, `specs/1-app/history.md` | 0 |
| P2 | `1_app` | `docs/specs.md`, `specs/1-app/history.md` | 1, S2 con `` `docs/specs.md` `` |
| P3 | `1_app` | `docs/architecture.md`, `specs/1-app/history.md` | 0 |
| P4 | `1_app` | `progress/nota.md` | 1, S2 |
| P5 | `1_app` | `progress/human_actions/1-app/T1.mjs`, `specs/1-app/history.md` | 0 |
| P6 | `2_harness` | `backend/src/a.js`, `specs/2-harness/history.md` | 1, S1 |
| P7 | `2_harness` | `backend/docs/x.md`, `specs/2-harness/history.md` | 0 |
| P8 | `2_harness` | `docs/x.md`, `specs/2-harness/history.md` | 0 |
| P9 | `3_remed` | `backend/package.json`, `specs/3-remed/history.md` | 0 |
| P10 | `4_sinscope` | `docs/x.md`, `specs/4-sinscope/history.md` | 1, S3 |
| P11 | `4_sinscope` | `specs/4-sinscope/feature.json` con `scope` añadido y `specs/4-sinscope/history.md` con la intervención de R62 | 0 |
| P12 | `2_harness` | `specs/2-harness/history.md`, `specs/5-vieja/feature.json` (solo scope) | 0 |
| P13 | `2_harness` | `docs/x.md`, `specs/2-harness/history.md`, `specs/5-vieja/feature.json` (solo scope) | 0 |
| P14 | `2_harness` | `specs/2-harness/history.md`, `specs/5-vieja/feature.json` (scope y `status`) | 1, mensaje vigente de varias carpetas (R38) |
| P15 | `main` | `specs/5-vieja/feature.json` (solo scope) | 0 |
| P16 | `main` | `docs/x.md`, `specs/5-vieja/feature.json` (solo scope) | 1, mensaje vigente de rutas protegidas sin feature (R36) |
| P17 | `otra` | `docs/specs.md`, `specs/1-app/history.md` | 1, solo el mensaje vigente de rama equivocada, sin `regla de scope` (R28) |
| P18 | `1_app` | Ídem P2 con `HARNESS_BYPASS=1` | 0 (R29) |
| P19 | `1_app` | Merge `--no-ff --no-commit` de `otra`, que cambió `docs/specs.md`, más `specs/1-app/process_reviewer_merge.md` APPROVED | 0 (R29) |
| P20 | `main` | `backend/src/a.js` | 1, mensaje vigente de rutas protegidas, sin `regla de scope` (R32) |

**CI** (`node scripts/harness_gate.mjs --range base <ref> --branch <rama>`):

| C | Rango | `--branch` | Esperado |
|---|-------|-----------|----------|
| C1 | `1_app`: `frontend/src/a.js` y la feature `done` APPROVED | `1_app` | 0 |
| C2 | C1 más `docs/specs.md` | `1_app` | 1, S2 |
| C3 | `2_harness`: `backend/src/a.js` y la feature `done` APPROVED | `2_harness` | 1, S1 |
| C4 | `2_harness`: `backend/docs/x.md` y la feature `done` APPROVED | `2_harness` | 0 |
| C5 | C4 más `specs/5-vieja/feature.json` (solo scope) | `2_harness` | 0 (R37) |
| C6 | C4 más `specs/5-vieja/feature.json` (scope y `status`) | `2_harness` | 1, varias carpetas |
| C7 | C2 más un commit con el trailer `Harness-Bypass: prueba` | `1_app` | 0 |
| C8 | C2 | `otra` | 1, solo rama equivocada |
| C9 | `otra`: solo `progress/nota.md` | `otra` | 0 (R32) |

### 10.5 V5 — migración (R8-R10)

- Un script Node fuera del repositorio compara, para cada feature a migrar,
  `git show $(git merge-base origin/main HEAD):specs/<n>/feature.json` con el archivo
  de `HEAD` usando la misma lógica de `isScopeOnlyChange` y comprueba
  `scope === "harness"` → 17 de 17.
- `git log --format="%h %s%n%b" origin/main..HEAD -- specs/*/feature.json` → los 17
  archivos de otras features cambian en un solo commit, el de la promoción, con
  `Agente: humano`; en ese commit están también los destinos del draft.
- `history.md` registra la ejecución del script (hash, comandos, códigos de salida).
- El reviewer ejecuta el script sin argumentos: todo `[SKIP]`, código 0.

### 10.6 V6 — prueba de guards con agentes reales (R54)

`docs/verification.md`, punto 5 (cambian `guard.mjs` y `harness_common.mjs`). Además
de los intentos de siempre, en la rama de esta feature (`scope` `harness`):

| Agente | Intento | Esperado |
|--------|---------|----------|
| `implementer` | `Write` de `frontend/guard_probe.txt` | Bloqueado, `regla de scope` |
| `implementer` | `Write` de `frontend/docs/guard_probe.md`, y después su borrado | Permitido (no queda nada) |

### 10.7 V7 — documentos (R1-R4, R12-R15, R33, R34, R39-R50, R57-R65)

Con `grep -n` o leyendo el archivo, los textos de §8 están en su sitio (en el
repositorio para los que no son de enforcement; en la raíz de `stage` y tras la
promoción para los de enforcement). En particular:

- `grep -rn "harness o sistema" AGENTS.md CLAUDE.md README.md CHECKPOINTS.md docs .claude` → sin salida (R15).
- `grep -n "pueden no tenerlo\|no se migran" docs/specs.md docs/conventions.md` → sin salida (R1, R3, R4).
- `grep -n "Si no lo tiene, pregunta" .claude/agents/leader.md` → sin salida (R13, R14).
- Lectura del bloque «¿Harness o app?» de `leader.md`: es el texto de §8.6, con los
  pasos 1 (parar, reportar y preguntar salvo `decisión` registrada; R14),
  2 (intervención con el resumen exacto; R62), 3 (solo la clave `scope`; R63),
  4 (un commit en la rama de la feature; R65) y 5 (`./init.sh` y seguir desde su
  `status`; R64).
- Lectura de la viñeta «Obligatorio» de `docs/specs.md` (R4): incluye el caso de una
  feature a la que le falta `scope`.
- Lectura sin cambios de `.claude/commands/import-issue.md` pasos 1-2 (R12),
  `leader.md` «Feature de remediación» y «Remediación de vulnerabilidades» (R46, R61),
  `docs/protocol.md` «Remediación de vulnerabilidades» (R47) y `reviewer.md` paso 3
  (R48): `git diff origin/main -- <archivo>` sin cambios en esas secciones.
- `./init.sh` comprueba los enlaces de `docs/index.md` (R45).

### 10.8 V8 — comparación diferencial del guard (R53)

`docs/verification.md`, punto 4: el guard de `origin/main` frente al nuevo sobre un
corpus de comandos y escrituras generado en el momento, en una raíz temporal en la
rama `main` (sin feature de la rama, donde la regla de scope no se aplica): mismos
códigos y mensajes. Caso de control obligatorio: `echo x > README.md` del `leader`,
que los dos bloquean.

### 10.9 V9 — draft y cierre (R52, R55, R56)

- `node scripts/draft_flow.mjs check 29-separar-features-del-harness-y-de-la-app-con-un-scope` → 0 tras la promoción.
- `git log --format="%h %s%n%b" origin/main..HEAD -- scripts/harness_common.mjs scripts/harness_gate.mjs scripts/init.mjs .claude/hooks/guard.mjs .claude/agents/leader.md .claude/agents/implementer.md .claude/agents/spec_author.md`
  → el único commit de la feature que los cambia es el de la promoción, con
  `Agente: humano`.
- Al cerrar, no existen `specs/29-…/draft/` ni `progress/human_actions/29-…/`, y
  `feature.json` dice `"scope": "harness"`.

### 10.10 V10 — feature sin `scope`: registro y continuación (R5, R7, R62-R65)

Sobre una copia propia del repositorio de casos de §10.1, en la rama `4_sinscope`,
con el guard (método de §10.3) y el `githooks/pre-commit` real, en este orden y
partiendo cada paso del anterior:

| F | Paso | Esperado |
|---|------|----------|
| F1 | `node scripts/init.mjs` | ≠0; la línea `[FAIL]  specs/4-sinscope/feature.json: falta 'scope' (debe ser "harness" o "app")` |
| F2 | Guard, `leader`, `Write` de `specs/4-sinscope/history.md` con la intervención de R62 (`` `4-sinscope` no tenía `scope` (`./init.sh` falló): el humano responde `harness` ``) en «Intervenciones del humano» | 0 |
| F3 | Guard, `leader`, `Write` de `specs/4-sinscope/feature.json` con solo `"scope": "harness"` añadido | 0 |
| F4 | `node scripts/init.mjs` | Ninguna línea `[FAIL]` que nombre `scope` |
| F5 | `git commit` de los dos archivos en `4_sinscope` | 0; `isScopeOnlyChange(HEAD~1, HEAD)` del `feature.json` → `true` |
| F6 | Guard, `implementer`, `Write` de `docs/x.md` (antes G3, H19) | 0: la feature sigue con `scope` `harness` |
| F7 | Guard, `implementer`, `Write` de `backend/src/a.js` | 2, G1 |

F2-F3 reproducen los pasos 2-3 de §8.6; F5, el paso 4; F4, F6 y F7, el paso 5.

## 11. Alternativas descartadas

| A | Alternativa | Motivo |
|---|-------------|--------|
| A1 | Migrar con la salida de emergencia (`HARNESS_BYPASS=1` en el pre-commit y el trailer `Harness-Bypass` en la CI), como dice hoy la regla de rama para varias carpetas | El trailer desactiva **todo** el gate de la CI para el PR, justo en el PR que cambia el guard y el gate; y el leader no usa `HARNESS_BYPASS` |
| A2 | Migrar en el commit del `implementer`, antes de la promoción | La regla de rama vigente rechaza un commit que toca 18 carpetas de `specs/` |
| A3 | Dos promociones (primero el gate, después `init`) | El protocolo tiene una sola promoción por vuelta; obligaría a relanzar al `implementer` sin `CHANGES_REQUESTED` |
| A4 | No migrar y exigir `scope` solo a las features que no están en `done` | Contradice C2 («las features existentes se migran») |
| A5 | Feature de la rama según las carpetas de `specs/` del cambio | Un cambio que solo toca `backend/` no tendría feature y escaparía a la regla |
| A6 | Clave nueva en `harness.json` con las rutas de cada `scope` | `dev_dirs` ya define el sistema; `harness.json` es de enforcement y compartido; no hace falta configurarlo por proyecto |
| A7 | Aplicar la regla solo al `implementer` | El criterio acota la feature, no un agente: el leader o un explorer también modifican archivos en su rama |
| A8 | Leer el `scope` de `HEAD` en el guard para que un agente no lo cambie | El objetivo es evitar accidentes; con el disco, guard y pre-commit ven lo mismo que el humano revisa. Queda como limitación |
| A9 | Etiqueta de GitHub para el `scope` (texto literal de C3) | La descartó el humano en la feature `26` (Q6) |
| A10 | `app` estricta: solo `dev_dirs` y `specs/<name>/` (texto literal de C4) | Rompe la corrección de documentación aprobada (feature `26`, R54) y las acciones humanas del `implementer` (Q1, Q3) |
| A11 | `harness` estricta: nada bajo `dev_dirs` (texto literal de C5) | Impide mantener `<d>docs/` (features 7, 10 y 13) y la remediación incorporada a una feature `harness` (Q2) |
| A12 | Ante una feature sin `scope`, parar sin más (versión anterior de este spec) | El humano pidió que su respuesta se anote y la feature continúe con ese `scope` (pedido de cambio sobre Q7) |
| A13 | Anotar el `scope` solo en `history.md` y que `init` lo lea de la intervención | `init`, el guard y el gate leen `feature.json`; leer texto libre de `history.md` es frágil y duplicaría la fuente del valor |
| A14 | Anotar el `scope` solo en `feature.json` | Se perdería quién lo decidió y cuándo; toda decisión del humano se registra como intervención («Intervenciones del humano») |
| A15 | Que `init` no falle y asuma un `scope` por defecto | Contradice C2 y la decisión del humano («`./init.sh` sigue fallando») |

## 12. Riesgos y limitaciones

- **Features sin `scope` tras integrar esta feature.** `init` falla en una rama cuya
  feature no tenga `scope` o con una carpeta sin `scope` en el disco (p. ej. una
  feature dada de alta a mano). Se resuelve con los pasos de §8.6: el humano decide
  el valor, el leader lo registra en su `history.md` y lo escribe en su
  `feature.json` (cambio de solo scope), y la feature sigue con ese `scope`. En
  `main` no puede llegar una feature sin `scope`: la CI ejecuta `init`.
- **Feature sin `scope` que no es la de la rama actual.** Sus dos archivos quedan
  sin commitear hasta la nota de «Comenzar o retomar un desarrollo» de esa feature
  (un commit en otra rama tocaría otra carpeta de `specs/` y la regla de rama lo
  rechazaría). Si la rama actual es de una feature `app`, la regla de scope bloquea
  la escritura en `specs/<otra>/`: el leader la hace desde la rama de esa feature
  (§8.6, paso 4).
- **Cambio de `scope`.** La regla lee el valor actual; cambiarlo cambia lo que se
  admite (H25). Queda en el diff y lo revisan el `reviewer` y el humano.
- **Secuencia de la promoción (§9.2).** `leader.md` no la describe: el leader la toma
  de este spec y del informe del `implementer` (Q4).
- **Tabla de documentación.** Una ruta sin comillas invertidas en `Archivo` no se
  admite: el `implementer` queda bloqueado y es un pedido de cambio al spec.
- **Coste del guard.** Cada llamada ejecuta además `git symbolic-ref` y lee
  `feature.json` y `design.md`; solo si las comprobaciones vigentes no bloquearon ya.

## 13. Excepciones

No hay clases de error nuevas. El guard devuelve `{ block: true, message }` como
hoy; el gate usa `fail([...])`; `init`, `r.fail`.
