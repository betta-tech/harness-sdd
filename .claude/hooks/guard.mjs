// Hook PreToolUse: impide editar rutas protegidas fuera del implementer y
// archivos de enforcement también a él, restringe commits/push/merge al leader, limita al merger a los archivos en
// conflicto, aplica la lista de escritura de cada agente (agent_write_paths) y, en la rama de una
// feature, limita lo que se modifica al ámbito de su `scope` (regla de scope).
// Ver docs/enforcement.md.
//
// Sale con código 2 (bloqueo) y explica el motivo por stderr.
//
// Bootstrap: solo se importan de forma estática módulos `node:*` (válidos desde
// Node 14.8, con top-level await); los módulos del harness se cargan con import()
// dinámico después de comprobar la versión, para poder avisar con un mensaje claro
// si es vieja (en vez de fallar con un error de sintaxis que Claude Code dejaría pasar).
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const nodeMajor = parseInt(String(process.versions.node).split(".")[0], 10);
if (!(nodeMajor >= 26)) {
  process.stderr.write(
    "[harness] Bloqueado: se requiere Node.js >= 26 (detectado " + process.versions.node + "). " +
      "Instala Node.js >= 26 y vuelve a intentarlo (ver README.md).\n"
  );
  process.exit(2);
}

const common = await import(new URL("../../scripts/harness_common.mjs", import.meta.url).href);
const {
  CODE_WRITERS, COMMITTERS, CONFLICT_WRITERS, ENFORCEMENT_PATHS, agentAllows, agentPatterns, bypassEnabled,
  branchFeature, conflictAllows, conflictedFiles, currentBranchName, draftPathFor, isEnforcement, isProtected,
  loadAgentWritePaths, loadDevDirs, loadProtectedPaths, mergeInProgress, relativeToRoot, scopeAllows,
  scopeContext, scopeMessage, unmergedFiles,
} = common;

const FILE_TOOLS = {
  Edit: "file_path",
  Write: "file_path",
  MultiEdit: "file_path",
  NotebookEdit: "notebook_path",
};
const WRITE_COMMANDS = new Set([
  "rm", "mv", "cp", "touch", "mkdir", "rmdir", "tee", "truncate", "ln",
  "chmod", "install", "dd", "patch", "unlink", "rsync",
]);
const GIT_WRITE_SUBCOMMANDS = new Set(["checkout", "restore", "rm", "mv", "apply", "am"]);
const INLINE_INTERPRETERS = new Set(["python", "python3", "py", "node", "perl", "ruby"]);
// Comandos que pueden ejecutar el texto que reciben (R55): el cuerpo de un heredoc
// dirigido a ellos se sigue analizando como comandos.
const EXEC_CONSUMERS = new Set([
  "sh", "bash", "zsh", "dash", "ksh", "fish", "node", "python", "python3", "py",
  "perl", "ruby", "eval", "source", ".", "xargs",
]);
const SEGMENT_SPLIT = /&&|\|\||;|\||\n/;
// Redirección a archivo: `>`, `>>`, `N>`, `N>>`, `&>`, `&>>`, `>|` y `>&archivo`. La
// duplicación de descriptores (`>&N`, `N>&M`, `>&-`) se excluye con el lookahead; en
// cualquier otro caso `>&palabra` redirige stdout y stderr a un archivo.
const REDIRECT = />{1,2}\|?(?:&(?!\s*(?:\d+-?|-)(?=[\s;&|<>)]|$))\s*)?\s*([^\s;&|<>]+)/g;
// Comandos que no ejecutan sus argumentos: solo en ellos un literal entre comillas es
// texto inerte (R52). Cualquier otro comando es fail-closed: sus literales se analizan.
const INERT_COMMANDS = new Set([
  "echo", "printf", "cat", "grep", "egrep", "fgrep", "rg", "wc", "head", "tail", "ls", "test",
  "[", "[[", "git", "git.exe", "pwd", "true", "false", "sort", "uniq", "diff", "cut", "tr", "less",
  "more", "stat", "file", "which", "type", "basename", "dirname", "realpath", "readlink", "date",
  "sleep", "cd", "du", "df", "nl", "tac", "rev", "cmp", "md5sum", "sha1sum", "sha256sum", "cksum",
]);
// Subcomandos de git que ejecutan texto de sus argumentos (`rebase`/`difftool` con `-x` se
// comprueban aparte); un `git` con alguno de ellos no es inerte (regla estructural (i)).
const GIT_EXEC_SUBCOMMANDS = new Set(["submodule", "filter-branch", "bisect"]);
// Shells que ejecutan el texto de `-c` (R55, R59).
const SHELLS = new Set(["sh", "bash", "zsh", "dash", "ksh", "fish"]);
const ENV_ASSIGN = /^[A-Za-z_][A-Za-z0-9_]*=/;
const EXEC_PS = /\b(invoke-expression|iex|powershell|pwsh)\b|&\s*[$(@]/i;
// Evaluadores de texto de PowerShell/cmd (sin `.exe`, en minúsculas).
const PS_EVALUATORS = new Set(["powershell", "pwsh", "cmd"]);

// Cmdlets y alias de PowerShell que escriben, mueven o borran (en minúsculas).
const PS_WRITE_COMMANDS = new Set([
  "set-content", "add-content", "out-file", "clear-content", "new-item", "remove-item",
  "move-item", "copy-item", "rename-item", "tee-object", "set-item", "export-csv",
  "export-clixml", "set-itemproperty", "clear-item", "write-output-file",
  "sc", "ac", "ni", "ri", "rm", "del", "mv", "cp", "ren", "rni", "mi", "ci", "cpi",
  "erase", "rd", "rmdir", "move", "copy", "mkdir", "md", "clc", "tee", "si",
]);
const PS_REMOVE_LIKE = new Set(["remove-item", "ri", "rm", "del", "erase", "rd", "rmdir", "new-item", "ni", "mkdir", "md"]);
const PS_COPY = new Set(["copy-item", "cp", "copy", "cpi", "ci"]);
const PS_MOVE = new Set(["move-item", "mv", "move", "mi"]);
const PS_PATH_PARAMS = new Set(["path", "filepath", "literalpath", "destination", "pspath", "lp"]);
const PS_VALUE_PARAMS = new Set([
  "value", "encoding", "itemtype", "filter", "include", "exclude", "stream", "width", "delimiter",
  "inputobject", "name", "newname", "type", "credential", "variable",
]);
const PS_DOTNET_WRITE =
  /\[(System\.)?IO\.(File|Directory)\]::(Write\w*|Append\w*|Delete|Copy|Move|Create\w*)/i;
const PS_DOTNET_ARGS =
  /\[(?:System\.)?IO\.(?:File|Directory)\]::(\w+)\s*\(\s*([^,)]*)(?:,\s*([^,)]*))?/i;

// Separadores de Bash: además de los anteriores, el `&` simple de segundo plano (R55): el que
// no forma parte de `&&`, `>&`, `<&`, `&>`, `|&` ni `N>&M`.
const SEGMENT_SPLIT_BG = /&&|\|\||;|\||\n|(?<![<>&|\\])&(?![>&])/;

/** Parte un comando en segmentos. `background` añade el `&` simple (solo Bash). */
export function splitSegments(cmd, background = false) {
  return String(cmd).split(background ? SEGMENT_SPLIT_BG : SEGMENT_SPLIT);
}

/** Como `splitSegments`, pero devuelve los rangos [inicio, fin) sobre el texto. */
function segmentRanges(text, background = false, splitter = background ? SEGMENT_SPLIT_BG : SEGMENT_SPLIT) {
  const ranges = [];
  let last = 0;
  for (const m of text.matchAll(new RegExp(splitter.source, "g"))) {
    ranges.push([last, m.index]);
    last = m.index + m[0].length;
  }
  ranges.push([last, text.length]);
  return ranges;
}

// Operador de redirección al principio de un token.
const REDIRECT_TOKEN = /^(?:\d*|&)(?:>>?\|?|<<?<?)/;

/**
 * Como `tokenize`, pero cada token es `{ text, opQuoted }`: `opQuoted` indica que el operador
 * de redirección con el que empieza venía entre comillas o escapado (es un argumento).
 */
function tokenizeDetailed(segment, escape = "\\") {
  const tokens = [];
  let cur = "";
  let started = false;
  let quote = null;
  let quotedAt = Infinity; // posición en el token del primer carácter citado o escapado
  const push = () => {
    const operator = REDIRECT_TOKEN.exec(cur);
    tokens.push({ text: cur, opQuoted: operator !== null && quotedAt < operator[0].length });
  };
  for (let i = 0; i < segment.length; i++) {
    const ch = segment[i];
    if (quote) {
      if (ch === quote) {
        quote = null;
      } else if (ch === escape && quote === '"' && i + 1 < segment.length) {
        cur += segment[++i];
      } else {
        cur += ch;
      }
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      started = true;
      quotedAt = Math.min(quotedAt, cur.length);
    } else if (ch === escape && i + 1 < segment.length) {
      quotedAt = Math.min(quotedAt, cur.length);
      cur += segment[++i];
      started = true;
    } else if (/\s/.test(ch)) {
      if (started || cur) push();
      cur = "";
      started = false;
      quotedAt = Infinity;
    } else {
      cur += ch;
      started = true;
    }
  }
  if (quote) {
    // Comillas sin cerrar: igual que el `except ValueError` del hook anterior.
    return segment.split(/\s+/).filter(Boolean).map((text) => ({ text, opQuoted: false }));
  }
  if (started || cur) push();
  return tokens;
}

/** Tokeniza un segmento respetando comillas. `escape` es "\\" (Bash) o "`" (PowerShell). */
export function tokenize(segment, escape = "\\") {
  return tokenizeDetailed(segment, escape).map((token) => token.text);
}

function stripPrefix(tokens) {
  let i = 0;
  while (i < tokens.length && (ENV_ASSIGN.test(tokens[i]) || ["sudo", "env", "command", "&"].includes(tokens[i]))) {
    i++;
  }
  return tokens.slice(i);
}

/** Tokens de un segmento sin prefijos; la propiedad `opQuoted` acompaña a cada posición. */
function segmentTokens(segment, escape = "\\") {
  const detailed = tokenizeDetailed(segment, escape);
  const toks = stripPrefix(detailed.map((token) => token.text));
  toks.opQuoted = detailed.slice(detailed.length - toks.length).map((token) => token.opQuoted);
  return toks;
}

function baseName(token) {
  return token.replace(/\\/g, "/").split("/").pop();
}

export function gitSubcommand(tokens) {
  if (!tokens.length || !["git", "git.exe"].includes(baseName(tokens[0]).toLowerCase())) return null;
  let i = 1;
  while (i < tokens.length) {
    const tok = tokens[i];
    if (["-C", "-c", "--git-dir", "--work-tree"].includes(tok)) {
      i += 2;
      continue;
    }
    if (tok.startsWith("-")) {
      i += 1;
      continue;
    }
    return tok;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Texto inerte (R51-R58): heredocs, literales entre comillas y here-strings.
// ---------------------------------------------------------------------------

// Señal interna de `scanBash`: no se puede delimitar con seguridad.
const UNDELIMITED = Symbol("sin delimitar");
// `${...}` que se puede saltar sin cambiar la delimitación: sin comillas, escapes, `<` ni
// paréntesis o llaves, salvo una sustitución o una expansión simples.
const SIMPLE_BRACE_EXPANSION =
  /^\$\{(?:[^'"`(){}\\<\n$]|\$(?![({])|\$\([^'"`(){}\\<\n$]*\)|\$\{[^'"`(){}\\<\n$]*\})*\}/;

/**
 * Regiones de un comando Bash, delimitadas como lo hace Bash; `null` si no se puede hacer con
 * seguridad (comillas, sustitución o heredoc sin cerrar, `case` en una sustitución y otras
 * construcciones en las que ante la duda no se enmascara nada).
 * - `literals`: `{ start, end, kind, parts, nestedInDouble }`; `parts` son los rangos de texto
 *   literal (en una cadena doble, lo que queda fuera de sus sustituciones).
 * - `substitutions`: `{ start, end, inDouble, parent }` (rango del contenido; `parent` es el
 *   índice de la sustitución que la contiene, -1 en el nivel superior).
 * - `heredocs`: `{ word, quoted, bodyStart, bodyEnd, termEnd, opIndex, substitution }`.
 */
function scanBash(s) {
  const literals = [];
  const substitutions = [];
  const heredocs = [];
  const fail = () => {
    throw UNDELIMITED;
  };

  function braceExpansion(i, end) {
    if (!SIMPLE_BRACE_EXPANSION.test(s.slice(i, end))) fail();
  }

  // `$(...)`: devuelve el índice siguiente al `)` que la cierra.
  function parenthesized(i, end, parent, inDouble, nested) {
    const sub = { start: i + 2, end, inDouble, parent };
    const level = substitutions.push(sub) - 1;
    sub.end = command(i + 2, end, level, true, nested);
    return sub.end + 1;
  }

  // Acentos graves: se cierran en el siguiente acento grave sin escapar.
  function backticked(i, end, parent, inDouble, nested) {
    let close = i + 1;
    while (close < end && s[close] !== "`") close += s[close] === "\\" ? 2 : 1;
    if (close >= end) fail();
    // `\``, `\$` y `\\` se procesan antes de ejecutar el contenido: no se delimita.
    if (/\\[`$\\]/.test(s.slice(i + 1, close))) fail();
    const level = substitutions.push({ start: i + 1, end: close, inDouble, parent }) - 1;
    command(i + 1, close, level, false, nested);
    return close + 1;
  }

  // Cadena entre comillas dobles: devuelve el índice siguiente a la comilla que la cierra.
  function doubleQuoted(i, end, level, nested) {
    const literal = { start: i, end, kind: "double", parts: [], nestedInDouble: nested };
    let partStart = i + 1;
    let j = i + 1;
    while (j < end) {
      const ch = s[j];
      if (ch === "\\") {
        j += 2;
        continue;
      }
      if (ch === '"') {
        literal.parts.push([partStart, j]);
        literal.end = j + 1;
        literals.push(literal);
        return j + 1;
      }
      if (ch === "$" && s[j + 1] === "$") {
        j += 2;
        continue;
      }
      if (ch === "$" && s[j + 1] === "{") braceExpansion(j, end);
      if ((ch === "$" && s[j + 1] === "(") || ch === "`") {
        literal.parts.push([partStart, j]);
        j = ch === "`" ? backticked(j, end, level, true, true) : parenthesized(j, end, level, true, true);
        partStart = j;
        continue;
      }
      j++;
    }
    return fail();
  }

  function singleQuoted(i, end, nested) {
    const close = s.indexOf("'", i + 1);
    if (close === -1 || close >= end) fail();
    literals.push({ start: i, end: close + 1, kind: "single", parts: [[i + 1, close]], nestedInDouble: nested });
    return close + 1;
  }

  // Operador `<<`/`<<-` y su delimitador: deja el heredoc pendiente en `pending`.
  function heredocOperator(i, end, nested, pending) {
    let j = i + 2;
    const strip = s[j] === "-";
    if (strip) j++;
    while (s[j] === " " || s[j] === "\t") j++;
    let word = "";
    let quoted = false;
    if (s[j] === "'" || s[j] === '"') {
      const close = s.indexOf(s[j], j + 1);
      if (close === -1 || close >= end) fail();
      word = s.slice(j + 1, close);
      quoted = true;
      const kind = s[j] === "'" ? "single" : "double";
      literals.push({ start: j, end: close + 1, kind, parts: [[j + 1, close]], nestedInDouble: nested });
      j = close + 1;
      // Delimitador vacío o compuesto (`'EOF'x`): el terminador real sería otro.
      if (!word || /[\n\\]/.test(word) || (j < end && !/[\s;&|<>()]/.test(s[j]))) fail();
    } else {
      if (s[j] === "\\") {
        quoted = true;
        j++;
      }
      const start = j;
      while (j < end && !/[\s;&|<>()]/.test(s[j])) j++;
      word = s.slice(start, j);
      if (/[\\'"$`]/.test(word)) fail();
    }
    if (word) pending.push({ word, quoted, strip, opIndex: i });
    return j;
  }

  // Cuerpos pendientes de un nivel, desde `pos`: devuelve el índice donde seguir.
  function heredocBodies(pos, end, level, pending) {
    for (const hd of pending) {
      let lineStart = pos;
      for (;;) {
        let lineEnd = s.indexOf("\n", lineStart);
        if (lineEnd === -1 || lineEnd > end) lineEnd = end;
        let line = s.slice(lineStart, lineEnd).replace(/\r$/, "");
        if (hd.strip) line = line.replace(/^\t+/, "");
        if (line === hd.word) {
          heredocs.push({
            word: hd.word, quoted: hd.quoted, bodyStart: pos, bodyEnd: lineStart,
            termEnd: lineEnd, opIndex: hd.opIndex, substitution: level,
          });
          pos = lineEnd + 1;
          break;
        }
        // Dentro de una sustitución Bash puede cerrar el heredoc con `EOF)`.
        if (level >= 0 && line.startsWith(hd.word)) fail();
        if (lineEnd >= end) fail();
        lineStart = lineEnd + 1;
      }
    }
    return pos;
  }

  // Nivel de comando: el superior (`level` -1) o el interior de una sustitución. Con
  // `inParen` devuelve el índice del `)` que lo cierra.
  function command(from, end, level, inParen, nested) {
    let depth = 0;
    let pending = [];
    let i = from;
    const wordStart = (at) => at === from || /[\s;&|()<>]/.test(s[at - 1]);
    while (i < end) {
      const ch = s[i];
      if (ch === "\\") {
        if (level >= 0 && (s[i + 1] === "\n" || s[i + 1] === "\r")) fail();
        i += 2;
        continue;
      }
      if (ch === "'") {
        i = singleQuoted(i, end, nested);
        continue;
      }
      if (ch === '"') {
        i = doubleQuoted(i, end, level, nested);
        continue;
      }
      if (ch === "$" && s[i + 1] === "$") {
        i += 2;
        continue;
      }
      if (ch === "$" && s[i + 1] === "'") {
        const next = singleQuoted(i + 1, end, nested);
        // En `$'…'` un `\'` no cierra la cadena.
        if (/\\+$/.exec(s.slice(i + 2, next - 1))?.[0].length % 2 === 1) fail();
        i = next;
        continue;
      }
      if ((ch === "$" && s[i + 1] === "(") || ch === "`") {
        const next = ch === "`" ? backticked(i, end, level, false, nested) : parenthesized(i, end, level, false, nested);
        if (pending.length && s.slice(i, next).includes("\n")) fail();
        i = next;
        continue;
      }
      if (ch === "$" && s[i + 1] === "{") braceExpansion(i, end);
      if (ch === "#" && wordStart(i)) {
        // Posible comentario: si contiene algo que delimita, no se sabe dónde acaba cada cosa.
        let eol = s.indexOf("\n", i);
        if (eol === -1 || eol > end) eol = end;
        const comment = s.slice(i, eol);
        if (/['"`]|\$[({]|<<|\\\r?$/.test(comment) || (level >= 0 && /[()]/.test(comment))) fail();
      }
      if (ch === "<" && s[i + 1] === "<") {
        i = s[i + 2] === "<" ? i + 3 : heredocOperator(i, end, nested, pending);
        continue;
      }
      if (level >= 0 && ch === "c" && wordStart(i) && /^case(?![^\s;&|()<>])/.test(s.slice(i, Math.min(i + 5, end)))) {
        fail();
      }
      if (inParen && ch === "(") depth++;
      if (inParen && ch === ")") {
        if (depth === 0) {
          if (pending.length) fail();
          return i;
        }
        depth--;
      }
      if (ch === "\n" && pending.length) {
        const pos = heredocBodies(i + 1, end, level, pending);
        pending = [];
        i = Math.max(pos - 1, i + 1);
        continue;
      }
      i++;
    }
    if (pending.length || inParen) fail();
    return end;
  }

  // `$\⏎(` y `<\⏎<` forman un operador que aquí no se vería.
  if (/\$(?:\\\r?\n)+[({'$]|<(?:\\\r?\n)+</.test(s)) return null;
  try {
    command(0, s.length, -1, false, false);
  } catch (err) {
    if (err === UNDELIMITED) return null;
    throw err;
  }
  heredocs.sort((a, b) => a.bodyStart - b.bodyStart);
  return { literals, substitutions, heredocs };
}

/**
 * Heredocs de un comando Bash, también los de dentro de sustituciones: `{ word, quoted,
 * bodyStart, bodyEnd }` por cada uno (el cuerpo es `[bodyStart, bodyEnd)`, el terminador
 * queda fuera). Devuelve `null` si algún heredoc no tiene terminador (R57) o si el comando
 * no se puede delimitar.
 */
export function findHeredocs(command) {
  const scan = scanBash(String(command));
  return scan ? scan.heredocs : null;
}

/** Copia de `text` con `_` en todo salvo los saltos de línea. */
function maskBlanks(text) {
  return text.replace(/[^\n]/g, "_");
}

/**
 * Copia de `s` con `_` en los rangos de `ranges` (también sobre los saltos de línea), en los
 * cuerpos de heredoc sin `keep` y, con `maskTerm`, en las líneas de los terminadores.
 */
function paint(s, ranges, bodies = [], maskTerm = false) {
  const chars = s.split("");
  for (const [a, b] of ranges) for (let i = a; i < b; i++) chars[i] = "_";
  const blank = (a, b) => {
    for (let i = a; i < b; i++) if (chars[i] !== "\n") chars[i] = "_";
  };
  for (const body of bodies) {
    if (!body.keep) blank(body.bodyStart, body.bodyEnd);
    if (maskTerm) blank(body.bodyEnd, body.termEnd);
  }
  return chars.join("");
}

/** Texto de un nivel (`level` -1 o índice de sustitución) con sus sustituciones hijas tapadas. */
function levelText(view, substitutions, level) {
  const children = substitutions.filter((sub) => sub.parent === level).map((sub) => [sub.start, sub.end]);
  const painted = paint(view, children);
  return level < 0 ? painted : painted.slice(substitutions[level].start, substitutions[level].end);
}

// Consumidores de solo texto: el cuerpo de un heredoc dirigido a ellos es texto inerte (R51).
const R51_TEXT_CONSUMERS = new Set(["cat", "tee", "echo", "printf", "grep", "wc", "head", "tail"]);

/**
 * Consumidor de solo texto de un heredoc: uno de R51 o un `git commit` que lee el mensaje de la
 * entrada estándar (`-F -`, `-F-`, `--file=-`, `--file -`, R21). `raw` es el texto del segmento.
 */
function isTextConsumer(raw) {
  const toks = stripPrefix(tokenize(raw));
  if (!toks.length) return false;
  if (R51_TEXT_CONSUMERS.has(baseName(toks[0]))) return true;
  if (gitSubcommand(toks) !== "commit") return false;
  return toks.some(
    (tok, i) => tok === "-F-" || tok === "--file=-" || ((tok === "-F" || tok === "--file") && toks[i + 1] === "-")
  );
}

/**
 * Vistas del comando Bash: `text` (estructural: literales y cuerpos de heredoc enmascarados,
 * con el terminador), `source` (mismos índices, literales intactos), `cb`/`cbl` (entrada de
 * `legacyProtectedTargets`: solo cuerpos de R51 enmascarados, sin y con literales enmascarados),
 * `inert` (regla por comando), `exec` (algún segmento ejecuta texto) y `subScripts` (contenido
 * de las sustituciones, para analizarlo como comandos). `context` hereda lo del comando que
 * contiene una sustitución.
 */
function neutralizeBash(s, context = {}) {
  const degraded = {
    text: s, source: s, degraded: true, execBodies: [], cb: s, cbl: s,
    inert: false, exec: Boolean(context.exec), subScripts: null,
  };
  const scan = scanBash(s);
  if (scan === null) return degraded;
  const { literals, substitutions, heredocs } = scan;
  const levels = [-1, ...substitutions.keys()];
  const allParts = literals.flatMap((literal) => literal.parts);

  // Vistas con todos los cuerpos tapados: para saber quién consume cada heredoc.
  const hidden = heredocs.map((hd) => ({ ...hd, keep: false }));
  const bare = paint(s, allParts, hidden, true);
  const bareSource = paint(s, [], hidden, true);
  const segmentsOf = (view, source, level) => {
    const mask = levelText(view, substitutions, level);
    const raw = levelText(source, substitutions, level);
    return segmentRanges(mask, true).map(([a, b]) => ({ a, b, raw: raw.slice(a, b).trim() }));
  };
  const commandName = (raw) => {
    const toks = stripPrefix(tokenize(raw));
    return toks.length ? baseName(toks[0]) : "";
  };

  let withoutBodies = s;
  for (const hd of [...heredocs].reverse()) {
    withoutBodies = withoutBodies.slice(0, hd.bodyStart) + withoutBodies.slice(hd.bodyEnd);
  }
  const exec =
    Boolean(context.exec) ||
    splitSegments(withoutBodies).some((seg) => EXEC_CONSUMERS.has(commandName(seg.trim()))) ||
    levels.some((level) => segmentsOf(bare, bareSource, level).some((seg) => EXEC_CONSUMERS.has(commandName(seg.raw))));

  const execBodies = [];
  const decided = heredocs.map((hd) => {
    const body = s.slice(hd.bodyStart, hd.bodyEnd);
    const analyze = exec || (!hd.quoted && /\$\(|`/.test(body));
    if (exec) execBodies.push(body);
    const level = hd.substitution;
    const at = hd.opIndex - (level < 0 ? 0 : substitutions[level].start);
    const segment = segmentsOf(bare, bareSource, level).find((seg) => at >= seg.a && at <= seg.b);
    const textOnly = segment !== undefined && isTextConsumer(segment.raw);
    // Dentro de una sustitución el cuerpo solo es texto si lo consume un comando de solo texto.
    return { ...hd, body, textKeep: analyze || (level >= 0 && !textOnly), legacyKeep: analyze || !textOnly };
  });

  const structural = decided.map((hd) => ({ ...hd, keep: hd.textKeep }));
  const legacy = decided.map((hd) => ({ ...hd, keep: hd.legacyKeep }));
  const source = paint(s, [], structural, true);
  const full = paint(s, allParts, structural, true);
  // Sustituciones escritas en cuerpos de heredoc que se analizan.
  const bodySubs = structural
    .filter((hd) => hd.keep)
    .flatMap((hd) => substitutionRanges(hd.body).map(([a, b]) => ({ quoted: hd.quoted, script: hd.body.slice(a, b) })));
  const inert =
    !context.nonInert &&
    levels.every((level) => isInertLevel(segmentsOf(full, source, level))) &&
    bodySubs.every((sub) => sub.quoted || isInertCommand(sub.script));

  // Comando inerte: todo literal es texto. Si no, solo los que no dependen de una cadena doble
  // con sustituciones (los demás se analizan con la recursión de `bashAnalysis`).
  const maskedParts = inert
    ? allParts
    : literals
        .filter((lit) => !lit.nestedInDouble && !(lit.kind === "double" && /\$\(|`/.test(s.slice(lit.start, lit.end))))
        .flatMap((lit) => lit.parts);
  return {
    text: paint(s, maskedParts, structural, true),
    source,
    degraded: false,
    execBodies,
    cb: paint(s, [], legacy),
    cbl: paint(s, allParts, legacy),
    inert,
    exec,
    subScripts: [
      ...substitutions.filter((sub) => sub.parent === -1).map((sub) => s.slice(sub.start, sub.end)),
      ...bodySubs.map((sub) => sub.script),
    ],
  };
}

// ---------------------------------------------------------------------------
// PowerShell: here-strings y literales de un comando inerte.
// ---------------------------------------------------------------------------

// Comandos de solo lectura o emisión (en minúsculas, sin `.exe`): solo con ellos los literales
// de un comando PowerShell son texto inerte.
const PS_INERT_COMMANDS = new Set([
  "select-string", "sls", "get-content", "gc", "cat", "type", "get-childitem", "gci", "ls", "dir",
  "get-item", "gi", "test-path", "resolve-path", "rvpa", "get-location", "gl", "pwd", "set-location",
  "sl", "cd", "write-output", "write", "echo", "write-host", "measure-object", "measure",
  "select-object", "select", "sort-object", "sort", "get-filehash", "git", "grep", "rg", "findstr",
]);
// Con cualquiera de estos en cualquier parte, ningún literal es inerte.
const PS_NEVER_INERT = /\b(invoke-expression|iex|powershell|pwsh|cmd)\b|&\s*[$(@]/i;

/** Índice siguiente al `)` de un `$(` simple (sin comillas, separadores ni anidados); -1 si no. */
function simpleSubexpression(s, open) {
  for (let i = open + 1; i < s.length; i++) {
    if (s[i] === ")") return i + 1;
    if (/['"`#@{}()|;&$\n]/.test(s[i])) return -1;
  }
  return -1;
}

/**
 * Literales y here-strings de un comando PowerShell, con sus escapes; `null` si hay una comilla
 * sin cerrar o una construcción que impide delimitarlos con seguridad.
 */
function scanPowerShell(s) {
  // Las comillas tipográficas también abren y cierran cadenas en PowerShell.
  if (/[‘-„]/.test(s)) return null;
  const literals = [];
  const hereStrings = [];
  const badBrace = (i) => {
    const close = s.indexOf("}", i + 2);
    return close === -1 || /['"`{]/.test(s.slice(i + 2, close));
  };
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (ch === "`") {
      i += 2;
      continue;
    }
    if (ch === "@") {
      const open = /^@(['"])[ \t]*\r?\n/.exec(s.slice(i));
      if (open) {
        const bodyStart = i + open[0].length;
        let closeAt = bodyStart;
        if (!s.startsWith(open[1] + "@", bodyStart)) {
          const idx = s.indexOf("\n" + open[1] + "@", bodyStart);
          if (idx === -1) return null;
          closeAt = idx + 1;
        }
        hereStrings.push([i + 2, closeAt]);
        i = closeAt + 2;
        continue;
      }
    }
    // Comentario de bloque y token que detiene el análisis (`--%`).
    if (s.startsWith("<#", i) || s.startsWith("--%", i)) return null;
    if (ch === "#") {
      const eol = s.indexOf("\n", i);
      if (/['"@]|`\r?$/.test(s.slice(i, eol === -1 ? s.length : eol))) return null;
    }
    if (ch === "$" && s[i + 1] === "{") {
      if (badBrace(i)) return null;
      i = s.indexOf("}", i + 2) + 1;
      continue;
    }
    if (ch === "'" || ch === '"') {
      let hasSubexpression = false;
      let j = i + 1;
      let closed = false;
      while (j < s.length) {
        const c = s[j];
        if (c === ch) {
          if (s[j + 1] === ch) {
            j += 2;
            continue;
          }
          closed = true;
          break;
        }
        if (ch === '"') {
          if (c === "`") {
            j += 2;
            continue;
          }
          if (c === "$" && s[j + 1] === "{" && badBrace(j)) return null;
          if (c === "$" && s[j + 1] === "(") {
            hasSubexpression = true;
            j = simpleSubexpression(s, j + 1);
            if (j === -1) return null;
            continue;
          }
        }
        j++;
      }
      if (!closed) return null;
      literals.push({ start: i, end: j + 1, kind: ch === "'" ? "single" : "double", hasSubexpression });
      i = j + 1;
      continue;
    }
    i++;
  }
  return { literals, hereStrings };
}

/**
 * Regla por comando de PowerShell. `masked` es el comando con todos los literales tapados y
 * `source` el mismo con ellos intactos (mismos índices); `textView`, el comando con los
 * here-strings ya tratados y el interior de los literales sin subexpresión tapado (R18).
 */
function isInertPowerShell(textView, masked, source) {
  // Paréntesis y llaves ejecutan comandos que la regla por segmento no ve; `&` suelto, también.
  if (PS_NEVER_INERT.test(textView) || /[({]|(?<![>&])&(?!&)/.test(masked)) return false;
  return segmentRanges(masked).every(([a, b]) => {
    const segment = masked.slice(a, b).trim();
    if (!segment) return true;
    if (/^[$&.'"]/.test(segment)) return false;
    const toks = tokenize(source.slice(a, b).trim(), "`");
    const name = toks.length ? normalizedName(toks[0]) : "";
    if (!PS_INERT_COMMANDS.has(name)) return false;
    return name !== "git" || isInertSegment(["git", ...toks.slice(1)]);
  });
}

/** Vistas de un comando PowerShell: `text` (enmascarado) y `source` (literales intactos). */
function neutralizePowerShell(s, maskLiterals = true) {
  const exec = EXEC_PS.test(s);
  const re = /@(['"])[ \t]*\r?\n/g;
  let out = "";
  let last = 0;
  let m;
  while ((m = re.exec(s))) {
    const q = m[1];
    const bodyStart = m.index + m[0].length;
    let closeAt;
    if (s.startsWith(q + "@", bodyStart)) {
      closeAt = bodyStart;
    } else {
      const idx = s.indexOf("\n" + q + "@", bodyStart);
      if (idx === -1) return { text: s, source: s, degraded: true, execBodies: [], inert: false };
      closeAt = idx + 1;
    }
    out += s.slice(last, bodyStart);
    const chunk = s.slice(bodyStart, closeAt);
    out += exec ? chunk : maskBlanks(chunk);
    last = closeAt;
    re.lastIndex = closeAt;
  }
  out += s.slice(last);
  let text = out;
  let inert = false;
  const scan = maskLiterals ? scanPowerShell(out) : null;
  if (scan) {
    const inner = (literal) => [literal.start + 1, literal.end - 1];
    const masked = paint(out, [...scan.literals.map(inner), ...scan.hereStrings]);
    // R18: `PS_NEVER_INERT` solo cuenta fuera de los literales simples y de los dobles sin `$(`.
    const textView = paint(out, scan.literals.filter((literal) => !literal.hasSubexpression).map(inner));
    if (isInertPowerShell(textView, masked, out)) {
      text = textView;
      inert = true;
    }
  }
  return { text, source: out, degraded: false, execBodies: [], inert };
}

/**
 * Enmascara el texto inerte (cuerpos de heredoc, literales entre comillas,
 * here-strings de PowerShell) con `_` conservando longitud y saltos de línea fuera de los
 * literales, de modo que los índices coinciden con el comando original. Si no se puede
 * analizar (comillas sin cerrar, heredoc sin terminador) devuelve el original con
 * `degraded: true` (R57).
 */
export function neutralizeInertText(command, shell = "bash") {
  const s = String(command);
  return shell === "powershell" ? neutralizePowerShell(s) : neutralizeBash(s);
}

/** Contenidos de `$(...)` y de acentos graves en un texto ya enmascarado (rangos [ini, fin)). */
function substitutionRanges(text) {
  const ranges = [];
  let i = 0;
  while (i < text.length) {
    if (text[i] === "\\") {
      i += 2;
      continue;
    }
    if (text[i] === "$" && text[i + 1] === "(") {
      let depth = 1;
      let j = i + 2;
      while (j < text.length && depth > 0) {
        if (text[j] === "(") depth++;
        else if (text[j] === ")") depth--;
        j++;
      }
      ranges.push([i + 2, depth === 0 ? j - 1 : text.length]);
      i = j;
      continue;
    }
    if (text[i] === "`") {
      let k = i + 1;
      while (k < text.length && text[k] !== "`") k += text[k] === "\\" ? 2 : 1;
      ranges.push([i + 1, Math.min(k, text.length)]);
      i = k + 1;
      continue;
    }
    i++;
  }
  return ranges;
}

/** Destinos de redirección (sin comillas) de un texto enmascarado; los lee del original. */
function redirectTargets(text, original, escape) {
  const out = [];
  for (const m of text.matchAll(REDIRECT)) {
    const end = m.index + m[0].length;
    const raw = original.slice(end - m[1].length, end);
    out.push(tokenize(raw, escape)[0] ?? raw);
  }
  return out;
}

/**
 * Análisis Bash: destinos de redirección, segmentos tokenizados y cuerpos que se ejecutan.
 * `context` es lo que una sustitución hereda del comando que la contiene.
 */
function bashAnalysis(original, depth = 0, context = {}) {
  // En `depth >= 4` se degrada (a6, R57): análisis sin enmascarar y sin recursión adicional.
  const neutral =
    depth >= 4
      ? { text: original, source: original, degraded: true, execBodies: [], inert: false }
      : neutralizeBash(original, context);
  const text = neutral.text;
  // `original` pasa a ser el texto con los cuerpos de heredoc enmascarados pero con
  // los literales intactos (mismos índices que `text`): de ahí se leen los destinos.
  original = neutral.source;
  // `degraded`: este nivel, o alguno de sus análisis internos, no se pudo delimitar (R9).
  const result = {
    redirects: redirectTargets(text, original, "\\"),
    segments: [],
    execBodies: [...neutral.execBodies],
    psScripts: [],
    degraded: Boolean(neutral.degraded),
  };
  const raws = [];
  const rawPre = [];
  for (const [a, b] of segmentRanges(text, true)) {
    const raw = original.slice(a, b).trim();
    if (/^_+$/.test(raw)) continue; // línea de cuerpo de heredoc o terminador enmascarados
    const pre = tokenize(raw);
    const toks = segmentTokens(raw);
    rawPre.push(pre);
    if (toks.length) {
      result.segments.push(toks);
      raws.push(raw);
    }
  }
  if (depth < 4) {
    const substitutions = neutral.degraded
      ? substitutionRanges(text).map(([a, b]) => original.slice(a, b))
      : neutral.subScripts;
    const inners = [];
    // Regla estructural (R52, R55, R59): un literal entre comillas solo es inerte si TODO el
    // comando es inerte (`isInertCommand`). Si no lo es, el contenido de los literales de todos
    // los segmentos, incluidos los valores `VAR=`, se analiza de forma recursiva.
    const inert = neutral.inert;
    const segments = [...result.segments];
    segments.forEach((toks, n) => {
      inners.push(...shellScripts(toks));
      if (inert) return;
      for (const tok of toks.slice(1)) {
        if (/[\s<>;&|`]|\$\(/.test(tok)) inners.push(tok);
      }
      // cmd / powershell / pwsh / iex en cualquier posición: su texto es de PowerShell/cmd.
      const psToks = stripPrefix(tokenize(raws[n], "`"));
      const at = psToks.findIndex((t) => isPsEvaluator(t));
      if (at >= 0) result.psScripts.push(...evalScripts(psToks.slice(at)));
    });
    if (!inert) {
      for (const pre of rawPre) {
        for (const tok of pre) {
          // `VAR=valor`: el valor se ejecuta como comando en `X='...'; eval "$X"`, `GIT_PAGER=...`.
          if (!ENV_ASSIGN.test(tok)) continue;
          const value = tok.slice(tok.indexOf("=") + 1);
          if (/[\s<>;&|`]|\$\(/.test(value)) inners.push(value);
        }
      }
    }
    // El contenido de una sustitución hereda que el comando ejecute texto o no sea inerte.
    const inherited = { exec: neutral.exec, nonInert: !inert };
    const scripts = [
      ...substitutions.map((script) => [script, inherited]),
      ...inners.map((script) => [script, {}]),
    ];
    for (const [script, childContext] of scripts) {
      const inner = bashAnalysis(script, depth + 1, childContext);
      result.redirects.push(...inner.redirects);
      result.segments.push(...inner.segments);
      result.execBodies.push(...inner.execBodies);
      result.psScripts.push(...inner.psScripts);
      if (inner.degraded) result.degraded = true;
    }
  }
  return result;
}

function normalizedName(token) {
  return baseName(token).toLowerCase().replace(/\.exe$/, "");
}

function isPsEvaluator(token) {
  const name = normalizedName(token);
  return PS_EVALUATORS.has(name) || name === "iex" || name === "invoke-expression";
}

/** Un segmento es inerte (sus literales son texto) si su comando solo emite o lee texto. */
function isInertSegment(toks) {
  const name = baseName(toks[0]).toLowerCase();
  if (!INERT_COMMANDS.has(name)) return false;
  if (name === "git" || name === "git.exe") {
    // `git -c alias.x='!cmd' x` ejecuta el texto del alias; `--config-env` también.
    if (toks.slice(1).some((t) => /^-c|^--config/.test(t))) return false;
    const sub = gitSubcommand(toks);
    const rest = sub ? toks.slice(toks.indexOf(sub, 1) + 1) : [];
    if (sub === "rebase") return !rest.some((t) => /^-x|^--exec/.test(t));
    if (sub === "difftool" || sub === "mergetool") return !rest.some((t) => /^-x|^--extcmd/.test(t));
    return !GIT_EXEC_SUBCOMMANDS.has(sub);
  }
  return true;
}

/** Regla estructural (i), sobre los segmentos de un nivel (el superior o una sustitución). */
function isInertLevel(segments) {
  for (const { raw } of segments) {
    if (!raw || /^_+$/.test(raw)) continue; // vacío, cuerpo de heredoc o terminador
    const pre = tokenize(raw);
    let i = 0;
    let prefixed = false; // `sudo`, `env`, `command` o `&`
    while (i < pre.length && (ENV_ASSIGN.test(pre[i]) || ["sudo", "env", "command", "&"].includes(pre[i]))) {
      // `VAR='a b' cmd`, `VAR='a>b' cmd` o `VAR="$(…)" cmd`: el programa puede ejecutar el valor.
      if (ENV_ASSIGN.test(pre[i]) && /[\s<>;&|`]|\$\(/.test(pre[i].slice(pre[i].indexOf("=") + 1))) return false;
      if (!ENV_ASSIGN.test(pre[i])) prefixed = true;
      i++;
    }
    const toks = pre.slice(i);
    if (!toks.length) {
      // Segmento formado solo por asignaciones (R8): inerte si ningún valor lo impide (arriba);
      // `sudo`, `env`, `command` o `&` sin comando, no.
      if (prefixed || !pre.length) return false;
      continue;
    }
    if (!isInertSegment(toks)) return false;
  }
  return true;
}

/**
 * Regla estructural (i): un literal entre comillas solo es inerte (R52) si TODO el comando
 * lo es: cada segmento, también los de cada sustitución, empieza por un comando de
 * `INERT_COMMANDS` (un segmento de solo asignaciones también cumple si ningún valor tiene
 * espacios, `<>;&|`, acentos graves ni `$(`), sin prefijos `VAR=` con literales con espacios,
 * `<>;&|` o sustituciones, `git` sin `-c` ni subcomandos que ejecuten texto, y el `&` de
 * segundo plano separa segmentos.
 */
export function isInertCommand(command) {
  return neutralizeBash(String(command)).inert;
}

/** Textos que evalúa `iex`/`Invoke-Expression`/`powershell`/`pwsh`/`cmd` (toks[0] es el evaluador). */
function evalScripts(toks) {
  const name = normalizedName(toks[0]);
  let tail;
  if (name === "iex" || name === "invoke-expression") {
    tail = toks.slice(1);
  } else {
    const idx = toks.findIndex((t, i) => i > 0 && /^(?:--?|\/{1,2})(?:c|command|k)$/i.test(t));
    tail = idx > 0 ? toks.slice(idx + 1) : toks.slice(1);
  }
  return tail.length ? [tail.join(" "), ...tail] : [];
}

/** Scripts que ejecuta un segmento: argumento de `-c` de un shell, o argumentos de `eval`. */
function shellScripts(toks) {
  const name = baseName(toks[0]);
  if (name === "eval") return toks.length > 1 ? [toks.slice(1).join(" ")] : [];
  if (!SHELLS.has(name)) return [];
  const idx = toks.findIndex((t, i) => i > 0 && /^-[A-Za-z]*c[A-Za-z]*$/.test(t));
  if (idx < 1) return [];
  let at = idx + 1;
  while (at < toks.length && toks[at] === "--") at++;
  return at < toks.length ? [toks[at]] : [];
}

function inlineCandidates(arg) {
  return arg.match(/[\w./\\-]+/g) || [];
}

function protectedRel(cand, protectedPaths, root) {
  const rel = relativeToRoot(cand, root);
  return rel && isProtected(rel, protectedPaths) ? rel : null;
}

// Regla estructural (ii): port literal de `bash_protected_targets` de `guard.py` (f103d8b).
const LEGACY_REDIRECT = /(?<![0-9&])>{1,2}\s*([^\s;&|<>]+)/g;
const LEGACY_SEGMENT_SPLIT = /&&|\|\||;|\||\n/;

/** `strip_prefix` de `guard.py`: solo `VAR=`, `sudo`, `env` y `command` (sin `&`). */
function legacyStripPrefix(tokens) {
  let i = 0;
  while (i < tokens.length && (ENV_ASSIGN.test(tokens[i]) || ["sudo", "env", "command"].includes(tokens[i]))) i++;
  return tokens.slice(i);
}

// Opciones de `cp` que reconoce `cpDestinations` (lista cerrada: `-l`, `-s` y cualquier otra
// opción, abreviada o de valor pegado, hacen que el `cp` no sea analizable).
const CP_SHORT_FLAGS = /^-[abdfHiLnPpRrTuvx]+$/;
const CP_LONG_FLAGS = new Set([
  "archive", "backup", "dereference", "force", "interactive", "no-clobber", "no-dereference",
  "no-target-directory", "one-file-system", "parents", "preserve", "recursive", "reflink",
  "remove-destination", "strip-trailing-slashes", "update", "verbose",
]);
const CP_LONG_VALUED = new Set([
  "backup", "no-preserve", "preserve", "reflink", "sparse", "suffix", "target-directory", "update",
]);

/**
 * Destinos de un `cp` (tokens tras `stripPrefix`, con `opQuoted`) para la comprobación de rutas
 * protegidas (R2): `[destino]`, o `null` si no es un `cp` analizable (se cuentan todos sus
 * argumentos, R8). Un `cp` copia sus orígenes sin modificarlos; con `-l`/`-s` enlazaría el
 * destino con el origen, por eso la lista de opciones es cerrada.
 */
function cpDestinations(toksRaw) {
  if (!toksRaw.length || baseName(toksRaw[0]) !== "cp") return null;
  const args = dropRedirections(toksRaw).slice(1);
  // Expansiones que el guard no resuelve (también en valores de opciones).
  if (args.some((a) => /[*?[{}$`]/.test(a) || a.startsWith("~"))) return null;
  const positional = [];
  const targets = [];
  let afterDashes = false;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (afterDashes || a === "-" || !a.startsWith("-")) {
      positional.push(a);
      continue;
    }
    if (a === "--") {
      afterDashes = true;
      continue;
    }
    // R39: una opción después de un posicional no es analizable: sin permutación de opciones
    // (`POSIXLY_CORRECT`, `cp` BSD) el destino sería otro.
    if (positional.length) return null;
    if (a === "-t" || a === "-S" || a === "--target-directory" || a === "--suffix") {
      if (i + 1 >= args.length) return null;
      const value = args[++i];
      if (a === "-t" || a === "--target-directory") targets.push(value);
      continue;
    }
    if (CP_SHORT_FLAGS.test(a)) continue;
    if (!a.startsWith("--")) return null;
    const eq = a.indexOf("=");
    if (eq < 0) {
      if (!CP_LONG_FLAGS.has(a.slice(2))) return null;
      continue;
    }
    const key = a.slice(2, eq);
    if (!CP_LONG_VALUED.has(key)) return null;
    if (key === "target-directory") targets.push(a.slice(eq + 1));
  }
  if (targets.length > 1 || targets.some((target) => !target)) return null;
  if (targets.length === 1) return positional.length ? [targets[0]] : null;
  return positional.length >= 2 ? [positional[positional.length - 1]] : null;
}

/**
 * Rutas protegidas que encontraría el algoritmo de `guard.py` en `text`; los tokens y los
 * destinos se leen de `source` (mismos índices que `text`). Se une siempre al análisis actual.
 * Con `allowCp`, de un `cp` analizable solo cuenta el destino (R2); sin él es el port literal.
 */
export function legacyProtectedTargets(text, source, protectedPaths, root, allowCp = false) {
  const hits = [];
  for (const m of text.matchAll(LEGACY_REDIRECT)) {
    const end = m.index + m[0].length;
    const raw = source.slice(end - m[1].length, end);
    const rel = protectedRel(tokenize(raw)[0] ?? raw, protectedPaths, root);
    if (rel) hits.push(rel);
  }
  for (const [a, b] of segmentRanges(text, false, LEGACY_SEGMENT_SPLIT)) {
    const segment = source.slice(a, b).trim();
    const toks = legacyStripPrefix(tokenize(segment));
    if (!toks.length) continue;
    const name = baseName(toks[0]);
    const args = toks.slice(1);
    const writes =
      WRITE_COMMANDS.has(name) ||
      (name === "sed" && args.some((x) => x.startsWith("-i") || x === "--in-place")) ||
      GIT_WRITE_SUBCOMMANDS.has(gitSubcommand(toks)) ||
      (INLINE_INTERPRETERS.has(name) && args.some((x) => x === "-c" || x === "-e"));
    if (!writes) continue;
    if (allowCp && name === "cp") {
      // Tokens con `opQuoted` (como `segmentTokens`), para que un operador entre comillas no se descarte.
      const detailed = tokenizeDetailed(segment);
      const cpToks = legacyStripPrefix(detailed.map((token) => token.text));
      cpToks.opQuoted = detailed.slice(detailed.length - cpToks.length).map((token) => token.opQuoted);
      const destinations = cpDestinations(cpToks);
      if (destinations) {
        for (const cand of destinations) {
          const rel = protectedRel(cand, protectedPaths, root);
          if (rel) hits.push(rel);
        }
        continue;
      }
    }
    for (const arg of args) {
      const candidates = INLINE_INTERPRETERS.has(name) ? inlineCandidates(arg) : [arg];
      for (const cand of candidates) {
        const rel = protectedRel(cand, protectedPaths, root);
        if (rel) hits.push(rel);
      }
    }
  }
  return hits;
}

/** Rutas protegidas entre los destinos de salida de `sort` y de `git` de un segmento (R5). */
function outputOptionHits(toks, protectedPaths, root, powershell) {
  const hits = [];
  for (const cand of outputOptionTargets(dropRedirections(toks), powershell)) {
    const rel = protectedRel(cand, protectedPaths, root);
    if (rel) hits.push(rel);
  }
  return hits;
}

export function bashProtectedTargets(command, protectedPaths, root) {
  const analysis = bashAnalysis(String(command));
  const hits = [];
  // (ii) Algoritmo de `guard.py` con enmascarados solo los cuerpos de heredoc que R51 declara
  // inertes (de cualquier nivel) y, en un comando inerte, los literales y las partes literales
  // de las cadenas dobles; nunca el código de las sustituciones. Nada si está degradado (R57).
  const neutral = neutralizeBash(String(command));
  // `allowCp`: de un `cp` analizable solo cuenta el destino, salvo con el análisis degradado (R2, R9).
  const allowCp = !analysis.degraded;
  hits.push(
    ...legacyProtectedTargets(neutral.inert ? neutral.cbl : neutral.cb, neutral.cb, protectedPaths, root, allowCp)
  );
  for (const target of analysis.redirects) {
    const rel = protectedRel(target, protectedPaths, root);
    if (rel) hits.push(rel);
  }
  for (const toks of analysis.segments) {
    // R1-R4: las rutas de salida de `sort` y de `git`, aparte de `allowCp` y de la rama de copias.
    hits.push(...outputOptionHits(toks, protectedPaths, root, false));
    const name = baseName(toks[0]);
    const args = toks.slice(1);
    const writes =
      WRITE_COMMANDS.has(name) ||
      (name === "sed" && args.some((a) => a.startsWith("-i") || a === "--in-place")) ||
      GIT_WRITE_SUBCOMMANDS.has(gitSubcommand(toks)) ||
      (INLINE_INTERPRETERS.has(name) && args.some((a) => a === "-c" || a === "-e"));
    if (!writes) continue;
    // R2: de un `cp` analizable solo cuenta el destino; si no es analizable, todos sus argumentos (R8).
    const destinations = allowCp && name === "cp" ? cpDestinations(toks) : null;
    if (destinations) {
      for (const cand of destinations) {
        const rel = protectedRel(cand, protectedPaths, root);
        if (rel) hits.push(rel);
      }
      continue;
    }
    for (const arg of args) {
      const candidates = INLINE_INTERPRETERS.has(name) ? inlineCandidates(arg) : [arg];
      for (const cand of candidates) {
        const rel = protectedRel(cand, protectedPaths, root);
        if (rel) hits.push(rel);
      }
    }
  }
  // Heredoc dirigido a un intérprete: su cuerpo aporta candidatos de ruta (R55).
  for (const body of analysis.execBodies) {
    for (const cand of inlineCandidates(body)) {
      const rel = protectedRel(cand, protectedPaths, root);
      if (rel) hits.push(rel);
    }
  }
  // Texto que evalúan cmd / powershell / pwsh: se analiza como PowerShell.
  for (const script of analysis.psScripts) {
    hits.push(...powershellProtectedTargets(script, protectedPaths, root, true));
  }
  return hits;
}

function psArgCandidates(arg) {
  const out = [];
  let value = arg;
  const named = /^-[A-Za-z]+:(.+)$/.exec(arg);
  if (named) value = named[1];
  else if (arg.startsWith("-")) return out;
  for (const part of value.split(",")) if (part) out.push(part);
  return out;
}

/**
 * Análisis PowerShell: texto enmascarado (here-strings y, con `maskLiterals`, literales de un
 * comando inerte), redirecciones y segmentos. El texto que evalúa otro comando (`iex`, `cmd`,
 * bloques) no enmascara literales: sus reglas de comillas pueden ser otras.
 */
function powershellAnalysis(command, depth = 0, maskLiterals = true) {
  // En `depth >= 4` se degrada (R57, R58): se analiza sin enmascarar y sin recursión adicional.
  const neutral =
    depth >= 4
      ? { text: command, source: command, degraded: true, inert: false }
      : neutralizePowerShell(command, maskLiterals);
  const { text, source } = neutral;
  const segments = [];
  for (const [a, b] of segmentRanges(text)) {
    const trimmed = source.slice(a, b).trim();
    if (!trimmed) continue;
    segments.push({ text: trimmed, masked: text.slice(a, b).trim(), toks: segmentTokens(trimmed, "`"), nested: false });
  }
  // `degraded` (R35): here-string sin cierre, texto que `scanPowerShell` no puede delimitar, nivel 4
  // o un análisis interno degradado. `nested` marca los segmentos de texto evaluado o de un bloque.
  const result = {
    text,
    redirects: redirectTargets(text, source, "`"),
    segments,
    degraded: Boolean(neutral.degraded) || scanPowerShell(source) === null,
    inert: Boolean(neutral.inert),
  };
  if (depth < 4) {
    // Texto evaluado (`iex`, `Invoke-Expression`, `powershell -c`, `pwsh -Command`) y
    // bloques `{...}` (`& { }`, `. { }`, `ForEach-Object { }`): se analizan de forma recursiva.
    const inners = braceBlocks(text);
    for (const { toks } of [...segments]) {
      const at = toks.findIndex((t) => isPsEvaluator(t));
      if (at >= 0) inners.push(...evalScripts(toks.slice(at)));
    }
    for (const script of inners) {
      const inner = powershellAnalysis(script, depth + 1, false);
      result.redirects.push(...inner.redirects);
      result.segments.push(...inner.segments.map((segment) => ({ ...segment, nested: true })));
      if (inner.degraded) result.degraded = true;
    }
  }
  return result;
}

/** Contenido de los bloques `{...}` más externos de un texto. */
function braceBlocks(text) {
  const blocks = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "{") {
      if (depth === 0) start = i + 1;
      depth++;
    } else if (text[i] === "}" && depth > 0) {
      depth--;
      if (depth === 0) blocks.push(text.slice(start, i));
    }
  }
  if (depth > 0) blocks.push(text.slice(start));
  return blocks;
}

// Parámetros de `Copy-Item` que reconoce `psCopyDestination` (nombre completo, en minúsculas).
const PS_COPY_SOURCE_PARAMS = new Set(["path", "literalpath", "pspath", "lp"]);
const PS_COPY_SWITCHES = new Set(["recurse", "force", "container", "passthru", "verbose", "whatif"]);
// Nombres que fuera de Windows pueden ser el `cp` nativo (R40, R41).
const NATIVE_CP_NAMES = new Set(["cp", "copy"]);
// Nombres con los que una copia de PowerShell es analizable (sin `ci`, sin ruta, sin `.exe`).
const PS_COPY_ANALYZABLE = /^(?:copy-item|cp|copy|cpi)(?=\s)/i;
// Caracteres que PowerShell expande o con los que cambia qué parámetro recibe cada valor.
const PS_COPY_EXCLUDED = /[$*?[\]{}()@,&#<>`]|''|""|['"]-/;

/**
 * Destino de una copia de PowerShell (`segment` de un segmento del nivel superior) para la
 * comprobación de rutas protegidas (R28): `[destino]`, o `null` si no es una copia analizable
 * (se cuentan todos sus argumentos, R34). Una copia no modifica su origen.
 */
function psCopyDestination(segment) {
  const { text, toks } = segment;
  // Primer token sin prefijos (`&`, `VAR=`, `sudo`...), sin comillas y con el nombre exacto.
  if (!PS_COPY_ANALYZABLE.test(text) || !toks.length) return null;
  if (PS_COPY_EXCLUDED.test(text)) return null;
  // Comillas sin pareja: el segmento se partió dentro de una cadena y sus tokens no valen.
  if ((text.match(/'/g) || []).length % 2 || (text.match(/"/g) || []).length % 2) return null;
  const args = toks.slice(1);
  if (args.some((a) => a.startsWith("~"))) return null;
  let sources = 0;
  let destination = null;
  let destinations = 0;
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (!a.startsWith("-")) {
      positional.push(a);
      continue;
    }
    const m = /^-([A-Za-z]+)(?::(.*))?$/.exec(a);
    if (!m) return null;
    const key = m[1].toLowerCase();
    if (PS_COPY_SWITCHES.has(key)) {
      if (m[2] !== undefined) return null;
      continue;
    }
    const isSource = PS_COPY_SOURCE_PARAMS.has(key);
    if (!isSource && key !== "destination") return null;
    // R40: con `cp` o `copy` (fuera de Windows, el `cp` nativo) el grupo origen no es analizable:
    // `-LP` son las opciones `-L -P` y copia al último operando.
    if (isSource && NATIVE_CP_NAMES.has(toks[0].toLowerCase())) return null;
    let value = m[2];
    if (value === undefined) {
      if (i + 1 >= args.length || args[i + 1].startsWith("-")) return null;
      value = args[++i];
    }
    if (!value) return null;
    if (isSource) sources++;
    else {
      destinations++;
      destination = value;
    }
  }
  if (sources > 1 || destinations > 1 || sources + destinations + positional.length !== 2) return null;
  return [destinations === 1 ? destination : positional[positional.length - 1]];
}

export function powershellProtectedTargets(command, protectedPaths, root, evaluated = false) {
  const analysis = powershellAnalysis(String(command), 0, !evaluated);
  const hits = [];
  for (const target of analysis.redirects) {
    const rel = protectedRel(target, protectedPaths, root);
    if (rel) hits.push(rel);
  }
  for (const segment of analysis.segments) {
    const { text, masked, toks } = segment;
    if (PS_DOTNET_WRITE.test(masked)) {
      for (const word of text.match(/[^\s'"`(),;=]+/g) || []) {
        const rel = protectedRel(word, protectedPaths, root);
        if (rel) hits.push(rel);
      }
    }
    if (!toks.length) continue;
    // R1-R4: las rutas de salida de `sort` y de `git`.
    hits.push(...outputOptionHits(toks, protectedPaths, root, true));
    const name = baseName(toks[0]).toLowerCase().replace(/\.exe$/, "");
    const args = toks.slice(1);
    const writes =
      PS_WRITE_COMMANDS.has(name) ||
      WRITE_COMMANDS.has(name) ||
      (name === "sed" && args.some((a) => a.startsWith("-i") || a === "--in-place")) ||
      GIT_WRITE_SUBCOMMANDS.has(gitSubcommand(toks)) ||
      (INLINE_INTERPRETERS.has(name) && args.some((a) => a === "-c" || a === "-e"));
    if (!writes) continue;
    // R28: de una copia analizable del nivel superior solo cuenta el destino; en texto evaluado,
    // en un bloque o con el análisis degradado, todos sus argumentos (R35).
    const destinations =
      !evaluated && !analysis.degraded && !segment.nested && PS_COPY.has(name) ? psCopyDestination(segment) : null;
    if (destinations) {
      for (const cand of destinations) {
        const rel = protectedRel(cand, protectedPaths, root);
        if (rel) hits.push(rel);
      }
      continue;
    }
    for (const arg of args) {
      const candidates = INLINE_INTERPRETERS.has(name) ? inlineCandidates(arg) : psArgCandidates(arg);
      for (const cand of candidates) {
        const rel = protectedRel(cand, protectedPaths, root);
        if (rel) hits.push(rel);
      }
    }
  }
  return hits;
}

// ---------------------------------------------------------------------------
// Destino real de escritura (R67): qué rutas del repo modifica un comando.
// ---------------------------------------------------------------------------

// Opciones que consumen el valor siguiente, por comando.
const OPTION_VALUES = {
  truncate: ["-s", "-r", "--size", "--reference"],
  mkdir: ["-m", "--mode"],
  install: ["-m", "-o", "-g", "-S", "--mode", "--owner", "--group", "--suffix"],
  cp: ["-S", "--suffix"],
  mv: ["-S", "--suffix"],
  ln: ["-S", "--suffix"],
  rsync: ["-e", "--rsh", "--exclude", "--include", "--filter", "-f"],
  touch: ["-d", "-t", "-r", "--date", "--reference"],
  sed: ["-e", "-f", "-l", "--expression", "--file", "--line-length"],
  patch: ["-i", "-p", "-d", "-o", "-r", "-F"],
  chmod: ["--reference"],
  dd: [],
};
const TARGET_DIR_COMMANDS = new Set(["cp", "mv", "install", "ln"]);

// PowerShell solo redirige con `>` (`<` está reservado).
const PS_REDIRECT_TOKEN = /^(?:\d*|&|\*)>>?/;

/**
 * Quita redirecciones (`>`, `2>`, `<`, `<<EOF`) de los tokens de un segmento. Un operador que
 * venía entre comillas o escapado (`quoted`) es un argumento y se conserva.
 */
function dropRedirections(toks, quoted = toks.opQuoted || [], operator = REDIRECT_TOKEN) {
  const bare = new RegExp(operator.source + "&?$");
  const out = [];
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (quoted[i] || !operator.test(t)) out.push(t);
    else if (bare.test(t)) i++;
  }
  return out;
}

function splitOptions(name, args) {
  const valued = new Set(OPTION_VALUES[name] || []);
  const positional = [];
  const options = [];
  let targetDir = null;
  let afterDashes = false;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (afterDashes) {
      positional.push(a);
      continue;
    }
    if (a === "--") {
      afterDashes = true;
      continue;
    }
    if (a.length > 1 && a.startsWith("-")) {
      options.push(a);
      const eq = a.indexOf("=");
      const key = eq > 0 ? a.slice(0, eq) : a;
      if (TARGET_DIR_COMMANDS.has(name) && (key === "-t" || key === "--target-directory")) {
        targetDir = eq > 0 ? a.slice(eq + 1) : args[++i];
        continue;
      }
      if (eq < 0 && valued.has(a) && i + 1 < args.length) i++;
      continue;
    }
    positional.push(a);
  }
  return { positional, options, targetDir, afterDashes };
}

/** Valor de una opción larga abreviada de `output` (`--ou` ... `--output`): `{ value }` o null. */
function longOutputOption(arg) {
  const m = /^--([a-z]+)(?:=([\s\S]*))?$/.exec(arg);
  if (!m || m[1].length < 2 || !"output".startsWith(m[1])) return null;
  return { value: m[2] };
}

/**
 * Rutas que escriben las opciones de salida de `sort` y de `git` (R1-R4); [] si no hay. `toks`
 * es un segmento ya tokenizado, sin prefijos ni redirecciones. `powershell` añade `/o` y
 * `/output` del `sort.exe` de Windows.
 */
function outputOptionTargets(toks, powershell = false) {
  if (!toks.length) return [];
  const out = [];
  const name = normalizedName(toks[0]);
  if (name === "sort") {
    for (let i = 1; i < toks.length; i++) {
      const a = toks[i];
      if (a === "--") break;
      const long = longOutputOption(a);
      if (long) {
        if (long.value !== undefined) out.push(long.value);
        else if (i + 1 < toks.length) out.push(toks[++i]);
        continue;
      }
      // Agrupación de opciones cortas con `o`: lo que sigue a la primera `o` o, si no sigue
      // nada, el token siguiente (fail-closed).
      if (/^-[^-]/.test(a) && a.includes("o")) {
        const rest = a.slice(a.indexOf("o") + 1);
        if (rest) out.push(rest);
        else if (i + 1 < toks.length) out.push(toks[++i]);
        continue;
      }
      if (powershell && /^\/(?:o|ou|out|outp|outpu|output)$/i.test(a) && i + 1 < toks.length) out.push(toks[++i]);
    }
    return out;
  }
  if (!["git", "git.exe"].includes(baseName(toks[0]).toLowerCase())) return [];
  const sub = gitSubcommand(toks);
  const firstOfSub = sub ? toks.indexOf(sub, 1) + 1 : toks.length;
  for (let i = 1; i < toks.length; i++) {
    const a = toks[i];
    if (a === "--") break;
    const long = longOutputOption(a);
    if (long) {
      if (long.value !== undefined) out.push(long.value);
      else if (i + 1 < toks.length) out.push(toks[++i]);
      continue;
    }
    if (i < firstOfSub) continue;
    if ((sub === "archive" || sub === "format-patch") && /^-o/.test(a) && !a.startsWith("--")) {
      if (a.length > 2) out.push(a.slice(2));
      else if (i + 1 < toks.length) out.push(toks[++i]);
      continue;
    }
    if (sub === "format-patch" && a.startsWith("--output-directory")) {
      if (a === "--output-directory") {
        if (i + 1 < toks.length) out.push(toks[++i]);
      } else if (a.startsWith("--output-directory=")) {
        out.push(a.slice("--output-directory=".length));
      }
    }
  }
  return out;
}

/** Rutas que escribe un comando estilo Unix (o git), tras `stripPrefix`. */
function unixCommandTargets(toksRaw, powershell = false) {
  const toks = dropRedirections(toksRaw);
  if (!toks.length) return [];
  return [...outputOptionTargets(toks, powershell), ...commandWriteTargets(toks)];
}

/** Rutas que escriben `WRITE_COMMANDS`, `sed -i` y `git rm|mv|checkout|restore`. */
function commandWriteTargets(toks) {
  const sub = gitSubcommand(toks);
  if (sub) {
    const rest = toks.slice(toks.indexOf(sub, 1) + 1);
    if (sub === "rm" || sub === "mv") return splitOptions("git", rest).positional;
    if (sub === "checkout" || sub === "restore") {
      const dashes = rest.indexOf("--");
      if (dashes >= 0) return rest.slice(dashes + 1);
      if (sub === "restore") {
        const out = [];
        for (let i = 0; i < rest.length; i++) {
          const a = rest[i];
          if (a === "-s" || a === "--source") i++;
          else if (!a.startsWith("-")) out.push(a);
        }
        return out;
      }
    }
    return [];
  }
  const name = baseName(toks[0]);
  const args = toks.slice(1);
  if (name === "sed") {
    const inPlace = args.some((a) => a === "--in-place" || a.startsWith("--in-place=") || /^-[A-Za-z]*i/.test(a));
    if (!inPlace) return [];
    const { positional, options } = splitOptions("sed", args);
    const hasScript = options.some((o) => o === "-e" || o === "-f" || o.startsWith("--expression") || o.startsWith("--file"));
    return hasScript ? positional : positional.slice(1);
  }
  if (!WRITE_COMMANDS.has(name)) return [];
  if (name === "dd") return args.filter((a) => a.startsWith("of=")).map((a) => a.slice(3));
  const { positional, options, targetDir } = splitOptions(name, args);
  if (["tee", "rm", "rmdir", "touch", "mkdir", "truncate", "unlink", "patch"].includes(name)) return positional;
  if (name === "chmod") return options.some((o) => o.startsWith("--reference")) ? positional : positional.slice(1);
  if (name === "mv") return targetDir ? [targetDir, ...positional] : positional;
  if (name === "install" && options.includes("-d")) return positional;
  if (targetDir) return [targetDir];
  return positional.length ? [positional[positional.length - 1]] : [];
}

function relativeTargets(candidates, root) {
  const out = [];
  for (const cand of candidates) {
    if (!cand) continue;
    const rel = relativeToRoot(cand, root);
    if (rel) out.push(rel);
  }
  return out;
}

/** Destinos reales de escritura de un comando Bash dentro del repo (rel con '/'). */
export function bashWriteTargets(command, root) {
  const analysis = bashAnalysis(String(command));
  const raw = [...analysis.redirects];
  for (const toks of analysis.segments) raw.push(...unixCommandTargets(toks));
  const out = relativeTargets(raw, root);
  for (const script of analysis.psScripts) out.push(...powershellWriteTargets(script, root, true));
  return out;
}

/** Une los tokens de un array de rutas separado por `, ` (`a,` `b` -> `a,b`). */
function joinCommaTokens(args) {
  const out = [];
  for (const a of args) {
    if (out.length && (out[out.length - 1].endsWith(",") || a.startsWith(","))) out[out.length - 1] += a;
    else out.push(a);
  }
  return out;
}

function psCommandTargets(name, rawArgs, quoted = []) {
  const args = joinCommaTokens(dropRedirections(rawArgs, quoted, PS_REDIRECT_TOKEN));
  const named = [];
  const destinations = []; // valores de `-Destination` (R31)
  let sourceNamed = false; // `-Path`, `-LiteralPath`, `-PSPath` o `-LP` por nombre (R31)
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    const m = /^-([A-Za-z]+)(?::(.*))?$/.exec(a);
    if (!m) {
      positional.push(a);
      continue;
    }
    const key = m[1].toLowerCase();
    let value = m[2];
    if (value === undefined && (PS_PATH_PARAMS.has(key) || PS_VALUE_PARAMS.has(key)) && i + 1 < args.length) {
      value = args[++i];
    }
    if (PS_PATH_PARAMS.has(key) && value) {
      const values = value.split(",").filter(Boolean);
      named.push(...values);
      if (key === "destination") destinations.push(...values);
      else if (key !== "filepath") sourceNamed = true;
    }
  }
  const split = (list) => list.flatMap((p) => p.split(",").filter(Boolean));
  if (PS_REMOVE_LIKE.has(name)) return [...named, ...split(positional)];
  if (PS_MOVE.has(name)) return [...named, ...split(positional)];
  if (PS_COPY.has(name)) {
    // R41: con `cp` o `copy` y `-Path`/`-LiteralPath`/`-PSPath`/`-LP` por nombre, cuentan los valores
    // de esos parámetros y, sin `-Destination`, todos los posicionales (fail-closed): fuera de
    // Windows el `cp` nativo copia al último operando y no sabemos cuál se ejecuta.
    if (sourceNamed && NATIVE_CP_NAMES.has(name)) {
      const hasDestination = args.some((a) => /^-destination\b/i.test(a));
      return hasDestination ? named : [...named, ...split(positional)];
    }
    // R31: de una copia con destino solo cuenta el destino; `-Path`/`-LiteralPath` es un origen.
    if (destinations.length) return destinations;
    if (args.some((a) => /^-destination\b/i.test(a))) return named;
    if (sourceNamed && positional.length) return split(positional.slice(0, 1));
    return [...named, ...split(positional.slice(1, 2))]; // sin destino: lo de siempre
  }
  return named.length ? named : split(positional.slice(0, 1));
}

/** Destinos reales de escritura de un comando PowerShell dentro del repo. */
export function powershellWriteTargets(command, root, evaluated = false) {
  const analysis = powershellAnalysis(String(command), 0, !evaluated);
  const raw = analysis.redirects.filter((t) => !t.startsWith("$"));
  for (const { text, masked, toks } of analysis.segments) {
    const dotnet = PS_DOTNET_ARGS.exec(text);
    if (dotnet && PS_DOTNET_WRITE.test(masked)) {
      const strip = (v) => (v === undefined ? null : tokenize(v.trim(), "`")[0] ?? null);
      raw.push(strip(dotnet[2]));
      if (/^(Copy|Move)$/i.test(dotnet[1])) raw.push(strip(dotnet[3]));
    }
    if (!toks.length) continue;
    const name = baseName(toks[0]).toLowerCase().replace(/\.exe$/, "");
    if (PS_WRITE_COMMANDS.has(name)) {
      raw.push(...psCommandTargets(name, toks.slice(1), (toks.opQuoted || []).slice(1)));
    } else {
      raw.push(...unixCommandTargets(toks, true));
    }
  }
  return relativeTargets(raw, root);
}

function blockMessage(message) {
  return (
    "[harness] Bloqueado: " + message + "\n" +
    "Ver docs/enforcement.md. Todo cambio de código pasa por el " +
    "flujo SDD (spec_author → aprobación humana → implementer → reviewer).\n"
  );
}

function allowlistMessage(agent, rel, map) {
  const allowed = agentPatterns(agent, map).join(", ") || "(ninguna)";
  return blockMessage(
    "`" + rel + "` no está en agent_write_paths de `" + (agent || "leader") + "` (harness.json; permitido: " +
      allowed + "). Cada agente solo escribe sus propios archivos."
  );
}

/** Bloqueo del implementer sobre archivos de enforcement: solo se proponen en el draft. */
function enforcementMessage(rels) {
  const paths = [...new Set(rels)].sort();
  const adds = paths.map((rel) => "node scripts/draft_flow.mjs add <name> " + rel).join("; ");
  return blockMessage(
    paths.map((rel) => "`" + rel + "`").join(", ") +
      " es un archivo de enforcement: ningún agente lo modifica en su sitio. Escribe su versión en el draft " +
      "de la feature (" + adds + ") y el humano la promueve (docs/enforcement.md, «Draft de enforcement»)."
  );
}

// El merger usa lista de permitidos en Bash (no de prohibidos).
const MERGER_META = /[;&|<>`$()\r\n]/;
// Expansión de llaves de Bash (`{--output=x,HEAD}` produce otros argumentos); solo se admiten
// las llaves de la sintaxis de revisiones de git (`@{...}`, `^{...}`).
const MERGER_BRACE = /(?<![@^])\{/;
const MERGER_READ_SUBCOMMANDS = new Set(["status", "diff", "log", "show"]);

/** Decisión para el merger en Bash/PowerShell. No tiene efectos secundarios. */
function mergerBashDecision(tool, command, root, conflicted) {
  const deny = {
    block: true,
    message: blockMessage(
      "el merger solo puede ejecutar en Bash: git status, git diff, git log, git show (sin --output), " +
        "git add <archivos en conflicto> y ./init.sh, de uno en uno y sin redirecciones; " +
        "`git fetch`, `git merge` y `git commit` los ejecuta el leader."
    ),
  };
  if (tool !== "Bash") return deny;
  const cmd = String(command).trim();
  if (MERGER_META.test(cmd) || MERGER_BRACE.test(cmd)) return deny;
  if (cmd === "./init.sh") return { block: false };
  const tokens = tokenize(cmd);
  if (tokens[0] !== "git") return deny;
  if (MERGER_READ_SUBCOMMANDS.has(tokens[1])) {
    return tokens.slice(2).some((t) => t.startsWith("--ou")) ? deny : { block: false };
  }
  if (tokens[1] !== "add") return deny;
  const rest = tokens.slice(2);
  const dashes = rest.indexOf("--");
  const before = dashes >= 0 ? rest.slice(0, dashes) : rest;
  if (before.some((t) => t.startsWith("-"))) return deny;
  const paths = dashes >= 0 ? [...before, ...rest.slice(dashes + 1)] : rest;
  const allowed = (p) => {
    if (/[*?[]/.test(p) || p.startsWith(":")) return false;
    const rel = relativeToRoot(p, root);
    return rel !== null && conflicted.includes(rel) && !isEnforcement(rel);
  };
  return paths.length && paths.every(allowed) ? { block: false } : deny;
}

/** Neutralización del leader: `git checkout --ours -- <rutas>` sobre archivos de enforcement sin resolver. */
function leaderNeutralizeAllowed(command, root) {
  const cmd = String(command).trim();
  if (MERGER_META.test(cmd) || MERGER_BRACE.test(cmd)) return false;
  const t = tokenize(cmd);
  if (t[0] !== "git" || t[1] !== "checkout" || t[2] !== "--ours" || t[3] !== "--" || t.length < 5) return false;
  const unmerged = unmergedFiles(root);
  return t.slice(4).every((p) => {
    if (/[*?[]/.test(p) || p.startsWith(":")) return false;
    const rel = relativeToRoot(p, root);
    return rel !== null && unmerged.includes(rel) && isEnforcement(rel);
  });
}

/** Lee un archivo de texto o devuelve null si no existe o no se puede leer. */
function readTextOrNull(file) {
  try {
    return fs.readFileSync(file, "utf8");
  } catch {
    return null;
  }
}

/**
 * Contexto de la regla de scope o null si no se aplica (sin feature de la rama o merge en curso).
 * Lee feature.json y design.md del disco.
 */
function scopeRule(root) {
  if (mergeInProgress(root)) return null;
  const name = branchFeature(currentBranchName(root));
  if (name === null) return null;
  const featureFile = path.join(root, "specs", name, "feature.json");
  if (!fs.existsSync(featureFile)) return null;
  const devDirs = loadDevDirs(root);
  return scopeContext(
    name,
    readTextOrNull(featureFile),
    readTextOrNull(path.join(root, "specs", name, "design.md")),
    devDirs.status === "ok" ? devDirs.dirs : []
  );
}

/**
 * Segmentos (tokens sin prefijos) en los que se buscan los subcomandos de control (`git commit`,
 * `push`, `merge` y `pull`, R12-R17): los del análisis (nivel superior, sustituciones y texto que
 * ejecutan `bash -c`, `eval`, `iex`...) y, si el comando no es inerte, no se puede delimitar o su
 * análisis está degradado, también los del comando completo partido sin enmascarar (fail-closed).
 */
function controlSegments(command, tool) {
  const text = String(command);
  if (tool === "Bash") {
    const analysis = bashAnalysis(text);
    const segments = [...analysis.segments];
    const neutral = neutralizeBash(text);
    if (neutral.degraded || !neutral.inert || analysis.degraded) {
      segments.push(...splitSegments(text, true).map((segment) => stripPrefix(tokenize(segment.trim()))));
    }
    return segments;
  }
  const analysis = powershellAnalysis(text);
  const segments = analysis.segments.map((segment) => segment.toks);
  if (!analysis.inert || analysis.degraded) {
    segments.push(...splitSegments(text).map((segment) => stripPrefix(tokenize(segment.trim(), "`"))));
  }
  return segments;
}

/** Decide si se bloquea una llamada. No tiene efectos secundarios. */
export function decide(data, root) {
  const tool = data.tool_name || "";
  const toolInput = data.tool_input || {};
  const agent = data.agent_type || "";
  const isShell = tool === "Bash" || tool === "PowerShell";
  // Salida de un merge con harness.json en conflicto: va antes de leerlo (con marcadores
  // de conflicto no es JSON y el hook bloquearía todo). Solo el comando exacto.
  if (isShell && COMMITTERS.has(agent) && String(toolInput.command || "").trim() === "git merge --abort") {
    return { block: false };
  }
  // Neutralización del merge: también va antes de leer harness.json. Solo Bash y solo el leader.
  if (tool === "Bash" && COMMITTERS.has(agent) && leaderNeutralizeAllowed(toolInput.command || "", root)) {
    return { block: false };
  }
  const protectedPaths = loadProtectedPaths(root);
  const map = loadAgentWritePaths(root);
  const who = agent || "principal";
  const conflicted = CONFLICT_WRITERS.has(agent) ? conflictedFiles(root) : [];

  if (CONFLICT_WRITERS.has(agent) && isShell) {
    return mergerBashDecision(tool, toolInput.command || "", root, conflicted);
  }

  if (Object.prototype.hasOwnProperty.call(FILE_TOOLS, tool)) {
    const rel = relativeToRoot(toolInput[FILE_TOOLS[tool]] || "", root);
    if (CONFLICT_WRITERS.has(agent) && isEnforcement(rel)) {
      return {
        block: true,
        message: blockMessage(
          "`" + rel + "` es un archivo de enforcement: el merger no lo escribe en su sitio aunque esté en " +
            "conflicto; escribe su versión resuelta completa en su ruta de draft, " +
            draftPathFor("<name>", rel) + " (docs/enforcement.md, «Merge de origin/main»)."
        ),
      };
    }
    if (CODE_WRITERS.has(agent) && isEnforcement(rel)) {
      return { block: true, message: enforcementMessage([rel]) };
    }
    if (isProtected(rel, protectedPaths) && !CODE_WRITERS.has(agent) && !conflictAllows(agent, rel, conflicted)) {
      return {
        block: true,
        message: blockMessage(
          "`" + rel + "` es una ruta protegida (harness.json) y solo la puede " +
            "modificar el subagente implementer (agente actual: `" + who + "`)."
        ),
      };
    }
    if (map && rel !== null && !agentAllows(agent, rel, map, protectedPaths, conflicted)) {
      return { block: true, message: allowlistMessage(agent, rel, map) };
    }
    if (rel !== null) {
      const ctx = scopeRule(root);
      if (ctx !== null && !scopeAllows(rel, ctx)) {
        return { block: true, message: blockMessage(scopeMessage(ctx, [rel])) };
      }
    }
    return { block: false };
  }

  if (isShell) {
    const command = toolInput.command || "";
    for (const segmentToks of controlSegments(command, tool)) {
      const sub = gitSubcommand(segmentToks);
      if ((sub === "merge" || sub === "pull") && !COMMITTERS.has(agent)) {
        return {
          block: true,
          message: blockMessage("solo el leader puede ejecutar git merge o git pull (agente actual: `" + agent + "`)."),
        };
      }
      if (sub === "commit" && !COMMITTERS.has(agent)) {
        return { block: true, message: blockMessage("solo el leader puede hacer commits (agente actual: `" + agent + "`).") };
      }
      if (sub === "push" && !COMMITTERS.has(agent)) {
        return {
          block: true,
          message: blockMessage(
            "solo el leader puede hacer push, y solo si el humano lo pide o " +
              "lo confirma (agente actual: `" + agent + "`)."
          ),
        };
      }
    }
    const protectedTargets = tool === "Bash" ? bashProtectedTargets : powershellProtectedTargets;
    if (CODE_WRITERS.has(agent)) {
      const hits = protectedTargets(command, ENFORCEMENT_PATHS, root);
      if (hits.length) return { block: true, message: enforcementMessage(hits) };
    } else {
      const hits = protectedTargets(command, protectedPaths, root);
      if (hits.length) {
        return {
          block: true,
          message: blockMessage(
            "el comando modifica rutas protegidas (" + [...new Set(hits)].sort().join(", ") + ") " +
              "y solo el implementer puede hacerlo (agente actual: `" + who + "`)."
          ),
        };
      }
    }
    const targets = tool === "Bash" ? bashWriteTargets(command, root) : powershellWriteTargets(command, root);
    if (map) {
      const denied = targets.find((rel) => !agentAllows(agent, rel, map, protectedPaths));
      if (denied) return { block: true, message: allowlistMessage(agent, denied, map) };
    }
    if (targets.length) {
      const ctx = scopeRule(root);
      if (ctx !== null) {
        const outside = targets.find((rel) => !scopeAllows(rel, ctx));
        if (outside !== undefined) return { block: true, message: blockMessage(scopeMessage(ctx, [outside])) };
      }
    }
  }
  return { block: false };
}

function logBypass(data, root) {
  const session = String(data.session_id || "sin-sesion").replace(/[^A-Za-z0-9_-]/g, "_");
  const folder = path.join(root, "progress", "bypass");
  fs.mkdirSync(folder, { recursive: true });
  const now = new Date().toISOString().replace(/\.\d+Z$/, "+00:00");
  const detail = JSON.stringify(data.tool_input || {}).slice(0, 500);
  fs.appendFileSync(
    path.join(folder, session + ".md"),
    "- " + now + " · agente `" + (data.agent_type || "principal") + "` · `" + data.tool_name + "` · " + detail + "\n",
    "utf8"
  );
}

function readStdin() {
  try {
    return fs.readFileSync(0, "utf8");
  } catch {
    return "";
  }
}

export function main() {
  const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  let data;
  try {
    data = JSON.parse(readStdin());
  } catch {
    return 0;
  }
  if (data === null || typeof data !== "object") return 0;
  try {
    if (bypassEnabled()) {
      logBypass(data, root);
      return 0;
    }
    const result = decide(data, root);
    if (result.block) {
      process.stderr.write(result.message);
      return 2;
    }
    return 0;
  } catch (err) {
    process.stderr.write(
      "[harness] Bloqueado: error inesperado en el hook guard (" + (err && err.message ? err.message : err) +
        "). Se bloquea por seguridad (fail-closed).\n"
    );
    return 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exit(main());
}
