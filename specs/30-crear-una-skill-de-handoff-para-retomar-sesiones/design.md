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
- El leader no tiene la herramienta `Skill`. No la necesita: el humano invoca la skill con
  `/handoff` y, en el handoff automático, el leader lee `SKILL.md` y sigue sus pasos, como
  ya hace con `.claude/commands/sync-main.md`.
- El handoff de la feature 13 que cita el issue ya no está en la carpeta madre. La
  plantilla se basa en los dos que hay, de las features 26 y 44.

**La caché, según la documentación de Claude Code** (`code.claude.com/docs`, páginas
`prompt-caching`, `hooks`, `scheduled-tasks` y `statusline`, consultadas el 2026-12-29;
versión instalada: 2.1.358):

- **Cuánto dura.** Una hora desde la última respuesta con una suscripción de Claude dentro
  del uso incluido; cinco minutos con clave de API, con un proveedor de nube o al pasar a
  créditos de uso. Cada respuesta reinicia el plazo. En la transcripción de la sesión en
  que se redactó este spec, las respuestas usan la de una hora.
- **El leader no se entera.** Ningún evento de hook avisa de que la caché está por vencer,
  y entre turnos el leader no se ejecuta.
- **Sí se lo puede despertar.** Un hook con `asyncRewake: true` corre en segundo plano y,
  si termina con código 2, despierta de inmediato una sesión inactiva y le pasa su stderr.
  Registrado en `Stop`, puede esperar 55 minutos y avisar. No gasta tokens mientras espera.
- **Límites.** Solo funciona con la sesión abierta y la PC encendida. La duración de la
  caché no llega en los datos de `Stop`: hay que leerla de la transcripción
  (`message.usage.cache_creation`), cuyo formato puede cambiar. Si no se reconoce, no se
  avisa (R28).

`asyncRewake` está documentado, pero no se probó en este repositorio: lo comprueba la
prueba real de §6.

## 2. Archivos

| Archivo | Cambio | Enforcement | R<n> |
|---------|--------|-------------|------|
| `.claude/skills/handoff/SKILL.md` | nuevo (§3) | **sí**: draft `draft/_claude/skills/handoff/SKILL.md.draft` | R1-R14 |
| `.claude/hooks/handoff_cache.mjs` | nuevo (§4.6) | **sí**: draft `draft/_claude/hooks/handoff_cache.mjs.draft` | R26, R28-R31 |
| `.claude/agents/leader.md` | sección «Handoff automático» (§4.5) | **sí**: draft `draft/_claude/agents/leader.md.draft` | R22-R25, R27 |
| `.claude/settings.json` | hook y permisos (§4.7) | **sí**: draft `draft/_claude/settings.json.draft` | R32 |
| `scripts/init.mjs` | dos líneas en `BASE_FILES` (§4.1) | **sí**: draft `draft/scripts/init.mjs.draft` | R20, R33 |
| `README.md` | sección nueva y árbol (§4.2) | no | R15-R18, R34 |
| `AGENTS.md` | fila en el mapa (§4.3) | no | R18 |
| `docs/index.md` | entradas `/handoff` y `handoff_cache.mjs` (§4.4) | no | R19, R34 |
| `docs/enforcement.md` | sección del hook de caché (§4.8) | no | R34 |

No cambian los demás agentes, `guard.mjs`, `protocol.mjs` ni `harness.json`.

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

Escribe el handoff de la feature `$ARGUMENTS` (en adelante, `<name>`; en un handoff
automático, la feature de la rama actual). Lo ejecuta el leader en la sesión principal:
cuando el humano invoca `/handoff` o en los casos de `.claude/agents/leader.md`, «Handoff
automático».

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

   > Generado el <AAAA-MM-DD HH:mm>. Es un resumen: si difiere del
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
  trabajo. Con el humano ausente, esa confirmación dejaría el handoff sin escribir: por eso
  §4.7 lo permite de antemano, solo para archivos con ese nombre.
- **Limitación.** Si hay cambios sin commitear, el hook `Stop` puede pedir al leader que
  los commitee al terminar el turno, y el commit citado deja de ser el último. La línea
  «Sin commitear» lo advierte; volver a invocar la skill lo actualiza.

## 4. Otros textos

### 4.1 `scripts/init.mjs`, `BASE_FILES`

Tras `".claude/commands/sync-main.md",`:

```js
  ".claude/skills/handoff/SKILL.md",
```

Tras `".claude/hooks/protocol.mjs",`:

```js
  ".claude/hooks/handoff_cache.mjs",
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

El leader también lo genera sin que se lo pidas, en dos casos:

- **Le dices que vas a estar ausente.** Sigue trabajando y escribe el handoff cuando
  termina el último agente y ya no puede avanzar sin ti. Tu ausencia no autoriza nada.
- **La caché de la sesión está por vencer.** Si pasan 55 minutos sin que escribas, un hook
  despierta al leader para que lo escriba antes de que retomar la sesión salga más caro.
  Avisa una sola vez hasta que vuelvas a escribir. Necesita la sesión abierta, la PC
  encendida y una caché de una hora (la de las suscripciones de Claude; con la de cinco
  minutos no avisa). Para desactivarlo, abre `claude` con `HARNESS_HANDOFF_CACHE_MIN=0`.
```

En el árbol de «Estructura», tras la línea de `commands/` y tras la de
`hooks/protocol.mjs`, respectivamente:

```text
│   ├── skills/              # /handoff
│   ├── hooks/handoff_cache.mjs # Hook de caché: despierta al leader para el handoff
```

### 4.3 `AGENTS.md`, «Mapa del repositorio»

Fila nueva tras la de `.claude/commands/`:

```markdown
| `.claude/skills/`            | Skill `/handoff <name>`: resumen del estado, fuera del repo, para retomar en una sesión nueva (la invoca el humano; el leader, en los casos de «Handoff automático») | Al pasar el trabajo a otra sesión |
```

### 4.4 `docs/index.md`, «Comandos y skills del leader»

Entre `draft_flow.mjs` y `/import-issue`:

```markdown
| `/handoff` | Skill que escribe, fuera del repositorio, un resumen corto del estado de una feature con el que retomarla en una sesión nueva. La invoca el humano; el leader la ejecuta solo en los casos de «Handoff automático». | [.claude/skills/handoff/SKILL.md](../.claude/skills/handoff/SKILL.md); [README.md](../README.md), «Retomar en una sesión nueva»; [.claude/agents/leader.md](../.claude/agents/leader.md), «Handoff automático» |
```

En la tabla que contiene `protocol.mjs`, entre `guard.mjs` y `Harness-Bypass`:

```markdown
| `handoff_cache.mjs` | Hook que despierta al leader para que escriba el handoff cuando la caché de la sesión está por vencer. No bloquea nada. | [docs/enforcement.md](enforcement.md), «Hook de caché `handoff_cache.mjs`» |
```

### 4.5 `.claude/agents/leader.md`

Sección nueva entre «Lanzar agentes e informes» y «Vueltas implementer ↔ reviewer»:

```markdown
## Handoff automático

El humano genera el handoff con `/handoff <name>`. Tú lo haces sin que te lo pida solo en
los dos casos de esta sección: lee `.claude/skills/handoff/SKILL.md` y sigue sus pasos con
la feature de la rama actual como `<name>`. Si la rama no es de una feature, no hay
handoff. Si no puedes escribirlo, dilo y no insistas.

- **La caché está por vencer.** Recibes un aviso que empieza por `[harness] Handoff:`. Haz
  el handoff y termina el turno: no lances agentes ni sigas con el flujo. Si ya hiciste
  uno en esta sesión y nada cambió desde entonces, no lo reescribas: indica su ruta. Si
  el aviso te llega en medio de otro trabajo, ignóralo.
- **El humano va a estar ausente.** Cuando lo diga, regístralo como `aclaración`
  («Intervenciones del humano») y sigue el flujo con normalidad. Haz el handoff cuando
  termine el último agente: después de su commit («Tras cada agente»), cuando no puedas
  seguir sin una decisión o una acción del humano. Si no hay ningún agente en curso ni por
  lanzar, hazlo en ese mismo turno. Tu mensaje final incluye lo que necesitas de él y la
  ruta del handoff.

La ausencia no autoriza nada: siguen haciendo falta la aprobación del spec, la promoción
del draft y la confirmación del push y del PR. Termina con el siguiente mensaje del humano.
```

### 4.6 `.claude/hooks/handoff_cache.mjs`

Mismo arranque que `protocol.mjs` (módulos `node:*` estáticos, import dinámico después de
comprobar Node.js >= 26), pero ante un fallo sale con 1. Elige por `hook_event_name`;
cualquier otro evento sale con 0. No escribe nada en stdout, que en `UserPromptSubmit`
pasaría al contexto.

**Estado:** `<git dir>/harness/handoff_cache.json`, con `<git dir>` =
`git rev-parse --absolute-git-dir`, junto al registro de agentes en curso (`git status` no
lo lista): `{ "version": 1, "session_id", "turno", "avisado" }`. Se escribe en un temporal
y se renombra.

**`UserPromptSubmit`:** guarda `turno: null` y `avisado: false` y sale con 0. Si `prompt`
contiene `[harness] Handoff:`, no toca el estado: así el propio aviso no cuenta como un
mensaje del humano.

**`Stop`,** en este orden:

1. Calcula la espera: `HARNESS_HANDOFF_CACHE_MIN` si es un entero de 1 a 59; 55 si falta o
   no es válida; con `0`, sale con 0.
2. Sale con 0 si la rama no es de una feature (`onFeatureBranch` de `protocol.mjs`), si
   `background_tasks` tiene una entrada con `type: "subagent"`, si el estado es de esta
   sesión y tiene `avisado: true`, o si `cacheTtl(transcript_path)` no es `"1h"`.
3. Guarda un `turno` nuevo (`crypto.randomUUID()`) con `avisado: false`.
4. Relee el estado cada 15 segundos. Si `turno` ya no es el suyo, sale con 0 (R29).
5. Al cumplirse la espera, si pasaron 60 minutos o más desde el inicio, sale con 0: la PC
   estuvo suspendida y la caché ya venció. Si no, guarda `avisado: true`, escribe el aviso
   en stderr y sale con 2.

Aviso, en una línea:

```text
[harness] Handoff: la caché de la sesión está por vencer y el humano no respondió. Haz el handoff de <name> (.claude/agents/leader.md, «Handoff automático») y termina el turno.
```

| Función exportada | Resultado |
|-------------------|-----------|
| `waitMinutes(env)` | Minutos de espera, o `0` si está desactivado |
| `cacheTtl(file)` | `"1h"`, `"5m"` o `null`. Lee el último MiB de la transcripción y busca, desde el final, la última línea `type: "assistant"` con `isSidechain` distinto de `true` y `message.usage.cache_creation` con `ephemeral_1h_input_tokens` (`"1h"`) o `ephemeral_5m_input_tokens` (`"5m"`) mayor que 0. Sin ninguna, o si no se puede leer, `null` |
| `readState(file)` / `writeState(file, state)` | El estado; `null` si no existe o no es válido |

**Limitaciones.**

- Hay un solo estado por worktree: con dos sesiones en el mismo, solo avisa la última que
  terminó un turno o recibió un mensaje.
- Si se cierra la sesión, el proceso puede seguir hasta 55 minutos; termina sin efecto.
- El aviso genera un turno: relee la conversación desde la caché y la renueva una hora. No
  se repite hasta que el humano escriba.

### 4.7 `.claude/settings.json`

Clave nueva en `hooks`:

```json
"UserPromptSubmit": [
  {
    "hooks": [
      {
        "type": "command",
        "command": "node \"${CLAUDE_PROJECT_DIR}/.claude/hooks/handoff_cache.mjs\" || exit 1",
        "description": "Handoff: anota que el humano escribió y cancela la espera del aviso de caché por vencer."
      }
    ]
  }
]
```

Tercera entrada en la lista `hooks` de `Stop`, tras la de `protocol.mjs`:

```json
{
  "type": "command",
  "command": "node \"${CLAUDE_PROJECT_DIR}/.claude/hooks/handoff_cache.mjs\"",
  "asyncRewake": true,
  "timeout": 3600,
  "description": "Handoff: espera en segundo plano y despierta al leader si la caché de la sesión está por vencer."
}
```

`|| exit 1` evita que un código 2 inesperado bloquee el mensaje del humano (R30).

Al final de `permissions.allow`:

```json
"Read(//**/handoff_*_*.md)",
"Edit(//**/handoff_*_*.md)",
"Bash(node scripts/branch_flow.mjs name *)",
"Bash(node scripts/draft_flow.mjs check *)",
"Bash(node scripts/draft_flow.mjs command *)",
"Bash(node scripts/draft_flow.mjs merge-command *)"
```

`Edit(...)` cubre también `Write`, y `//**/` vale para cualquier unidad y carpeta madre: la
ruta cambia en cada máquina. El guard sigue aplicándose. Los cuatro comandos solo leen.

### 4.8 `docs/enforcement.md`

Sección `### Hook de caché `handoff_cache.mjs`` antes de «Capa 3 — chequeo en git»: para qué
sirve (no impone nada ni es una capa del bloqueo), los dos eventos, el estado, los casos en
que no avisa (R28), `HARNESS_HANDOFF_CACHE_MIN`, las limitaciones de §4.6 y que
`UserPromptSubmit` es un evento nuevo: tras la promoción hace falta abrir otra sesión.

## 5. Alternativas descartadas

| Alternativa | Por qué no |
|-------------|------------|
| Archivo en `.claude/commands/handoff.md`, como las otras dos skills | El criterio 1 pide `.claude/skills/`, que es además el formato que Claude Code recomienda para skills nuevas |
| Script `scripts/handoff.mjs` que calcule la ruta y arme el archivo | La ruta sale de un solo comando de git y el contenido (próximo paso, decisiones) lo tiene que redactar el leader. Sería otro archivo que mantener sin quitarle trabajo |
| Ruta con `..` | Desde un worktree apunta a otra carpeta según dónde esté |
| Guardar el handoff en el repo, ignorado por git | El issue pide que quede fuera, sin configurar `.gitignore` |
| Quitar `disable-model-invocation` y dar al leader la herramienta `Skill` | Le abriría todas las skills, no solo esta, y cualquier explorer podría cargarla. Leer `SKILL.md` da el mismo resultado |
| Que el leader programe un recordatorio al final de cada turno (`CronCreate`, `ScheduleWakeup`) | No tiene esas herramientas, gastaría tokens en cada turno y dependería de que se acuerde |
| Hook `Notification` (`idle_prompt`) | Se dispara a los 60 segundos de inactividad, no cerca del vencimiento |
| Leer el vencimiento exacto (`prompt_cache.expires_at`) desde una línea de estado | Es el único dato exacto, pero la línea de estado solo muestra texto, no despierta al leader, y reemplazaría la del humano |
| Avisar también con la caché de cinco minutos | Habría un turno extra en cada pausa de cuatro minutos del humano |
| Fijar `promptCacheTtl: "1h"` en `settings.json` | Cambia el costo de quien usa clave de API: no lo decide el harness |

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

**Prueba real del aviso.** También tras la promoción y necesaria para aprobar R26: solo una
sesión real muestra que `asyncRewake` despierta al leader. El leader pide al humano que, en
Git Bash y desde la raíz del worktree, abra otra sesión con
`HARNESS_HANDOFF_CACHE_MIN=1 claude`, escriba «Responde solo: listo» y no toque nada durante
tres minutos. Debe aparecer un solo handoff y ningún segundo aviso. El leader anota el
resultado en `history.md`. Si no despierta, la feature no se cierra: se consulta al humano.

**Humo del hook.** En `<S>`, tras `git -C <S> switch -c <rama>` con la rama de esta feature,
se ejecuta el hook con un payload JSON por stdin, `CLAUDE_PROJECT_DIR=<S>`,
`HARNESS_HANDOFF_CACHE_MIN=1` y una transcripción de prueba en `<T>`.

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
| V17 | Lectura de «Handoff automático» en `<S>/.claude/agents/leader.md` | Texto de §4.5: los dos casos y ninguno más, el registro de la ausencia, el momento del handoff y que la ausencia no autoriza nada | R22, R23, R24, R25, R27 |
| V18 | Humo: `Stop` con una transcripción de caché de una hora y sin tocar nada durante un minuto | Código 2 y stderr igual al aviso de §4.6, con el nombre de la feature | R26, R31 |
| V19 | Humo: `Stop` en cada caso de R28: caché de cinco minutos, transcripción ilegible, `background_tasks` con un `subagent`, rama `otra`, y un segundo `Stop` tras V18 sin mensaje del humano | Código 0 sin esperar y stderr vacío en todos. Tras un `UserPromptSubmit`, `Stop` vuelve a esperar | R28 |
| V20 | Lectura del paso 5 del hook | A los 60 minutos o más, sale con 0 | R28 |
| V21 | Humo: `Stop` en espera y, a los 5 segundos, otro `Stop`; repetido con un `UserPromptSubmit` | El primer proceso sale con 0 en 20 segundos o menos | R29 |
| V22 | Humo: stdin que no es JSON, estado dañado y `CLAUDE_PROJECT_DIR` fuera de un repositorio, con los dos `command` de §4.7 | Ningún código 2 y stdout vacío | R30 |
| V23 | Humo: `Stop` con `HARNESS_HANDOFF_CACHE_MIN=0`; `waitMinutes` con `abc`, `60` y sin la variable | Código 0 sin esperar; 55 en los tres | R31 |
| V24 | `git diff --no-index -- .claude/settings.json <ruta de draft>` | Solo se añade lo de §4.7 | R32 |
| V25 | V15 con `.claude/hooks/handoff_cache.mjs` | `[FAIL]` que lo nombra, código 1 | R33 |
| V26 | Lectura de `README.md`, `docs/enforcement.md` y `docs/index.md` | Textos de §4.2, §4.4 y §4.8 | R34 |
| V27 | Prueba real del aviso | Un handoff nuevo sin pedir confirmación y un solo aviso | R26, R27, R28, R32 |
