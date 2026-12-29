// Hook de handoff: al final de cada turno del leader escribe, fuera del repositorio, el estado de la feature y su último mensaje, sin usar el modelo. Ver docs/enforcement.md.
//
// Evento: Stop (cualquier otro sale con 0). Solo escribe `<carpeta madre>/handoff_<repo>_<name>.md`.
// Código 0 sin errores; 1 ante cualquier error, con una línea en stderr. No bloquea nada: nunca
// escribe en stdout ni sale con 2.
//
// Bootstrap como protocol.mjs: solo módulos `node:*` estáticos; los del harness se cargan con
// import() dinámico después de comprobar la versión de Node.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const AUTO_ENV = "HARNESS_HANDOFF_AUTO";
const HOOK_MARK = /^> Lo escribió el hook/m; // encabezado de los handoff que escribe este hook
const CITED_COMMIT = /commit `([0-9a-f]{4,40})`/g;
const NO_DATA = "sin dato";
const NO_ROUNDS = "sin vueltas";
const MAX_MESSAGE = 5000;
const CUT_MARK = "[…]";

/** Salida de git en `root`, sin tocar el índice; lanza si no se puede ejecutar o sale con error. */
function git(args, root) {
  const res = spawnSync("git", ["--no-optional-locks", ...args], {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  if (res.error) throw new Error("no se pudo ejecutar git: " + res.error.message);
  if (res.status !== 0) throw new Error("git " + args[0] + " falló: " + String(res.stderr || "").trim());
  return res.stdout;
}

/** Valor de `read()`, o `fallback` si lanza o no lo hay: un dato que falta no impide escribir los demás. */
function orElse(read, fallback = NO_DATA) {
  try {
    return read() ?? fallback;
  } catch {
    return fallback;
  }
}

/** Ruta del handoff de `name`: `<carpeta madre del repo principal>/handoff_<repo>_<name>.md`. */
function handoffPath(root, name) {
  const lines = git(["rev-parse", "--path-format=absolute", "--git-common-dir"], root).split(/\r?\n/).filter(Boolean);
  const [common] = lines;
  const repo = lines.length === 1 && common.endsWith("/.git") && path.isAbsolute(common) ? path.dirname(common) : "";
  if (!path.basename(repo)) throw new Error("git no dio la carpeta .git común: " + lines.join(" "));
  return path.join(path.dirname(repo), "handoff_" + path.basename(repo) + "_" + name + ".md");
}

/** ¿El handoff que hay lo escribió la skill y cita el commit de HEAD? */
function isCurrentSkillHandoff(file, root) {
  let text;
  try {
    text = fs.readFileSync(file, "utf8");
  } catch (err) {
    if (err && err.code === "ENOENT") return false;
    throw err;
  }
  if (HOOK_MARK.test(text)) return false;
  const head = git(["rev-parse", "HEAD"], root).trim();
  return [...text.matchAll(CITED_COMMIT)].some((match) => head.startsWith(match[1]));
}

/** Líneas de la «Sesión actual» de history.md (hasta el siguiente encabezado `## `). */
function currentSession(root, name) {
  const lines = fs.readFileSync(path.join(root, "specs", name, "history.md"), "utf8").split(/\r?\n/);
  const start = lines.findIndex((line) => line.trim() === "## Sesión actual");
  if (start < 0) return [];
  const end = lines.findIndex((line, i) => i > start && line.startsWith("## "));
  return lines.slice(start + 1, end < 0 ? lines.length : end);
}

/** Última nota `vuelta <k>/3 — <veredicto>` de la sesión. */
function lastRound(session) {
  if (!session.length) return NO_DATA;
  const rounds = [...session.join("\n").matchAll(/vuelta (\d+)\/3 — ([A-Z_]{2,})/g)];
  const last = rounds.at(-1);
  return last ? "vuelta " + last[1] + "/3, " + last[2] : NO_ROUNDS;
}

/** Texto de «Próximo paso» de la sesión; las líneas que siguen a la primera quedan sangradas. */
function nextStep(session) {
  const start = session.findIndex((line) => line.trim() === "### Próximo paso");
  if (start < 0) return "";
  const end = session.findIndex((line, i) => i > start && line.startsWith("### "));
  const lines = session.slice(start + 1, end < 0 ? session.length : end).filter((line) => line.trim() !== "");
  const text = lines.join("\n  ").trim();
  return text === "_—_" ? "" : text;
}

/** Rutas con cambios sin commitear (sin `.claude/settings.local.json`); '' si no hay. */
function uncommitted(root) {
  const records = git(["status", "--porcelain=v1", "-z", "--no-renames"], root).split("\0").filter(Boolean);
  return records
    .map((record) => record.slice(3))
    .filter((rel) => rel !== ".claude/settings.local.json")
    .map((rel) => "`" + rel + "`")
    .join(", ");
}

const oneLine = (value) => String(value ?? "").replace(/\s+/g, " ").trim();

/** `agent_type` y `description` de cada subagente en segundo plano; '' si no hay. */
function runningSubagents(tasks) {
  if (!Array.isArray(tasks)) return "";
  return tasks
    .filter((task) => task && task.type === "subagent")
    .map((task) => (oneLine(task.agent_type) || NO_DATA) + " (" + (oneLine(task.description) || NO_DATA) + ")")
    .join("; ");
}

/** Línea de promoción pendiente según draft_flow.mjs, o '' si no hay. */
function promotionLine(root, name, merging) {
  const script = path.join(root, "scripts", "draft_flow.mjs");
  const res = spawnSync(process.execPath, [script, merging ? "merge-command" : "command", name], {
    cwd: root,
    encoding: "utf8",
  });
  const out = res.status === 0 ? String(res.stdout).trim() : "";
  return out.startsWith("[OK]") ? "" : out;
}

/** Informes `process_*.md` de la feature, como rutas relativas. */
function reports(root, name) {
  return fs
    .readdirSync(path.join(root, "specs", name))
    .filter((file) => file.startsWith("process_") && file.endsWith(".md"))
    .sort()
    .map((file) => "specs/" + name + "/" + file);
}

/** El mensaje entero hasta MAX_MESSAGE caracteres; si es más largo, su final. */
function lastMessage(message) {
  if (typeof message !== "string" || !message.trim()) return NO_DATA;
  const chars = Array.from(message);
  return chars.length > MAX_MESSAGE ? CUT_MARK + "\n" + chars.slice(-MAX_MESSAGE).join("") : message;
}

/** Fecha y hora local "AAAA-MM-DD HH:mm". */
function localStamp(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return (
    date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate()) + " " +
    pad(date.getHours()) + ":" + pad(date.getMinutes())
  );
}

/** Texto completo del handoff de `name`. */
function render(root, name, data, merging) {
  const branch = orElse(() => git(["branch", "--show-current"], root).trim());
  const worktree = orElse(() => git(["rev-parse", "--show-toplevel"], root).trim());
  const status = orElse(
    () => JSON.parse(fs.readFileSync(path.join(root, "specs", name, "feature.json"), "utf8")).status
  );
  const session = orElse(() => currentSession(root, name), []);
  const commit = orElse(() => {
    const [hash, subject] = git(["log", "-1", "--format=%h%x1f%s"], root).trim().split("\x1f");
    return "`" + hash + "` " + subject;
  });
  const changes = orElse(() => uncommitted(root));
  const running = runningSubagents(data.background_tasks);
  const promotion = orElse(() => promotionLine(root, name, merging), "");
  const toRead = ["`specs/" + name + "/history.md`, «Sesión actual»"].concat(
    orElse(() => reports(root, name), []).map((report) => "`" + report + "`")
  );

  const lines = [
    "# Handoff — " + name,
    "",
    "> Lo escribió el hook al final de un turno, el " + localStamp(new Date()) + ". Es un resumen: si",
    "> difiere del repositorio, vale el repositorio. No sustituye ninguna aprobación del humano.",
    "",
    "- **Rama:** `" + branch + "`, en el worktree `" + worktree + "`",
    "- **Feature:** `" + name + "` — `" + status + "` — " + lastRound(session),
    "- **Último commit:** " + commit,
  ];
  if (changes) lines.push("- **Sin commitear:** " + changes);
  if (running) lines.push("- **En curso:** " + running);
  lines.push("- **Próximo paso:** " + (nextStep(session) || NO_DATA), "");
  if (promotion) lines.push("## Promoción pendiente", "", "```bash", promotion, "```", "");
  lines.push("## Leer primero", "", ...toRead.map((item, i) => i + 1 + ". " + item), "");
  lines.push("## Último mensaje del leader", "", lastMessage(data.last_assistant_message), "");
  return lines.join("\n");
}

export async function main() {
  const nodeMajor = parseInt(String(process.versions.node).split(".")[0], 10);
  if (!(nodeMajor >= 26)) throw new Error("se requiere Node.js >= 26 (detectado " + process.versions.node + ")");
  const data = JSON.parse(fs.readFileSync(0, "utf8"));
  if (data?.hook_event_name !== "Stop") return;
  if (process.env[AUTO_ENV] === "0") return;
  const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const { onFeatureBranch } = await import(new URL("./protocol.mjs", import.meta.url).href);
  if (!onFeatureBranch(root)) return;
  const common = await import(new URL("../../scripts/harness_common.mjs", import.meta.url).href);
  const name = common.branchFeature(common.currentBranchName(root));
  if (!name) return;
  const file = handoffPath(root, name);
  if (isCurrentSkillHandoff(file, root)) return;
  fs.writeFileSync(file, render(root, name, data, common.mergeInProgress(root)), "utf8");
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    await main();
  } catch (err) {
    process.stderr.write("[harness] Handoff: " + oneLine(err && err.message ? err.message : err) + "\n");
    process.exitCode = 1;
  }
}
