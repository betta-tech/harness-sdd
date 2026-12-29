// init.mjs — Verificación e inicialización del entorno (sustituye la lógica de init.sh).
//
// Lo ejecuta el agente al COMENZAR una sesión y antes de declarar cualquier
// tarea como `done`. Si falla, la sesión no debe avanzar.
//
// Uso:
//   node scripts/init.mjs            # verificación completa
//   node scripts/init.mjs --tests    # hook PostToolUse: sin salida y código 0 (no ejecuta los tests del sistema)
//   node scripts/init.mjs --summary  # salida reducida (hook Stop)
//
// Valida los archivos y la estructura del harness; no ejecuta tests del harness, no lanza por sí
// mismo procesos de Python y no lee `examples/` (R76, R109). Comprueba que los enlaces locales de
// docs/index.md apunten a rutas existentes. Lee `dev_dirs` de harness.json (R103) y, por cada
// entrada, ejecuta los comandos de tests, de cobertura (100%) y de auditoría de `dev_commands`
// (también con --summary). De la auditoría lee el informe que deja el comando y falla por cada
// vulnerabilidad alta o crítica que no esté en <entrada>docs/pending-vulnerabilities.md.
//
// Salida: bloques marcados con [OK]/[WARN]/[FAIL]; código 0 si todo está bien.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

// `harness_common.mjs` e `issue_import.mjs` son archivos del harness (R77): si falta alguno, init
// debe informarlo con `[FAIL]  Falta archivo base: <ruta>` en vez de caerse al importarlo.
async function optionalImport(file) {
  try {
    return { mod: await import(file), error: null };
  } catch (err) {
    return { mod: null, error: err };
  }
}
const COMMON = await optionalImport("./harness_common.mjs");
const ISSUES = await optionalImport("./issue_import.mjs");
const common = COMMON.mod;
const checkIssues = ISSUES.mod ? ISSUES.mod.checkIssues : () => [];
const checkNames = ISSUES.mod ? ISSUES.mod.checkNames : () => [];

function checkNodeVersion() {
  if (common) return common.checkNodeVersion();
  const major = parseInt(String(process.versions.node).split(".")[0], 10);
  return major >= 26
    ? { ok: true, message: `Node.js ${process.versions.node}` }
    : { ok: false, message: `se requiere Node.js >= 26 (detectado ${process.versions.node})` };
}

const VALID_STATUS = new Set(["pending", "spec_ready", "in_progress", "done", "blocked"]);
const VALID_SCOPE = new Set(["harness", "app"]);
const REQUIRED = {
  name: "string",
  order: "int",
  title: "string",
  description: "string",
  status: "string",
  acceptance: "list",
};
// Campos vigentes de feature.json: los obligatorios, `scope` (obligatorio, con su propio mensaje) y el opcional `issue`.
const ALLOWED_FIELDS = new Set([...Object.keys(REQUIRED), "issue", "scope"]);
const TYPE_LABEL = { string: "str", int: "int", list: "list" };
const REQUIRES_SPEC = new Set(["spec_ready", "in_progress", "done"]);
const SPEC_FILES = ["requirements.md", "design.md", "tasks.md"];
// Archivos del harness (R77); su presencia se comprueba en la sección 2.
const BASE_FILES = [
  "AGENTS.md",
  "CLAUDE.md",
  "README.md",
  "CHECKPOINTS.md",
  "harness.json",
  "init.sh",
  "docs/architecture.md",
  "docs/conventions.md",
  "docs/specs.md",
  "docs/verification.md",
  "docs/enforcement.md",
  "docs/structure.md",
  "docs/installation.md",
  "docs/knowledge/index.md",
  "docs/protocol.md",
  "docs/index.md",
  ".claude/settings.json",
  ".claude/agents/leader.md",
  ".claude/agents/spec_author.md",
  ".claude/agents/implementer.md",
  ".claude/agents/reviewer.md",
  ".claude/agents/merger.md",
  ".claude/commands/import-issue.md",
  ".claude/commands/sync-main.md",
  ".claude/skills/handoff/SKILL.md",
  ".claude/hooks/guard.mjs",
  ".claude/hooks/protocol.mjs",
  ".claude/hooks/handoff.mjs",
  "scripts/harness_common.mjs",
  "scripts/harness_gate.mjs",
  "scripts/init.mjs",
  "scripts/issue_import.mjs",
  "scripts/branch_flow.mjs",
  "scripts/draft_flow.mjs",
  "githooks/pre-commit",
  "githooks/pre-merge-commit",
  ".github/workflows/harness.yml",
  "progress/history/_bootstrap.md",
];

// Documentos obligatorios de cada entrada de dev_dirs, relativos a la entrada (R48-R50).
const DEV_DIR_DOCS = [
  "docs/architecture.md",
  "docs/conventions.md",
  "docs/configuration.md",
  "docs/installation.md",
];

// Índice de referencias del harness cuyos enlaces se comprueban (sección 2).
const INDEX_FILE = "docs/index.md";
const EXTERNAL_LINK = /^[A-Za-z][A-Za-z0-9+.-]+:/; // esquema de 2+ caracteres (`C:` no cuenta)
const LINK_ERRORS = {
  broken: "enlace roto",
  outside: "enlace fuera del repositorio",
  absolute: "enlace absoluto (usa una ruta relativa)",
};

// Definiciones de agentes: lista de escritura y frontmatter (docs/enforcement.md, «Permisos por agente»).
const AGENTS_DIR = ".claude/agents";
const SESSION_AGENT = "leader"; // hereda el modelo y el effort de la sesión
const MODEL_ALIASES = ["sonnet", "opus", "haiku"];
const MODEL_ID = /^claude-[a-z0-9.-]+$/;
const EFFORT_LEVELS = ["low", "medium", "high", "xhigh", "max"];

// Tests, cobertura y auditoría de cada entrada de dev_dirs (ver el comentario de la sección 5).
const DEV_COMMANDS_KEY = "dev_commands";
// [tipo, etiqueta], en el orden en que se ejecutan.
const DEV_COMMAND_KINDS = [["test", "tests"], ["coverage", "cobertura"], ["audit", "auditoría"]];
const COVERAGE_IN_TEST_LABEL = "tests y cobertura"; // etiqueta de `test` cuando `coverage` es "test"
const OUTPUT_TAIL_LINES = 20;
const NOT_FOUND_EXIT = 127; // código de sh para «comando no encontrado»
const DEV_COMMAND_TIMEOUT_KEY = "dev_command_timeout_seconds";
const DEFAULT_DEV_COMMAND_TIMEOUT_S = 600; // 10 minutos por comando
const MAX_DEV_COMMAND_TIMEOUT_S = 86400;

// Informe de auditoría y listado de vulnerabilidades pendientes (docs/verification.md).
const AUDIT_REPORT_ENV = "HARNESS_AUDIT_REPORT";
const EXCEPTIONS_DOC = "docs/pending-vulnerabilities.md"; // relativo a la entrada de dev_dirs
const EXCEPTION_COLUMNS = [
  "Paquete", "Versión", "CVE o advisory", "Severidad", "Motivo", "Aprobada por", "Fecha", "Revisión",
];
const EXCEPTION_KEYS = ["pkg", "version", "advisory", "severity", "reason", "approver", "date", "review"];
const REPORT_SEVERITIES = ["critical", "high", "moderate", "medium", "low", "info"];
const COUNTED_SEVERITIES = ["critical", "high"]; // las que hacen fallar init sin excepción

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/** Motivos por los que `value` no es un dev_commands válido para `dirs` (vacío si lo es). Pura; no lanza. */
function validateDevCommands(value, dirs) {
  if (value === undefined) return []; // ausente: sus comandos quedan «no declarados»
  if (!isPlainObject(value)) return ["no es un objeto"];
  const kinds = DEV_COMMAND_KINDS.map(([kind]) => kind);
  const errors = [];
  for (const [dir, entry] of Object.entries(value)) {
    if (!dirs.includes(dir)) {
      errors.push(`'${dir}' no es una entrada de dev_dirs`);
    } else if (!isPlainObject(entry)) {
      errors.push(`'${dir}' no es un objeto`);
    } else {
      for (const [key, command] of Object.entries(entry)) {
        if (!kinds.includes(key)) errors.push(`'${dir}' tiene la clave no permitida '${key}'`);
        else if (typeof command !== "string" || !command.trim()) errors.push(`'${dir}'.${key} no es una cadena no vacía`);
      }
    }
  }
  return errors;
}

/**
 * Segundos del tiempo máximo según `config` (harness.json parseado): 600 si falta la clave,
 * su valor si es válida, null si es inválida. Pura; no lanza.
 */
function devCommandTimeout(config) {
  if (!Object.hasOwn(config, DEV_COMMAND_TIMEOUT_KEY)) return DEFAULT_DEV_COMMAND_TIMEOUT_S;
  const value = config[DEV_COMMAND_TIMEOUT_KEY];
  return Number.isInteger(value) && value >= 1 && value <= MAX_DEV_COMMAND_TIMEOUT_S ? value : null;
}

/** ¿El comando es `tbd` (sin espacios al principio ni al final, sin distinguir mayúsculas)? */
function isTbd(command) {
  return command.trim().toLowerCase() === "tbd";
}

function matchesType(value, type) {
  if (type === "int") return typeof value === "number" && Number.isInteger(value);
  if (type === "list") return Array.isArray(value);
  return typeof value === "string";
}

class Reporter {
  constructor({ color, capture }) {
    this.color = color;
    this.capture = capture;
    this.lines = [];
    this.failed = false;
  }
  emit(text) {
    this.lines.push(text);
    if (!this.capture) process.stdout.write(text + "\n");
  }
  tag(code, name, message) {
    const label = `[${name}]`;
    const pad = name === "OK" ? "    " : "  ";
    const colored = this.color ? `\x1b[${code}m${label}\x1b[0m` : label;
    this.emit(`${colored}${pad}${message}`);
  }
  ok(m) { this.tag("0;32", "OK", m); }
  warn(m) { this.tag("0;33", "WARN", m); }
  fail(m) { this.failed = true; this.tag("0;31", "FAIL", m); }
}

function sectionEnvironment(r) {
  r.emit("── 1. Verificando entorno ─────────────────────────────");
  const node = checkNodeVersion();
  if (!node.ok) {
    r.fail(`Node.js: ${node.message}`);
    return false;
  }
  r.ok(`node -> v${process.versions.node}`);
  r.ok("Versión de Node.js compatible (>= 26)");
  const git = spawnSync("git", ["--version"], { encoding: "utf8" });
  if (git.error || git.status !== 0) r.warn("git no está instalado: se omiten los chequeos de git");
  else r.ok(`git -> ${git.stdout.trim()}`);
  return true;
}

/** `line` sin sus spans de código en línea (cada uno queda como un espacio). Pura; no lanza. */
function stripCodeSpans(line) {
  const runs = [...line.matchAll(/`+/g)];
  let text = "";
  let from = 0;
  for (let i = 0; i < runs.length; i++) {
    // Un span se cierra con la siguiente secuencia de comillas invertidas de la misma longitud.
    const close = runs.findIndex((run, k) => k > i && run[0].length === runs[i][0].length);
    if (close < 0) continue;
    text += line.slice(from, runs[i].index) + " ";
    from = runs[close].index + runs[close][0].length;
    i = close;
  }
  return text + line.slice(from);
}

/**
 * Enlaces de `text`: [{ line, destination }] (en línea, imágenes y definiciones de referencia),
 * sin los de bloques de código cercados ni spans de código en línea. Pura; no lanza.
 */
export function markdownLinks(text) {
  const links = [];
  let fence = null; // secuencia que abrió el bloque cercado actual
  String(text).split(/\r?\n/).forEach((raw, index) => {
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(raw);
    if (fence) {
      // Cierra la misma marca, al menos igual de larga y sin nada detrás.
      if (marker && marker[1].startsWith(fence) && !marker[2].trim()) fence = null;
      return;
    }
    // Con ``` el resto de la línea no admite comillas invertidas (si las tiene, es un span).
    if (marker && !(marker[1].startsWith("`") && marker[2].includes("`"))) {
      fence = marker[1];
      return;
    }
    const add = (destination) => links.push({ line: index + 1, destination });
    let rest = stripCodeSpans(raw);
    const reference = /^\s{0,3}\[[^\]]+\]:\s*(\S+)/.exec(rest);
    if (reference) add(reference[1]);
    // Primero las imágenes, para ver también el enlace que envuelve a una: [![a](b)](c).
    rest = rest.replace(/!\[[^\]]*\]\(\s*([^)\s]+)(?:\s+"[^"]*")?\s*\)/g, (_, destination) => {
      add(destination);
      return " ";
    });
    for (const match of rest.matchAll(/\[(?:[^[\]]|\[[^[\]]*\])*\]\(\s*([^)\s]+)(?:\s+"[^"]*")?\s*\)/g)) {
      add(match[1]);
    }
  });
  return links;
}

/** ¿`rel` (relativa a `root`, separador `/`) existe con mayúsculas exactas en cada segmento? No lanza. */
function existsExactCase(root, rel) {
  try {
    let current = root;
    for (const segment of rel.split("/").filter((s) => s && s !== ".")) {
      if (!fs.readdirSync(current).includes(segment)) return false;
      current = path.join(current, segment);
    }
    const stat = fs.statSync(current);
    return rel.endsWith("/") ? stat.isDirectory() : stat.isFile() || stat.isDirectory();
  } catch {
    return false;
  }
}

/**
 * Clasifica un destino escrito en un documento de `baseDir` (relativo a `root`):
 * "external" | "fragment" | "absolute" | "outside" | "ok" | "broken". No lanza.
 */
export function classifyLink(destination, root, baseDir) {
  if (EXTERNAL_LINK.test(destination)) return "external";
  if (destination.startsWith("#")) return "fragment";
  let target = destination.split(/[#?]/)[0];
  try {
    target = decodeURIComponent(target);
  } catch {
    // Codificación no válida: se usa tal cual.
  }
  if (/^([\\/]|[A-Za-z]:)/.test(target)) return "absolute";
  const rel = path.posix.normalize(path.posix.join(baseDir, target));
  if (rel === ".." || rel.startsWith("../")) return "outside";
  return existsExactCase(root, rel) ? "ok" : "broken";
}

// Sección 2: cada enlace local de docs/index.md apunta a un archivo o directorio del repositorio,
// con las mayúsculas exactas (igual en Windows que en la CI). Limitaciones: no valida el fragmento
// `#sección`; no reconoce destinos entre <...> con espacios, enlaces cuyo texto o destino ocupa
// varias líneas ni enlaces HTML (<a href>); solo mira docs/index.md.
function checkIndexLinks(r) {
  // Si falta o no es un archivo, ya lo marca el bucle de BASE_FILES.
  if (!fs.existsSync(INDEX_FILE) || !fs.statSync(INDEX_FILE).isFile()) return;
  let text;
  try {
    text = fs.readFileSync(INDEX_FILE, "utf8");
  } catch (err) {
    r.fail(`${INDEX_FILE}: no se pudo leer: ${err.message}`);
    return;
  }
  let local = 0;
  let wrong = 0;
  for (const { line, destination } of markdownLinks(text)) {
    const kind = classifyLink(destination, ".", path.posix.dirname(INDEX_FILE));
    if (kind === "external" || kind === "fragment") continue;
    local += 1;
    if (kind === "ok") continue;
    wrong += 1;
    r.fail(`${INDEX_FILE}:${line}: ${LINK_ERRORS[kind]}: ${destination}`);
  }
  if (!local) r.fail(`${INDEX_FILE}: no contiene enlaces locales`);
  else if (!wrong) r.ok(`${INDEX_FILE}: ${local} enlaces locales apuntan a archivos existentes`);
}

function sectionBaseFiles(r) {
  r.emit("");
  r.emit("── 2. Verificando archivos base del arnés ──────────────");
  for (const f of BASE_FILES) {
    if (!fs.existsSync(f) || !fs.statSync(f).isFile()) r.fail(`Falta archivo base: ${f}`);
    else r.ok(`Existe ${f}`);
  }
  // Un módulo que existe pero no se puede cargar (p. ej. error de sintaxis) también es un fallo.
  for (const [file, loaded] of [["scripts/harness_common.mjs", COMMON], ["scripts/issue_import.mjs", ISSUES]]) {
    if (loaded.error && fs.existsSync(file)) r.fail(`No se pudo cargar ${file}: ${loaded.error.message}`);
  }
  checkIndexLinks(r);
}

function sectionFeatures(r) {
  r.emit("");
  r.emit("── 3. Validando features (specs/<name>/feature.json) ──");
  const errors = [];
  const features = [];
  const specsDir = "specs";
  const folders = fs.existsSync(specsDir)
    ? fs.readdirSync(specsDir).filter((d) => fs.statSync(path.join(specsDir, d)).isDirectory()).sort()
    : [];
  for (const folder of folders) {
    const file = path.join(specsDir, folder, "feature.json");
    if (!fs.existsSync(file)) {
      errors.push(`${specsDir}/${folder}/ no tiene feature.json`);
      continue;
    }
    const shown = `${specsDir}/${folder}/feature.json`;
    let f;
    try {
      f = JSON.parse(fs.readFileSync(file, "utf8"));
    } catch (e) {
      errors.push(`${shown}: JSON inválido (${e.message})`);
      continue;
    }
    if (f === null || typeof f !== "object" || Array.isArray(f)) {
      errors.push(`${shown}: debe ser un objeto JSON`);
      continue;
    }
    for (const [key, type] of Object.entries(REQUIRED)) {
      if (!matchesType(f[key], type)) errors.push(`${shown}: falta '${key}' o no es ${TYPE_LABEL[type]}`);
    }
    for (const key of Object.keys(f)) {
      if (!ALLOWED_FIELDS.has(key)) {
        errors.push(`${shown}: campo no permitido '${key}' (campos vigentes: ${[...ALLOWED_FIELDS].join(", ")})`);
      }
    }
    if (f.name !== folder) errors.push(`${shown}: 'name' (${f.name}) no coincide con la carpeta (${folder})`);
    if (!VALID_STATUS.has(f.status)) errors.push(`${shown}: estado inválido '${f.status}'`);
    if (!Object.hasOwn(f, "scope")) {
      errors.push(`${shown}: falta 'scope' (debe ser "harness" o "app")`);
    } else if (!VALID_SCOPE.has(f.scope)) {
      errors.push(`${shown}: 'scope' debe ser "harness" o "app" (valor: ${JSON.stringify(f.scope)})`);
    }
    if (!fs.existsSync(path.join(specsDir, folder, "history.md"))) {
      errors.push(`specs/${folder}/history.md no existe`);
    }
    if (REQUIRES_SPEC.has(f.status)) {
      for (const fname of SPEC_FILES) {
        if (!fs.existsSync(path.join(specsDir, folder, fname))) {
          errors.push(`feature ${folder} en ${f.status} sin specs/${folder}/${fname}`);
        }
      }
    }
    if (f.status === "done" && isDirectory(path.join(specsDir, folder, "draft"))) {
      errors.push(`specs/${folder}/draft/ existe con la feature en done (bórralo al cerrar; ver docs/enforcement.md)`);
    }
    features.push(f);
  }
  const inProgress = features.filter((f) => f.status === "in_progress").map((f) => f.name);
  if (inProgress.length > 1) {
    errors.push(
      `Hay ${inProgress.length} features en in_progress en esta rama (máximo 1): ${inProgress.join(", ")}`
    );
  }
  errors.push(...checkIssues("."));
  errors.push(...checkNames("."));
  if (errors.length) {
    for (const e of errors) r.fail(e);
    return;
  }
  r.ok(`${features.length} features válidas en specs/*/feature.json`);
  r.emit("");
  r.emit(`        ${"order".padStart(5)}  ${"status".padEnd(12)} name`);
  const sorted = [...features].sort((a, b) => a.order - b.order || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const f of sorted) {
    r.emit(`        ${String(f.order).padStart(5)}  ${f.status.padEnd(12)} ${f.name}`);
  }
}

function sectionHooks(r) {
  r.emit("");
  r.emit("── 4. Bloqueo del vibe coding ──────────────────────────");
  const inside = spawnSync("git", ["rev-parse", "--is-inside-work-tree"], { encoding: "utf8" });
  if (!inside.error && inside.status === 0) {
    const cur = spawnSync("git", ["config", "--get", "core.hooksPath"], { encoding: "utf8" });
    if ((cur.stdout || "").trim() !== "githooks") {
      spawnSync("git", ["config", "core.hooksPath", "githooks"], { encoding: "utf8" });
      r.ok("Instalado el pre-commit del harness (core.hooksPath=githooks)");
    } else {
      r.ok("Pre-commit del harness activo (core.hooksPath=githooks)");
    }
  } else {
    r.warn("No es un repositorio git: el pre-commit del harness no se instala");
  }
  let settings = {};
  try {
    settings = JSON.parse(fs.readFileSync(path.join(".claude", "settings.json"), "utf8")) || {};
  } catch {
    settings = {};
  }
  const preToolUse = JSON.stringify((settings.hooks || {}).PreToolUse || []);
  if (preToolUse.includes("guard.mjs") && settings.agent === "leader") {
    r.ok('Hook guard.mjs y agente leader configurados en .claude/settings.json');
  } else {
    r.fail('Falta el hook guard.mjs o "agent": "leader" en .claude/settings.json');
  }
  const missing = missingProtocolHooks(settings);
  if (!missing.length) r.ok("Hook protocol.mjs configurado en PreToolUse (Agent), SubagentStart, SubagentStop y Stop");
  else r.fail(`Falta el hook protocol.mjs en .claude/settings.json: ${missing.join(", ")}`);
  checkAgents(r);
}

// Eventos en los que `settings.json` no registra protocol.mjs (en PreToolUse, con matcher `Agent`).
function missingProtocolHooks(settings) {
  const hooks = settings.hooks || {};
  const runsProtocol = (entry) =>
    Array.isArray(entry && entry.hooks) && entry.hooks.some((h) => String(h && h.command).includes("protocol.mjs"));
  const registered = (event, filter = () => true) =>
    Array.isArray(hooks[event]) && hooks[event].some((entry) => runsProtocol(entry) && filter(entry));
  const missing = [];
  if (!registered("PreToolUse", (e) => String(e.matcher || "").split("|").includes("Agent"))) missing.push("PreToolUse (Agent)");
  if (!registered("SubagentStart")) missing.push("SubagentStart");
  if (!registered("SubagentStop")) missing.push("SubagentStop");
  if (!registered("Stop")) missing.push("Stop");
  return missing;
}

/** Claves `clave: valor` del bloque `---` inicial de `text` (sin YAML anidado). Pura; no lanza. */
function parseFrontmatter(text) {
  const lines = String(text).replace(/^﻿/, "").split(/\r?\n/);
  const data = {};
  if (lines[0].trim() !== "---") return data;
  const end = lines.findIndex((line, i) => i > 0 && line.trim() === "---");
  if (end < 0) return data;
  for (const line of lines.slice(1, end)) {
    const match = /^([A-Za-z][A-Za-z0-9_-]*):(.*)$/.exec(line);
    if (match) data[match[1]] = match[2].trim();
  }
  return data;
}

// Cada agente definido tiene su clave en agent_write_paths y, salvo el leader, `model` y `effort`.
function checkAgents(r) {
  if (!isDirectory(AGENTS_DIR)) return; // la sección 2 ya marca las definiciones que faltan
  let writePaths = null; // null: harness.json ausente o ilegible, ya marcado en otra sección
  try {
    writePaths = JSON.parse(fs.readFileSync("harness.json", "utf8")).agent_write_paths ?? {};
  } catch {
    writePaths = null;
  }
  let failed = false;
  const fail = (message) => {
    failed = true;
    r.fail(message);
  };
  for (const file of fs.readdirSync(AGENTS_DIR).filter((f) => f.endsWith(".md")).sort()) {
    const agent = file.slice(0, -".md".length);
    const shown = `${AGENTS_DIR}/${file}`;
    if (writePaths !== null && !Object.hasOwn(writePaths, agent)) {
      fail(`harness.json: agent_write_paths no declara el agente '${agent}' (${shown})`);
    }
    const front = parseFrontmatter(fs.readFileSync(shown, "utf8"));
    if (agent === SESSION_AGENT) {
      if (Object.hasOwn(front, "model") || Object.hasOwn(front, "effort")) {
        fail(`${shown}: el leader no declara 'model' ni 'effort' (hereda los de la sesión; ver docs/enforcement.md)`);
      }
      continue;
    }
    if (!MODEL_ALIASES.includes(front.model) && !MODEL_ID.test(front.model ?? "")) {
      fail(`${shown}: 'model' ausente o no válido (sonnet, opus, haiku o un id claude-...)`);
    }
    if (!EFFORT_LEVELS.includes(front.effort)) {
      fail(`${shown}: 'effort' ausente o no válido (${EFFORT_LEVELS.join(", ")})`);
    }
  }
  if (!failed) r.ok("Agentes con lista de escritura, model y effort definidos");
}

// Los documentos obligatorios se exigen aunque la entrada de dev_dirs todavía no exista (R48).
function checkDevDirDocs(r, dirs) {
  for (const dir of dirs) {
    for (const doc of DEV_DIR_DOCS) {
      const file = dir + doc;
      if (fs.existsSync(file) && fs.statSync(file).isFile()) r.ok(`Existe ${file}`);
      else r.fail(`Falta documento obligatorio: ${file}`);
    }
  }
}

function isDirectory(dir) {
  return fs.existsSync(dir) && fs.statSync(dir).isDirectory();
}

/** ¿El valor de `coverage` es `test` (recortado, sin distinguir mayúsculas)? Pura. */
function isCoverageInTest(command) {
  return typeof command === "string" && command.trim().toLowerCase() === "test";
}

/** Ejecuta `command` con sh -c en `dir`, con `timeoutS` segundos como máximo y el entorno `env`. No lanza. */
function runDevCommand(dir, command, timeoutS, env = process.env) {
  let res;
  try {
    // `exec 2>&1` combina stderr con stdout en el orden en que se producen; stdin ignorado.
    res = spawnSync("sh", ["-c", "exec 2>&1\n" + command], {
      cwd: dir,
      env,
      stdio: ["ignore", "pipe", "pipe"],
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
      timeout: timeoutS * 1000,
      killSignal: "SIGKILL",
    });
  } catch (error) {
    return { launched: false, timedOut: false, status: null, signal: null, error, output: "" };
  }
  const timedOut = res.error?.code === "ETIMEDOUT";
  return {
    launched: timedOut || !(res.error && !res.pid),
    timedOut,
    status: res.status,
    signal: res.signal,
    error: res.error ?? null,
    output: (res.stdout || "") + (res.stderr || ""),
  };
}

// Últimas líneas de la salida de un comando que falló, sin las vacías del final.
function emitOutputTail(r, output) {
  const lines = output.split("\n").map((line) => line.replace(/\r$/, ""));
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  for (const line of lines.slice(-OUTPUT_TAIL_LINES)) r.emit(`        | ${line}`);
}

// Fallos comunes a los tres tipos (tiempo máximo, `sh` no disponible y 127). True si emitió uno.
function reportLaunchFailure(r, dir, label, command, timeoutS, res) {
  // El tiempo máximo manda sobre el código: sh puede salir con 0 y dejar la salida abierta.
  if (res.timedOut) {
    r.fail(`${dir}: tiempo máximo agotado para ${label} (${timeoutS} s): ${command}`);
  } else if (!res.launched) {
    r.fail(`${dir}: no se pudo ejecutar sh para ${label}: ${res.error.message}`);
    return true;
  } else if (res.status === NOT_FOUND_EXIT) {
    r.fail(`${dir}: herramienta no disponible para ${label} (código ${NOT_FOUND_EXIT}): ${command}`);
  } else {
    return false;
  }
  emitOutputTail(r, res.output);
  return true;
}

function exitState(res) {
  return res.status !== null ? `código ${res.status}` : `señal ${res.signal}`;
}

// Resultado de un comando `test` o `coverage`. Con `coverageInTest`, `test` exige además el 100%.
function reportDevCommand(r, dir, kind, label, command, timeoutS, res, coverageInTest) {
  if (reportLaunchFailure(r, dir, label, command, timeoutS, res)) return;
  let passed = "tests en verde";
  let failed = "los tests fallaron";
  if (kind === "coverage") {
    passed = "cobertura al 100%";
    failed = "la cobertura no llega al 100% o no se pudo medir";
  } else if (coverageInTest) {
    passed = "tests en verde y cobertura al 100%";
    failed = "los tests fallaron o la cobertura no llega al 100%";
  }
  if (res.status === 0) {
    r.ok(`${dir}: ${passed} (${command})`);
    return;
  }
  r.fail(`${dir}: ${failed} (${exitState(res)}): ${command}`);
  emitOutputTail(r, res.output);
}

/** Fecha local de `date` como "AAAA-MM-DD". Pura. */
function localDate(date) {
  const pad = (n, size = 2) => String(n).padStart(size, "0");
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** ¿`text` es una fecha real "AAAA-MM-DD"? Pura. */
function isIsoDate(text) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return false;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

// Celdas de una línea de tabla markdown, sin los `|` de los extremos y sin espacios alrededor.
function tableCells(line) {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
}

// `paquete` entre acentos graves vale lo mismo que paquete.
function unquoteCell(cell) {
  return cell.length > 1 && cell.startsWith("`") && cell.endsWith("`") ? cell.slice(1, -1).trim() : cell;
}

/**
 * Excepciones y problemas del texto de un listado de vulnerabilidades pendientes:
 * { exceptions: [{ row, pkg, version, advisory, severity, reason, approver, date, review }], errors }.
 * Con algún problema no hay ninguna excepción (fail-closed). Pura; no lanza.
 */
export function parseExceptions(text) {
  const lines = String(text).split(/\r?\n/);
  const header = lines.findIndex((line) => {
    const cells = tableCells(line);
    return cells.length === EXCEPTION_COLUMNS.length && cells.every((cell, i) => cell === EXCEPTION_COLUMNS[i]);
  });
  if (header < 0) {
    const expected = `| ${EXCEPTION_COLUMNS.join(" | ")} |`;
    return { exceptions: [], errors: [`falta la tabla de vulnerabilidades pendientes (encabezado: ${expected})`] };
  }
  if (!tableCells(lines[header + 1] ?? "").every((cell) => /^:?-{3,}:?$/.test(cell))) {
    return { exceptions: [], errors: ["falta la línea separadora bajo el encabezado de la tabla"] };
  }
  const exceptions = [];
  const errors = [];
  let row = 0;
  for (let i = header + 2; i < lines.length && lines[i].trim().startsWith("|"); i++) {
    row += 1;
    const cells = tableCells(lines[i]).map(unquoteCell);
    if (cells.length !== EXCEPTION_COLUMNS.length) {
      errors.push(`fila ${row}: tiene ${cells.length} columnas (se esperan ${EXCEPTION_COLUMNS.length})`);
      continue;
    }
    cells.forEach((cell, c) => {
      const column = EXCEPTION_COLUMNS[c];
      if (!cell) errors.push(`fila ${row}: la columna '${column}' está vacía`);
      else if (EXCEPTION_KEYS[c] === "severity" && !COUNTED_SEVERITIES.includes(cell)) {
        errors.push(`fila ${row}: severidad '${cell}' no válida (high o critical)`);
      } else if ((EXCEPTION_KEYS[c] === "date" || EXCEPTION_KEYS[c] === "review") && !isIsoDate(cell)) {
        errors.push(`fila ${row}: la columna '${column}' no es una fecha AAAA-MM-DD válida`);
      }
    });
    exceptions.push({ row, ...Object.fromEntries(EXCEPTION_KEYS.map((key, c) => [key, cells[c]])) });
  }
  return { exceptions: errors.length ? [] : exceptions, errors };
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim() !== "";
}

function showValue(value) {
  try {
    return String(value);
  } catch {
    return JSON.stringify(value);
  }
}

/** Primer motivo por el que `value` (JSON ya parseado) no es un informe de auditoría válido, o null. Pura. */
export function auditReportError(value) {
  if (!isPlainObject(value) || !Array.isArray(value.vulnerabilities)) return "falta el array 'vulnerabilities'";
  for (const [index, vuln] of value.vulnerabilities.entries()) {
    const at = `vulnerabilidad ${index + 1}`;
    if (!isPlainObject(vuln)) return `${at}: no es un objeto`;
    for (const field of ["package", "version", "id"]) {
      if (!isNonEmptyString(vuln[field])) return `${at}: '${field}' no es una cadena no vacía`;
    }
    if (Object.hasOwn(vuln, "aliases") && !(Array.isArray(vuln.aliases) && vuln.aliases.every(isNonEmptyString))) {
      return `${at}: 'aliases' no es una lista de cadenas no vacías`;
    }
    if (!REPORT_SEVERITIES.includes(vuln.severity)) return `${at}: 'severity' no válida ('${showValue(vuln.severity)}')`;
    if (!Object.hasOwn(vuln, "fixed_version") || (vuln.fixed_version !== null && !isNonEmptyString(vuln.fixed_version))) {
      return `${at}: 'fixed_version' no es una cadena no vacía ni null`;
    }
  }
  return null;
}

/** Excepción que coincide con `vuln` (paquete, versión exacta y advisory o alias), o null. Pura. */
export function findException(vuln, exceptions) {
  const ids = [vuln.id, ...(vuln.aliases ?? [])].map((id) => id.toLowerCase());
  return (
    exceptions.find(
      (e) => e.pkg === vuln.package && e.version === vuln.version.trim() && ids.includes(e.advisory.toLowerCase())
    ) ?? null
  );
}

/**
 * Excepciones de `exceptions`, en su orden, con las que no coincide ningún elemento `high` o
 * `critical` de `vulnerabilities`. Pura.
 */
export function unmatchedExceptions(vulnerabilities, exceptions) {
  const counted = vulnerabilities.filter((vuln) => COUNTED_SEVERITIES.includes(vuln.severity));
  return exceptions.filter((e) => !counted.some((vuln) => findException(vuln, [e])));
}

// Excepciones aplicables a `dir`. Emite los problemas del listado ([FAIL]) o sus vencidas ([WARN]).
function loadExceptions(r, dir) {
  const file = dir + EXCEPTIONS_DOC;
  if (!fs.existsSync(file)) return [];
  let parsed;
  try {
    parsed = parseExceptions(fs.readFileSync(file, "utf8"));
  } catch (err) {
    r.fail(`${file}: no se pudo leer: ${err.message}`);
    return [];
  }
  for (const reason of parsed.errors) r.fail(`${file}: ${reason}`);
  const today = localDate(new Date());
  for (const e of parsed.exceptions.filter((x) => x.review < today)) {
    r.warn(`${file}: excepción vencida el ${e.review}: ${e.pkg}@${e.version} ${e.advisory}`);
  }
  return parsed.exceptions;
}

// Lee el informe que escribió el comando: { report } si es válido, { reason } si no.
function readAuditReport(file) {
  let text;
  try {
    text = fs.readFileSync(file, "utf8");
  } catch {
    return { reason: `no se escribió el archivo de ${AUDIT_REPORT_ENV}` };
  }
  let report;
  try {
    report = JSON.parse(text);
  } catch {
    return { reason: "no es JSON válido" };
  }
  const reason = auditReportError(report);
  return reason ? { reason } : { report };
}

// Aplica el umbral (altas y críticas) y las excepciones a un informe válido.
function reportVulnerabilities(r, dir, command, vulnerabilities, exceptions) {
  let unexcused = 0;
  let excused = 0;
  for (const vuln of vulnerabilities) {
    if (!COUNTED_SEVERITIES.includes(vuln.severity)) continue;
    const what = `${vuln.package}@${vuln.version} ${vuln.id}`;
    if (!findException(vuln, exceptions)) {
      unexcused += 1;
      const fix = vuln.fixed_version === null ? "sin versión parcheada" : `versión parcheada: ${vuln.fixed_version}`;
      r.fail(`${dir}: vulnerabilidad ${vuln.severity} sin excepción: ${what} (${fix})`);
      continue;
    }
    excused += 1;
    if (vuln.fixed_version !== null) {
      r.warn(
        `${dir}: ya salió una versión parcheada de una vulnerabilidad con excepción: ${what} ` +
          `(versión parcheada: ${vuln.fixed_version}): subir la versión y quitar la excepción`
      );
    }
  }
  for (const e of unmatchedExceptions(vulnerabilities, exceptions)) {
    r.warn(
      `${dir}${EXCEPTIONS_DOC}: excepción sin vulnerabilidad en la auditoría: ` +
        `${e.pkg}@${e.version} ${e.advisory}: quitar la excepción`
    );
  }
  if (unexcused) return;
  const outside = excused ? ` fuera de las excepciones (${excused} con excepción)` : "";
  r.ok(`${dir}: auditoría sin vulnerabilidades altas ni críticas${outside} (${command})`);
}

/** Listado de `dir`, comando `audit` y evaluación de su informe. Emite sus líneas; no lanza. */
function checkAudit(r, dir, command, timeoutS) {
  const shown = command.trim();
  const exceptions = loadExceptions(r, dir);
  let tmp;
  try {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), "harness-audit-"));
  } catch (err) {
    r.fail(`${dir}: no se pudo preparar el informe de auditoría: ${err.message}`);
    return;
  }
  try {
    // Con `/` la ruta se entiende igual en `sh` y en Node, también en Windows.
    const file = path.resolve(tmp, "report.json").replace(/\\/g, "/");
    const res = runDevCommand(dir, command, timeoutS, { ...process.env, [AUDIT_REPORT_ENV]: file });
    if (reportLaunchFailure(r, dir, "auditoría", shown, timeoutS, res)) return;
    if (res.status !== 0) {
      r.fail(`${dir}: la auditoría no se pudo completar (${exitState(res)}): ${shown}`);
      emitOutputTail(r, res.output);
      return;
    }
    const { report, reason } = readAuditReport(file);
    if (reason) {
      r.fail(`${dir}: informe de auditoría no válido (${reason}): ${shown}`);
      emitOutputTail(r, res.output);
      return;
    }
    reportVulnerabilities(r, dir, shown, report.vulnerabilities, exceptions);
  } finally {
    try {
      fs.rmSync(tmp, { recursive: true, force: true });
    } catch {
      // Un proceso que siga vivo puede retener el directorio: no cambia el resultado.
    }
  }
}

/** Emite las líneas de los comandos de dev_dirs. `config` es harness.json ya parseado. */
function checkDevCommands(r, dirs, config) {
  const commands = config[DEV_COMMANDS_KEY];
  const errors = validateDevCommands(commands, dirs);
  const timeoutS = devCommandTimeout(config);
  for (const reason of errors) r.fail(`harness.json: ${DEV_COMMANDS_KEY} inválido: ${reason}`);
  if (timeoutS === null) {
    r.fail(`harness.json: ${DEV_COMMAND_TIMEOUT_KEY} inválido: debe ser un entero entre 1 y ${MAX_DEV_COMMAND_TIMEOUT_S}`);
  }
  if (errors.length || timeoutS === null) return;
  for (const dir of dirs) {
    const entry = commands?.[dir] ?? {};
    for (const [kind] of DEV_COMMAND_KINDS) {
      if (entry[kind] === undefined) {
        const values = kind === "coverage" ? 'un comando, "tbd" o "test"' : 'un comando o "tbd"';
        r.fail(`harness.json: ${DEV_COMMANDS_KEY} no declara '${kind}' para '${dir}' (declara ${values})`);
      }
    }
    if (!isDirectory(dir)) {
      r.warn(`${dir}: el proyecto no existe todavía: no se ejecutan sus tests, su cobertura ni su auditoría`);
      continue;
    }
    const coverageInTest = isCoverageInTest(entry.coverage);
    for (const [kind, kindLabel] of DEV_COMMAND_KINDS) {
      if (entry[kind] === undefined) continue;
      if (kind === "coverage" && coverageInTest) continue; // la mide `test`: no se ejecuta dos veces
      const label = kind === "test" && coverageInTest ? COVERAGE_IN_TEST_LABEL : kindLabel;
      if (isTbd(entry[kind])) {
        r.warn(`${dir}: comando de ${label} por definir (tbd): no se ejecuta`);
        continue;
      }
      if (kind === "audit") {
        checkAudit(r, dir, entry[kind], timeoutS);
        continue;
      }
      const command = entry[kind].trim();
      const res = runDevCommand(dir, entry[kind], timeoutS);
      reportDevCommand(r, dir, kind, label, command, timeoutS, res, coverageInTest);
    }
  }
}

// Directorios de desarrollo, tests, cobertura y auditoría del sistema (R103-R105, R126).
//
// Con un `dev_dirs` válido, y después de exigir sus documentos, se ejecutan los comandos
// declarados en harness.json > `dev_commands` > <entrada>, en el orden `test`, `coverage`, `audit`
// (cada uno aunque el anterior haya fallado):
// - `dev_commands` o `dev_command_timeout_seconds` inválidos: [FAIL] y no se ejecuta nada.
// - Comando no declarado: [FAIL]. Valor `tbd` o proyecto inexistente: [WARN], no se ejecuta.
// - Cada comando se ejecuta con `sh -c`, con el directorio de trabajo en la entrada y sin
//   entrada estándar. Su salida solo se muestra (las últimas líneas) si falla.
// - 127 = herramienta no disponible. Tiempo máximo por comando (600 s salvo
//   `dev_command_timeout_seconds`). Al agotarse solo se termina `sh`: los procesos que lanzó el
//   comando pueden seguir vivos.
// - Cobertura: el comando que la mide termina con 0 solo si toda métrica está al 100%. Dos formas:
//   un comando `coverage` propio, o el valor "test" cuando el comando de tests ya falla por debajo
//   del 100% (se ejecuta una sola vez).
// - Auditoría: el comando escribe en la ruta de HARNESS_AUDIT_REPORT el informe JSON con todas las
//   vulnerabilidades y termina con 0 si se completó. El umbral y las excepciones los aplica init:
//   cada alta o crítica sin excepción es un [FAIL] en cada ejecución (no se guarda estado).
// - Excepciones: las filas de <entrada>docs/pending-vulnerabilities.md (vulnerabilidades pendientes
//   de parche), que coinciden por paquete, versión y advisory. Un listado no válido es un [FAIL] y
//   no aplica ninguna. Avisan ([WARN]) la excepción vencida, la que ya tiene versión parcheada y la
//   que no coincide con ninguna vulnerabilidad alta o crítica.
// Detalle en docs/verification.md.
function sectionSystem(r) {
  r.emit("");
  r.emit("── 5. Directorios de desarrollo y tests del sistema ────");
  if (!common) return; // la sección 2 ya marca la falta o el error de harness_common.mjs
  const { loadDevDirs, loadProtectedPaths, unprotectedDevDirs } = common;
  const dev = loadDevDirs(process.cwd());
  if (dev.status === "ok") {
    for (const dir of dev.dirs) {
      r.ok(`Directorio de desarrollo del sistema: ${dir} (${isDirectory(dir) ? "existe" : "no existe todavía"})`);
    }
    let protectedPaths;
    try {
      protectedPaths = loadProtectedPaths(process.cwd());
    } catch {
      protectedPaths = [];
    }
    for (const dir of unprotectedDevDirs(dev.dirs, protectedPaths)) {
      r.fail(`harness.json: dev_dirs '${dir}' no está cubierta por protected_paths`);
    }
    checkDevDirDocs(r, dev.dirs);
    let config = {};
    try {
      config = JSON.parse(fs.readFileSync("harness.json", "utf8"));
    } catch {
      // loadDevDirs acaba de leerlo: solo falla si cambia entre ambas lecturas.
    }
    checkDevCommands(r, dev.dirs, config);
  } else if (dev.status === "undefined") {
    r.warn("harness.json no define dev_dirs: no hay directorios de desarrollo del sistema");
  } else if (dev.status === "invalid" || dev.status === "invalid-json") {
    for (const reason of dev.errors) r.fail(`harness.json: dev_dirs inválido: ${reason}`);
  }
  // `missing-file`: nada (la sección 2 ya marca la falta de harness.json).
}

function sectionSummary(r) {
  r.emit("");
  r.emit("── 6. Resumen ──────────────────────────────────────────");
  if (!r.failed) r.ok("Entorno listo. Puedes empezar a trabajar.");
  else r.fail("Entorno NO está listo. Resuelve los errores antes de avanzar.");
}

export function main(argv) {
  const testsOnly = argv.includes("--tests");
  const summary = argv.includes("--summary");
  const r = new Reporter({ color: Boolean(process.stdout.isTTY) && !summary, capture: summary });

  // Hook PostToolUse: no ejecuta los tests del sistema; no escribe nada, no lee harness.json
  // y sale con 0.
  if (testsOnly) return 0;

  if (sectionEnvironment(r)) {
    sectionBaseFiles(r);
    sectionFeatures(r);
    sectionHooks(r);
    sectionSystem(r);
    sectionSummary(r);
  }
  if (summary) {
    const text = r.lines.join("\n");
    if (r.failed) {
      process.stdout.write(
        `[harness] init FALLÓ — revisa los errores antes de cerrar\n${text.split("\n").slice(-20).join("\n")}\n`
      );
    } else {
      process.stdout.write("[harness] init OK\n");
    }
  }
  return r.failed ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exitCode = main(process.argv.slice(2));
}
