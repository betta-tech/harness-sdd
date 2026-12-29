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

**La caché y el fin de turno, según la documentación de Claude Code**
(`code.claude.com/docs`, páginas `prompt-caching`, `hooks` y `settings`, consultadas el
2026-12-29):

- La caché de la conversación principal dura una hora desde la última respuesta con una
  suscripción de Claude dentro del uso incluido, y cinco minutos con clave de API, con un
  proveedor de nube o al pasar a créditos de uso.
- El hook `Stop` corre cada vez que el leader termina un turno. Recibe el texto de su
  último mensaje (`last_assistant_message`) y las tareas en segundo plano
  (`background_tasks`). Los hooks de un mismo evento corren en paralelo.

**Decisión.** Un hook `Stop` escribe el handoff al final de cada turno, sin usar el modelo
(§4.6). Así el archivo ya existe cuando la caché vence, y no hace falta despertar al leader
a los 55 minutos, como pedía la versión anterior de este spec. El análisis de costo está
en §7.

## 2. Archivos

| Archivo | Cambio | Enforcement | R<n> |
|---------|--------|-------------|------|
| `.claude/skills/handoff/SKILL.md` | nuevo (§3) | **sí**: draft `draft/_claude/skills/handoff/SKILL.md.draft` | R1-R14 |
| `.claude/hooks/handoff.mjs` | nuevo (§4.6) | **sí**: draft `draft/_claude/hooks/handoff.mjs.draft` | R14, R35-R41 |
| `.claude/agents/leader.md` | sección «Handoff automático» (§4.5) | **sí**: draft `draft/_claude/agents/leader.md.draft` | R22-R25, R42 |
| `.claude/settings.json` | hook y permisos (§4.7) | **sí**: draft `draft/_claude/settings.json.draft` | R32 |
| `scripts/init.mjs` | dos líneas en `BASE_FILES` (§4.1) | **sí**: draft `draft/scripts/init.mjs.draft` | R20, R33 |
| `README.md` | sección nueva y árbol (§4.2) | no | R15-R18, R34 |
| `AGENTS.md` | fila en el mapa (§4.3) | no | R18 |
| `docs/index.md` | entradas `/handoff` y `handoff.mjs` (§4.4) | no | R19, R34 |
| `docs/enforcement.md` | sección del hook de handoff (§4.8) | no | R34 |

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
cuando el humano invoca `/handoff` o en el caso de `.claude/agents/leader.md`, «Handoff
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
   | Último paso y su commit | Notas de la «Sesión actual» y `git log -5 --format='%h %s'`. Cita siempre el hash del último commit de la rama: por él sabe el hook que este handoff sigue al día y no lo reemplaza |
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
  los commitee al terminar el turno, y el commit citado deja de ser el último. Entonces el
  hook de handoff reemplaza el archivo por el suyo (R38), que cita el commit nuevo.

## 4. Otros textos

### 4.1 `scripts/init.mjs`, `BASE_FILES`

Tras `".claude/commands/sync-main.md",`:

```js
  ".claude/skills/handoff/SKILL.md",
```

Tras `".claude/hooks/protocol.mjs",`:

```js
  ".claude/hooks/handoff.mjs",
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

**Si no lo pediste, también tienes uno.** Al final de cada turno en la rama de una
feature, un hook escribe ese mismo archivo, sin gastar tokens: el estado del repositorio y
el último mensaje del leader. Sirve si cerraste la sesión sin avisar o si la caché venció.
El de `/handoff` lo redacta el leader: es más corto y reúne las decisiones pendientes. El
hook no lo reemplaza hasta que haya un commit nuevo.

- **Vas a estar ausente:** díselo al leader. Sigue trabajando y redacta el handoff cuando
  termina el último agente y ya no puede avanzar sin ti. Tu ausencia no autoriza nada.
- **Límites del hook:** si interrumpes un turno o termina por un error de la API, queda el
  handoff del turno anterior. Con dos sesiones en la misma feature, queda el de la última
  que terminó un turno.
- **Para desactivar el hook,** abre `claude` con `HARNESS_HANDOFF_AUTO=0`.
```

En el árbol de «Estructura», tras la línea de `commands/` y tras la de
`hooks/protocol.mjs`, respectivamente:

```text
│   ├── skills/              # /handoff
│   ├── hooks/handoff.mjs    # Hook de handoff: lo escribe al final de cada turno, sin usar el modelo
```

### 4.3 `AGENTS.md`, «Mapa del repositorio»

Fila nueva tras la de `.claude/commands/`:

```markdown
| `.claude/skills/`            | Skill `/handoff <name>`: resumen del estado, fuera del repo, para retomar en una sesión nueva (la invoca el humano; el leader, solo en el caso de «Handoff automático») | Al pasar el trabajo a otra sesión |
```

### 4.4 `docs/index.md`, «Comandos y skills del leader»

Entre `draft_flow.mjs` y `/import-issue`:

```markdown
| `/handoff` | Skill que escribe, fuera del repositorio, un resumen corto del estado de una feature con el que retomarla en una sesión nueva. La invoca el humano; el leader la ejecuta por su cuenta solo en el caso de «Handoff automático». | [.claude/skills/handoff/SKILL.md](../.claude/skills/handoff/SKILL.md); [README.md](../README.md), «Retomar en una sesión nueva»; [.claude/agents/leader.md](../.claude/agents/leader.md), «Handoff automático» |
```

En la tabla que contiene `protocol.mjs`, entre `guard.mjs` y `Harness-Bypass`:

```markdown
| `handoff.mjs` | Hook que escribe el handoff de la feature al final de cada turno del leader, sin usar el modelo. No bloquea nada. | [docs/enforcement.md](enforcement.md), «Hook de handoff `handoff.mjs`» |
```

### 4.5 `.claude/agents/leader.md`

Sección nueva entre «Lanzar agentes e informes» y «Vueltas implementer ↔ reviewer»:

```markdown
## Handoff automático

Al final de cada turno, un hook copia tu mensaje final en el handoff de la feature, junto
con el estado del repositorio (`docs/enforcement.md`, «Hook de handoff `handoff.mjs`»). No
lo escribas tú en cada turno. Si necesitas algo del humano, nómbralo en ese mensaje, con su
comando si lo tiene.

El humano pide un handoff redactado por ti con `/handoff <name>`. Tú lo haces sin que te lo
pida en un único caso: **el humano dice que va a estar ausente.**

- Regístralo como `aclaración` («Intervenciones del humano») y sigue el flujo con
  normalidad.
- Haz el handoff cuando termine el último agente: después de su commit («Tras cada
  agente»), cuando no puedas seguir sin una decisión o una acción del humano. Si no hay
  ningún agente en curso ni por lanzar, hazlo en ese mismo turno.
- Lee `.claude/skills/handoff/SKILL.md` y sigue sus pasos con la feature de la rama actual
  como `<name>`. Si la rama no es de una feature, no hay handoff. Si no puedes escribirlo,
  dilo y no insistas.
- Tu mensaje final incluye lo que necesitas de él y la ruta del handoff.

La ausencia no autoriza nada: siguen haciendo falta la aprobación del spec, la promoción
del draft y la confirmación del push y del PR. Termina con el siguiente mensaje del humano.
```

### 4.6 `.claude/hooks/handoff.mjs`

Mismo arranque que `protocol.mjs` (módulos `node:*` estáticos, import dinámico después de
comprobar Node.js >= 26), pero ante cualquier fallo escribe una línea
`[harness] Handoff: …` en stderr y sale con 1. Nunca escribe en stdout ni sale con 2. Lee
git con `--no-optional-locks`, para no tocar el índice.

En `Stop`, en este orden (cualquier otro evento sale con 0):

1. Con `HARNESS_HANDOFF_AUTO=0`, sale con 0.
2. Si la rama no es de una feature (`onFeatureBranch` de `protocol.mjs`), sale con 0.
3. Calcula la ruta como el paso 2 de la skill. Si la salida de git no sirve, sale con 1.
4. Si el archivo existe, no tiene la marca `Lo escribió el hook` y cita
   ``commit `<hash>` `` con el hash de `HEAD`, lo deja como está y sale con 0 (R38).
5. Escribe el archivo entero con la plantilla y sale con 0.

```markdown
# Handoff — <name>

> Lo escribió el hook al final de un turno, el <AAAA-MM-DD HH:mm>. Es un resumen: si
> difiere del repositorio, vale el repositorio. No sustituye ninguna aprobación del humano.

- **Rama:** `<rama>`, en el worktree `<ruta absoluta>`
- **Feature:** `<name>` — `<status>` — <vuelta <k>/3, veredicto | sin vueltas>
- **Último commit:** `<hash>` <asunto>
- **Sin commitear:** <rutas; se omite si no hay cambios>
- **En curso:** <agent_type y description de cada subagente; se omite si no hay>
- **Próximo paso:** <texto de «Próximo paso» de la «Sesión actual»>

## Promoción pendiente

<línea de promoción en un bloque `bash`; la sección se omite si no hay>

## Leer primero

1. `specs/<name>/history.md`, «Sesión actual»
2. <cada `specs/<name>/process_*.md` que existe>

## Último mensaje del leader

<last_assistant_message>
```

| Dato | Fuente |
|------|--------|
| Vuelta | Última nota `vuelta <k>/3 — <veredicto>` de la «Sesión actual» |
| Subagentes en curso | Entradas de `background_tasks` con `type: "subagent"` |
| Línea de promoción | `node scripts/draft_flow.mjs command <name>` o, con un merge en curso, `merge-command <name>`. Solo si sale con 0 y su salida no empieza por `[OK]` |
| Último mensaje | Entero hasta 5000 caracteres; si es más largo, `[…]` y los últimos 5000, porque la pregunta al humano suele ir al final. El más largo medido tiene 4035 |

Un dato que falta (p. ej. `history.md` sin «Próximo paso») se escribe como `sin dato`: no
impide escribir los demás.

**Prototipo.** Una versión mínima, ejecutada fuera del repositorio con los dos últimos
mensajes reales de la sesión de esta feature, tardó entre 0,5 y 0,9 segundos y dio archivos
de 149 y 335 palabras. No probó el hook dentro de Claude Code: lo hace V27.

**Limitaciones.**

- El último mensaje del leader puede superar el límite orientativo de la skill (R12).
- Si el turno se interrumpe o termina por un error de la API, `Stop` no corre y queda el
  handoff del turno anterior.
- Con dos sesiones en la misma feature, queda el de la última que terminó un turno.
- Queda un archivo por feature en la carpeta madre. El humano los borra cuando quiera.

### 4.7 `.claude/settings.json`

Tercera entrada en la lista `hooks` de `Stop`, tras la de `protocol.mjs`:

```json
{
  "type": "command",
  "command": "node \"${CLAUDE_PROJECT_DIR}/.claude/hooks/handoff.mjs\"",
  "timeout": 30,
  "description": "Handoff: escribe fuera del repositorio el estado de la feature y el último mensaje del leader, sin usar el modelo."
}
```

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
ruta cambia en cada máquina. El guard sigue aplicándose. Los cuatro comandos solo leen. Los
permisos son para la skill (con el humano ausente, una confirmación dejaría el handoff sin
escribir); el hook no los necesita.

### 4.8 `docs/enforcement.md`

Sección `### Hook de handoff `handoff.mjs`` antes de «Capa 3 — chequeo en git»: para qué
sirve (no impone nada ni es una capa del bloqueo), cuándo escribe y cuándo no (R38, R39,
R41), qué contiene, sus códigos de salida y las limitaciones de §4.6.

## 5. Alternativas descartadas

Las formas de hacer el handoff sin que el humano lo pida se comparan en §7.

| Alternativa | Por qué no |
|-------------|------------|
| Archivo en `.claude/commands/handoff.md`, como las otras dos skills | El criterio 1 pide `.claude/skills/`, que es además el formato que Claude Code recomienda para skills nuevas |
| Que la skill solo complete el archivo del hook | El que hay en disco es del final del turno anterior: el leader tendría que comprobar el estado de todos modos |
| Dos archivos, uno del hook y otro de la skill | El criterio 2 fija un solo nombre, y al retomar habría que elegir |
| Ruta con `..` | Desde un worktree apunta a otra carpeta según dónde esté |
| Guardar el handoff en el repo, ignorado por git | El issue pide que quede fuera, sin configurar `.gitignore` |
| Quitar `disable-model-invocation` y dar al leader la herramienta `Skill` | Le abriría todas las skills, no solo esta, y cualquier explorer podría cargarla. Leer `SKILL.md` da el mismo resultado |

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

**Prueba real de la skill.** Un subagente no puede invocar una skill reservada al humano.
Tras la promoción, el leader pide al humano que escriba
`/handoff 30-crear-una-skill-de-handoff-para-retomar-sesiones` (si no aparece, primero
`/reload-skills`) y anota el resultado en `history.md`. El `reviewer` inspecciona el
archivo generado. Si el humano prefiere no hacerla, la evidencia es la simulación.

**Prueba real del hook.** No necesita al humano. Tras la promoción, y antes de la prueba de
la skill, el leader termina un turno; en el siguiente comprueba que existe el handoff con la
hora de ese final de turno y lo anota en `history.md`. Claude Code recarga los hooks de
`settings.json` sin reiniciar; si aun así no aparece, se repite en otra sesión.

**Humo del hook.** En `<S>`, tras `git -C <S> switch -c <rama>` con la rama de esta feature,
se ejecuta el hook con `CLAUDE_PROJECT_DIR=<S>` y, por stdin, un JSON con
`hook_event_name: "Stop"`, `last_assistant_message` y `background_tasks`.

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
| V11 | `git -C <S> status --porcelain` y `git -C <S> rev-parse HEAD` antes y después de V4 y de V18; igual en `<T>/otra/wt` y, en las pruebas reales, en el repositorio | Sin diferencias | R14 |
| V12 | Lectura de `README.md`, «Retomar en una sesión nueva» | Texto de §4.2 | R15, R16, R17 |
| V13 | `grep -n "skills/" README.md AGENTS.md` | La línea del árbol y la fila del mapa | R18 |
| V14 | `grep -n "/handoff" docs/index.md` | La entrada de §4.4, en «Comandos y skills del leader» | R19 |
| V15 | En `<S>`, renombrar `SKILL.md` y ejecutar `node scripts/init.mjs`; después restaurarlo | `[FAIL]` que nombra `.claude/skills/handoff/SKILL.md`, código 1 | R20 |
| V16 | `node scripts/init.mjs` en `<S>`; tras la promoción, `./init.sh` en el repositorio | Código 0 en ambos | R21 |
| V17 | Lectura de «Handoff automático» en `<S>/.claude/agents/leader.md` | Texto de §4.5: la ausencia como único caso, su registro, el momento del handoff, que no autoriza nada y que el mensaje final queda en el handoff | R22, R23, R24, R25, R42 |
| V18 | Humo: `Stop` sin handoff previo, con un subagente en `background_tasks`, un archivo sin trackear y el draft de V7 | Código 0 y stdout vacío; en la ruta de V4, un archivo con la marca del hook y todos los datos de R36, con la línea de promoción idéntica a la de `command` | R35, R36, R37 |
| V19 | Humo: V18 con un mensaje de 6000 caracteres y con otro de 4000 | `[…]` y los últimos 5000; el segundo, entero | R36 |
| V20 | Humo: `Stop` tras la simulación de V4 (`git hash-object` del handoff antes y después); repetido tras un commit nuevo en `<S>` | Igual la primera vez; la segunda, reemplazado por el del hook | R38 |
| V21 | Humo: `Stop` en la rama `otra`; con `CLAUDE_PROJECT_DIR=<T>`; lectura del paso 3 del hook | Ningún archivo nuevo en `<T>`; con una ruta que no sirve, el hook sale con 1 antes de escribir | R39 |
| V22 | Humo: stdin que no es JSON; `Stop` con un directorio en la ruta del handoff | Código 1, stdout vacío y la causa en stderr | R40 |
| V23 | Humo: `Stop` con `HARNESS_HANDOFF_AUTO=0` | Código 0 y ningún archivo | R41 |
| V24 | `git diff --no-index -- .claude/settings.json <ruta de draft>` | Solo se añade lo de §4.7 | R32 |
| V25 | V15 con `.claude/hooks/handoff.mjs` | `[FAIL]` que lo nombra, código 1 | R33 |
| V26 | Lectura de `README.md`, `docs/enforcement.md` y `docs/index.md` | Textos de §4.2, §4.4 y §4.8 | R34 |
| V27 | Prueba real del hook | Un handoff con la hora del final del turno y el último mensaje del leader | R32, R35 |

## 7. ¿Es caro generar un handoff en cada devolución del control?

**Si lo redacta el leader, sí en proporción a su propio gasto y sobre todo en contexto; si
lo escribe un hook, no gasta tokens.** Por eso el spec usa el hook en cada turno y deja al
leader solo `/handoff` y la ausencia.

### 7.1 Lo medido

**Fuente.** Los transcripts de Claude Code de este proyecto en la PC del humano, del 5 al
29 de diciembre de 2026: 43 sesiones del leader, 41 con turnos registrados. Cada respuesta
se cuenta una vez aunque aparezca en varias sesiones. Los precios son los de lista de la API
para Sonnet 5.5 y 5.6, los modelos de casi todas las respuestas del leader
(`platform.claude.com/docs/en/about-claude/pricing`, 2026-12-29), en dólares por millón de
tokens: lectura de caché 0,10; escritura de caché de una hora 4; salida 10.

| Medida | Mediana | Percentil 90 | Máximo |
|--------|---------|--------------|--------|
| Turnos por sesión | 11 | 28 | 66 |
| Turnos por sesión que esperan al humano (los demás esperan a un subagente) | 6 | 16 | 35 |
| Contexto al terminar un turno que espera al humano (tokens) | 82 000 | 158 000 | 229 000 |
| Costo del leader por sesión (USD) | 0,89 | 2,69 | 7,10 |
| Duración de un turno (segundos) | 27 | 711 | 13 486 |

- **Total de las 43 sesiones:** 57 USD el leader y 353 USD los subagentes.
- **Pausas.** De 279 pausas hasta un mensaje del humano, 25 (9 %) duraron 55 minutos o más.
- **Handoffs reales.** El leader escribió 9 a mano. La llamada que lo escribe gastó entre
  520 y 1884 tokens de salida, con una mediana de 1061 (en tres casos incluye otras
  ediciones).
- **Un turno dedicado solo al handoff** (feature 26): 2 llamadas al modelo, 136 595 tokens
  leídos de la caché, 1150 escritos en ella, 1195 de salida, 10,5 segundos y 0,03 USD. Lo
  redactó de memoria, sin comprobar el repositorio como pide la skill.

### 7.2 Lo estimado: un handoff redactado por el leader

Al final de un turno, con el contexto mediano de 82 000 tokens:

| | Primero de la sesión | Los siguientes |
|---|---|---|
| Llamadas al modelo | 3 (leer la skill, reunir el estado, escribir) | 2 |
| Lectura de caché (tokens) | 255 000 | 168 000 |
| Escritura de caché = lo que crece el contexto (tokens) | 7500 | 4700 |
| Salida (tokens) | 1500 | 1400 |
| Costo (USD) | 0,07 | 0,05 |
| Tiempo añadido al turno (segundos) | 12 | 9 |

**Supuestos.** `SKILL.md` ocupa 2700 tokens y el estado 3200 (`history.md` mediano más la
salida de git), a 2,07 caracteres por token, la mediana medida. El tiempo sale de la
latencia mediana medida: 2,1 segundos una llamada corta y 6,8 una de 800 a 1500 tokens de
salida.

### 7.3 Comparación

Cada opción se simuló sobre las 41 sesiones con turnos, con su contexto y sus pausas reales.
Incluye releer en las llamadas siguientes lo que cada handoff añade al contexto. El
porcentaje es sobre el gasto del leader; entre paréntesis, sobre el total con subagentes.

| Opción | Handoffs por sesión (mediana / p90) | USD por sesión (mediana / p90) | Costo total añadido | Contexto añadido por sesión (mediana / p90) |
|--------|------|------|------|------|
| El leader, en todos los turnos | 11 / 28 | 0,79 / 2,65 | +97 % (13 %) | 54 000 / 133 000 |
| El leader, en cada turno que espera al humano | 6 / 16 | 0,46 / 1,46 | +50 % (7 %) | 31 000 / 77 000 |
| Igual, solo si hubo un commit desde el anterior | 3 / 9 | 0,26 / 0,87 | +28 % (4 %) | 17 000 / 45 000 |
| Igual que la segunda, de memoria y sin comprobar el estado | 6 / 16 | 0,17 / 0,51 | +17 % (2 %) | 6000 / 17 000 |
| Aviso a los 55 minutos (spec anterior) | 1 / 2 | 0,09 / 0,27 | +12 % (2 %), como máximo | 8000 / 12 000 |
| **Hook en cada turno (elegida)** | **11 / 28** | **0** | **0** | **0** |

El aviso a los 55 minutos cuenta como pausa larga cada final de sesión, aunque el humano la
haya cerrado antes. Solo con las pausas medidas, el añadido baja a +7 %.

**Qué significa.**

- **En dinero** es poco frente al flujo completo, donde pesan los subagentes, pero encarece
  la sesión del leader a la mitad más.
- **En contexto** está el problema. Seis handoffs añaden 31 000 tokens a una sesión que en
  la mediana llega a 100 000: la sesión se llena antes, justo lo que esta feature quiere
  evitar.
- **En tiempo,** unos 9 segundos más en cada turno que espera al humano, sobre una mediana
  de 27 en todos los turnos.

### 7.4 Por qué el hook en cada turno

| | Hook en cada turno | Aviso a los 55 minutos | El leader en cada turno |
|---|---|---|---|
| Tokens | 0 | 0,08 USD por pausa larga | 0,05 a 0,07 USD por turno |
| Tiempo | 0,5 a 0,9 s, en paralelo con el hook que ya ejecuta `init` (0,5 s) | Ninguno para el humano | 9 a 12 s por turno |
| Al cerrar la sesión o suspender la PC sin avisar | Hay handoff | No hay | Hay handoff |
| Con la caché de cinco minutos | Hay handoff | No hay | Hay handoff |
| Piezas | Un hook que escribe un archivo | Espera en segundo plano, estado propio y lectura de un formato interno de los transcripts | Ninguna |
| Contenido | Datos del repositorio y último mensaje del leader, literal | Redactado por el leader | Redactado por el leader |

**Qué se pierde.** El hook no redacta: no reúne en una lista las decisiones que quedaron
abiertas en turnos anteriores ni elige qué informe leer. Lo compensan el último mensaje del
leader, que ya dice qué necesita del humano (R42), y los enlaces a `history.md` y a los
informes. Para un handoff redactado siguen `/handoff` y el aviso de ausencia.

**Por qué importa que exista antes de que venza la caché.** Con el contexto mediano de una
pausa larga (89 000 tokens), releerlo desde la caché cuesta 0,01 USD y volver a escribirlo
cuando ya venció, 0,36. Con el archivo ya en disco, se abre una sesión nueva y no se paga.

### 7.5 Lo que no se pudo comprobar

- Cuánto pesan estos tokens en los límites de una suscripción: la documentación consultada
  no lo dice. Los dólares son el equivalente a precio de API, no un cobro.
- El hook dentro de una sesión real de Claude Code: solo se ejecutó el prototipo de §4.6.
- Si las sesiones futuras se parecerán a estas 43, de un solo humano y un solo repositorio.

