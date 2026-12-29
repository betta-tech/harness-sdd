// Chequeo de git: todo cambio en rutas protegidas debe venir acompañado de
// una feature del harness, todo commit de merge, de una revisión aprobada y los
// cambios de una carpeta specs/<name>/ solo pueden ir en su rama (regla de rama) y, en la rama
// de una feature, los cambios fuera del ámbito de su `scope` (regla de scope).
// Ver docs/enforcement.md.
//
// Uso:
//   node scripts/harness_gate.mjs --staged          # pre-commit
//   node scripts/harness_gate.mjs --merge-commit    # pre-merge-commit
//   node scripts/harness_gate.mjs --range BASE HEAD --branch RAMA # CI (pull request)
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { branchRuleErrors } from "./branch_flow.mjs";
import {
  BYPASS_ENV, branchFeature, bypassEnabled, checkNodeVersion, conflictedFiles, draftPathFor, draftTarget,
  hasConflictMarker, hasReportRow, isEnforcement, isProtected, isScopeOnlyChange, loadDevDirs,
  loadProtectedPaths, reviewVerdict, scopeAllows, scopeContext, scopeMessage,
} from "./harness_common.mjs";

const STAGED_OK_STATUS = new Set(["in_progress", "done"]);
const BYPASS_TRAILER = /^Harness-Bypass:\s*\S/m;
const SPEC_PATH = /^specs\/([^/]+)\//;

function runGit(args, cwd) {
  const res = spawnSync("git", args, { encoding: "utf8", cwd, maxBuffer: 64 * 1024 * 1024 });
  if (res.error) throw new Error("no se pudo ejecutar git: " + res.error.message);
  if (res.status !== 0) throw new Error("git " + args.join(" ") + " falló: " + (res.stderr || "").trim());
  return res.stdout;
}

function gitShow(revPath, cwd) {
  const res = spawnSync("git", ["show", revPath], { encoding: "utf8", cwd, maxBuffer: 64 * 1024 * 1024 });
  return !res.error && res.status === 0 ? res.stdout : null;
}

/** Id del blob de `spec` (p. ej. `:<ruta>` en el índice) o null si no existe. */
function gitBlobId(spec, cwd) {
  const res = spawnSync("git", ["rev-parse", "-q", "--verify", spec], { encoding: "utf8", cwd });
  return !res.error && res.status === 0 ? res.stdout.trim() : null;
}

function lines(text) {
  return text.split("\n").map((l) => l.replace(/\r$/, "")).filter(Boolean);
}

function featuresIn(files) {
  const set = new Set();
  for (const f of files) {
    const m = SPEC_PATH.exec(f);
    if (m) set.add(m[1]);
  }
  return [...set].sort();
}

const FEATURE_JSON = /^specs\/[^/]+\/feature\.json$/;

/** Rutas de `files` que son cambios de solo scope entre `readOld(ruta)` y `readNew(ruta)`. */
function scopeOnlyChanges(files, readOld, readNew) {
  return files.filter((f) => {
    if (!FEATURE_JSON.test(f)) return false;
    const before = readOld(f);
    const after = readNew(f);
    return before !== null && after !== null && isScopeOnlyChange(before, after);
  });
}

/** Mensajes de la regla de scope (vacío si acepta o si no hay feature de la rama). */
function scopeRuleErrors(root, branch, files, read) {
  const name = branchFeature(branch);
  if (name === null) return [];
  const featureText = read(`specs/${name}/feature.json`);
  if (featureText === null) return [];
  const devDirs = loadDevDirs(root);
  const ctx = scopeContext(name, featureText, read(`specs/${name}/design.md`), devDirs.status === "ok" ? devDirs.dirs : []);
  const bad = files.filter((f) => !scopeAllows(f, ctx));
  return bad.length ? [scopeMessage(ctx, bad)] : [];
}

/** Archivos de `files` sin los cambios de solo scope. */
function withoutScopeOnly(files, scopeOnly) {
  const skip = new Set(scopeOnly);
  return files.filter((f) => !skip.has(f));
}

function featureStatus(rev, name, cwd) {
  const raw = gitShow(`${rev}:specs/${name}/feature.json`, cwd);
  if (raw === null) return null;
  try {
    return JSON.parse(raw).status ?? null;
  } catch {
    return null;
  }
}

function fail(messages) {
  const err = ["[harness] Commit/PR rechazado:"];
  for (const l of messages) err.push(`  - ${l}`);
  err.push(
    "  Ver docs/enforcement.md. Emergencia: " +
      `${BYPASS_ENV}=1 (local) o trailer 'Harness-Bypass: <razón>' (CI).`
  );
  process.stderr.write(err.join("\n") + "\n");
  return 1;
}

/** Hash de MERGE_HEAD o null si no hay merge en curso. */
function mergeHead(root) {
  const res = spawnSync("git", ["rev-parse", "-q", "--verify", "MERGE_HEAD"], { encoding: "utf8", cwd: root });
  if (res.error) throw new Error("no se pudo ejecutar git: " + res.error.message);
  return res.status === 0 ? res.stdout.trim() : null;
}

/** Rama actual (sin `refs/heads/`) o null con HEAD desacoplado. Lanza si git falla. */
function currentBranch(root) {
  const res = spawnSync("git", ["symbolic-ref", "-q", "HEAD"], { encoding: "utf8", cwd: root });
  if (res.error) throw new Error("no se pudo ejecutar git: " + res.error.message);
  if (res.status === 0) return res.stdout.replace(/\r?\n$/, "").replace(/^refs\/heads\//, "");
  if (res.status === 1) return null;
  throw new Error("git symbolic-ref -q HEAD falló: " + (res.stderr || "").trim());
}

/** Rutas de `files` (índice frente a HEAD) que también cambian frente a MERGE_HEAD. */
function resolutionSet(root, files) {
  const other = new Set(lines(runGit(["diff", "--cached", "--name-only", "--no-renames", "MERGE_HEAD"], root)));
  return files.filter((f) => other.has(f));
}

/** ¿El merge en curso tuvo conflictos ya resueltos? */
function hadConflicts(root) {
  return runGit(["ls-files", "--resolve-undo"], root).trim() !== "";
}

/** Carpetas `specs/<n>/` cuyo process_reviewer_merge.md está en `changed` y dice APPROVED en `rev`. */
function approvedMergeReviews(root, rev, changed) {
  return featuresIn([...changed]).filter((n) => {
    const report = `specs/${n}/process_reviewer_merge.md`;
    return changed.has(report) && reviewVerdict(gitShow(`${rev}:${report}`, root) || "") === "APPROVED";
  });
}

/** Fallos de los archivos de enforcement en conflicto de la feature `name` (fila, draft en el índice, marcadores). */
function enforcementConflictProblems(root, name, enforcement) {
  const report = gitShow(`:specs/${name}/process_merger.md`, root) || "";
  const indexed = new Set(lines(runGit(["ls-files", "--cached", "--", `specs/${name}/draft/`], root)));
  const out = [];
  for (const e of enforcement) {
    if (!hasReportRow(report, e)) out.push(`\`${e}\`: sin fila en process_merger.md`);
    const d = draftPathFor(name, e);
    if (indexed.has(d)) out.push(`\`${e}\`: draft en el índice (${d})`);
    if (hasConflictMarker(gitShow(`:${e}`, root) || "")) out.push(`\`${e}\`: marcadores de conflicto`);
  }
  return out;
}

/** Drafts de `name` pendientes respecto del índice: draft distinto de su destino o línea de borrado con destino en el índice. */
function draftPendingProblems(root, name) {
  const dir = `specs/${name}/draft/`;
  const indexed = lines(runGit(["ls-files", "--cached", "--", dir], root));
  const out = [];
  for (const rel of indexed) {
    if (rel === `${dir}borrar.txt`) {
      for (const dest of (gitShow(`:${rel}`, root) || "").split(/\r?\n/)) {
        if (dest.trim() && gitBlobId(`:${dest}`, root) !== null) out.push(`\`${dest}\`: draft pendiente en el merge (${rel})`);
      }
      continue;
    }
    const target = draftTarget(rel);
    if (!target || target.name !== name) continue;
    const source = gitBlobId(`:${rel}`, root);
    const dest = gitBlobId(`:${target.dest}`, root);
    if (source === null || source !== dest) out.push(`\`${target.dest}\`: draft pendiente en el merge (${rel})`);
  }
  return out;
}

/** Regla de un commit de merge: revisión aprobada (e informe del merger si hubo conflictos). */
function checkStagedMerge(root, files) {
  const resolution = new Set(resolutionSet(root, files));
  const conflicts = hadConflicts(root);
  const valid = approvedMergeReviews(root, "", resolution).filter(
    (n) => !conflicts || resolution.has(`specs/${n}/process_merger.md`)
  );
  if (valid.length === 1) {
    const enforcement = conflictedFiles(root).filter(isEnforcement);
    if (enforcement.length) {
      const problems = enforcementConflictProblems(root, valid[0], enforcement);
      if (problems.length) {
        return fail([
          "el commit de merge con archivos de enforcement en conflicto exige su fila en process_merger.md, " +
            "su ruta de draft fuera del índice y su contenido sin marcadores de conflicto",
          ...problems,
        ]);
      }
    }
    const pendingDraft = draftPendingProblems(root, valid[0]);
    if (pendingDraft.length) {
      return fail([
        "el commit de merge exige el draft de la feature sin pendientes respecto del índice " +
          "(node scripts/draft_flow.mjs merge-prune <name>; docs/enforcement.md, «Merge de origin/main»)",
        ...pendingDraft,
      ]);
    }
    return 0;
  }
  return fail([
    "el commit de merge exige `specs/<name>/process_reviewer_merge.md` APPROVED (y `process_merger.md` " +
      "si hubo conflictos) en exactamente una feature, añadidos o modificados por este merge",
    `features que lo cumplen: ${valid.join(", ") || "ninguna"}${conflicts ? " (el merge tuvo conflictos)" : ""}`,
  ]);
}

/** Hook pre-merge-commit: git va a commitear el merge solo, así que nadie lo ha revisado. */
export function checkMergeCommit() {
  if (bypassEnabled()) {
    process.stderr.write(
      `[harness] ${BYPASS_ENV}=1: chequeo omitido. Registra el motivo en progress/history/_bootstrap.md.\n`
    );
    return 0;
  }
  return fail([
    "el commit de merge se crea con `git commit` tras la revisión " +
      "(process_reviewer_merge.md APPROVED); usa /sync-main",
  ]);
}

/** Commits de merge de `base..head` sin exactamente una revisión de merge aprobada. */
function unreviewedMerges(root, base, head) {
  const bad = [];
  for (const commit of lines(runGit(["rev-list", "--merges", `${base}..${head}`], root))) {
    const parents = runGit(["rev-list", "--parents", "-n", "1", commit], root).trim().split(/\s+/).slice(1);
    // Conjunto de resolución: lo que el commit cambia respecto de todos sus padres.
    let resolution = null;
    for (const parent of parents) {
      const changed = lines(runGit(["diff", "--name-only", "--no-renames", parent, commit], root));
      resolution = new Set(resolution === null ? changed : changed.filter((f) => resolution.has(f)));
    }
    if (approvedMergeReviews(root, commit, resolution).length !== 1) {
      bad.push(runGit(["rev-parse", "--short", commit], root).trim());
    }
  }
  return bad;
}

export function checkStaged(root) {
  if (bypassEnabled()) {
    process.stderr.write(
      `[harness] ${BYPASS_ENV}=1: chequeo omitido. Registra el motivo en progress/history/_bootstrap.md.\n`
    );
    return 0;
  }
  const files = lines(runGit(["diff", "--cached", "--name-only", "--no-renames"], root));
  if (mergeHead(root)) return checkStagedMerge(root, files);
  const scopeOnly = scopeOnlyChanges(
    files,
    (f) => gitShow(`HEAD:${f}`, root),
    (f) => gitShow(`:${f}`, root)
  );
  const counted = withoutScopeOnly(files, scopeOnly);
  const branch = currentBranch(root);
  const branchErrors = branchRuleErrors(branch, featuresIn(counted));
  if (branchErrors.length) return fail(branchErrors);
  const scopeErrors = scopeRuleErrors(root, branch, counted, (f) => gitShow(`:${f}`, root));
  if (scopeErrors.length) return fail(scopeErrors);
  const protectedPaths = loadProtectedPaths(root);
  const touched = files.filter((f) => isProtected(f, protectedPaths));
  if (!touched.length) return 0;
  const valid = featuresIn(counted).filter((n) => STAGED_OK_STATUS.has(featureStatus("", n, root)));
  if (valid.length !== 1) {
    return fail([
      `el commit modifica rutas protegidas (${touched.slice(0, 5).join(", ")}${touched.length > 5 ? "…" : ""})`,
      "debe incluir cambios en exactamente una feature `specs/<name>/` con status " +
        `\`in_progress\` o \`done\` (encontradas: ${valid.join(", ") || "ninguna"})`,
    ]);
  }
  return 0;
}

export function checkRange(root, base, head, branch) {
  const log = runGit(["log", "--format=%B", `${base}..${head}`], root);
  if (BYPASS_TRAILER.test(log)) {
    process.stderr.write("[harness] Trailer Harness-Bypass presente: chequeo omitido.\n");
    return 0;
  }
  const unreviewed = unreviewedMerges(root, base, head);
  if (unreviewed.length) {
    return fail([
      `commits de merge sin revisar: ${unreviewed.join(", ")}`,
      "cada commit de merge del PR debe añadir o modificar `specs/<name>/process_reviewer_merge.md` " +
        "APPROVED en exactamente una feature",
    ]);
  }
  const files = lines(runGit(["diff", "--name-only", "--no-renames", `${base}...${head}`], root));
  const mergeBase = runGit(["merge-base", base, head], root).trim();
  const scopeOnly = scopeOnlyChanges(
    files,
    (f) => gitShow(`${mergeBase}:${f}`, root),
    (f) => gitShow(`${head}:${f}`, root)
  );
  const counted = withoutScopeOnly(files, scopeOnly);
  const branchErrors = branchRuleErrors(branch, featuresIn(counted));
  if (branchErrors.length) return fail(branchErrors);
  const scopeErrors = scopeRuleErrors(root, branch, counted, (f) => gitShow(`${head}:${f}`, root));
  if (scopeErrors.length) return fail(scopeErrors);
  const protectedPaths = loadProtectedPaths(root);
  const touched = files.filter((f) => isProtected(f, protectedPaths));
  if (!touched.length) return 0;
  const problems = [];
  const approved = [];
  for (const name of featuresIn(counted)) {
    if (featureStatus(head, name, root) !== "done") continue;
    const review = gitShow(`${head}:specs/${name}/process_reviewer.md`, root) || "";
    if (reviewVerdict(review) === "APPROVED") approved.push(name);
    else problems.push(`\`${name}\` está en done pero su process_reviewer.md no dice APPROVED`);
  }
  if (!approved.length) {
    return fail([
      `el PR modifica rutas protegidas (${touched.slice(0, 5).join(", ")})`,
      "debe incluir una feature `specs/<name>/` en `done` con `process_reviewer.md` APPROVED",
      ...problems,
    ]);
  }
  return 0;
}

export function main(argv) {
  const node = checkNodeVersion();
  if (!node.ok) {
    process.stderr.write(`[harness] ${node.message}\n`);
    return 1;
  }
  const usage = "uso: node scripts/harness_gate.mjs --staged | --merge-commit | --range BASE HEAD --branch RAMA";
  try {
    if (argv.length === 1 && argv[0] === "--merge-commit") return checkMergeCommit();
    if (argv.length === 1 && argv[0] === "--staged") {
      const root = runGit(["rev-parse", "--show-toplevel"], process.cwd()).trim();
      return checkStaged(root);
    }
    if (argv.length === 5 && argv[0] === "--range" && argv[3] === "--branch") {
      const root = runGit(["rev-parse", "--show-toplevel"], process.cwd()).trim();
      return checkRange(root, argv[1], argv[2], argv[4]);
    }
  } catch (err) {
    process.stderr.write(`[harness] ${err.message}\n`);
    return 1;
  }
  process.stderr.write(`[harness] ${usage}\n`);
  return 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exitCode = main(process.argv.slice(2));
}
