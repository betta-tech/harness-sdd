# Requirements — 49-ignorar-los-pull-requests-al-resolver-las-dependencias-del-importador-de-issues

> **Ámbito: harness** (`scope` de `feature.json`). La evidencia de cada `R<n>` es una
> comprobación reproducible (`design.md` §6), no un test.
>
> **Términos.**
>
> - **El importador:** `scripts/issue_import.mjs`. **`<id>`:** el número pedido en
>   `import <id>`.
> - **Feature 25:** `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories`.
>   **Referencia de dependencia**, **línea «Depende de»**, **issue importado** e
>   **issue cerrado**: como en los términos de su `requirements.md`.
> - **PR:** un `#<n>` cuya `url`, en la respuesta de `gh issue view <n> --json`,
>   termina en `/pull/<número>`. `gh issue view` acepta también números de pull
>   request (`design.md` §1).
> - **Lote:** el de la feature 25, sin los PRs: el issue `<id>` más, de forma
>   transitiva, las dependencias que no son issues importados, issues cerrados ni PRs.
> - **Arnés:** el script de `design.md` §6.1 (casos `P1`-`P7`), que ejecuta el
>   importador con un `gh` simulado y repositorios temporales. No se versiona como test.

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`, resumido) | Requirements |
|---|-----------------------------------|--------------|
| C1 | El importador detecta si un `#<n>` de «Depende de» es un PR y no lo trata como dependencia | R1, R2, R3 |
| C2 | Cada PR omitido sale en stdout como `[SKIP]`, con su número y «es un pull request» | R4 |
| C3 | Un PR no cuenta como dependencia sin scope ni como error de formato | R5, R6 |
| C4 | `import <id>` de un PR se rechaza con un error que lo indica | R7 |
| C5 | `docs/specs.md` y `docs/user-stories.md` documentan el comportamiento | R8, R9 |
| C6 | Comprobación reproducible: un body con `(PR #<n>)` en «Depende de» se importa sin error | R14 |
| — | Coherencia del índice, del skill y del leader con el comportamiento nuevo | R10, R11, R12 |
| — | Transversal: draft y cierre | R13, R15 |

## A — Importador (C1-C4)

### R1
CUANDO el importador consulta un `#<n>`, DEBE hacerlo con una única llamada
`gh issue view <n> --json number,title,body,state,url`.

### R2
El importador DEBE decidir si un `#<n>` es un PR solo por la `url` de esa respuesta,
sin interpretar el texto que acompaña a la referencia en el body.

### R3
CUANDO una referencia de dependencia de un issue del lote es un PR, en cualquier
estado (abierto, cerrado o fusionado), el importador NO DEBE crear una feature para él
ni consultar las referencias de su body.

### R4
CUANDO la importación termina con código 0, el importador DEBE escribir en stdout la
línea `[SKIP]  #<d> es un pull request: no se importa (dependencia de #<m>)` por cada
issue `#<m>` del lote y cada PR `#<d>` que cita en «Depende de».

### R5
El importador NO DEBE escribir en stderr ningún error de formato ni de scope sobre un
PR citado en «Depende de», ni incluirlo en la línea «dependencias sin scope, en el
orden en que se importan».

### R6
CUANDO todas las referencias de la línea «Depende de» de un issue son PRs, el
importador DEBE aceptar esa línea como válida e importar el issue sin dependencias.

### R7
SI `<id>` es un PR ENTONCES el importador DEBE terminar con código 1, sin crear nada en
`specs/` ni consultar otro número, y con esta única línea en stderr:
`[harness] #<id> es un pull request, no un issue: solo se importan issues`.

## B — Documentación (C5)

### R8
`docs/specs.md`, «Formato de una user story», DEBE documentar que un PR citado en
«Depende de» no es una dependencia, cómo se detecta, su línea `[SKIP]` (R4), que el PR
no forma parte del lote y el error de R7, con los textos de `design.md` §4.1.

### R9
`docs/user-stories.md` DEBE documentar que un PR citado en «Depende de» se omite con
`[SKIP]` y que importar un PR se rechaza, con los textos de `design.md` §4.2.

### R10
La entrada `lote` de `docs/index.md` DEBE excluir los pull requests.

### R11
`.claude/commands/import-issue.md` DEBE incluir los pull requests entre lo que se omite
con `[SKIP]` y el PR pedido entre los errores del importador, con los textos de
`design.md` §4.3.

### R12
`.claude/agents/leader.md`, «Importar issues», DEBE incluir los pull requests entre lo
que se omite con `[SKIP]` y el PR pedido entre los errores del importador, con los
textos de `design.md` §4.4.

## C — Entrega y cierre (C6)

### R13
Los cambios de `scripts/issue_import.mjs`, `.claude/commands/import-issue.md` y
`.claude/agents/leader.md` DEBEN llegar a su destino solo por la promoción, hecha por
el humano, del draft de enforcement de esta feature.

### R14
`process_implementer.md` y `process_reviewer.md` DEBEN incluir la ejecución del arnés
con el resultado esperado y el obtenido de cada caso, incluido el del body con
`(PR #<n>)` en «Depende de» que se importa con código 0 (`P1`).

### R15
CUANDO la feature pasa a `done`, `./init.sh` DEBE terminar con código 0 y la carpeta
`draft/` de la feature no existir.

## Requisitos reemplazados

| Feature de origen | R<n> reemplazado | R<n> que lo sustituye | Motivo |
|-------------------|------------------|-----------------------|--------|
| `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` | R26 (solo la definición de lote) | R3, R8 | El lote excluye también los pull requests |
| `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` | R59 (solo qué se pide al humano cuando `<id>` es un PR) | R11 | Un PR no se corrige en GitHub: se pide el número del issue |
| `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` | R60 (solo qué se pide al humano cuando `<id>` es un PR) | R12 | Ídem en `leader.md` |
| `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` | R67 (solo la lista de campos de `--json`) | R1 | Se pide además `url`, que distingue un PR de un issue |
| `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` | R69 (solo para un PR cerrado sin fusionar) | R4 | Sale con el motivo «es un pull request», no «está cerrado» |
| `25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories` | R81 (solo la lista de errores de `<id>` que se escriben solos) | R7 | Se añade el caso «`<id>` es un PR» |
