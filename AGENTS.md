# AGENTS.md — Mapa de navegación para agentes de IA

> Este archivo es el **punto de entrada** para cualquier agente que trabaje en este
> repositorio. NO es una biblia de reglas: es un **mapa**. Lee solo lo que
> necesites cuando lo necesites (divulgación progresiva).

---

## 1. Antes de empezar (obligatorio)

1. Ejecuta `./init.sh` y verifica que termina sin errores. Si falla, **para**
   y resuelve el entorno antes de tocar código.
2. Mira la tabla de features que imprime `./init.sh` (sale de
   `specs/*/feature.json`) para ver el backlog y el estado de cada una.
3. Si vas a trabajar una feature, lee su `specs/<name>/history.md`: la
   sección "Sesión actual" dice en qué quedó la última sesión.
4. Toda feature pasa por **Spec Driven Development**.
   Lee `docs/specs.md` antes de tocar cualquier spec o feature — ahí están
   también las reglas fijas del harness y la estructura de carpetas.

## 2. Mapa del repositorio

| Archivo / carpeta            | Qué contiene                                                                | Cuándo leerlo |
|------------------------------|-----------------------------------------------------------------------------|---------------|
| `specs/<name>/feature.json`  | Definición y estado de la feature (`pending` / `spec_ready` / `in_progress` / `done` / `blocked`) | Siempre, al empezar |
| `specs/<name>/history.md`    | Sesión actual + bitácora append-only de la feature                          | Al empezar a trabajar la feature |
| `specs/<name>/{requirements,design,tasks}.md` | Spec Kiro-style                                            | Antes de implementar cualquier feature |
| `specs/<name>/process_<agente>.md` | Informes de cada subagente (`spec_author`, `implementer`, `reviewer`, `merger`) | Al revisar o retomar trabajo |
| `specs/<name>/draft/`        | Versiones propuestas de archivos de enforcement, pendientes de que el humano las promueva (`scripts/draft_flow.mjs`) | Si una feature cambia hooks, agentes o configuración |
| `progress/explore/`          | Exploraciones no ligadas a una feature                                      | Si necesitas contexto del código |
| `progress/history/_bootstrap.md` | Bitácora de cambios del propio harness                                  | Si necesitas contexto histórico |
| `docs/architecture.md`       | Qué significa "hacer un buen trabajo" en este proyecto                      | Antes de implementar |
| `docs/conventions.md`        | Reglas de estilo, nombres, estructura                                       | Antes de escribir código |
| `docs/specs.md`              | Proceso SDD: EARS notation, los 3 archivos, puerta de aprobación humana     | Antes de redactar o leer un spec |
| `docs/protocol.md`           | Protocolo entre agentes: diagrama de estados, informes, commits, worktree limpio, vueltas e intervenciones del humano | Antes de orquestar o de trabajar como agente |
| `docs/verification.md`       | Cómo verificar que tu trabajo funciona (incluye trazabilidad requirements)  | Antes de declarar una tarea como `done` |
| `docs/structure.md`          | Estructura de un proyecto y documentos obligatorios                         | Antes de crear o buscar archivos de un proyecto |
| `docs/user-stories.md`       | Guía para cargar una user story como issue de GitHub (formato, plantilla y orden de carga) | Antes de escribir un issue para `/import-issue` |
| `docs/installation.md`       | Requisitos de instalación del harness                                       | Al preparar un entorno o adoptar el harness |
| `docs/knowledge/index.md`    | Índice único de la base de conocimiento                                     | Ante una duda, antes de inventar |
| [docs/index.md](docs/index.md) | Índice de siglas, términos y referencias del harness                      | Ante un término o una sigla que no conoces |
| `<entrada de dev_dirs>docs/` | `architecture.md`, `conventions.md`, `configuration.md` e `installation.md` del proyecto (obligatorios), `infrastructure.md` (gestor de paquetes y auditoría), `pending-vulnerabilities.md` (vulnerabilidades pendientes de parche); en `knowledge/`, sus módulos | Antes de trabajar en ese proyecto |
| `CHECKPOINTS.md`             | Criterios objetivos de "estado final correcto"                              | Para auto-evaluarte |
| `.claude/agents/`            | Definiciones de subagentes (`leader`, `spec_author`, `implementer`, `reviewer`, `merger`) | Si orquestas trabajo |
| `.claude/commands/`          | Skills del leader: `/import-issue` y `/sync-main` (merge revisado de `origin/main`) | Al importar un issue o sincronizar la rama |
| `.claude/skills/`            | Skill `/handoff <name>`: resumen del estado, fuera del repo, para retomar en una sesión nueva (la invoca el humano; el leader, solo en el caso de «Handoff automático») | Al pasar el trabajo a otra sesión |
| `harness.json`               | Rutas protegidas: solo el `implementer` puede modificarlas (las de enforcement, solo por el draft) | Antes de tocar cualquier archivo |
| `docs/enforcement.md`        | Bloqueo del vibe coding: hook, pre-commit, CI, commits y push               | Si un cambio es bloqueado |
| `.claude/hooks/`, `scripts/`, `githooks/` | Scripts que imponen el harness                                 | Para implementar features del harness |

## 3. Reglas duras (no negociables)

- **Una sola feature a la vez.** No mezcles cambios de varias tareas en la misma sesión.
- **Nada de vibe coding.** Las rutas de `harness.json` solo las modifica el
  `implementer` dentro del flujo SDD. Hook, pre-commit y CI lo imponen
  (`docs/enforcement.md`).
- **Solo el leader hace commits.** Los commits de una feature van en su rama
  `<id>_<slug>`. Push únicamente si el humano lo pide o lo confirma, y el PR
  solo se crea con la confirmación del humano.
- **Edita solo con `Edit` o `Write`.** Los archivos del repositorio se crean y modifican
  con esas herramientas, no con scripts escritos para la ocasión (`node -e`,
  `python -c`), heredocs hacia un intérprete (`node <<'EOF'`) ni redirecciones de `Bash`
  (`>`, `>>`): el guard analiza ese texto como comandos y puede bloquearlo
  (`docs/enforcement.md`, «Limitaciones conocidas»). Excepción: un agente sin `Edit` ni
  `Write` (el `reviewer`) escribe su informe con `cat > <ruta absoluta> <<'EOF'` en una
  llamada propia, sin encadenar nada.
- **Un `git commit` con mensaje multilínea va solo en su llamada.** No le encadenes otra
  comprobación ni ningún otro comando (`&& ./init.sh`, `; gh pr list`): el guard puede
  leer el mensaje como comandos y bloquearlo, p. ej. por un correo entre `<` y `>`. Regla
  temporal, hasta que el guard corrija ese falso positivo (issue #41 del repositorio del
  harness).
- **Para escribir o borrar con `Bash`, rutas absolutas.** Al borrar, mover o copiar
  archivos, o al escribir fuera del repositorio, usa la ruta absoluta (en Windows,
  `C:/...`), no `cd` seguido de una ruta relativa: el guard la resuelve contra la raíz del
  repositorio y bloquea aunque el destino esté fuera de él. Regla temporal, hasta que el
  guard lo corrija (issue #41 del repositorio del harness).
- **El flujo sigue el diagrama de `docs/protocol.md`.** El leader commitea tras
  cada agente y no se lanza ningún agente con el worktree sucio (lo impone un
  hook). Los agentes se comunican solo por sus informes.
- **Máximo 3 vueltas implementer ↔ reviewer.** Al agotarlas la feature pasa a
  `blocked` y solo se reanuda por decisión del humano.
- **Toda intervención del humano se registra** en la Sesión actual de
  `specs/<name>/history.md` antes de actuar sobre ella.
- **No declares una tarea `done` sin `./init.sh` verde ni sin la evidencia de cada
  `R<n>` según el `scope` de la feature:** test en una feature `app`, comprobación
  reproducible en una `harness` (`docs/specs.md`, «Trazabilidad (regla dura)»).
- **No saltes la fase de spec.** Toda feature debe pasar
  por `spec_author` y obtener aprobación humana antes de tocar código.
- **No saltes la puerta de aprobación humana.** El leader detiene el flujo
  en `spec_ready` y espera.
- **Toca solo la carpeta de tu feature.** Todo el estado vive en
  `specs/<name>/`; no edites carpetas de otras features (evita conflictos de merge).
  Excepción: lo que trae un commit de merge de `origin/main`, las resoluciones
  registradas en `process_merger.md`, las correcciones registradas en
  `process_implementer_merge.md` y los cambios de solo scope de un `feature.json`
  (`docs/enforcement.md`, «Capa 3 — chequeo en git»).
- **Respeta el `scope` de la feature.** En su rama solo se modifica lo que admite su
  `scope`: una feature `harness` no toca el código de las entradas de `dev_dirs`
  (salvo sus `docs/` y la remediación) y una `app` solo toca esas entradas, su
  carpeta, sus acciones humanas y su documentación corregida. El guard, el pre-commit
  y la CI lo imponen (`docs/enforcement.md`, «Regla de scope»).
- **Documenta lo que haces** en la Sesión actual de `specs/<name>/history.md`
  mientras trabajas, no al final.
- **Deja el repositorio limpio** antes de cerrar la sesión (ver §5).
- **Si no sabes algo, consulta antes de inventarlo:** `docs/`, los
  `<entrada de dev_dirs>docs/` del proyecto afectado y la base de conocimiento
  (empezando por `docs/knowledge/index.md`).

## 4. Flujo de trabajo (SDD)

El flujo sigue el diagrama de estados de `docs/protocol.md` (fuente única, con los
puntos de control). En resumen:

1. El leader detecta la feature `pending` de menor `order`.
2. El leader crea o comprueba la rama `<id>_<slug>` de la feature, basada en
   `origin/main` (`node scripts/branch_flow.mjs check <name>`; ver
   `.claude/agents/leader.md`, «Ramas, push y PR»). Lo repite al retomarla.
3. El leader lanza `spec_author`, que crea
   `specs/<name>/{requirements,design,tasks}.md` y marca el status como
   `spec_ready` en `specs/<name>/feature.json`.
4. **Pausa.** El humano lee el spec en `specs/<name>/` y aprueba (o pide cambios).
5. Una vez aprobado, el leader cambia el status a `in_progress` y lanza `implementer`.
6. El implementer ejecuta `tasks.md` una a una, marcándolas `[x]`.
7. El reviewer verifica la trazabilidad `R<n>` ↔ evidencia (test en una feature
   `app`, comprobación reproducible en una `harness`) y que las tasks están
   completas; aprueba o rechaza en `specs/<name>/process_reviewer.md`. Implementer y
   reviewer suman como máximo 3 vueltas; con `CHANGES_REQUESTED` en la tercera,
   la feature pasa a `blocked` y el leader consulta al humano: solo se reanuda
   por su decisión.
8. Si aprueba, el implementer marca `done` y mueve el resumen de la Sesión
   actual (con las intervenciones del humano) a la Bitácora de
   `specs/<name>/history.md`.

Cada vez que termina un agente, el leader commitea sus cambios antes de lanzar el
siguiente (durante un merge, solo el commit del merge).

9. Tras `done`: push (solo si el humano lo pide o lo confirma) → el leader pide
   confirmación para el PR → crea el PR solo si el humano confirma.

## 5. Cierre de sesión (lifecycle)

Antes de terminar:

1. Ejecuta `./init.sh` — todo verde.
2. Si la tarea está acabada: marca `"status": "done"` en `specs/<name>/feature.json`.
3. Añade el resumen de la sesión al final de la Bitácora de `specs/<name>/history.md`,
   con `- **Intervenciones del humano:**` y cada línea de la subsección
   `### Intervenciones del humano` copiada como sub-viñeta (o `ninguna`).
4. Vacía la sección "Sesión actual" de ese archivo dejando solo la plantilla.
5. No dejes archivos temporales, ni `print()` de debug, ni TODOs sin contexto.
6. Fuera de un merge en curso, el worktree queda limpio: el leader commitea los
   cambios (`docs/protocol.md`, «Commits»).

Quién cierra la sesión y cuándo: `docs/protocol.md`, «Intervenciones del humano».

## 6. Si te bloqueas

- Relee la sección relevante de `docs/`.
- Si la herramienta no hace lo que esperas, **no inventes un workaround**:
  documenta el bloqueo en la Sesión actual de `specs/<name>/history.md`,
  pon `"status": "blocked"` en su `feature.json` y para la sesión.
