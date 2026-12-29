# Spec author — feature 49-ignorar-los-pull-requests-al-resolver-las-dependencias-del-importador-de-issues

**Resultado:** spec_ready

## Archivos escritos

- `requirements.md`: R1-R15. Importador (R1-R7), documentación (R8-R12), entrega y
  cierre (R13-R15).
- `design.md`: detección por la `url` que devuelve `gh issue view` (§3), textos exactos
  (§4), alternativas (§5), arnés y comprobaciones (§6).
- `tasks.md`: T1-T9.
- `feature.json`: `status` pasa a `spec_ready`.
- `history.md`: entrada de la Bitácora.

El arnés se ejecutó al redactar el spec: con el importador actual fallan los siete casos
y con un prototipo del cambio, fuera del repositorio, los siete dan lo esperado. El
prototipo también rechazó el PR #36 de este repositorio con el `gh` real.

## Requisitos reemplazados

Todos parciales y de la feature
`25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories`:

- `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` R26 (solo la definición de lote)
- `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` R59 (solo qué se pide al humano cuando `<id>` es un PR)
- `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` R60 (solo qué se pide al humano cuando `<id>` es un PR)
- `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` R67 (solo la lista de campos de `--json`)
- `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` R69 (solo para un PR cerrado sin fusionar)
- `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` R81 (solo la lista de errores de `<id>` que se escriben solos)

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | El issue solo pide documentar el cambio en `docs/specs.md` y `docs/user-stories.md`. ¿Se actualizan también `docs/index.md`, `.claude/commands/import-issue.md` y `.claude/agents/leader.md`, que describen qué se omite con `[SKIP]` y qué errores hay? | Sí (R10-R12): si no, quedarían contradiciendo al importador. Los dos de `.claude/` van en el mismo draft que el script. |
| Q2 | Si la importación falla por otro motivo, hoy no se muestra ningún `[SKIP]` (ni de cerrados ni de importados), solo los errores. ¿Los PRs siguen esa misma regla? | Sí (R4): los `[SKIP]` de PRs salen cuando la importación termina bien. |
| Q3 | ¿Es válida una línea «Depende de» que solo cita un PR (`PR #36`), sin ningún issue ni la palabra «ninguna»? | Sí (R6): se importa sin dependencias y el PR sale como `[SKIP]`. |

## Motivo del bloqueo (si aplica)

No aplica.
