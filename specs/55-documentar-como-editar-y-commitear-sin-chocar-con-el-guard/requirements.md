# Requirements — 55-documentar-como-editar-y-commitear-sin-chocar-con-el-guard

> Feature `harness`: cada `R<n>` se verifica con una comprobación reproducible de
> `design.md` §6, sin tests. Solo cambia documentación: el código del guard no se toca
> (lo piden los issues #41 y #43).

## Cobertura de los criterios de aceptación

| Criterio | Qué pide | R<n> |
|----------|----------|------|
| C1 | Modificar archivos con `Edit` o `Write`, no con scripts, heredocs hacia un intérprete ni redirecciones | R1, R2 |
| C2 | `git commit` multilínea sin encadenar, mientras el guard no corrija el falso positivo | R3, R4 |
| C3 | Las reglas, en un documento que leen todos los agentes del flujo y que se copia a los proyectos | R1, R3, R5, R6, R7 |
| P1 | Pedido de cambio del humano (`history.md`, 2026-12-29; comentario del issue #55): rutas absolutas para escribir o borrar con `Bash`, mientras #41 siga abierto | R7, R8 |

## C1 — Editar archivos

## R1
`AGENTS.md`, «Reglas duras (no negociables)», DEBE ordenar que los archivos del
repositorio se creen y modifiquen solo con las herramientas `Edit` o `Write`, no con
scripts escritos para la ocasión, heredocs hacia un intérprete ni redirecciones de
`Bash`.

## R2
DONDE un agente no tiene `Edit` ni `Write` (hoy, el `reviewer`), la regla de R1 DEBE
indicar como excepción que escribe su informe con `cat > <ruta absoluta> <<'EOF'` en una
llamada propia, sin encadenar nada.

## C2 — Commitear

## R3
`AGENTS.md`, «Reglas duras (no negociables)», DEBE ordenar que un `git commit` con
mensaje multilínea se ejecute solo en su llamada, sin encadenarle otra comprobación ni
ningún otro comando.

## R4
La regla de R3 DEBE decir que es temporal, hasta que el guard corrija ese falso positivo
(issue #41 del repositorio del harness).

## C3 — Dónde están las reglas

## R5
El protocolo de cada agente del flujo (`leader`, `spec_author`, `implementer`,
`reviewer` y `merger`) en `.claude/agents/` DEBE incluir la lectura de `AGENTS.md`.

## R6
La lista de archivos que se copian de `README.md`, «Adoptarlo en un proyecto», paso 1,
DEBE incluir `AGENTS.md`.

## P1 — Rutas absolutas

## R7
`AGENTS.md`, «Reglas duras (no negociables)», DEBE ordenar que para escribir o borrar con
`Bash` se usen rutas absolutas (en Windows, `C:/...`), no `cd` seguido de rutas
relativas.

## R8
La regla de R7 DEBE decir que es temporal, hasta que el guard corrija cómo resuelve esas
rutas (issue #41 del repositorio del harness).

## Alcance

## R9
La feature NO DEBE modificar, fuera de `specs/`, archivos distintos de `AGENTS.md` y
`.claude/agents/reviewer.md`.

## Requisitos reemplazados

Esta feature no reemplaza requisitos de features anteriores.
