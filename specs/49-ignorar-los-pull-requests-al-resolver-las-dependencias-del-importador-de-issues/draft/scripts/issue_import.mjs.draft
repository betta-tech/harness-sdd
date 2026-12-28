// Importa issues de GitHub (user stories) como features pendientes en specs/<name>/ y valida el campo `issue`.
//
// Uso:
//   node scripts/issue_import.mjs import <id> [--name <slug>] [--scope harness|app] [--root <dir>]
//   node scripts/issue_import.mjs slug <título>
//   node scripts/issue_import.mjs check-issues [--root <dir>]
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const CHECKBOX_RE = /^[ \t]*(?:[-*][ \t]+)?\[[ xX]\](?:[ \t]+(.*))?$/; // R1, R2
const CRITERION_RE = /^- \[ \][ \t]+\S/; // R22: criterio válido de una user story
const DEP_RE = /(?<![\p{L}\p{N}_/])#([1-9]\d*)(?![\p{L}\p{N}_])/gu; // R64: referencia de dependencia
const ATX_RE = /^[ \t]{0,3}(#{1,6})[ \t]+(.*?)[ \t#]*$/; // R3, R5
const BOLD_RE = /^[ \t]*\*\*(.+?):?\*\*:?[ \t]*$/; // R3, R5
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/; // R20, R25
export const NAME_RE = /^(\d+)-([a-z0-9]+(?:-[a-z0-9]+)*)$/; // R20
export const NO_CRITERIA_MSG = "no tiene criterios de aceptación en formato checklist"; // R13
export const SCOPES = ["harness", "app"]; // R21, R22, R27
const SCOPE_LINE_RE = /^[ \t]*(?:[-*][ \t]+)?\*\*scope(?::\*\*|\*\*:)[ \t]*(.*?)[ \t]*$/i; // R28: línea de scope
const PR_URL_RE = /\/pull\/[1-9]\d*$/; // url de un pull request
export const REQUIRED_SECTIONS = ["Historia", "Contexto", "Criterios de aceptación", "Orden y dependencias"]; // R19, R44
export const FORMAT_MSG = "no sigue el formato de user story (ver docs/user-stories.md):"; // R44

const HISTORY_TEMPLATE = `# Historia — {name}

> Bitácora de la feature \`{name}\`. La sección **Sesión actual** refleja el
> trabajo en curso y se vacía (vuelve a esta plantilla) al cerrar la sesión.
> La sección **Bitácora** es append-only: solo se añaden entradas al final.

## Sesión actual

- **Agente:** _—_
- **Inicio:** _—_

### Plan

_—_

### Notas

_—_

### Intervenciones del humano

_—_

### Próximo paso

_—_

## Bitácora

### {today} — {name} (importada del issue #{number})
- **Agente:** leader (import-issue).
- **Cambios:** alta de la feature en \`pending\` importada del issue #{number}.
- **Próximo:** el leader lanza el \`spec_author\`.
`;

/** Condición de rechazo del importador. */
export class IssueImportError extends Error {}

/** Error del entorno (git o gh ausentes o sin autenticar, sin remoto): corta la importación y se informa solo. R81 */
export class IssueEnvError extends IssueImportError {}

/** El issue no define su scope (M1, M2): el leader pregunta el scope al humano en lugar de pedir corregir el issue. R24-R26 */
class ScopeMissingError extends IssueImportError {}

/** Deriva un nombre [a-z0-9-]+ del título. */
export function slugify(title) {
  const norm = title.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
  const slug = norm.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  if (!slug) throw new IssueImportError("el título del issue no produce un nombre válido (a-z, 0-9, -)");
  return slug;
}

// Localiza un ejecutable en el PATH (con PATHEXT en Windows). Devuelve null si no está.
function which(cmd) {
  const dirs = (process.env.PATH || process.env.Path || "").split(path.delimiter).filter(Boolean);
  const exts =
    process.platform === "win32"
      ? ["", ...(process.env.PATHEXT || ".COM;.EXE;.BAT;.CMD").split(";").filter(Boolean)]
      : [""];
  for (const dir of dirs) {
    for (const ext of exts) {
      const full = path.join(dir, cmd + ext);
      try {
        if (fs.statSync(full).isFile()) return full;
      } catch {
        // sigue buscando
      }
    }
  }
  return null;
}

function run(file, args, cwd) {
  // En Windows los .cmd/.bat solo se pueden lanzar con shell; los argumentos
  // aquí son literales fijos (el id y las dependencias están validados como enteros
  // positivos), nunca texto del issue.
  if (process.platform === "win32" && /\.(cmd|bat)$/i.test(file)) {
    return spawnSync(`"${file}" ${args.join(" ")}`, { cwd, encoding: "utf8", shell: true });
  }
  return spawnSync(file, args, { cwd, encoding: "utf8" });
}

/** Verifica que exista el remoto origin. */
export function checkOrigin(root) {
  const git = which("git");
  if (git === null) throw new IssueEnvError("git no está instalado");
  const res = run(git, ["remote", "get-url", "origin"], root);
  if (res.error || res.status !== 0 || !(res.stdout || "").trim()) {
    throw new IssueEnvError("el repositorio no tiene un remoto 'origin' en GitHub");
  }
}

/** Consulta el issue con gh, sin shell para el contenido del issue. */
export function fetchIssue(number, root = ".") {
  number = Number(number);
  if (!Number.isInteger(number) || number <= 0) {
    throw new IssueImportError("el id del issue debe ser un entero positivo");
  }
  checkOrigin(root);
  const gh = which("gh");
  if (gh === null) throw new IssueEnvError("gh no está instalado");
  const res = run(gh, ["issue", "view", String(number), "--json", "number,title,body,state,url"], root); // R67, R78
  if (res.error) {
    throw new IssueEnvError(`gh no está instalado o no se puede ejecutar (${res.error.message})`);
  }
  if (res.status !== 0) {
    const err = (res.stderr || "").trim();
    const low = err.toLowerCase();
    if (low.includes("auth") || low.includes("log in") || low.includes("logged")) {
      throw new IssueEnvError(`gh no está autenticado: ${err}`);
    }
    if (low.includes("could not resolve") || low.includes("not found") || low.includes("no issue")) {
      throw new IssueImportError(`el issue #${number} no existe: ${err}`);
    }
    if (low.includes("remote") || low.includes("git repository")) {
      throw new IssueEnvError(`no hay remoto en GitHub: ${err}`);
    }
    throw new IssueImportError(`gh falló: ${err}`);
  }
  let title;
  let body;
  let state;
  let url;
  try {
    const data = JSON.parse(res.stdout);
    title = data.title;
    body = data.body ?? "";
    state = data.state ?? "OPEN";
    url = data.url; // sin valor por defecto: sin url no se sabe si es un PR
  } catch {
    throw new IssueImportError("respuesta de gh no válida");
  }
  if (typeof title !== "string" || typeof body !== "string" || typeof state !== "string" || typeof url !== "string") {
    throw new IssueImportError("respuesta de gh no válida");
  }
  return { number, title, body, state, isPullRequest: PR_URL_RE.test(url) };
}

/** Nivel de encabezado de una línea (1-6 ATX, 7 negrita) y su texto, o null. R3, R5 */
export function headingOf(line) {
  const atx = ATX_RE.exec(line);
  if (atx) return { level: atx[1].length, text: atx[2] };
  const bold = BOLD_RE.exec(line);
  if (bold) return { level: 7, text: bold[1] };
  return null;
}

// Texto sin acentos, en minúsculas y con los espacios internos colapsados.
function fold(text) {
  return text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ");
}

/** Texto normalizado de un encabezado: sin acentos, minúsculas, espacios colapsados, sin extremos ni ':' final. R20 */
export function normalizeHeading(text) {
  return fold(text).trim().replace(/:$/, "").trim();
}

/** true si el texto (sin acentos ni mayúsculas) contiene el nombre de la sección de criterios. R3 */
export function isCriteriaHeading(text) {
  const norm = normalizeHeading(text);
  return norm.includes("criterios de aceptacion") || norm.includes("acceptance criteria");
}

// Rango [start, end) de las líneas de la primera sección cuyo encabezado cumple `pred`, o null. R3-R6
function sectionRange(lines, pred) {
  const i = lines.findIndex((l) => {
    const h = headingOf(l);
    return h !== null && pred(h.text);
  });
  if (i < 0) return null;
  const level = headingOf(lines[i]).level;
  let end = lines.length;
  for (let j = i + 1; j < lines.length; j++) {
    const h = headingOf(lines[j]);
    if (h !== null && h.level <= level) {
      end = j;
      break;
    }
  }
  return { start: i + 1, end };
}

const splitLines = (body) => (body || "").split(/\r\n|\r|\n/);
const isDependenciesHeading = (text) => normalizeHeading(text) === "orden y dependencias";

/**
 * Valores (recortados y sin un par de comillas invertidas) de las líneas de scope de la sección
 * «Orden y dependencias» del body (texto normalizado igual), sin validar. [] si no hay. Pura, sin E/S. R28
 */
export function scopeLinesOf(body) {
  const lines = splitLines(body);
  const range = sectionRange(lines, isDependenciesHeading);
  if (range === null) return [];
  const values = [];
  for (const line of lines.slice(range.start, range.end)) {
    const m = SCOPE_LINE_RE.exec(line);
    if (!m) continue;
    const quoted = /^`([^`]*)`$/.exec(m[1]);
    values.push(quoted ? quoted[1] : m[1]);
  }
  return values;
}

/**
 * Scope final a partir del body y de `option` (el valor de --scope, solo para el issue pedido; null si no
 * se pasó). Lanza IssueImportError: scope repetido, no válido, que no coincide con `option` o, sin línea
 * ni `option`, que falta (`dependency` elige el mensaje de una dependencia del lote). R21-R27
 */
export function resolveScope(number, body, option = null, { dependency = false } = {}) {
  const values = scopeLinesOf(body);
  if (values.length > 1) {
    throw new IssueImportError(
      `el issue #${number} define el scope más de una vez en «Orden y dependencias»: deja una sola línea **Scope:**`
    );
  }
  if (values.length === 1) {
    const [w] = values;
    if (!SCOPES.includes(w)) {
      throw new IssueImportError(
        `el issue #${number} define un scope no válido en el body (valor: ${JSON.stringify(w)}): debe ser harness o app`
      );
    }
    if (option !== null && option !== w) {
      throw new IssueImportError(`--scope ${option} no coincide con el scope "${w}" del body del issue #${number}`);
    }
    return w;
  }
  if (option !== null) return option;
  const hint = 'línea "- **Scope:** harness|app" en «Orden y dependencias»';
  if (dependency) {
    throw new ScopeMissingError(
      `el issue #${number} no define su scope (${hint}): es una dependencia del lote y --scope solo vale para el issue pedido; ` +
        `pregunta al humano e impórtala primero con \`node scripts/issue_import.mjs import ${number} --scope harness|app\``
    );
  }
  throw new ScopeMissingError(
    `el issue #${number} no define su scope (${hint}): pregunta al humano y reintenta con --scope harness|app`
  );
}

/** Ítems de checklist del body (R1-R11). Puede devolver []. Pura, sin E/S. */
export function extractAcceptance(body) {
  const lines = splitLines(body);
  const range = sectionRange(lines, isCriteriaHeading);
  const start = range ? range.start : 0;
  const end = range ? range.end : lines.length;
  const items = [];
  for (const line of lines.slice(start, end)) {
    const m = CHECKBOX_RE.exec(line);
    if (!m) continue;
    const text = (m[1] ?? "").trim();
    if (text !== "") items.push(text);
  }
  return items;
}

/** Valor de la línea «Depende de» de la sección «Orden y dependencias», o null si no hay línea. R65 */
export function dependsOnValue(body) {
  const lines = splitLines(body);
  const range = sectionRange(lines, isDependenciesHeading);
  if (range === null) return null;
  for (const line of lines.slice(range.start, range.end)) {
    const clean = line.replace(/^[ \t]*[-*][ \t]+/, "").replaceAll("**", "");
    if (/^[ \t]*depende de[ \t]*:/.test(fold(clean))) {
      return clean.slice(clean.indexOf(":") + 1).trim();
    }
  }
  return null;
}

/** Dependencias del body: enteros distintos de las referencias `#<n>` de «Depende de», en orden. R64, R78 */
export function dependencies(body) {
  const value = dependsOnValue(body);
  if (value === null) return [];
  const out = [];
  for (const m of value.matchAll(DEP_RE)) {
    const n = Number(m[1]);
    if (Number.isSafeInteger(n) && !out.includes(n)) out.push(n);
  }
  return out;
}

/** Problemas de formato del body, en el orden de R47. [] si sigue el formato. R43-R47, R65, R66 */
export function formatProblems(body) {
  const lines = splitLines(body);
  const headings = lines.map((l) => headingOf(l)).filter((h) => h !== null);
  const has = (name) => headings.some((h) => normalizeHeading(h.text) === name);
  const criteria = sectionRange(lines, isCriteriaHeading);
  const present = [has("historia"), has("contexto"), criteria !== null, has("orden y dependencias")];
  const problems = [];
  REQUIRED_SECTIONS.forEach((section, i) => {
    if (!present[i]) problems.push(`  - falta la sección obligatoria «${section}»`);
  });
  if (present[3]) {
    const value = dependsOnValue(body);
    if (value === null) {
      problems.push("  - falta la línea «Depende de» en «Orden y dependencias»");
    } else if (dependencies(body).length === 0) {
      const word = fold(value).trim().replace(/\.$/, "");
      if (word !== "ninguna" && word !== "ninguno") {
        problems.push("  - «Depende de» no cita issues con la forma «#<n>» ni dice «ninguna»");
      }
    }
  }
  if (criteria !== null) {
    for (let i = criteria.start; i < criteria.end; i++) {
      const line = lines[i];
      if (line.trim() !== "" && !CRITERION_RE.test(line)) {
        problems.push(`  - línea ${i + 1}: «${line.trimEnd()}» no es un criterio con la forma «- [ ] <texto>»`);
      }
    }
  }
  return problems;
}

// true si el body tiene sección de criterios y esta no tiene ninguna línea no vacía. R48
function hasEmptyCriteriaSection(body) {
  const lines = splitLines(body);
  const range = sectionRange(lines, isCriteriaHeading);
  return range !== null && lines.slice(range.start, range.end).every((l) => l.trim() === "");
}

/**
 * Body sin la línea `# <título>` inicial si la primera línea no vacía la repite. Quita solo esa
 * línea y su terminador (`\r\n`, `\r` o `\n`): el resto del body queda byte a byte. R51
 */
export function stripTitleLine(body, title) {
  const lines = splitLines(body);
  const i = lines.findIndex((l) => l.trim() !== "");
  if (i < 0) return body;
  const h = headingOf(lines[i]);
  if (h === null || h.level !== 1 || h.text.trim() !== title.trim()) return body;
  // Posición del string original justo después del terminador de la línea i
  const terminator = /\r\n|\r|\n/g;
  let end = 0;
  for (let k = 0; k <= i; k++) {
    const m = terminator.exec(body);
    end = m === null ? body.length : m.index + m[0].length;
  }
  return body.slice(end);
}

/** Une errores en un único mensaje: cada uno en su línea `[harness] ` (main antepone el primero). R73 */
export function joinErrors(list) {
  return list.join("\n[harness] ");
}

/**
 * Orden topológico (R70) o { cycle: [a, b, …, a] } (R71).
 * graph: Map<n, n[]> con las dependencias de cada issue; solo cuentan las aristas entre sus claves.
 */
export function topoOrder(graph) {
  const deps = new Map();
  for (const [n, ds] of graph) deps.set(n, new Set(ds.filter((d) => graph.has(d))));
  const nodes = [...deps.keys()].sort((a, b) => a - b);
  const done = new Set();
  const order = [];
  while (order.length < nodes.length) {
    const next = nodes.find((n) => !done.has(n) && [...deps.get(n)].every((d) => done.has(d)));
    if (next === undefined) break;
    done.add(next);
    order.push(next);
  }
  if (order.length === nodes.length) return order;
  // Quedan nodos en un ciclo: se parte del menor y se sigue su menor dependencia restante hasta repetir.
  const seen = [];
  let cur = nodes.find((n) => !done.has(n));
  while (!seen.includes(cur)) {
    seen.push(cur);
    cur = Math.min(...[...deps.get(cur)].filter((d) => !done.has(d)));
  }
  const cycle = seen.slice(seen.indexOf(cur));
  const at = cycle.indexOf(Math.min(...cycle));
  const rotated = [...cycle.slice(at), ...cycle.slice(0, at)];
  return { cycle: [...rotated, rotated[0]] };
}

/** "<n>-<slug>". R24, R25 */
export function featureName(number, slug) {
  return `${number}-${slug}`;
}

/** true si s es yyyyMMddHHmm válido (12 dígitos, fecha y hora reales). R22 */
export function isValidTimestamp(s) {
  if (!/^\d{12}$/.test(s)) return false;
  const [y, M, d, H, m] = [s.slice(0, 4), s.slice(4, 6), s.slice(6, 8), s.slice(8, 10), s.slice(10, 12)].map(Number);
  const dt = new Date(Date.UTC(y, M - 1, d, H, m));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === M - 1 &&
    dt.getUTCDate() === d &&
    dt.getUTCHours() === H &&
    dt.getUTCMinutes() === m
  );
}

/** Motivos por los que `name` incumple R20-R22 dado `issue` (undefined si no hay). [] si es válido. */
export function nameErrors(name, issue) {
  const m = NAME_RE.exec(name);
  if (!m) return ["no cumple <prefijo>-<slug> (prefijo numérico y slug en minúsculas, números y '-')"];
  const prefix = m[1];
  if (isInt(issue)) {
    return prefix === String(issue) ? [] : [`el prefijo debe ser el número de issue ${issue}`];
  }
  return isValidTimestamp(prefix)
    ? []
    : ["el prefijo debe ser un timestamp yyyyMMddHHmm válido o, si viene de un issue, el campo 'issue'"];
}

function readFeatures(specsDir) {
  const out = [];
  let entries = [];
  try {
    entries = fs.readdirSync(specsDir).sort();
  } catch {
    return out;
  }
  for (const entry of entries) {
    const file = path.join(specsDir, entry, "feature.json");
    try {
      out.push([file, JSON.parse(fs.readFileSync(file, "utf8"))]);
    } catch {
      // sin feature.json o JSON inválido: lo reporta init
    }
  }
  return out;
}

const isInt = (v) => typeof v === "number" && Number.isInteger(v);

/** Nombre de la feature que ya tiene este issue, o null. */
export function findDuplicate(specsDir, number) {
  for (const [file, data] of readFeatures(specsDir)) {
    if (data && typeof data === "object" && data.issue === number) return path.basename(path.dirname(file));
  }
  return null;
}

// Mayor `order` existente + 10 (10 si no hay ninguno). R27
function nextOrder(specsDir) {
  const orders = readFeatures(specsDir)
    .map(([, d]) => (d && typeof d === "object" ? d.order : undefined))
    .filter(isInt);
  return orders.length ? Math.max(...orders) + 10 : 10;
}

function today() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/**
 * Todas las comprobaciones de un issue, sin escribir nada. Devuelve { name, folder, feature, errors,
 * scopeMissing } (feature sin `order`; `scopeMissing` es true si el issue no define su scope y no hay
 * `scope`). Solo el duplicado lanza en el acto; el resto se acumula en `errors` en el orden de R73 y R27:
 * slug, formato, criterios vacíos, scope y carpeta existente. `scope` es el valor de --scope y solo se pasa
 * para el issue pedido, nunca para una dependencia. R21-R27, R43-R51, R75, R81
 */
export function prepareFeature(specsDir, issue, slug = null, { dependency = false, scope = null } = {}) {
  const errors = [];
  let name = null;
  let folder = null;
  try {
    slug = slug !== null && slug !== undefined ? slug : slugify(issue.title);
    if (SLUG_RE.test(slug)) {
      name = featureName(issue.number, slug);
      folder = path.join(specsDir, name);
    } else {
      errors.push(`nombre inválido '${slug}': solo minúsculas, números y '-' (sin '-' al inicio, al final ni repetidos)`);
    }
  } catch (err) {
    if (!(err instanceof IssueImportError)) throw err;
    errors.push(err.message);
  }
  const dup = findDuplicate(specsDir, issue.number);
  if (dup) throw new IssueImportError(`el issue #${issue.number} ya fue importado: lo tiene la feature '${dup}'`);
  const problems = formatProblems(issue.body);
  if (problems.length > 0) errors.push([`el issue #${issue.number} ${FORMAT_MSG}`, ...problems].join("\n"));
  if (hasEmptyCriteriaSection(issue.body)) {
    errors.push(`el issue #${issue.number} ${NO_CRITERIA_MSG} del body`);
  }
  let resolvedScope = null;
  let scopeMissing = false;
  try {
    resolvedScope = resolveScope(issue.number, issue.body, scope, { dependency });
  } catch (err) {
    if (!(err instanceof IssueImportError)) throw err;
    errors.push(err.message);
    scopeMissing = err instanceof ScopeMissingError;
  }
  if (folder !== null && fs.existsSync(folder)) {
    errors.push(
      dependency
        ? `ya existe specs/${name}: importa primero la dependencia #${issue.number} con ` +
            `\`node scripts/issue_import.mjs import ${issue.number} --name <otro-slug>\` y reintenta`
        : `ya existe specs/${name}: el leader debe pedir otro slug al humano y reintentar con --name`
    );
  }
  const feature = {
    name,
    title: issue.title,
    description: stripTitleLine(issue.body, issue.title).trim() || issue.title,
    status: "pending",
    scope: resolvedScope,
    issue: issue.number,
    acceptance: extractAcceptance(issue.body),
  };
  return { name, folder, feature, errors, scopeMissing };
}

// Escribe feature.json (con `order` tras `name`) y history.md en `folder`. R28
function writeFeature(folder, feature, order) {
  const { name, ...rest } = feature;
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, "feature.json"), JSON.stringify({ name, order, ...rest }, null, 2) + "\n", "utf8");
  const history = HISTORY_TEMPLATE.replaceAll("{name}", name)
    .replaceAll("{today}", today())
    .replaceAll("{number}", String(feature.issue));
  fs.writeFileSync(path.join(folder, "history.md"), history, "utf8");
}

/** Crea specs/<name>/ desde el issue; devuelve el nombre. */
export function createFeature(root, issue, slug = null, scope = null) {
  const specsDir = path.join(root, "specs");
  const { name, folder, feature, errors } = prepareFeature(specsDir, issue, slug, { scope });
  if (errors.length > 0) throw new IssueImportError(joinErrors(errors));
  writeFeature(folder, feature, nextOrder(specsDir));
  return name;
}

// Línea de una dependencia omitida tras consultarla.
const skipLine = (d, reason, from) => `[SKIP]  #${d} ${reason}: no se importa (dependencia de #${from})`;

/**
 * Importa `<id>` y su lote (R67-R78). Consulta con `fetch(n)` (por defecto fetchIssue), valida todo
 * antes de escribir y devuelve { created: [{ name, number, order }], skipped: [línea] }.
 * Lanza IssueImportError sin haber creado nada (R72); informa todos los errores del lote juntos (R73, R81).
 */
export function importIssue(root, id, { slug = null, scope = null, fetch = (n) => fetchIssue(n, root) } = {}) {
  const specsDir = path.join(root, "specs");
  const dupId = findDuplicate(specsDir, id);
  if (dupId) throw new IssueImportError(`el issue #${id} ya fue importado: lo tiene la feature '${dupId}'`);
  const first = fetch(id); // un error del issue pedido o del entorno se informa solo (R81)
  if (first.isPullRequest) {
    throw new IssueImportError(`#${id} es un pull request, no un issue: solo se importan issues`);
  }
  const issues = new Map([[id, first]]); // issues consultados del lote
  const consultErrors = new Map(); // dependencias que no se pudieron consultar
  const omitted = new Map(); // dependencias omitidas tras consultarlas: número → motivo
  const skipped = [];
  const queue = [first];
  while (queue.length > 0) {
    const current = queue.shift();
    for (const d of dependencies(current.body)) {
      const imported = findDuplicate(specsDir, d);
      if (imported) {
        skipped.push(`[SKIP]  #${d} ya importado en specs/${imported}/ (dependencia de #${current.number})`); // R68
        continue;
      }
      if (omitted.has(d)) {
        skipped.push(skipLine(d, omitted.get(d), current.number));
        continue;
      }
      if (issues.has(d) || consultErrors.has(d)) continue;
      let dep;
      try {
        dep = fetch(d);
      } catch (err) {
        if (!(err instanceof IssueImportError) || err instanceof IssueEnvError) throw err;
        consultErrors.set(d, err.message.includes(`#${d}`) ? err.message : `issue #${d}: ${err.message}`);
        continue;
      }
      // El PR se comprueba antes que el cierre.
      const reason = dep.isPullRequest ? "es un pull request" : dep.state === "CLOSED" ? "está cerrado" : null;
      if (reason !== null) {
        omitted.set(d, reason);
        skipped.push(skipLine(d, reason, current.number)); // R69
        continue;
      }
      issues.set(d, dep);
      queue.push(dep);
    }
  }
  const graph = new Map([...issues].map(([n, issue]) => [n, dependencies(issue.body)]));
  const topo = topoOrder(graph);
  const cycle = Array.isArray(topo) ? null : topo.cycle;
  const order = Array.isArray(topo) ? topo : [...issues.keys()].sort((a, b) => a - b);
  const prepared = new Map();
  for (const n of order) {
    try {
      prepared.set(
        n,
        prepareFeature(specsDir, issues.get(n), n === id ? slug : null, {
          dependency: n !== id,
          scope: n === id ? scope : null, // --scope solo vale para el issue pedido (R23)
        })
      );
    } catch (err) {
      if (!(err instanceof IssueImportError)) throw err;
      prepared.set(n, { errors: [err.message] });
    }
  }
  const errors = [];
  for (const n of [...new Set([...issues.keys(), ...consultErrors.keys()])].sort((a, b) => a - b)) {
    if (consultErrors.has(n)) errors.push(consultErrors.get(n));
    else errors.push(...prepared.get(n).errors);
  }
  if (cycle === null) {
    // Orden en que el leader importa las dependencias sin scope, cada una con su --scope (R26)
    const missing = order.filter((n) => n !== id && prepared.get(n).scopeMissing);
    if (missing.length > 0) {
      errors.push(`dependencias sin scope, en el orden en que se importan: ${missing.map((n) => `#${n}`).join(", ")}`);
    }
  }
  if (cycle !== null) {
    errors.push(`las dependencias forman un ciclo: ${cycle.map((n) => `#${n}`).join(" → ")}; no se importa ningún issue`);
  }
  if (errors.length > 0) throw new IssueImportError(joinErrors(errors));
  const created = [];
  const folders = [];
  let nextValue = nextOrder(specsDir);
  try {
    for (const n of order) {
      const { name, folder, feature } = prepared.get(n);
      folders.push(folder);
      writeFeature(folder, feature, nextValue);
      created.push({ name, number: n, order: nextValue });
      nextValue += 10;
    }
  } catch (err) {
    for (const folder of folders) fs.rmSync(folder, { recursive: true, force: true });
    throw err;
  }
  return { created, skipped };
}

// Errores de `issue` inválido en los feature.json de specs/.
export function checkIssues(root = ".") {
  const errors = [];
  for (const [file, data] of readFeatures(path.join(root, "specs"))) {
    if (data && typeof data === "object" && !Array.isArray(data) && "issue" in data) {
      const val = data.issue;
      if (!isInt(val) || val <= 0) {
        errors.push(`${file}: 'issue' debe ser un entero positivo (valor: ${JSON.stringify(val)})`);
      }
    }
  }
  return errors;
}

// Errores de `name` inválido (R20-R22) en los feature.json de specs/.
export function checkNames(root = ".") {
  const errors = [];
  for (const [file, data] of readFeatures(path.join(root, "specs"))) {
    if (data && typeof data === "object" && !Array.isArray(data) && typeof data.name === "string") {
      for (const reason of nameErrors(data.name, data.issue)) {
        errors.push(`${file}: 'name' (${data.name}) ${reason}`);
      }
    }
  }
  return errors;
}

function parseOptions(args, allowed) {
  const opts = {};
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith("--") && allowed.includes(a.slice(2))) {
      if (i + 1 >= args.length) throw new IssueImportError(`falta el valor de ${a}`);
      opts[a.slice(2)] = args[++i];
    } else {
      positional.push(a);
    }
  }
  return { opts, positional };
}

export function main(argv) {
  const [cmd, ...rest] = argv;
  try {
    if (cmd === "slug") {
      if (rest.length !== 1) throw new IssueImportError("uso: issue_import.mjs slug <título>");
      console.log(slugify(rest[0]));
    } else if (cmd === "check-issues") {
      const { opts } = parseOptions(rest, ["root"]);
      const errors = checkIssues(opts.root || ".");
      for (const e of errors) console.log(`[FAIL]  ${e}`);
      return errors.length ? 1 : 0;
    } else if (cmd === "import") {
      const { opts, positional } = parseOptions(rest, ["name", "scope", "root"]);
      if (positional.length !== 1 || !/^-?\d+$/.test(positional[0])) {
        throw new IssueImportError("uso: issue_import.mjs import <id> [--name <slug>] [--scope harness|app] [--root <dir>]");
      }
      const id = Number(positional[0]);
      if (id <= 0) throw new IssueImportError("el id del issue debe ser un entero positivo");
      if (opts.scope !== undefined && !SCOPES.includes(opts.scope)) {
        throw new IssueImportError(`--scope debe ser harness o app (valor: ${JSON.stringify(opts.scope)})`); // antes de consultar con gh
      }
      const result = importIssue(opts.root || ".", id, { slug: opts.name ?? null, scope: opts.scope ?? null });
      for (const line of result.skipped) console.log(line);
      for (const c of result.created) {
        console.log(`[OK]    feature specs/${c.name}/ creada desde el issue #${c.number} (pending, order ${c.order})`); // R76
      }
    } else {
      throw new IssueImportError("uso: issue_import.mjs import <id> [--name <slug>] [--scope harness|app] | slug <título> | check-issues");
    }
  } catch (err) {
    if (err instanceof IssueImportError) {
      process.stderr.write(`[harness] ${err.message}\n`);
      return 1;
    }
    throw err;
  }
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exitCode = main(process.argv.slice(2));
}
