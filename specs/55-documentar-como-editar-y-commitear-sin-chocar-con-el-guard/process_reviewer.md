# Review — feature 55-documentar-como-editar-y-commitear-sin-chocar-con-el-guard

**Veredicto:** APPROVED
**Vuelta:** 1/3

`N=55-documentar-como-editar-y-commitear-sin-chocar-con-el-guard`. Comprobaciones
repetidas en el repositorio, con la promoción ya commiteada (`e005c9e`).

## Trazabilidad requirements ↔ evidencia

### Feature `harness` (comprobaciones reproducibles)

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido | ¿Cumple? |
|------|-------------------------------------|--------------------|--------------------|----------|
| R1 | V1: lectura de `AGENTS.md`, «Reglas duras», y comando V-texto de `process_implementer.md` (`diff` de `design.md` §3 con las líneas 59-75) | Regla «Edita solo con `Edit` o `Write`» igual que en §3, con las tres formas excluidas | `diff` sin salida, código 0; excluye scripts para la ocasión, heredocs hacia un intérprete y redirecciones | [x] |
| R2 | V2: la misma lectura; `grep -n "^tools:" .claude/agents/*.md` | Excepción para el agente sin `Edit` ni `Write` | Presente. El `reviewer` es el único de los cinco sin `Edit` ni `Write` | [x] |
| R3 | V3: la misma lectura | Regla del `git commit` multilínea solo en su llamada, igual que en §3 | Presente, sin diferencias | [x] |
| R4 | V4: `grep -n "issue #41" AGENTS.md` | Dos líneas, una por regla temporal | Línea 69 (commit), «Regla temporal, hasta que el guard corrija ese falso positivo» | [x] |
| R5 | V5: `grep -n "AGENTS.md" .claude/agents/*.md` | Una línea del protocolo de cada agente; en `reviewer.md`, la del paso 1 | `implementer.md:29`, `leader.md:14`, `merger.md:77` (paso 3), `reviewer.md:18` (paso 1), `spec_author.md:88` | [x] |
| R6 | V6: `grep -n -A 6 "Copia al proyecto" README.md` | La lista incluye `AGENTS.md` | Línea 55, primer elemento de la lista | [x] |
| R7 | V3: la misma lectura | Regla de las rutas absolutas igual que en §3 | Presente, sin diferencias | [x] |
| R8 | V4: `grep -n "issue #41" AGENTS.md` | La regla de R7 se declara temporal | Línea 75, «Regla temporal, hasta que el guard lo corrija» | [x] |
| R9 | V7: `git diff --name-only origin/main...HEAD -- . ":(exclude)specs"`; V8: `git diff origin/main...HEAD -- .claude/agents/reviewer.md` | Solo `.claude/agents/reviewer.md` y `AGENTS.md`; en `reviewer.md`, solo la primera línea del paso 1 | Esos dos archivos; una línea cambiada, la 18 | [x] |

### Lo que las reglas afirman del guard

Diez payloads pasados por stdin al `guard.mjs` de la rama, sin ejecutar los comandos.
Los diez dan el código esperado:

| Caso | Agente | Código |
|------|--------|--------|
| Heredoc a `node` con una función flecha | `leader` | 2 |
| Informe con `cat >` a ruta absoluta, solo | `reviewer` | 0 |
| El anterior, con `node scripts/init.mjs` detrás | `reviewer` | 2 |
| `git commit` multilínea con correo, solo | `leader` | 0 |
| El mismo commit con `&& ./init.sh` | `leader` | 2 |
| El mismo commit con `; gh pr list` | `leader` | 2 |
| `cd C:/Temp/prueba && rm -f x.txt` | `implementer` | 2 |
| `rm -f C:/Temp/prueba/x.txt` | `implementer` | 0 |
| `cd C:/Temp/prueba && echo x > x.txt` | `leader` | 2 |
| `echo x > C:/Temp/prueba/x.txt` | `leader` | 0 |

`docs/enforcement.md`, «Limitaciones conocidas», respalda las tres causas (líneas
971-975, 997-1000 y 1046-1047).

## Tasks completas

- T1: [x]
- T2: [x]
- T3: [x]
- T4: [x]
- T5: [ ]  ← Justificada: la promoción y su commit están hechos y esta revisión repite V1-V8. `tasks.md` asigna la marca a la ejecución de cierre, tras el `APPROVED`; `process_implementer.md` la declara pendiente.
- T6: [ ]  ← Justificada: es el cierre, posterior a este veredicto; `process_implementer.md` la declara pendiente.

Draft: `node scripts/draft_flow.mjs check N` sale con código 0 («sin cambios
pendientes»). `git hash-object` da `d9ceda2` para el destino y para el draft.
`process_implementer.md` no tiene «Acciones humanas».

## Checkpoints

- C1: [x] `./init.sh` con código 0; solo los `[WARN]` de comandos `tbd`.
- C2: [x] Una sola feature `in_progress`; rama `55_…`; la rama solo toca su carpeta y las dos rutas de R9; worktree limpio antes de escribir este informe.
- C3: [x] Sin componentes nuevos ni manifiesto de dependencias en la raíz.
- C4: [x] Una comprobación reproducible por cada `R<n>`; no hay código del sistema.
- C5: [x] Sin archivos sospechosos; Bitácora con la entrada del spec y Sesión actual activa. La entrada de cierre corresponde a la ejecución de cierre.
- C6: [x] Los tres archivos del spec existen, con EARS; informes en `specs/N/`.
- C7: [x] Hooks, `"agent": "leader"` y `permissions.ask` presentes; `core.hooksPath` es `githooks`; no existe `progress/bypass/`.

## Salidas del `[FAIL]`

No aplica: `./init.sh` no imprime líneas de vulnerabilidad y el diff no toca
`harness.json` ni los listados de vulnerabilidades pendientes.
