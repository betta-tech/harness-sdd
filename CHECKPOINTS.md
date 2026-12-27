# CHECKPOINTS — Evaluación del estado final

> En sistemas multi-agente no se evalúa el camino, se evalúa el destino.
> Estos son los checkpoints objetivos que un juez (humano o IA) puede usar
> para decidir si el proyecto está sano.

## C1 — El arnés está completo

- [ ] Existen los archivos base: `AGENTS.md`, `init.sh`.
- [ ] Existen los documentos obligatorios que lista `docs/structure.md`.
- [ ] Toda carpeta `specs/<name>/` tiene `feature.json` (con `name` igual a la
      carpeta) e `history.md`.
- [ ] `./init.sh` termina con exit code 0.

## C2 — El estado es coherente

- [ ] Como mucho una feature con `"status": "in_progress"` en esta rama.
- [ ] Los commits de la feature trabajada están en su rama `<id>_<slug>`.
- [ ] Toda feature `done` tiene evidencia según su ámbito (`docs/verification.md`):
      tests verdes para el código del sistema y checklist del reviewer en
      `specs/<name>/process_reviewer.md` para el harness.
- [ ] La sección "Sesión actual" de cada `specs/<name>/history.md` está en
      plantilla o describe la sesión activa (sin basura de sesiones anteriores).
- [ ] Ningún cambio de la rama toca archivos de otra feature (solo
      `specs/<name>/` de la feature trabajada y las rutas protegidas que pide su spec).
      Excepción: los cambios traídos por un commit de merge de `origin/main`, las
      resoluciones registradas en `process_merger.md`, las correcciones registradas
      en `process_implementer_merge.md` y los cambios de solo scope de un
      `feature.json`.
- [ ] Fuera de un merge en curso, el worktree está limpio (`git status --porcelain` vacío) al cerrar la sesión.

## C3 — El código respeta la arquitectura

- [ ] Solo existen los componentes previstos en `docs/architecture.md`.
- [ ] No hay manifiesto de dependencias en la raíz (`requirements.txt`,
      `package.json`): las dependencias viven en cada entrada de `dev_dirs`.
- [ ] No hay `print()` sueltos para debug, ni TODOs sin contexto.

## C4 — La verificación es real

- [ ] `./init.sh` termina en verde.
- [ ] Para una feature del harness, `specs/<name>/process_reviewer.md` tiene
      una comprobación reproducible (comando o inspección, esperado y
      obtenido) por cada `R<n>`.
- [ ] Si hay código del sistema en las entradas de `dev_dirs` de
      `harness.json`, sus tests usan directorios temporales reales (no mocks
      del filesystem) y están todos verdes.

## C5 — La sesión se cerró bien

- [ ] No hay archivos sin trackear sospechosos (`*.tmp`, `__pycache__`
      fuera del `.gitignore`).
- [ ] `specs/<name>/history.md` de la feature trabajada tiene una entrada en
      la Bitácora por la última sesión.
- [ ] La última feature trabajada está reflejada en su estado correcto.

## C6 — Spec Driven Development

- [ ] Toda feature en estado `spec_ready`, `in_progress`
      o `done` tiene en `specs/<name>/` los 3 archivos:
      `requirements.md`, `design.md`, `tasks.md`.
- [ ] `requirements.md` usa EARS estricto (ver `docs/specs.md`).
- [ ] Toda feature `done` tiene todas sus tasks marcadas
      `[x]` en `tasks.md`.
- [ ] Cada `R<n>` de `requirements.md` está cubierto por al menos un test
      concreto del sistema o, si es del harness, por una comprobación
      reproducible del checklist del reviewer.
- [ ] Los informes de agentes están en `specs/<name>/process_<agente>.md`
      (no en `progress/`).

## C7 — El vibe coding está bloqueado

- [ ] `harness.json` existe y lista las rutas protegidas del proyecto.
- [ ] `.claude/settings.json` tiene el hook `guard.mjs` en `PreToolUse`,
      `"agent": "leader"`, y `git push` y `gh pr create` en `permissions.ask`.
- [ ] `.claude/settings.json` registra `protocol.mjs` en `PreToolUse` (`Agent|Task`), `SubagentStart`, `SubagentStop` y `Stop`.
- [ ] `git config core.hooksPath` es `githooks` (lo instala `./init.sh`).
- [ ] No hay archivos en `progress/bypass/` sin una entrada que lo explique en
      `progress/history/_bootstrap.md`.
- [ ] Todo commit que toca rutas protegidas incluye una feature
      `specs/<name>/` (`scripts/harness_gate.mjs`).
- [ ] Todo commit en la rama de una feature respeta su `scope`
      (`scripts/harness_gate.mjs`, regla de scope).

---

**Cómo usar este archivo:** un agente revisor (`.claude/agents/reviewer.md`)
recorre cada checkbox, marca `[x]` o `[ ]`, y rechaza el cierre de sesión
si quedan boxes vacíos en C1-C7.
