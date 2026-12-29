# harness-sdd

Harness genérico de **Spec Driven Development** para trabajar con agentes de
IA (Claude Code). Se copia a cada proyecto y garantiza que **ningún cambio de
código se haga por fuera del flujo**. El flujo sigue el diagrama de estados de
[`docs/protocol.md`](docs/protocol.md), con su puerta de aprobación humana y un
máximo de 3 vueltas entre implementer y reviewer.

Este repositorio se desarrolla **con su propio harness** (dogfooding): cada
mejora del harness es una feature en `specs/<name>/` y pasa por el mismo flujo.

## Pilares

| Pilar | Dónde |
|-------|-------|
| **El repositorio es el sistema** | `AGENTS.md`, `init.sh`, `specs/<name>/`, `docs/` |
| **Orquestación multi-agente** | `.claude/agents/` — `leader`, `spec_author`, `implementer`, `reviewer`, `merger` |
| **Spec Driven Development** | `docs/specs.md` — EARS, puerta de aprobación humana |
| **Nada de vibe coding** | `docs/enforcement.md` — `harness.json`, hook `guard.mjs`, pre-commit y CI |
| **Supervisión** | `CHECKPOINTS.md`, `init.sh` |

## Índice de referencias

Siglas, términos, estados, archivos y comandos del harness, con su significado y
el documento donde se definen: [docs/index.md](docs/index.md).

## Requisitos de instalación

- Harness: [`docs/installation.md`](docs/installation.md).
- Frontend: [`frontend/docs/installation.md`](frontend/docs/installation.md).
- Backend: [`backend/docs/installation.md`](backend/docs/installation.md).

## Para empezar

```bash
./init.sh     # valida la estructura y los documentos obligatorios, corre los tests, la
              # cobertura y la auditoría de cada proyecto e instala el pre-commit
              # (equivale a: node scripts/init.mjs)
claude        # la sesión arranca como leader ("agent": "leader")
```

Pídele al leader, por ejemplo: **«implementa la siguiente feature pendiente»**.

## Cargar trabajo nuevo

El trabajo nuevo se carga como **user story** en un issue de GitHub y se importa
con `/import-issue`. Para crearlo, usa la plantilla de issue
[`.github/ISSUE_TEMPLATE/user-story.md`](.github/ISSUE_TEMPLATE/user-story.md) y sigue
la guía [`docs/user-stories.md`](docs/user-stories.md) (formato, criterios, orden de
carga de varios issues y ejemplo completo). Las reglas exactas están en
`docs/specs.md`, «Formato de una user story».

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

## Adoptarlo en un proyecto

1. Copia al proyecto: `AGENTS.md`, `CLAUDE.md`, `CHECKPOINTS.md`, `init.sh`,
   `harness.json`, `.claude/`, `githooks/`, `scripts/`, `docs/specs.md`,
   `docs/verification.md`, `docs/enforcement.md`, `docs/structure.md`,
   `docs/installation.md`, `docs/protocol.md`, `docs/index.md`,
   `docs/knowledge/index.md`, `docs/user-stories.md`,
   `.github/ISSUE_TEMPLATE/user-story.md` y `.github/workflows/harness.yml`.
2. Edita `harness.json` y lista en `protected_paths` el código del proyecto
   (p. ej. `frontend/`, `backend/`) y los archivos del harness.
3. Crea por cada entrada de `dev_dirs` sus documentos obligatorios (ver
   `docs/structure.md`) partiendo de los de `frontend/docs/`, ajusta las filas
   por proyecto de `docs/knowledge/index.md` a las entradas de `dev_dirs` y
   escribe `docs/architecture.md` y `docs/conventions.md` transversales.
4. Ejecuta `./init.sh`.
5. Da de alta features en `specs/<name>/` (ver `docs/specs.md`).

Los directorios `src/` y `tests/` de la raíz no se usan: si el proyecto los
tiene, su contenido pasa a la entrada de `dev_dirs` que corresponda y se
eliminan.

## Dónde queda la traza de cada agente

| Archivo | Quién lo escribe | Qué contiene |
|---------|------------------|--------------|
| `specs/<name>/feature.json` | leader/implementer | Definición + estado |
| `specs/<name>/requirements.md` | spec_author | EARS `R1`, `R2`, ... |
| `specs/<name>/design.md` | spec_author | Decisiones técnicas + alternativa descartada |
| `specs/<name>/tasks.md` | spec_author | Checklist; el implementer la marca `[x]` |
| `specs/<name>/history.md` | leader/implementer | Sesión actual + bitácora append-only |
| `specs/<name>/process_spec_author.md` | spec_author | Resultado, archivos escritos y preguntas abiertas |
| `specs/<name>/process_implementer.md` | implementer | Cambios + trazabilidad `R<n>` → test (feature `app`) o comprobación reproducible (feature `harness`) |
| `specs/<name>/process_reviewer.md` | reviewer | Veredicto `APPROVED` / `CHANGES_REQUESTED` |
| `specs/<name>/process_merger.md` | merger | Cada decisión al resolver conflictos, con el documento que la respalda |
| `specs/<name>/process_reviewer_merge.md` | reviewer | Veredicto sobre un merge |
| `specs/<name>/process_implementer_merge.md` | implementer | Corrección hecha durante un merge |

Cada feature vive entera en su carpeta: dos ramas que trabajan features
distintas no tocan los mismos archivos de estado.

## Estructura

```
.
├── AGENTS.md / CLAUDE.md / CHECKPOINTS.md
├── harness.json             # Rutas protegidas (solo el implementer las toca)
├── init.sh                  # Envoltorio de scripts/init.mjs (verificación + pre-commit)
├── .claude/
│   ├── agents/              # leader, spec_author, implementer, reviewer, merger
│   ├── commands/            # /import-issue, /sync-main
│   ├── skills/              # /handoff
│   ├── hooks/guard.mjs      # Hook PreToolUse (capa 2)
│   ├── hooks/protocol.mjs   # Hook de protocolo: un agente del flujo a la vez, worktree limpio y límite de vueltas (capa 2)
│   ├── hooks/handoff.mjs    # Hook de handoff: lo escribe al final de cada turno, sin usar el modelo
│   └── settings.json        # agent: leader, hooks, permisos
├── githooks/                # pre-commit y pre-merge-commit: chequeo en git (capa 3)
├── scripts/                 # init, harness_gate, harness_common, issue_import, branch_flow (.mjs)
│   └── draft_flow.mjs       # Draft de enforcement: lo valida, genera la línea de promoción y arma la raíz de verificación
├── .github/workflows/       # CI: init.mjs + harness_gate.mjs --range
├── docs/                    # architecture, conventions, specs, verification, enforcement
│   ├── index.md             # docs/index.md: índice de referencias del harness
│   ├── protocol.md          # docs/protocol.md: protocolo de trabajo entre agentes
│   ├── structure.md         # Estructura de un proyecto y documentos obligatorios
│   ├── installation.md      # Requisitos de instalación del harness
│   └── knowledge/index.md   # Índice único de la base de conocimiento
├── frontend/                # Proyecto frontend (entrada de dev_dirs)
│   └── docs/                # architecture, conventions, configuration, installation, infrastructure, pending-vulnerabilities
├── backend/                 # Proyecto backend (entrada de dev_dirs)
│   └── docs/                # architecture, conventions, configuration, installation, infrastructure, pending-vulnerabilities
├── specs/<name>/            # Una carpeta por feature del harness
└── progress/                # history/_bootstrap.md, bypass/
```
