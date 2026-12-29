# Design — 49-ignorar-los-pull-requests-al-resolver-las-dependencias-del-importador-de-issues

> Feature `harness`. En las órdenes,
> `N=49-ignorar-los-pull-requests-al-resolver-las-dependencias-del-importador-de-issues`.
> Todos los comandos se ejecutan en Git Bash desde la raíz del repositorio.

## 1. Estado de partida

Medido el 2026-12-28, en solo lectura, con `gh` 2.106.1:

| Hecho | Evidencia |
|-------|-----------|
| `gh issue view` acepta el número de un PR y termina con código 0: por eso el importador lo trata como un issue | `gh issue view 36 --json number,state,url` → `"state":"MERGED"`, `"url":"https://github.com/…/pull/36"` |
| La `url` distingue los dos casos | `gh issue view 37 --json url` → `https://github.com/…/issues/37` |
| No hay un campo específico | `gh issue view 36 --json isPullRequest` → `Unknown JSON field` |
| Un PR puede estar en `OPEN`, `CLOSED` o `MERGED`; solo `CLOSED` se omite hoy, con el motivo «está cerrado» | `importIssue`, comparación con `"CLOSED"` |

El importador sigue además la línea «Depende de» del body del PR, si la tiene.

## 2. Archivos

| Archivo | Cambio | Cómo | R<n> |
|---------|--------|------|------|
| `scripts/issue_import.mjs` | Detección y omisión de PRs (§3) | Draft de enforcement | R1-R7, R13 |
| `.claude/commands/import-issue.md` | Pasos 1 y 3 (§4.3) | Draft de enforcement | R11, R13 |
| `.claude/agents/leader.md` | «Importar issues», pasos 1 y 3 (§4.4) | Draft de enforcement | R12, R13 |
| `docs/specs.md` | «Formato de una user story» (§4.1) | Edit en su sitio | R8 |
| `docs/user-stories.md` | «Secciones», «Varios issues» e «Importar» (§4.2) | Edit en su sitio | R9 |
| `docs/index.md` | Entrada `lote` (§4.5) | Edit en su sitio | R10 |

No se toca ninguna entrada de `dev_dirs`.

## 3. `scripts/issue_import.mjs`

**Constante nueva**, junto a las demás expresiones regulares:

```js
const PR_URL_RE = /\/pull\/[1-9]\d*$/; // url de un pull request
```

**`fetchIssue(number, root)`**

- `--json` pasa a `"number,title,body,state,url"`. Sigue siendo una llamada por número.
- `url` se lee del JSON sin valor por defecto. Si no es una cadena, lanza el
  `IssueImportError` existente «respuesta de gh no válida»: sin `url` no se sabe si es
  un PR y no se supone que no lo es.
- Devuelve `{ number, title, body, state, isPullRequest }`, con
  `isPullRequest: PR_URL_RE.test(url)`.

**Función privada nueva**, antes de `importIssue`:

```js
// Línea de una dependencia omitida tras consultarla.
const skipLine = (d, reason, from) => `[SKIP]  #${d} ${reason}: no se importa (dependencia de #${from})`;
```

**`importIssue`**

- Tras `const first = fetch(id)`: si `first.isPullRequest`, lanza
  `IssueImportError` con `#${id} es un pull request, no un issue: solo se importan issues`
  (R7; `main` antepone `[harness] ` y sale con 1).
- El conjunto `closed` pasa a `const omitted = new Map()`: número → motivo.
- Tras `fetch(d)`, el motivo es `"es un pull request"` si `dep.isPullRequest`, si no
  `"está cerrado"` si `dep.state === "CLOSED"`, si no `null`. Con motivo: se guarda en
  `omitted`, se añade `skipLine(d, motivo, current.number)` a `skipped` y se sigue con la
  siguiente referencia, sin encolarlo. El PR se comprueba **antes** que el cierre.
- Si `omitted.has(d)`, se añade otra `skipLine` para el issue actual, sin consultar de
  nuevo (lo que hoy hace `closed`).

**Lo que no cambia y por qué basta**

- `dependencies()` y `formatProblems()` siguen siendo puras. `PR #36` es una
  referencia `#<n>`, así que la línea «Depende de» es válida sin cambios (R6).
- `topoOrder` ignora las aristas a números que no están en el lote.
- Los errores de formato y de scope solo se calculan para los issues del lote (R5).
- El texto de `[SKIP]` de los issues cerrados y de los ya importados.
- Los `[SKIP]` solo se escriben si la importación termina con código 0, como hoy.

No hay excepciones nuevas: se reutiliza `IssueImportError`.

## 4. Textos

### 4.1 `docs/specs.md`, «Formato de una user story»

**a) «Línea "Depende de"».** Al final del párrafo se añade:

> Una referencia que es un **pull request** (en GitHub, issues y PRs comparten
> numeración) no es una dependencia: el importador lo detecta con `gh`, por la `url` de
> ese número y no por el texto que lo acompaña, y lo omite con `[SKIP]`. Así,
> `**Depende de:** #26 integrado en main (PR #36)` solo tiene la dependencia #26. Una
> línea que solo cita PRs es válida y no trae dependencias.

**b) «Errores del importador».** Tras la viñeta de la carpeta ya existente:

> - `[harness] #<n> es un pull request, no un issue: solo se importan issues` cuando el
>   número pedido en `import <id>` es un PR.

y en el párrafo siguiente, `(ya importado, no se puede consultar)` pasa a
`(ya importado, es un pull request, no se puede consultar)`.

**c) «Orden y dependencias».**

| Texto actual | Texto nuevo |
|--------------|-------------|
| «que no son issues ya importados (cualquier `status`) ni issues cerrados. Las importadas y las cerradas se omiten con `[SKIP]`;» | «que no son issues ya importados (cualquier `status`), issues cerrados ni pull requests. Las importadas, las cerradas y los pull requests se omiten con `[SKIP]` (un PR, con `[SKIP]  #<d> es un pull request: no se importa (dependencia de #<m>)`);» |

### 4.2 `docs/user-stories.md`

| Sección | Texto actual | Texto nuevo |
|---------|--------------|-------------|
| «Secciones», punto 4 | «el texto que la acompaña es libre.» | «el texto que la acompaña es libre. Puedes citar también un pull request (`#26 integrado en main (PR #36)`): el importador lo reconoce y no lo trata como dependencia.» |
| «Varios issues», paso 3 | «Las dependencias que ya son features importadas (cualquier estado) o issues cerrados no se importan: salen como `[SKIP]`.» | «Las dependencias que ya son features importadas (cualquier estado) o issues cerrados y los pull requests no se importan: salen como `[SKIP]`.» |
| «Importar», tras el primer párrafo | — | Párrafo nuevo: «`<id>` tiene que ser el número de un issue: si es el de un pull request, el importador lo rechaza con `#<id> es un pull request, no un issue: solo se importan issues`.» |

### 4.3 `.claude/commands/import-issue.md`

| Paso | Texto actual | Texto nuevo |
|------|--------------|-------------|
| 1 | «que no son issues ya importados ni issues cerrados.» | «que no son issues ya importados, issues cerrados ni pull requests.» |
| 1 | «Las dependencias ya importadas o cerradas salen como `[SKIP]`.» | «Las dependencias ya importadas o cerradas y los pull requests salen como `[SKIP]`.» |
| 3 | «issue ya importado, carpeta existente,» | «issue ya importado, el pedido es un pull request, carpeta existente,» |
| 3 | «(o, si es una carpeta existente, que elija otro slug)» | «(o, si es una carpeta existente, que elija otro slug; si el pedido es un pull request, que dé el número del issue)» |

### 4.4 `.claude/agents/leader.md`, «Importar issues»

| Paso | Texto actual | Texto nuevo |
|------|--------------|-------------|
| 1 | «que no son issues ya importados ni issues cerrados (esas salen como `[SKIP]` en stdout).» | «que no son issues ya importados, issues cerrados ni pull requests (esos salen como `[SKIP]` en stdout).» |
| 3 | «issue ya importado, carpeta existente,» | «issue ya importado, el pedido es un pull request, carpeta existente,» |
| 3 | «corrija cada problema listado según `docs/user-stories.md`, antes de reintentar.» | «corrija cada problema listado según `docs/user-stories.md` (o, si el pedido es un pull request, que dé el número del issue), antes de reintentar.» |

### 4.5 `docs/index.md`, entrada `lote`

«que aún no están importadas ni cerradas;» pasa a «que aún no están importadas ni
cerradas y no son pull requests;».

En todos los textos se ajustan los saltos de línea al ancho del archivo.

## 5. Alternativas descartadas

| Alternativa | Por qué no |
|-------------|------------|
| A1. Ignorar los `#<n>` precedidos de «PR» en el texto | El texto es libre («pull request #36», «#36 (PR)», «ver #36») y no se interpreta (R64 de la feature 25); la numeración de GitHub sí es fiable |
| A2. `gh pr view <n>` antes de cada consulta | Duplica las llamadas y obliga a distinguir «no es un PR» de un fallo de `gh` por el texto de stderr |
| A3. `gh api repos/{owner}/{repo}/issues/<n>` y su campo `pull_request` | Es un campo explícito, pero cambia el comando y los nombres de los campos y obliga a rehacer el tratamiento de errores, sin ganar nada frente a `url` |
| A4. Detectarlo por `state` (`MERGED`) | No cubre los PRs abiertos ni los cerrados sin fusionar |

## 6. Verificación

### 6.1 Arnés del importador

Se extrae de este documento a un directorio **fuera del repositorio** (`<DIR>`, ruta
absoluta escrita literalmente: el guard no expande variables en una redirección) y se
ejecuta contra `<IMP>`: antes de la promoción, el `scripts/issue_import.mjs` de una raíz
de `stage`; después, el del repositorio. No usa la red ni el `gh` real.

```bash
awk '/^```js arnes/{f=1;next} /^```$/{f=0} f' specs/$N/design.md > <DIR>/arnes.mjs
node <DIR>/arnes.mjs <IMP>
```

```js arnes.mjs
// Uso: node arnes.mjs <ruta de issue_import.mjs>
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const importer = path.resolve(process.argv[2]);
const T = fs.mkdtempSync(path.join(os.tmpdir(), "arnes49-"));
const story = (deps, scope = "- **Scope:** harness\n") =>
  "## Historia\n\nh\n\n## Contexto\n\nc\n\n## Criterios de aceptación\n\n- [ ] Criterio uno\n\n" +
  `## Orden y dependencias\n\n${scope}- **Orden de carga:** 1\n- **Depende de:** ${deps}\n- **Bloquea a:** ninguna.\n`;
const issues = {};
const add = (n, kind, state, body) =>
  (issues[n] = { number: n, title: `Titulo ${n}`, body, state, url: `https://github.com/ejemplo/repo/${kind}/${n}` });
add(301, "issues", "OPEN", story("issue #302 integrado en main (PR #310)"));
add(302, "issues", "CLOSED", story("ninguna."));
add(303, "issues", "OPEN", story("PR #310"));
add(304, "issues", "OPEN", story("#305, #310, #311, #312"));
add(305, "issues", "OPEN", story("PR #310"));
add(306, "issues", "OPEN", story("#307 (PR #310)"));
add(307, "issues", "OPEN", story("ninguna.", ""));
add(310, "pull", "MERGED", "Cambios.\n\n## Orden y dependencias\n\n- **Depende de:** #399\n");
add(311, "pull", "OPEN", "");
add(312, "pull", "CLOSED", "");

// gh simulado: registra cada llamada y devuelve solo los campos pedidos en --json
fs.mkdirSync(path.join(T, "bin"));
fs.writeFileSync(path.join(T, "issues.json"), JSON.stringify(issues));
fs.writeFileSync(
  path.join(T, "bin", "gh.mjs"),
  `import fs from "node:fs";
const T = new URL("../", import.meta.url), a = process.argv.slice(2);
fs.appendFileSync(new URL("calls.log", T), a.join(" ") + "\\n");
const i = JSON.parse(fs.readFileSync(new URL("issues.json", T), "utf8"))[a[2]];
if (!i) { console.error("GraphQL: Could not resolve to an issue or pull request"); process.exit(1); }
console.log(JSON.stringify(Object.fromEntries(a[4].split(",").map((k) => [k, i[k]]))));
`
);
if (process.platform === "win32") fs.writeFileSync(path.join(T, "bin", "gh.cmd"), '@node "%~dp0gh.mjs" %*\r\n');
else fs.writeFileSync(path.join(T, "bin", "gh"), '#!/bin/sh\nexec node "$(dirname "$0")/gh.mjs" "$@"\n', { mode: 0o755 });
const pathKey = Object.keys(process.env).find((k) => k.toUpperCase() === "PATH");
const env = { ...process.env, [pathKey]: path.join(T, "bin") + path.delimiter + process.env[pathKey] };

let k = 0;
for (const args of [["301"], ["303"], ["304"], ["306"], ["310"], ["311", "--scope", "app"], ["312"]]) {
  const root = path.join(T, `r${++k}`);
  fs.mkdirSync(path.join(root, "specs"), { recursive: true });
  spawnSync("git", ["init", "-q"], { cwd: root });
  spawnSync("git", ["remote", "add", "origin", "https://github.com/ejemplo/repo.git"], { cwd: root });
  fs.writeFileSync(path.join(T, "calls.log"), "");
  const r = spawnSync(process.execPath, [importer, "import", ...args, "--root", root], { env, encoding: "utf8" });
  const calls = fs.readFileSync(path.join(T, "calls.log"), "utf8").trim().split("\n").map((l) => l.split(" ")[2]);
  const specs = fs.readdirSync(path.join(root, "specs")).join(", ") || "(vacio)";
  console.log(`== P${k} import ${args.join(" ")} | codigo ${r.status} | gh: ${calls.join(", ")} | specs: ${specs}`);
  console.log((r.stdout + r.stderr).trimEnd());
}
fs.rmSync(T, { recursive: true, force: true });
```

En los casos, `SKIP-PR(d, m)` es
`[SKIP]  #d es un pull request: no se importa (dependencia de #m)` y `RECHAZO(n)` es
`[harness] #n es un pull request, no un issue: solo se importan issues`.

| Caso | Qué cubre | Código | Consultas a `gh` | Salida esperada | Carpetas en `specs/` | R<n> |
|------|-----------|--------|------------------|-----------------|----------------------|------|
| P1 `301` | `issue #302 integrado en main (PR #310)`: el caso del issue #37 | 0 | 301, 302, 310 | `[SKIP]  #302 está cerrado: no se importa (dependencia de #301)`, `SKIP-PR(310, 301)` y el `[OK]` de 301 | 301 | R2, R3, R4, R5, R14 |
| P2 `303` | «Depende de» cita solo un PR | 0 | 303, 310 | `SKIP-PR(310, 303)` y el `[OK]` de 303 | 303 | R4, R6 |
| P3 `304` | PR fusionado, abierto y cerrado; el mismo PR citado por dos issues; referencias sin la palabra «PR» | 0 | 304, 305, 310, 311, 312 | `SKIP-PR` de (310, 304), (311, 304), (312, 304) y (310, 305); `[OK]` de 305 y después de 304 | 304, 305 | R2, R3, R4 |
| P4 `306` | Una dependencia sin scope junto a un PR | 1 | 306, 307, 310 | Dos líneas: «no define su scope» de #307 y `dependencias sin scope, en el orden en que se importan: #307`. Nada sobre #310 | ninguna | R5 |
| P5 `310` | PR fusionado pedido, con «Depende de» en su body | 1 | 310 | Solo `RECHAZO(310)` | ninguna | R7 |
| P6 `311 --scope app` | PR abierto pedido, con `--scope` | 1 | 311 | Solo `RECHAZO(311)` | ninguna | R7 |
| P7 `312` | PR cerrado sin fusionar pedido | 1 | 312 | Solo `RECHAZO(312)` | ninguna | R7 |

Al redactar el spec se ejecutó contra el importador actual (los siete casos salen con
código 1 y errores de formato del PR; de P1 a P5 también consulta #399) y contra
un prototipo de §3 fuera del repositorio (los siete dan el resultado esperado).

### 6.2 Comprobaciones

| V | Comprobación | Resultado esperado | R<n> |
|---|--------------|--------------------|------|
| V1 | Arnés de §6.1 | La tabla de casos | R2-R7, R14 |
| V2 | `grep -n '"--json"' <IMP>` | Una sola línea, con `"number,title,body,state,url"` | R1 |
| V3 | `node <IMP> import 36 --root .` con el `gh` real (#36 es un PR fusionado de este repositorio); después `git status --short specs/` | Código 1 y solo `RECHAZO(36)`; la importación no añade nada a `specs/` | R1, R2, R7 |
| V4 | `grep -n "pull request" docs/specs.md docs/user-stories.md docs/index.md` y lectura contra §4.1, §4.2 y §4.5 | Los textos nuevos, en sus secciones | R8, R9, R10 |
| V5 | `grep -n "pull request" .claude/commands/import-issue.md .claude/agents/leader.md` y lectura contra §4.3 y §4.4 | Los textos nuevos, en los pasos 1 y 3 | R11, R12 |
| V6 | `node scripts/draft_flow.mjs check $N` antes y después de la promoción | Antes, código 1 y solo los tres archivos de R13; después, código 0. El commit de la promoción lleva `Agente: humano` | R13 |
| V7 | `./init.sh`; `ls specs/$N/draft` | Código 0; al cerrar, la carpeta no existe | R15 |

## 7. Riesgos

- **Dependencia de la forma de la `url`.** Si GitHub cambiara `/pull/<n>`, un PR
  volvería a tratarse como un issue, con los errores visibles de hoy; no se crearía nada
  incorrecto en silencio salvo que el body del PR fuera una user story válida.
- **Números inexistentes.** Un `#<n>` que no existe sigue siendo un error (R72 de la
  feature 25): no se confunde con un PR.
