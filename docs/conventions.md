# Convenciones del harness

## Idioma y formato

- Documentación y mensajes al usuario en **español**.
- Markdown con títulos `#`, tablas para mapas y reglas, bloques de código con
  lenguaje indicado.

## Scripts

- Node.js >= 26 solo con módulos `node:*` (sin `package.json` ni dependencias
  de npm); sh solo para `init.sh` y los hooks de `githooks/`, que son envoltorios
  mínimos.
- Sin scripts de PowerShell (`.ps1`): ver `docs/architecture.md`, «Decisiones».
- Cada script empieza con un comentario de una línea con su propósito.
- Los scripts compartidos van en `scripts/`; los hooks de Claude Code en
  `.claude/hooks/`; los hooks de git en `githooks/`.
- Errores por `stderr` con prefijo `[harness]` y código de salida distinto de 0
  (los hooks de Claude Code bloquean con código 2).

## Nombres

| Tipo | Convención | Ejemplo |
|------|-----------|---------|
| Features | `<prefijo>-<slug>`, solo `[a-z0-9-]` (prefijo numérico: issue o `yyyyMMddHHmm`; slug kebab-case), igual a la carpeta | `specs/202612051440-harness-guard/` |
| Ramas | `<id>_<slug>` (prefijo de la feature, `_`, slug) | `6_definir-el-flujo-de-ramas-push-y-pr-del-harness` |
| Informes de agentes | `process_<agente>.md` | `process_reviewer.md` |
| Scripts | `snake_case.mjs` | `harness_gate.mjs` |

## Índice de referencias

La feature que añade, renombra o retira un término, sigla, agente, estado,
archivo de feature, capa o pieza de enforcement, comando o skill del harness
actualiza su entrada en `docs/index.md` en la misma feature. Los enlaces del
índice son relativos a `docs/` y su texto es la ruta desde la raíz; `./init.sh`
falla si alguno está roto.

## feature.json

Campos vigentes: `name`, `order`, `title`, `description`, `status`,
`acceptance`, `scope` (obligatorio) e `issue` (opcional). Sus tipos y su significado
están en `docs/specs.md`, sección `feature.json`.

## Tests

- Cada `R<n>` de una feature `harness` se verifica con una comprobación
  reproducible y cada `R<n>` de una feature `app` con un test (`docs/specs.md`,
  «Trazabilidad (regla dura)»). Los scripts y hooks del harness no llevan tests
  automáticos: `docs/verification.md`, «Tests automáticos del harness».
- Los tests del sistema siguen `<entrada de dev_dirs>docs/conventions.md` >
  «Tests».
