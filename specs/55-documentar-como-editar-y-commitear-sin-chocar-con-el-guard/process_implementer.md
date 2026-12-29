# Implementación — feature 55-documentar-como-editar-y-commitear-sin-chocar-con-el-guard

**Resultado:** done

Vuelta 1/3, `APPROVED`. Primera ejecución: T1-T4. Ejecución de cierre: T5 y T6 marcadas,
draft borrado y `status` en `done` (ver «Cierre»). Las secciones «Archivos tocados» y
«Draft de enforcement» describen la primera ejecución.

`N=55-documentar-como-editar-y-commitear-sin-chocar-con-el-guard`.

## Cierre

| Paso | Resultado |
|------|-----------|
| T5 | El humano promovió el draft; commit `e005c9e` (`Agente: humano`); el `reviewer` repitió V1-V8 y dio `APPROVED` |
| `node scripts/draft_flow.mjs check N` | Código 0: `[OK]    draft de N: sin cambios pendientes` |
| `progress/human_actions/N/` | No existe: no hay scripts que borrar |
| `specs/N/draft/` | Borrado |
| `./init.sh` antes de marcar `done` | Código 0, `[OK]    Entorno listo` |
| `./init.sh` después de marcar `done` | Código 0, `[OK]    Entorno listo`; la feature figura `done`; solo los `[WARN]` de comandos `tbd` |

Archivos tocados en el cierre: `specs/N/tasks.md` (T5, T6), `specs/N/feature.json`
(`done`), `specs/N/history.md` (entrada de cierre y Sesión actual vaciada), este informe y
`specs/N/draft/` (borrado).

## Archivos tocados

| Archivo | Creado/modificado | Motivo |
|---------|-------------------|--------|
| `AGENTS.md` | Modificado | T1: tres reglas en «Reglas duras (no negociables)», con el texto de `design.md` §3 |
| `specs/N/draft/_claude/agents/reviewer.md.draft` | Creado | T2: `AGENTS.md` en el paso 1 del protocolo del `reviewer` |
| `specs/N/tasks.md` | Modificado | T1-T4 marcadas |
| `specs/N/history.md` | Modificado | Sesión actual (agente y plan) |
| `specs/N/process_implementer.md` | Creado | Este informe |

`README.md` no se toca: ya cumple R6.

## Draft de enforcement

Salida de `node scripts/draft_flow.mjs check N` (código 1):

```text
[PEND]  .claude/agents/reviewer.md (modificado)
```

Tipo del destino: modificado. No hay `borrar.txt`.

Único cambio del draft frente al archivo actual (`diff`): la línea 18, que pasa de
`1. Lee `docs/architecture.md`, ...` a `1. Lee `AGENTS.md`, `docs/architecture.md`, ...`.

Directorio de `stage` (fuera del repositorio, borrado al terminar):
`C:/Users/rogar/AppData/Local/Temp/claude/s/183461023343/scratchpad/stage-55`.

| Comprobación en la raíz de `stage` | Resultado |
|------------------------------------|-----------|
| `grep -n "AGENTS.md" .claude/agents/*.md` (V5) | Los cinco agentes; `reviewer.md:18` es el paso 1 |
| `./init.sh` | Código 0, `[OK]    Entorno listo`; solo los `[WARN]` de comandos `tbd` |

Del resto de `docs/verification.md` no aplica el humo del hook, la comparación
diferencial ni la prueba con agentes reales: no cambian el guard, `harness_common.mjs`,
`protected_paths`, `agent_write_paths` ni `settings.json`.

En el repositorio, `./init.sh` también termina con código 0.

### Promoción (la ejecuta el humano)

Línea que imprime `node scripts/draft_flow.mjs command N`, para Git Bash desde la raíz:

```sh
mkdir -p -- '.claude/agents' && cp -- 'specs/55-documentar-como-editar-y-commitear-sin-chocar-con-el-guard/draft/_claude/agents/reviewer.md.draft' '.claude/agents/reviewer.md' && node scripts/draft_flow.mjs check '55-documentar-como-editar-y-commitear-sin-chocar-con-el-guard'
```

## Trazabilidad

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido |
|------|-------------------------------------|--------------------|--------------------|
| R1 | V1: lectura de `AGENTS.md`, «Reglas duras»; texto frente a `design.md` §3 (comando V-texto, abajo) | Regla «Edita solo con `Edit` o `Write`» igual que en §3, con las tres formas excluidas | Presente; V-texto sin diferencias; excluye scripts para la ocasión, heredocs hacia un intérprete y redirecciones |
| R2 | V2: la misma lectura | La regla de R1 incluye la excepción del agente sin `Edit` ni `Write` | Presente: el `reviewer` usa `cat > <ruta absoluta> <<'EOF'` en una llamada propia, sin encadenar |
| R3 | V3: la misma lectura | Regla del `git commit` multilínea solo en su llamada, igual que en §3 | Presente; V-texto sin diferencias |
| R4 | V4: `grep -n "issue #41" AGENTS.md` | Dos líneas, una en cada regla temporal | Líneas 69 (commit) y 75 (rutas absolutas) |
| R5 | V5: `grep -n "AGENTS.md" .claude/agents/*.md` en la raíz de `stage` | Una línea del protocolo de cada uno de los cinco agentes; en `reviewer.md`, la del paso 1 | `implementer.md:29`, `leader.md:14`, `merger.md:77`, `reviewer.md:18`, `spec_author.md:88`. Tras la promoción (`e005c9e`), igual en el repositorio |
| R6 | V6: `grep -n -A 6 "Copia al proyecto" README.md` | La lista incluye `AGENTS.md` | Línea 55: `1. Copia al proyecto: `AGENTS.md`, ...` |
| R7 | V3: la misma lectura | Regla de las rutas absolutas igual que en §3 | Presente; V-texto sin diferencias |
| R8 | V4: `grep -n "issue #41" AGENTS.md` | La regla de R7 se declara temporal | Línea 75, «Regla temporal, hasta que el guard lo corrija (issue #41 ...)» |
| R9 | V7: `git diff --name-only origin/main...HEAD -- . ":(exclude)specs"` tras commitear la promoción; V8: `git diff origin/main...HEAD -- .claude/agents/reviewer.md` | Solo `.claude/agents/reviewer.md` y `AGENTS.md`; en `reviewer.md` solo la primera línea del paso 1 | Tras la promoción: V7 lista `.claude/agents/reviewer.md` y `AGENTS.md`; V8 muestra una sola línea cambiada, la 18 |

Comando V-texto (Git Bash, desde la raíz, con `D=specs/N/design.md`; el rango 59-75 son
las líneas de las tres reglas en `AGENTS.md`). Resultado esperado y obtenido: sin salida
de `diff`, código 0.

```sh
sed -n '/^## 3\. Texto de/,/^## 4\./p' $D | sed -n '/^```markdown$/,/^```$/p' | sed '1d;$d' | diff - <(sed -n '59,75p' AGENTS.md)
```
