// T14 de la feature 29-separar-features-del-harness-y-de-la-app-con-un-scope:
// migra las 17 features sin `scope` añadiendo `"scope": "harness"` a su feature.json.
//
// Lo ejecuta el humano en su terminal, fuera de Claude Code, justo después de la línea
// de promoción del draft y antes del commit de la promoción (design.md §9.2):
//   node progress/human_actions/29-separar-features-del-harness-y-de-la-app-con-un-scope/T14.mjs           # prueba
//   node progress/human_actions/29-separar-features-del-harness-y-de-la-app-con-un-scope/T14.mjs --apply   # aplica
//
// Contrato (docs/enforcement.md, «Acciones bloqueadas: las ejecuta el humano»): Node sin
// dependencias, lista explícita OPERATIONS, sin argumentos solo muestra lo que haría, con
// --apply ejecuta solo esa lista, idempotente y rechaza --apply si CLAUDECODE está definida.
// Códigos: 0 todo bien; 1 una operación falla (se detiene ahí); 2 argumentos o rutas no válidos.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const FROM = '  "status": "done",\n';
const TO = '  "status": "done",\n  "scope": "harness",\n';

const FEATURES = [
  "10-ampliar-init-sh-con-tests-de-front-y-back-y-auditoria-de-vulnerabilidades",
  "11-definir-permisos-modelo-y-effort-de-cada-agente",
  "12-crear-un-indice-de-referencias-del-harness",
  "13-remediacion-automatica-de-vulnerabilidades-y-cobertura-100-de-tests",
  "202612051440-harness-guard",
  "202612051515-github-issue-import",
  "202612052042-fix-issue-import-acceptance",
  "24-corregir-el-guard-con-la-redaccion-de-r55-y-el-readme",
  "25-declarar-requisitos-reemplazados-y-definir-el-formato-de-carga-de-user-stories",
  "27-impedir-agentes-en-paralelo-y-definir-plan-b-de-primer-plano",
  "28-imponer-el-nombre-de-rama-y-actualizar-la-ci-a-node-24",
  "3-migrar-los-scripts-del-harness-de-python-a-node-js",
  "4-agente-merger-para-resolver-conflictos-de-merge",
  "5-normalizar-el-esquema-de-feature-json",
  "6-definir-el-flujo-de-ramas-push-y-pr-del-harness",
  "7-estructurar-los-proyectos-con-frontend-y-backend",
  "9-definir-el-protocolo-de-trabajo-entre-agentes",
];

const OPERATIONS = FEATURES.map((name) => ({
  op: "replace",
  path: `specs/${name}/feature.json`,
  from: FROM,
  to: TO,
}));

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

function validPath(rel) {
  if (typeof rel !== "string" || rel === "") return false;
  if (rel.includes("\\") || rel.includes("*")) return false;
  if (rel.startsWith("/") || /^[A-Za-z]:/.test(rel)) return false;
  const segments = rel.split("/");
  if (segments.includes("..") || segments[0] === ".git") return false;
  const full = path.resolve(ROOT, rel);
  return full === ROOT || full.startsWith(ROOT + path.sep);
}

function occurrences(text, part) {
  let count = 0;
  for (let i = text.indexOf(part); i !== -1; i = text.indexOf(part, i + part.length)) count += 1;
  return count;
}

function main(argv) {
  const apply = argv.length === 1 && argv[0] === "--apply";
  if (argv.length > 1 || (argv.length === 1 && !apply)) {
    process.stderr.write("uso: node T14.mjs [--apply]\n");
    return 2;
  }
  if (apply && process.env.CLAUDECODE) {
    process.stderr.write("[harness] --apply no se ejecuta desde Claude Code: hazlo en tu terminal.\n");
    return 2;
  }
  for (const operation of OPERATIONS) {
    if (!validPath(operation.path)) {
      process.stderr.write(`[harness] ruta no válida: ${operation.path}\n`);
      return 2;
    }
  }
  for (const operation of OPERATIONS) {
    const file = path.resolve(ROOT, operation.path);
    let text;
    try {
      text = fs.readFileSync(file, "utf8");
    } catch (err) {
      process.stderr.write(`[FAIL]  ${operation.path}: no se pudo leer (${err.message})\n`);
      return 1;
    }
    if (text.includes(operation.to)) {
      process.stdout.write(`[SKIP]  replace ${operation.path} (ya aplicado)\n`);
      continue;
    }
    const found = occurrences(text, operation.from);
    if (found !== 1) {
      process.stderr.write(`[FAIL]  ${operation.path}: el texto a reemplazar aparece ${found} veces (debe ser 1)\n`);
      return 1;
    }
    if (!apply) {
      process.stdout.write(`[DRY]   replace ${operation.path}\n`);
      continue;
    }
    fs.writeFileSync(file, text.replace(operation.from, () => operation.to), "utf8");
    process.stdout.write(`[OK]    replace ${operation.path}\n`);
  }
  return 0;
}

process.exitCode = main(process.argv.slice(2));
