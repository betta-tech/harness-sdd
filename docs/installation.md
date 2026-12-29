# Requisitos de instalación — harness

## Requisitos

| Herramienta | Obligatoria | Para qué | Cómo comprobarlo |
|-------------|-------------|----------|------------------|
| Node.js >= 26 | Sí | `init`, hooks y scripts (solo módulos `node:*`, sin `npm install`). Sin Node, el hook de Claude Code bloquea | `node --version` |
| git | Sí | Commits, pre-commit/pre-merge-commit, `branch_flow`, CI | `git --version` |
| `sh` POSIX | Sí | `init.sh`, `githooks/*` y el `command` del hook de `.claude/settings.json`. En Windows la aporta Git for Windows | `sh -c 'echo ok'` |
| Claude Code | Sí, para trabajar con los agentes | Agentes de `.claude/agents/`, hook `guard.mjs`, `"agent": "leader"` | `claude --version` |
| `gh` (GitHub CLI) | No | `/import-issue` y crear PRs | `gh auth status` |

**Versión de Node.js.** La versión mínima es 26 (LTS con soporte hasta el
2029-04-30). La feature `28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24`
la subió desde 20, que dejó de tener soporte el 2026-04-30. El 24 de ese nombre es la
versión con la que corren las actions de la CI (`using: node24` en el `action.yml` de
`actions/checkout` y `actions/setup-node`), no la mínima del harness. La CI
(`.github/workflows/harness.yml`) ejecuta el harness con la versión mínima
(`node-version: 26`) para comprobar que los scripts funcionan con ella. Con un Node
anterior, el hook de Claude Code bloquea todas las herramientas, `init` falla y el
pre-commit rechaza los commits. Quien cambie la mínima cambia en la misma feature
todos los lugares que la piden: `MIN_NODE_MAJOR` de `scripts/harness_common.mjs`, el
respaldo de `checkNodeVersion` y el mensaje de compatibilidad de `scripts/init.mjs`,
el `node-version` de la CI, esta tabla, la comprobación de versión de
`.claude/hooks/guard.mjs`, `.claude/hooks/protocol.mjs` y
`.claude/hooks/handoff.mjs`, los mensajes de `.claude/settings.json`, `init.sh` y
`githooks/`, y los documentos que declaran la versión (`docs/conventions.md`,
`docs/architecture.md` y `docs/enforcement.md`).

Sistemas soportados: Windows, Linux y macOS; sin dependencia de Python ni de bash.

## Instalación

1. Copia los archivos del harness al proyecto, según «Adoptarlo en un proyecto»
   de `README.md`.
2. Ejecuta `./init.sh` (o `node scripts/init.mjs`).
3. Comprueba que termina con `Entorno listo` y código 0.
4. Comprueba que `git config core.hooksPath` imprime `githooks` (lo instala
   `init`).

Los requisitos de cada proyecto están en
`<entrada de dev_dirs>docs/installation.md`.
