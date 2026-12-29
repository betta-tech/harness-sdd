# Design — 55-documentar-como-editar-y-commitear-sin-chocar-con-el-guard

> Feature `harness`. En las órdenes,
> `N=55-documentar-como-editar-y-commitear-sin-chocar-con-el-guard`.
> Los comandos se ejecutan en Git Bash desde la raíz del repositorio.

## 1. Estado de partida

### Qué documento cumple el criterio 3

«Se copia» sale de `README.md`, «Adoptarlo en un proyecto», paso 1 (al que remite
`docs/installation.md`). «Lo lee» sale del protocolo de cada `.claude/agents/<agente>.md`.

| Documento | ¿Se copia? | ¿Quién tiene orden de leerlo? | ¿Es de enforcement? |
|-----------|------------|-------------------------------|---------------------|
| `AGENTS.md` | Sí | Todos menos el `reviewer`, que solo lo lee en un merge que afecta al harness | No |
| `CLAUDE.md` | Sí | Ninguno por instrucción (el `merger` lo consulta); lo carga Claude Code | Sí |
| `docs/specs.md` | Sí | `spec_author`, `implementer`, `reviewer`; el `merger`, como parte de `docs/` | No |
| `docs/enforcement.md`, `docs/protocol.md` | Sí | Se citan, sin orden de lectura | No |
| `docs/conventions.md` | **No**: lo escribe cada proyecto | `spec_author`, `implementer`, `reviewer`; el `merger`, como parte de `docs/` | No |

Ningún documento cumple hoy las dos condiciones. `AGENTS.md` es al que menos le falta: una
mención en el paso 1 del `reviewer`.

### Qué bloquea hoy el guard

Medido el 2026-12-29 pasando payloads al `guard.mjs` actual por stdin, sin ejecutar los
comandos. El mensaje del commit es multilínea, con un correo entre `<` y `>`.

| Caso | Agente | Código |
|------|--------|--------|
| `node <<'EOF'` con una función flecha | `leader` | 2 |
| `node -e` con una función flecha | `leader` | 2 |
| `Edit` del mismo `history.md` con una función flecha en el texto | `leader` | 0 |
| `cat > …/process_reviewer.md <<'EOF'` con `=>` en el cuerpo, con la ruta absoluta o la relativa a la raíz | `reviewer` | 0 |
| El anterior, con `node scripts/init.mjs` tras el heredoc | `reviewer` | 2 |
| El anterior sin `node`, con `cd` a la carpeta de la feature y `cat > process_reviewer.md` | `reviewer` | 2 |
| `git commit -m "…"` solo | `leader` | 0 |
| El mismo commit con `&& ./init.sh`, `&& node scripts/draft_flow.mjs …` o `; gh pr list` | `leader` | 2 |
| El mismo commit con `&& git status --short` o `; git log -1` | `leader` | 0 |
| `cd C:/Temp/prueba &&` seguido de `rm -f x.txt` o `sed -i s/a/b/ x.txt` | `implementer` | 2 |
| `cd C:/Temp/prueba && echo x > x.txt` | `leader` | 2 |
| Las tres anteriores sin `cd`, con `C:/Temp/prueba/x.txt` | los mismos | 0 |

El commit se bloquea solo si se encadena con un comando que el guard no considera inerte
(`docs/enforcement.md`, «Regla por comando»). La regla no pide distinguirlo: un commit
solo en su llamada pasa siempre.

## 2. Archivos

| Archivo | Cambio | Cómo | R<n> |
|---------|--------|------|------|
| `AGENTS.md` | Tres reglas en «Reglas duras (no negociables)» (§3) | `Edit` en su sitio | R1-R4, R7, R8 |
| `.claude/agents/reviewer.md` | `AGENTS.md` en el paso 1 del protocolo (§4) | Draft de enforcement | R5 |

`README.md` ya cumple R6. No hay firmas, excepciones ni términos nuevos, así que
`docs/index.md` no cambia. `docs/enforcement.md` ya explica las tres causas en
«Limitaciones conocidas»; las reglas remiten a esa sección.

## 3. Texto de `AGENTS.md`

En «3. Reglas duras (no negociables)», justo después de la regla «Solo el leader hace
commits»:

```markdown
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
```

La primera regla no afecta a los scripts del harness (`scripts/*.mjs`), a borrar o mover
archivos ni a lo que se escribe fuera del repositorio.

## 4. Texto de `.claude/agents/reviewer.md`

En «Protocolo», paso 1. Texto actual:

```markdown
1. Lee `docs/architecture.md`, `docs/conventions.md`, `docs/specs.md`,
   `CHECKPOINTS.md` y, por cada entrada `<d>` de `dev_dirs` (`harness.json`) que
```

Texto nuevo:

```markdown
1. Lee `AGENTS.md`, `docs/architecture.md`, `docs/conventions.md`, `docs/specs.md`,
   `CHECKPOINTS.md` y, por cada entrada `<d>` de `dev_dirs` (`harness.json`) que
```

## 5. Alternativas descartadas

- **`CLAUDE.md`.** Claude Code lo carga también en los subagentes, pero ese documento
  define el rol del `leader`, su lectura no consta en las instrucciones de ningún agente
  y también es de enforcement: no ahorra el draft.
- **`docs/conventions.md`.** No se copia a los proyectos que adoptan el harness.
- **`docs/specs.md` o `docs/enforcement.md`.** Habría que añadir la orden de lectura a uno
  o a varios agentes, también por draft. El segundo tiene más de 1000 líneas.
- **Repetir las reglas en cada `.claude/agents/*.md`.** Cinco copias que mantener y que
  retirar cuando se corrija el guard.
- **Dar `Write` al `reviewer`** en lugar de la excepción de R2. Cambia sus permisos, que
  el issue no pide, y el guard ya admite su forma de escribir el informe.

## 6. Comprobaciones

| V | Comprobación | Resultado esperado | R<n> |
|---|--------------|--------------------|------|
| V1 | Lectura de `AGENTS.md`, «Reglas duras (no negociables)» | La regla «Edita solo con `Edit` o `Write`» está, igual que en §3, con las tres formas excluidas | R1 |
| V2 | La misma lectura | La regla de V1 incluye la excepción del agente sin `Edit` ni `Write` | R2 |
| V3 | La misma lectura | La regla del `git commit` multilínea y la de las rutas absolutas están, igual que en §3 | R3, R7 |
| V4 | `grep -n "issue #41" AGENTS.md` | Dos líneas: una en cada regla de V3, que la declara temporal | R4, R8 |
| V5 | `grep -n "AGENTS.md" .claude/agents/*.md` | Al menos una línea del protocolo de cada uno de los cinco agentes; en `reviewer.md`, la del paso 1 | R5 |
| V6 | `grep -n -A 6 "Copia al proyecto" README.md` | La lista incluye `AGENTS.md` | R6 |
| V7 | `git diff --name-only origin/main...HEAD -- . ":(exclude)specs"`, tras commitear la promoción | Solo `.claude/agents/reviewer.md` y `AGENTS.md` | R9 |
| V8 | `git diff origin/main...HEAD -- .claude/agents/reviewer.md`, tras commitear la promoción | Solo cambia la primera línea del paso 1 | R5, R9 |

Antes de la promoción, V5 se ejecuta en una raíz de `stage` fuera del repositorio. V7 y V8
quedan pendientes hasta el commit de la promoción.
