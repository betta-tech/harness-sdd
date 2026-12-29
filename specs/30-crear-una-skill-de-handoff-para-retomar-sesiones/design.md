# Design — 30-crear-una-skill-de-handoff-para-retomar-sesiones

## 1. Estado de partida

- No existe `.claude/skills/`. Las dos skills actuales son archivos de
  `.claude/commands/` (`import-issue.md`, `sync-main.md`).
- `git rev-parse --git-common-dir` da `.git` (relativa) en el repo principal y una ruta
  absoluta en un worktree. Con `--path-format=absolute` da lo mismo en los dos:
  comprobado en el repo principal y en dos worktrees
  (`G:/proyectos/github/harness-sdd/.git` en los tres).
- El guard permite al leader ese comando y un `Write` en la carpeta madre (código 0 en
  ambos con el `guard.mjs` actual): no hay que tocar el guard ni `harness.json`.
- El leader no tiene la herramienta `Skill`. No la necesita: la skill la invoca el
  humano escribiendo `/handoff`.
- El handoff de la feature 13 que cita el issue ya no está en la carpeta madre. La
  plantilla se basa en los dos que hay, de las features 26 y 44.

## 2. Archivos

| Archivo | Cambio | Enforcement | R<n> |
|---------|--------|-------------|------|
| `.claude/skills/handoff/SKILL.md` | nuevo (§3) | **sí**: draft `draft/_claude/skills/handoff/SKILL.md.draft` | R1-R14 |
| `scripts/init.mjs` | una línea en `BASE_FILES` (§4.1) | **sí**: draft `draft/scripts/init.mjs.draft` | R20 |
| `README.md` | sección nueva y árbol (§4.2) | no | R15-R18 |
| `AGENTS.md` | fila en el mapa (§4.3) | no | R18 |
| `docs/index.md` | entrada `/handoff` (§4.4) | no | R19 |

No hay funciones, comandos de script ni excepciones nuevas. No cambian los agentes, los
hooks, `harness.json` ni `.claude/settings.json`.

**Orden.** `docs/index.md` enlaza a la skill, que solo existe tras la promoción: hasta
entonces `./init.sh` da `[FAIL]` por enlace roto en el repositorio. Es esperado. El
`implementer` comprueba `init` en la raíz de `stage` (§6), donde el draft ya está
aplicado, y lo anota en su informe.

## 3. `.claude/skills/handoff/SKILL.md`

Texto completo. `$ARGUMENTS` aparece una sola vez, porque Claude Code lo sustituye en
todo el archivo.

````markdown
---
name: handoff
description: Escribe un resumen corto del estado de una feature, fuera del repositorio, para retomarla en una sesión nueva
argument-hint: <name>
disable-model-invocation: true
---

Escribe el handoff de la feature `$ARGUMENTS` (en adelante, `<name>`). Lo ejecuta el
leader en la sesión principal.

**No modifiques nada dentro del repositorio ni de sus worktrees:** no edites
`history.md` ni `feature.json`, no commitees y no lances agentes. El único archivo que
escribes es el handoff.

1. **Comprueba `<name>`.** Debe tener la forma `<prefijo numérico>-<slug>` (solo
   `[a-z0-9-]`) y debe existir `specs/<name>/feature.json`. Si falta o no es válido, no
   escribas nada: pide al humano el `<name>` y, si la rama actual es la de una feature,
   propónle el suyo.
2. **Calcula la ruta.** Ejecuta
   `git rev-parse --path-format=absolute --git-common-dir`. La salida debe ser una sola
   ruta absoluta terminada en `/.git`; si no, no escribas nada y muéstrasela al humano.
   No uses `..`: desde un worktree apunta a otra carpeta.

   | Parte | Valor | Ejemplo con `C:/trabajo/tienda/.git` |
   |-------|-------|--------------------------------------|
   | Repo principal | la salida sin `/.git` | `C:/trabajo/tienda` |
   | `<repo>` | su último segmento | `tienda` |
   | Carpeta madre | lo anterior a ese segmento | `C:/trabajo` |
   | Handoff | `<carpeta madre>/handoff_<repo>_<name>.md` | `C:/trabajo/handoff_tienda_<name>.md` |

3. **Reúne el estado**, solo con lecturas. Compruébalo en el repositorio, no lo tomes de
   la memoria de la conversación:

   | Dato | Fuente |
   |------|--------|
   | Worktree y rama | `git rev-parse --show-toplevel` y `git branch --show-current`. Si la rama no es la de `node scripts/branch_flow.mjs name <name>`, dilo |
   | Estado | `status` de `specs/<name>/feature.json` |
   | Vuelta | La última nota `vuelta <k>/3 — <veredicto>` de la «Sesión actual» de `specs/<name>/history.md`; si hay un implementer posterior a esa nota, su vuelta. Sin vueltas, `sin vueltas` |
   | Último paso y su commit | Notas de la «Sesión actual» y `git log -5 --format='%h %s'` |
   | Cambios sin commitear | `git status --porcelain` |
   | Próximo paso | «Próximo paso» de la «Sesión actual» y el flujo de `docs/protocol.md` para ese `status` |
   | Draft por promover | `node scripts/draft_flow.mjs check <name>`; si sale con 1, la línea que imprime `node scripts/draft_flow.mjs command <name>` (con un merge en curso, `merge-command <name>`) |
   | Script de acción humana | Los comandos de «Acciones humanas» de `specs/<name>/process_implementer.md`, si su resultado es `human_action` |
   | Decisiones pendientes | Preguntas abiertas de los informes sin respuesta en `history.md`, aprobación del spec, push y PR, y lo que la conversación haya dejado abierto |

   Copia los comandos tal como los da su fuente: no los redactes ni los ejecutes.
4. **Escribe el handoff** con `Write` en la ruta del paso 2 (si ya existe, léelo y
   reemplázalo entero), con esta plantilla:

   ```markdown
   # Handoff — <name>

   > Generado con `/handoff` el <AAAA-MM-DD>. Es un resumen: si difiere del
   > repositorio, vale el repositorio. No sustituye ninguna aprobación del humano.

   - **Rama:** `<rama>`, en el worktree `<ruta absoluta>`
   - **Feature:** `<name>` — `<status>` — <vuelta <k>/3, veredicto | sin vueltas>
   - **Último paso:** <una frase> — commit `<hash>`
   - **Sin commitear:** <rutas; omite esta línea si no hay cambios>
   - **Próximo paso:** <una frase>

   ## Acciones pendientes del humano

   <una viñeta por acción, con su comando en un bloque `bash`, o «Ninguna.»>

   ## Decisiones pendientes

   <una viñeta por decisión, o «Ninguna.»>

   ## Leer primero

   1. `specs/<name>/history.md`, «Sesión actual»
   2. <solo los informes o secciones que hacen falta para el próximo paso>
   ```

   - **Corto:** como orientación, hasta 300 palabras y 40 líneas sin contar los comandos.
   - **Remite, no copies:** lo que ya está en `history.md`, en el spec o en un informe se
     cita por su ruta (y su sección). Solo se explica lo que no está escrito en ningún
     archivo.
   - Sin contraseñas, tokens ni otros secretos.
5. **Responde** con la ruta absoluta del handoff y la frase para retomar:
   «Abre `claude` en `<worktree>` y escribe: Lee `<ruta del handoff>` y retoma desde ahí».
````

Notas:

- **Validación de `<name>` (R3).** Además de avisar de un error de tipeo, impide que el
  parámetro forme una ruta (`../x`) o un comando.
- **Git anterior a 2.31** no conoce `--path-format` y lo imprime como texto: la salida
  tiene dos líneas y se aplica R7.
- **Permisos.** Claude Code puede pedir confirmación para escribir fuera de la carpeta de
  trabajo. Se deja así: es una escritura fuera del repo y el humano está presente.
- **Limitación.** Si hay cambios sin commitear, el hook `Stop` puede pedir al leader que
  los commitee al terminar el turno, y el commit citado deja de ser el último. La línea
  «Sin commitear» lo advierte; volver a invocar la skill lo actualiza.

## 4. Otros textos

### 4.1 `scripts/init.mjs`, `BASE_FILES`

Tras `".claude/commands/sync-main.md",`:

```js
  ".claude/skills/handoff/SKILL.md",
```

### 4.2 `README.md`

Sección nueva entre «Cargar trabajo nuevo» y «Adoptarlo en un proyecto»:

```markdown
## Retomar en una sesión nueva

Cuando una sesión se alarga, conviene seguir en una nueva con un resumen corto del
estado (handoff).

1. **Genera el handoff.** En la sesión actual, escribe `/handoff <name>`, con el nombre de
   la feature (su carpeta en `specs/`). La skill escribe `handoff_<repo>_<name>.md` en la
   carpeta que contiene al repositorio principal, fuera del repositorio; desde cualquier
   worktree queda en el mismo lugar. Si ya existía, lo reemplaza.
2. **Retoma.** Abre `claude` en el worktree que indica el handoff y escribe: «Lee
   `<ruta del handoff>` y retoma desde ahí». La skill te da la frase con la ruta.

El handoff es un resumen: si difiere del repositorio, vale el repositorio
(`specs/<name>/`). No sustituye ninguna aprobación tuya: el leader te la sigue pidiendo.
Puedes borrarlo cuando ya no lo necesites.
```

En el árbol de «Estructura», tras la línea de `commands/`:

```text
│   ├── skills/              # /handoff
```

### 4.3 `AGENTS.md`, «Mapa del repositorio»

Fila nueva tras la de `.claude/commands/`:

```markdown
| `.claude/skills/`            | Skill `/handoff <name>`: resumen del estado, fuera del repo, para retomar en una sesión nueva (la invoca el humano) | Al pasar el trabajo a otra sesión |
```

### 4.4 `docs/index.md`, «Comandos y skills del leader»

Entre `draft_flow.mjs` y `/import-issue`:

```markdown
| `/handoff` | Skill que invoca el humano para escribir, fuera del repositorio, un resumen corto del estado de una feature con el que retomarla en una sesión nueva. | [.claude/skills/handoff/SKILL.md](../.claude/skills/handoff/SKILL.md); [README.md](../README.md), «Retomar en una sesión nueva» |
```

## 5. Alternativas descartadas

| Alternativa | Por qué no |
|-------------|------------|
| Archivo en `.claude/commands/handoff.md`, como las otras dos skills | El criterio 1 pide `.claude/skills/`, que es además el formato que Claude Code recomienda para skills nuevas |
| Script `scripts/handoff.mjs` que calcule la ruta y arme el archivo | La ruta sale de un solo comando de git y el contenido (próximo paso, decisiones) lo tiene que redactar el leader. Sería otro archivo que mantener sin quitarle trabajo |
| Ruta con `..` | Desde un worktree apunta a otra carpeta según dónde esté |
| Guardar el handoff en el repo, ignorado por git | El issue pide que quede fuera, sin configurar `.gitignore` |
| Permitir que el leader la invoque solo (sin `disable-model-invocation`) | El criterio 1 dice que la invoca el humano; además escribe fuera del repo |

## 6. Verificación

`<S>` y `<T>` son rutas literales fuera del repositorio (el guard no resuelve
variables). Preparación:

1. `<T>`: carpeta temporal nueva.
   `node scripts/draft_flow.mjs stage 30-crear-una-skill-de-handoff-para-retomar-sesiones <T>/principal`
   crea `<S>` = `<T>/principal`, un repositorio con la promoción aplicada.
2. `git -C <S> worktree add <T>/otra/wt` crea un worktree en otra carpeta.

**Simulación.** El `implementer` sigue los pasos de `<S>/.claude/skills/handoff/SKILL.md`
al pie de la letra, una vez desde `<S>` y otra desde `<T>/otra/wt`, con esta feature como
`<name>`. El `reviewer` la repite con sus propias carpetas.

**Prueba real.** Un subagente no puede invocar una skill reservada al humano. Tras la
promoción, el leader pide al humano que escriba
`/handoff 30-crear-una-skill-de-handoff-para-retomar-sesiones` (si no aparece, primero
`/reload-skills`) y anota el resultado en `history.md`. El `reviewer` inspecciona el
archivo generado. Si el humano prefiere no hacerla, la evidencia es la simulación.

| V | Comprobación | Resultado esperado | R<n> |
|---|--------------|--------------------|------|
| V1 | `head -6 <S>/.claude/skills/handoff/SKILL.md` | Front matter de §3: `name: handoff`, `argument-hint: <name>`, `disable-model-invocation: true` | R1, R2 |
| V2 | Paso 1 de la skill sin parámetro, con `../x` y con `1-no-existe` | En los tres, ningún archivo nuevo en `<T>` y se pide un `<name>` válido | R3 |
| V3 | `git rev-parse --path-format=absolute --git-common-dir` en `<S>` y en `<T>/otra/wt` | La misma ruta, `<T>/principal/.git` | R4, R6 |
| V4 | Simulación desde `<S>` y después desde `<T>/otra/wt`; `ls <T>` y `ls <T>/otra` | Un solo handoff, `<T>/handoff_principal_30-crear-una-skill-de-handoff-para-retomar-sesiones.md`, reemplazado por la segunda; ninguno en `<T>/otra` | R5, R6 |
| V5 | El comando de V3 en `<T>`, que no es un repositorio; lectura del paso 2 | git falla y la skill ordena no escribir nada y mostrar la salida | R7 |
| V6 | Lectura del handoff de V4 | Todos los datos de R8; `Ninguna.` en las secciones sin contenido | R8, R10 |
| V7 | En `<S>`, con un archivo de draft distinto de su destino: `node scripts/draft_flow.mjs command <name>` y la simulación | El handoff contiene esa línea, idéntica | R9 |
| V8 | En `<S>`, con un archivo sin trackear, la simulación | La línea «Sin commitear» lo nombra | R11 |
| V9 | `wc -l -w` sobre el handoff de V4; lectura del paso 4 | Dentro del límite orientativo (≤ 40 líneas y ≤ 300 palabras sin comandos) y la skill lo declara | R12 |
| V10 | Lectura del handoff de V4 | Cita `specs/<name>/history.md` y los informes por su ruta; ningún párrafo copiado de ellos | R13 |
| V11 | `git -C <S> status --porcelain` y `git -C <S> rev-parse HEAD` antes y después de V4; igual en `<T>/otra/wt` y, en la prueba real, en el repositorio | Sin diferencias | R14 |
| V12 | Lectura de `README.md`, «Retomar en una sesión nueva» | Texto de §4.2 | R15, R16, R17 |
| V13 | `grep -n "skills/" README.md AGENTS.md` | La línea del árbol y la fila del mapa | R18 |
| V14 | `grep -n "/handoff" docs/index.md` | La entrada de §4.4, en «Comandos y skills del leader» | R19 |
| V15 | En `<S>`, renombrar `SKILL.md` y ejecutar `node scripts/init.mjs`; después restaurarlo | `[FAIL]` que nombra `.claude/skills/handoff/SKILL.md`, código 1 | R20 |
| V16 | `node scripts/init.mjs` en `<S>`; tras la promoción, `./init.sh` en el repositorio | Código 0 en ambos | R21 |
