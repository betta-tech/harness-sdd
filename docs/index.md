# Índice de referencias del harness

Siglas, términos y piezas del harness, cada uno con su significado y el documento
donde se define; las rutas de «Dónde se define» se escriben desde la raíz del
repositorio. Este índice no es el de la base de conocimiento: ese es
[docs/knowledge/index.md](knowledge/index.md). Cómo se mantiene:
`docs/conventions.md`, «Índice de referencias».

## Siglas y notaciones

| Término | Significado | Dónde se define |
|---------|-------------|-----------------|
| `C<n>` | Checkpoint `C1`-`C7`: criterio objetivo para decidir si el estado final del proyecto es correcto. | [CHECKPOINTS.md](../CHECKPOINTS.md), «CHECKPOINTS — Evaluación del estado final» |
| `CI` | Integración continua: el workflow de GitHub Actions que ejecuta `init` y el chequeo de la capa 3 sobre el rango del PR. | [docs/enforcement.md](enforcement.md), «Capa 3 — chequeo en git» |
| `EARS` | Easy Approach to Requirements Syntax: los cinco patrones con los que se redacta `requirements.md`. | [docs/specs.md](specs.md), «requirements.md — EARS estricto» |
| `<id>_<slug>` | Nombre de la rama de una feature: `<id>` es el prefijo de su `name` y `<slug>` el resto. | [docs/specs.md](specs.md), «Convenciones de nombres» |
| `Kiro-style` | Estilo de flujo en el que el spec precede al código: requirements → design → tasks → code. | [docs/specs.md](specs.md), «Spec Driven Development (SDD)» |
| `M<n>` | Transición numerada del diagrama de estados del merge de `origin/main`. | [docs/protocol.md](protocol.md), «Merge de origin/main» |
| `<name>` | Identificador único de una feature (`<prefijo>-<slug>`), igual al nombre de su carpeta en `specs/`. | [docs/specs.md](specs.md), «Convenciones de nombres» |
| `PR` | Pull request: el leader lo crea solo con la confirmación explícita del humano. | [docs/enforcement.md](enforcement.md), «Commits, push y PR» |
| `Q<n>` | Pregunta abierta numerada que el `spec_author` deja en su informe para que la decida el humano. | [.claude/agents/spec_author.md](../.claude/agents/spec_author.md), «Informe: `specs/<name>/process_spec_author.md`» |
| `R<n>` | Requisito numerado de `requirements.md`, con id estable y verificable. | [docs/specs.md](specs.md), «requirements.md — EARS estricto» |
| `SDD` | Spec Driven Development: no se escribe código hasta que un humano aprueba el spec. | [docs/specs.md](specs.md), «Spec Driven Development (SDD)» |
| `T<n>` | (1) Task numerada de `tasks.md`. (2) Transición `T1`-`T21` del diagrama de estados de una feature. | [docs/specs.md](specs.md), «tasks.md — checklist ejecutable»; [docs/protocol.md](protocol.md), «Diagrama de estados» |
| `TBD` | Por definir. (1) Documento TBD: estructura creada y contenido pendiente. (2) Valor `tbd` de `dev_commands` (tests, cobertura o auditoría): advertencia y no se ejecuta nada. | [docs/structure.md](structure.md), «Documentos obligatorios»; [docs/verification.md](verification.md), «Tests, cobertura y auditoría desde `init`» |

## Agentes

| Término | Significado | Dónde se define |
|---------|-------------|-----------------|
| `agente del flujo` | `spec_author`, `implementer`, `reviewer`, `merger` (y `leader`): tipos con clave propia en `agent_write_paths`; como mucho uno en curso. | [docs/protocol.md](protocol.md), «Un agente del flujo a la vez» |
| `explorer` | Subagente de investigación: responde una pregunta acotada y escribe solo su informe de exploración. Se pueden lanzar varios en paralelo, también mientras corre un agente del flujo. | [docs/protocol.md](protocol.md), «Informes y respuestas» y «Un agente del flujo a la vez» |
| `implementer` | Implementa una sola feature con el spec aprobado; el único que modifica las rutas protegidas. | [.claude/agents/implementer.md](../.claude/agents/implementer.md), «Agente Implementador» |
| `leader` | Orquestador y agente de la sesión principal: descompone, lanza subagentes y es el único que commitea. | [.claude/agents/leader.md](../.claude/agents/leader.md), «Agente Líder (Orquestador)» |
| `merger` | Resuelve los conflictos de un merge de `origin/main` en curso, combinando los dos lados sin añadir comportamiento. | [.claude/agents/merger.md](../.claude/agents/merger.md), «Agente Merger» |
| `reviewer` | Aprueba o rechaza el trabajo del `implementer` y revisa todo merge. No edita código. | [.claude/agents/reviewer.md](../.claude/agents/reviewer.md), «Agente Revisor» |
| `spec_author` | Redacta `requirements.md`, `design.md` y `tasks.md` de una feature `pending`. | [.claude/agents/spec_author.md](../.claude/agents/spec_author.md), «Agente Spec Author» |

## Estados

| Término | Significado | Dónde se define |
|---------|-------------|-----------------|
| `abortado` | Estado del merge: se ejecutó `git merge --abort` y se anotó en la Bitácora. | [docs/protocol.md](protocol.md), «Merge de origin/main» |
| `accion_humana` | Subestado de `in_progress`: se espera que el humano ejecute un script de acción humana. | [docs/protocol.md](protocol.md), «Diagrama de estados» |
| `blocked` | Estado de una feature atascada; la razón está en la Sesión actual de su `history.md`. | [docs/specs.md](specs.md), «Estados de una feature» |
| `cerrando` | Subestado de `in_progress`: el `reviewer` aprobó y falta que el `implementer` cierre la sesión. | [docs/protocol.md](protocol.md), «Diagrama de estados» |
| `corrigiendo` | Estado del merge: el `implementer` corrige en modo merge. | [docs/protocol.md](protocol.md), «Merge de origin/main» |
| `detenido` | Estado del merge: queda en curso y sin commit, y el leader consulta al humano. | [docs/protocol.md](protocol.md), «Merge de origin/main» |
| `done` | Estado final de una feature: verde, aprobada por el `reviewer` y con la sesión cerrada. | [docs/specs.md](specs.md), «Estados de una feature» |
| `fusionando` | Estado del merge: el leader ejecutó `git merge --no-ff --no-commit origin/main`. | [docs/protocol.md](protocol.md), «Merge de origin/main» |
| `implementando` | Subestado de `in_progress`: trabaja el `implementer`. | [docs/protocol.md](protocol.md), «Diagrama de estados» |
| `in_progress` | Estado de una feature con el spec aprobado y en implementación. | [docs/specs.md](specs.md), «Estados de una feature» |
| `limpio` | Estado del merge: punto de partida de `/sync-main`, con el worktree limpio y sin merge en curso. | [docs/protocol.md](protocol.md), «Merge de origin/main» |
| `neutralizando` | Estado del merge: el leader (o el humano, si el guard no puede) devuelve los archivos de enforcement en conflicto al lado propio antes del `merger`. | [docs/protocol.md](protocol.md), «Merge de origin/main» |
| `pending` | Estado de una feature sin spec; el primero en actuar es el `spec_author`. | [docs/specs.md](specs.md), «Estados de una feature» |
| `promoviendo` | (1) Subestado de `in_progress`: se espera que el humano promueva el draft de enforcement. (2) Estado del merge: se espera que el humano ejecute la línea de promoción del merge. | [docs/protocol.md](protocol.md), «Diagrama de estados» y «Merge de origin/main» |
| `resolviendo` | Estado del merge: el `merger` resuelve los conflictos. | [docs/protocol.md](protocol.md), «Merge de origin/main» |
| `revisando` | (1) Subestado de `in_progress`: revisa el `reviewer`. (2) Estado del merge: lo revisa el `reviewer` en modo merge. | [docs/protocol.md](protocol.md), «Diagrama de estados» y «Merge de origin/main» |
| `spec_ready` | Estado de una feature con el spec redactado, a la espera de la aprobación humana. | [docs/specs.md](specs.md), «Estados de una feature» |
| `verificando` | Estado del merge: el leader ejecuta `./init.sh`. | [docs/protocol.md](protocol.md), «Merge de origin/main» |

## Resultados de los informes

| Término | Significado | Dónde se define |
|---------|-------------|-----------------|
| `APPROVED` | Veredicto del `reviewer`: el trabajo o el merge queda aprobado. | [docs/protocol.md](protocol.md), «Informes y respuestas» |
| `CHANGES_REQUESTED` | Veredicto del `reviewer`: pide cambios antes de aprobar. | [docs/protocol.md](protocol.md), «Informes y respuestas» |
| `ESCALATE` / `escalate` | (1) `ESCALATE`: veredicto del `reviewer` sobre un merge. (2) `escalate`: resultado del `merger`. En ambos casos el leader aborta el merge y consulta al humano. | [docs/protocol.md](protocol.md), «Informes y respuestas»; [.claude/agents/leader.md](../.claude/agents/leader.md), «Sincronizar con main» |
| `human_action` | Resultado del `implementer`: una task necesita una acción que debe ejecutar el humano. | [docs/protocol.md](protocol.md), «Informes y respuestas»; [docs/enforcement.md](enforcement.md), «Acciones bloqueadas: las ejecuta el humano» |
| `NEEDS_HUMAN` | Veredicto del `reviewer` sobre un merge: se detiene sin abortar y decide el humano. | [docs/protocol.md](protocol.md), «Informes y respuestas»; [.claude/agents/leader.md](../.claude/agents/leader.md), «Veredicto del reviewer» |
| `out_of_scope` | Resultado del `merger`: la corrección no le corresponde y pasa al `implementer` en modo merge. | [docs/protocol.md](protocol.md), «Informes y respuestas»; [.claude/agents/leader.md](../.claude/agents/leader.md), «Resultado del merger» |
| `resolved` | Resultado del `merger`: los conflictos quedaron resueltos. | [docs/protocol.md](protocol.md), «Informes y respuestas»; [.claude/agents/leader.md](../.claude/agents/leader.md), «Resultado del merger» |

## Archivos de una feature

| Término | Significado | Dónde se define |
|---------|-------------|-----------------|
| `borrar.txt` | Lista, dentro de `draft/`, de los archivos de enforcement que la promoción debe borrar. | [docs/enforcement.md](enforcement.md), «Draft de enforcement» |
| `design.md` | Cómo se construirá la feature: archivos, firmas y alternativas descartadas. | [docs/specs.md](specs.md), «Estructura: una carpeta por feature» y «design.md — decisiones técnicas» |
| `draft/` | Carpeta temporal con las versiones propuestas de archivos de enforcement, pendientes de promoción. | [docs/enforcement.md](enforcement.md), «Draft de enforcement» |
| `feature.json` | Definición y estado de la feature. | [docs/specs.md](specs.md), «`feature.json`» |
| `history.md` | Sesión actual y bitácora append-only de la feature. | [docs/specs.md](specs.md), «`history.md`» |
| `process_explorer_<tema>.md` | Informe de un explorer ligado a la feature. | [docs/specs.md](specs.md), «Estructura: una carpeta por feature» |
| `process_implementer.md` | Informe del `implementer`: cambios y trazabilidad. | [docs/specs.md](specs.md), «Estructura: una carpeta por feature» |
| `process_implementer_merge.md` | Informe de la corrección del `implementer` durante un merge. | [docs/specs.md](specs.md), «Estructura: una carpeta por feature» |
| `process_merger.md` | Decisiones del `merger` al resolver conflictos. | [docs/specs.md](specs.md), «Estructura: una carpeta por feature» |
| `process_reviewer.md` | Veredicto del `reviewer` sobre la feature. | [docs/specs.md](specs.md), «Estructura: una carpeta por feature» |
| `process_reviewer_merge.md` | Veredicto del `reviewer` sobre un merge. | [docs/specs.md](specs.md), «Estructura: una carpeta por feature» |
| `process_spec_author.md` | Informe del `spec_author`: resultado, archivos escritos y preguntas abiertas. | [docs/specs.md](specs.md), «Estructura: una carpeta por feature» |
| `requirements.md` | Qué se necesita: los `R<n>` en notación EARS. | [docs/specs.md](specs.md), «Estructura: una carpeta por feature» y «requirements.md — EARS estricto» |
| `tasks.md` | Checklist ejecutable de pasos, cada uno con los `R<n>` que cubre. | [docs/specs.md](specs.md), «Estructura: una carpeta por feature» y «tasks.md — checklist ejecutable» |

## Capas y piezas de enforcement

| Término | Significado | Dónde se define |
|---------|-------------|-----------------|
| `acción humana` | Operación que el guard bloquea al `implementer` y que ejecuta el humano con un script de `progress/human_actions/`. | [docs/enforcement.md](enforcement.md), «Acciones bloqueadas: las ejecuta el humano» |
| `agent_write_paths` | Mapa de `harness.json` con los archivos que puede escribir cada agente. | [docs/enforcement.md](enforcement.md), «Qué escribe cada agente (`agent_write_paths`)» |
| `cambio de solo scope` | Cambio de un `feature.json` que solo le añade `scope`; no cuenta como carpeta de `specs/` en la capa 3 (así se migró el campo). | [docs/enforcement.md](enforcement.md), «Capa 3 — chequeo en git» |
| `Capa 1` | Instrucciones (`CLAUDE.md` y `.claude/agents/`): cubren solo la intención. | [docs/enforcement.md](enforcement.md), «Las 3 capas» |
| `Capa 2` | Hooks de Claude Code: bloquean la llamada a la herramienta antes de ejecutarse. | [docs/enforcement.md](enforcement.md), «Las 3 capas» |
| `Capa 3` | Chequeo en git (hooks de git y CI): rechaza commits y PR fuera del flujo, vengan de donde vengan. | [docs/enforcement.md](enforcement.md), «Las 3 capas» |
| `@conflicted` | Patrón de `agent_write_paths` que equivale a los archivos en conflicto del merge en curso; solo para el `merger`. | [docs/enforcement.md](enforcement.md), «Merge de `origin/main`» |
| `@conflicted_draft` | Patrón de `agent_write_paths` que equivale a las rutas de draft de los archivos de enforcement en conflicto del merge en curso; solo para el `merger`. | [docs/enforcement.md](enforcement.md), «Merge de `origin/main`» |
| `draft de enforcement` | Mecanismo que separa escribir una regla de activarla: el `implementer` la propone en `specs/<name>/draft/` y la activa el humano. | [docs/enforcement.md](enforcement.md), «Draft de enforcement» |
| `draft desfasado` | Archivo de draft de la feature ya promovido cuyo destino cambió un merge de `main` sin conflicto; `merge-prune` lo borra para que `check` no proponga revertir ese cambio. | [docs/enforcement.md](enforcement.md), «Merge de `origin/main`» |
| `ENFORCEMENT_PATHS` | Constante de `scripts/harness_common.mjs` con los archivos de enforcement, que ningún agente modifica en su sitio. | [docs/enforcement.md](enforcement.md), «Merge de `origin/main`» y «Draft de enforcement» |
| `fail-closed` | Ante un error o la falta de Node, el hook bloquea en lugar de dejar pasar. | [docs/enforcement.md](enforcement.md), «Sin Node, el hook bloquea (fail-closed)» |
| `guard.mjs` | Hook `PreToolUse` que aplica los permisos de escritura y de git de cada agente. | [docs/enforcement.md](enforcement.md), «Capa 2 — hook `guard.mjs`» |
| `handoff.mjs` | Hook que escribe el handoff de la feature al final de cada turno del leader, sin usar el modelo. No bloquea nada. | [docs/enforcement.md](enforcement.md), «Hook de handoff `handoff.mjs`» |
| `Harness-Bypass` | Trailer de commit que, con su razón, hace que la CI acepte un cambio fuera del flujo. | [docs/enforcement.md](enforcement.md), «Salida de emergencia» |
| `HARNESS_BYPASS` | Variable de entorno de emergencia (`HARNESS_BYPASS=1`) para arreglar un harness roto; queda registrada. | [docs/enforcement.md](enforcement.md), «Salida de emergencia» |
| `harness.yml` | Workflow de CI que ejecuta el chequeo de la capa 3 sobre el rango del PR. | [docs/enforcement.md](enforcement.md), «Capa 3 — chequeo en git» |
| `harness_gate.mjs` | Script que ejecutan los hooks de git y la CI para rechazar commits y PR fuera del flujo. | [docs/enforcement.md](enforcement.md), «Capa 3 — chequeo en git» |
| `permissions.ask` | Lista de `.claude/settings.json` por la que Claude Code pide confirmación en cada `git push` y `gh pr create`. | [docs/enforcement.md](enforcement.md), «Commits, push y PR» |
| `pre-commit` | Hook de git que rechaza commits sobre rutas protegidas sin feature, cambios de una carpeta de `specs/` fuera de su rama, cambios fuera del `scope` de la feature de la rama y commits de merge sin revisar. | [docs/enforcement.md](enforcement.md), «Capa 3 — chequeo en git» |
| `pre-merge-commit` | Hook de git que rechaza el commit automático de `git merge`. | [docs/enforcement.md](enforcement.md), «Capa 3 — chequeo en git» |
| `promoción` | Copia de los archivos del draft a su destino; la ejecuta solo el humano. | [docs/enforcement.md](enforcement.md), «Draft de enforcement» |
| `@protected` | Patrón de `agent_write_paths` que equivale a las rutas protegidas que no son de enforcement; solo para el `implementer`. | [docs/enforcement.md](enforcement.md), «Qué escribe cada agente (`agent_write_paths`)» |
| `protected_paths` (rutas protegidas) | Lista de `harness.json` con lo que en el proyecto es código y solo cambia dentro del flujo SDD. | [docs/enforcement.md](enforcement.md), «Rutas protegidas» |
| `protocol.mjs` | Hook de protocolo: un agente del flujo a la vez, worktree limpio y límite de vueltas. | [docs/enforcement.md](enforcement.md), «Capa 2 — hook de protocolo `protocol.mjs`» |
| `registro de agentes en curso` | Archivo bajo el directorio git con los agentes del flujo lanzados y no terminados; el hook de protocolo lo usa para lanzarlos de uno en uno. | [docs/enforcement.md](enforcement.md), «Registro de agentes en curso» |
| `Regla de rama` | Regla de la capa 3: un cambio que toca una carpeta `specs/<name>/` solo se acepta en su rama `<id>_<slug>`, uno que toca varias se rechaza y uno que no toca ninguna se acepta en cualquier rama. | [docs/enforcement.md](enforcement.md), «Capa 3 — chequeo en git» |
| `Regla de scope` | Regla del guard y de la capa 3: en la rama de una feature solo se modifica lo que admite su `scope`; una `harness` no toca las entradas de `dev_dirs` (salvo sus `docs/` y la remediación) y una `app` solo esas entradas, su carpeta, sus acciones humanas y su documentación corregida. | [docs/enforcement.md](enforcement.md), «Regla de scope» y «Capa 3 — chequeo en git» |
| `vibe coding` | Modificar código por fuera del flujo SDD; el harness lo bloquea. | [docs/enforcement.md](enforcement.md), «Bloqueo del vibe coding» |

## Comandos y skills del leader

| Término | Significado | Dónde se define |
|---------|-------------|-----------------|
| `branch_flow.mjs` | Script que calcula el nombre de rama, define la regla de rama que aplican el pre-commit y la CI, comprueba antes de crear o cambiar de rama y genera el título y el cuerpo del PR. | [docs/specs.md](specs.md), «Convenciones de nombres»; [docs/enforcement.md](enforcement.md), «Commits, push y PR» y «Capa 3 — chequeo en git» |
| `draft_flow.mjs` | Script del draft de enforcement, con los subcomandos `check`, `command`, `add`, `stage`, `merge-command`, `merge-check` y `merge-prune`. | [docs/enforcement.md](enforcement.md), «Draft de enforcement» |
| `/handoff` | Skill que escribe, fuera del repositorio, un resumen corto del estado de una feature con el que retomarla en una sesión nueva. La invoca el humano; el leader la ejecuta por su cuenta solo en el caso de «Handoff automático». | [.claude/skills/handoff/SKILL.md](../.claude/skills/handoff/SKILL.md); [README.md](../README.md), «Retomar en una sesión nueva»; [.claude/agents/leader.md](../.claude/agents/leader.md), «Handoff automático» |
| `/import-issue` | Skill que importa un issue de GitHub como feature `pending`. | [.claude/commands/import-issue.md](../.claude/commands/import-issue.md) |
| `./init.sh` | Verifica el entorno y el harness e instala los hooks de git; se ejecuta al empezar y antes de declarar `done`. | [docs/verification.md](verification.md), «Verificación del harness» |
| `issue_import.mjs` | Script que crea la feature a partir del body de un issue. | [docs/specs.md](specs.md), «Formato de una user story» |
| `/sync-main` | Skill que sincroniza la rama con `origin/main` mediante un merge revisado, sin rebase ni force push. | [.claude/commands/sync-main.md](../.claude/commands/sync-main.md) |
| `user-story.md` | Plantilla de issue de GitHub con el formato de una user story (`.github/ISSUE_TEMPLATE/user-story.md`). | [docs/user-stories.md](user-stories.md), «Crear el issue» |

## Flujo y configuración

| Término | Significado | Dónde se define |
|---------|-------------|-----------------|
| `base de conocimiento` | Módulos de conocimiento del proyecto, transversales o de cada entrada de `dev_dirs`, que se consultan antes de inventar. | [docs/structure.md](structure.md), «Base de conocimiento» |
| `Bitácora` | Sección append-only de `history.md` con una entrada por cada sesión cerrada. | [docs/specs.md](specs.md), «`history.md`» |
| `Closes #<issue>` | Línea del commit o del PR que cierra la feature y su issue de GitHub. | [docs/specs.md](specs.md), «`feature.json`» |
| `comprobación reproducible` | Prueba manual de un `R<n>` de una feature `harness`: comando o inspección con su resultado esperado y el obtenido; la ejecuta el `implementer` y la repite el `reviewer`. | [docs/specs.md](specs.md), «Trazabilidad (regla dura)»; [docs/verification.md](verification.md), «Verificación del harness» |
| `coverage` | Clave de `dev_commands`: comando que cumple el contrato de cobertura (100% en cada métrica), `tbd`, o `test` si el comando de tests ya falla por debajo del 100%. | [docs/verification.md](verification.md), «Cobertura» |
| `dev_command_timeout_seconds` | Clave opcional de `harness.json` con el tiempo máximo de cada comando de `dev_commands`. | [docs/verification.md](verification.md), «Tests, cobertura y auditoría desde `init`» |
| `dev_commands` | Clave de `harness.json` con los comandos de tests, de cobertura y de auditoría de cada entrada de `dev_dirs`. | [docs/verification.md](verification.md), «Tests, cobertura y auditoría desde `init`» |
| `dev_dirs` | Clave de `harness.json` con los directorios de desarrollo del sistema. | [docs/verification.md](verification.md), «Directorios de desarrollo del sistema» |
| `documento obligatorio` | Documento cuya falta hace fallar `./init.sh`. | [docs/structure.md](structure.md), «Documentos obligatorios» |
| `dogfooding` | El harness se desarrolla con su propio flujo SDD. | [README.md](../README.md), «harness-sdd» |
| `HARNESS_AUDIT_REPORT` | Variable de entorno con la ruta en la que el comando `audit` escribe el informe de auditoría. | [docs/verification.md](verification.md), «Auditoría: contrato e informe» |
| `harness.json` | Configuración del harness: rutas protegidas, escritura por agente y directorios y comandos de desarrollo. | [docs/verification.md](verification.md), «Directorios de desarrollo del sistema»; [docs/enforcement.md](enforcement.md), «Rutas protegidas» |
| `informe` | Archivo en el que cada subagente deja su resultado; es su único canal de comunicación. | [docs/protocol.md](protocol.md), «Informes y respuestas» |
| `informe de auditoría` | JSON normalizado con las vulnerabilidades de un proyecto, que `init` evalúa. | [docs/verification.md](verification.md), «Auditoría: contrato e informe» |
| `intervención del humano` | Decisión, pedido de cambio, aprobación, rechazo o aclaración del humano sobre la feature; se registra antes de actuar. | [docs/protocol.md](protocol.md), «Intervenciones del humano» |
| `línea de resultado` | Línea `**Resultado:**` o `**Veredicto:**` de un informe, con un solo valor, por la que decide el leader. | [docs/protocol.md](protocol.md), «Informes y respuestas» |
| `lote` | Issue que se importa más las dependencias de su línea «Depende de», de forma transitiva, que aún no están importadas ni cerradas y no son pull requests; se crean todas o ninguna, en orden topológico y con `order` de 10 en 10. | [docs/specs.md](specs.md), «Formato de una user story»; [docs/user-stories.md](user-stories.md), «Varios issues» |
| `modo merge` | Forma en que trabajan el `implementer` y el `reviewer` mientras hay un merge en curso, con sus propios informes. | [.claude/agents/implementer.md](../.claude/agents/implementer.md), «Modo merge»; [.claude/agents/reviewer.md](../.claude/agents/reviewer.md), «Modo merge» |
| `order` | Campo de `feature.json` que fija la prioridad: primero la menor. | [docs/specs.md](specs.md), «`feature.json`» |
| `pending-vulnerabilities.md` | Listado de vulnerabilidades pendientes de un proyecto: las altas o críticas sin versión parcheada que el humano autorizó a no contar mientras esperan el parche (excepciones). | [docs/verification.md](verification.md), «Listado de vulnerabilidades pendientes» |
| `plan B` | Cómo lanza y espera el leader cuando `Agent` no ofrece `run_in_background`. | [.claude/agents/leader.md](../.claude/agents/leader.md), «Plan B: Agent sin run_in_background» |
| `puerta de aprobación humana` | Parada en `spec_ready` hasta que un humano aprueba el spec. | [docs/specs.md](specs.md), «La puerta de aprobación humana» |
| `remediación` | Corrección de vulnerabilidades altas o críticas y retirada de excepciones; se incorpora a la feature en curso o, si no la hay, va en una feature de remediación propia. | [docs/protocol.md](protocol.md), «Remediación de vulnerabilidades» |
| `Requisitos reemplazados` | Sección obligatoria al final de todo `requirements.md`: los `R<n>` de otras features que la feature deja de cumplir, que el humano aprueba con el spec y que `reviewer` y `merger` consultan en un merge. | [docs/specs.md](specs.md), «Requisitos reemplazados»; [docs/protocol.md](protocol.md), «Requisitos reemplazados» |
| `ronda` | Una invocación del `reviewer` en modo merge; máximo 3 por merge. | [.claude/agents/leader.md](../.claude/agents/leader.md), «Veredicto del reviewer» |
| `scope` | Campo obligatorio de `feature.json` (`harness` o `app`) que dice dónde se genera el desarrollo, con ello la evidencia de sus `R<n>`, y lo que se puede modificar en su rama (regla de scope); al importar sale de la línea `**Scope:**` de «Orden y dependencias» del body del issue o, si no la tiene, de `--scope` con la respuesta del humano. | [docs/specs.md](specs.md), «Scope de una feature» y «Scope de un issue importado»; [docs/enforcement.md](enforcement.md), «Regla de scope» |
| `serie` | Vueltas contadas desde el último trailer de reinicio de la feature; máximo 3. | [docs/protocol.md](protocol.md), «Vueltas implementer ↔ reviewer» |
| `Sesión actual` | Sección de `history.md` con el estado de la sesión en curso; se vacía al cerrarla. | [docs/specs.md](specs.md), «`history.md`» |
| `trazabilidad` | Correspondencia entre cada `R<n>` y su evidencia (test del sistema o comprobación del harness). | [docs/specs.md](specs.md), «Trazabilidad (regla dura)» |
| `user story` | Unidad de trabajo que se carga como issue de GitHub con cuatro secciones obligatorias (Historia, Contexto, Criterios de aceptación y Orden y dependencias) y se importa con `/import-issue`. | [docs/specs.md](specs.md), «Formato de una user story»; [docs/user-stories.md](user-stories.md) |
| `verificación del harness` | Evidencia de los cambios del harness: comprobaciones reproducibles en lugar de tests. | [docs/verification.md](verification.md), «Verificación del harness» |
| `versión de destino` | Versión a la que una remediación sube un paquete: la primera sin vulnerabilidades altas ni críticas o, si no existe, la menor en la que solo quedan sin parche. | [docs/protocol.md](protocol.md), «Las dos salidas» |
| `vuelta` / `Harness-Vueltas` | `vuelta`: una ejecución del `implementer` seguida del veredicto del `reviewer`. `Harness-Vueltas`: trailer de commit que reinicia la cuenta. | [docs/protocol.md](protocol.md), «Vueltas implementer ↔ reviewer» |
| `worktree limpio` | Sin cambios según `git status`; condición para lanzar un agente o terminar el turno. | [docs/protocol.md](protocol.md), «Worktree limpio» |
