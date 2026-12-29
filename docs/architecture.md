# Arquitectura del harness

> Este repositorio **es** el harness: el producto son los documentos, agentes,
> hooks y scripts que se copian a cada proyecto. Se desarrolla con su propio
> flujo SDD (dogfooding). Los revisores evalúan cambios contra este archivo.

## Componentes

| Componente | Archivos | Responsabilidad |
|------------|----------|-----------------|
| Mapa y reglas | `AGENTS.md`, `CLAUDE.md`, `CHECKPOINTS.md`, `docs/index.md` | Punto de entrada, reglas duras para los agentes e índice de referencias |
| Proceso | `docs/specs.md`, `docs/protocol.md`, `docs/verification.md`, `docs/enforcement.md` | SDD, protocolo entre agentes, verificación y bloqueo del vibe coding |
| Estructura de proyectos | `docs/structure.md`, `docs/installation.md`, `docs/knowledge/`, `<entrada de dev_dirs>docs/` | Dónde está cada cosa en un proyecto, requisitos de instalación y base de conocimiento |
| Agentes | `.claude/agents/*.md` | `leader`, `spec_author`, `implementer`, `reviewer`, `merger` |
| Configuración | `harness.json`, `.claude/settings.json` | Rutas protegidas, hooks, permisos, agente principal |
| Enforcement | `.claude/hooks/guard.mjs`, `.claude/hooks/protocol.mjs`, `scripts/harness_gate.mjs`, `scripts/harness_common.mjs`, `githooks/pre-commit`, `githooks/pre-merge-commit`, `.github/workflows/harness.yml` | Capas 2 y 3 de `docs/enforcement.md` |
| Draft de enforcement | `scripts/draft_flow.mjs`, `specs/<name>/draft/` | Los archivos de enforcement se proponen en el draft y los activa el humano (`docs/enforcement.md`) |
| Handoff | `.claude/skills/handoff/SKILL.md`, `.claude/hooks/handoff.mjs` | Resumen del estado de una feature, fuera del repositorio, para retomarla en una sesión nueva: lo redacta el leader con la skill o lo escribe el hook al final de cada turno. No impone ni bloquea nada |
| Ramas y PR | `scripts/branch_flow.mjs`, `permissions.ask` de `.claude/settings.json` | Nombre de rama, regla de rama del pre-commit y la CI, comprobación antes de crear o cambiar de rama, título y cuerpo del PR |
| Verificación | `init.sh`, `scripts/init.mjs` | Valida archivos y estructura del harness, instala hooks y corre los tests, la cobertura y la auditoría de cada entrada de `dev_dirs` |
| Estado | `specs/<name>/`, `progress/` | Una carpeta por feature; historia del harness |

## Principios

1. **Genérico.** Nada en el harness depende de un lenguaje o proyecto
   concreto. Lo específico del proyecto va en `harness.json`,
   `docs/architecture.md`, `docs/conventions.md` y
   `<entrada de dev_dirs>docs/` de ese proyecto.
2. **Sin dependencias externas.** Scripts en Node.js >= 26 solo con módulos `node:*`
   (funcionan igual en Windows, Linux y macOS); sh solo en envoltorios mínimos.
3. **Imponer, no pedir.** Toda regla dura que se pueda verificar se verifica
   con un hook, `init.sh` o CI, no solo con texto.
4. **Estado por feature.** Ningún archivo de estado compartido entre features
   (evita conflictos de merge). Ver `docs/specs.md`.
5. **El harness se verifica, el sistema se testea.** Los cambios del harness
   (documentos, agentes, hooks y scripts) se verifican con `./init.sh` y el
   checklist de comprobaciones reproducibles del reviewer; el código del
   sistema desarrollado con el harness (directorios de `dev_dirs` en
   `harness.json`) lleva tests automáticos. Ver `docs/verification.md`.

## Decisiones

### Sin PowerShell para ejecutar el harness

- **Decisión:** el harness se ejecuta con Node.js >= 26 (`scripts/*.mjs` y
  `.claude/hooks/*.mjs`) y con `sh` POSIX en los envoltorios mínimos (`init.sh`,
  `githooks/*` y el `command` de los hooks de `.claude/settings.json`). No hay
  scripts de PowerShell (`.ps1`) ni envoltorios dobles `.sh` + `.ps1`, y los hooks no
  se ejecutan bajo PowerShell. En Windows, `sh` lo aporta Git for Windows (Git
  Bash), que es también donde el humano ejecuta las líneas que le da el harness
  (p. ej. la de promoción del draft, `docs/enforcement.md`).
- **Motivos:** una sola implementación que funciona igual en Windows, Linux y macOS
  (principio 2); dos implementaciones (`.sh` y `.ps1`) habría que mantenerlas a la
  par; PowerShell 5.1 no entiende la sintaxis POSIX del `command` de los hooks, de la
  que depende el bloqueo sin Node (`docs/enforcement.md`, «Sin Node, el hook bloquea
  (fail-closed)»).
- **Alcance:** no cambia que el guard analice las llamadas a la herramienta
  `PowerShell` de Claude Code (`docs/enforcement.md`, «Capa 2 — hook `guard.mjs`»).
- **Referencia:** se analizó y descartó en la feature 3:
  `specs/3-migrar-los-scripts-del-harness-de-python-a-node-js/design.md`,
  «Decisiones y alternativas» (D2 y D4) y «Alternativas descartadas (v8)»
  (alternativa 3).

### Tests automáticos de los scripts del harness

Los scripts del harness y sus hooks no llevan tests automáticos: se verifican con
pruebas manuales reproducibles. Decisión, motivos y alternativas:
`docs/verification.md`, «Tests automáticos del harness».

## Qué NO hacer

- No meter lógica de un proyecto concreto en el harness: va en el proyecto
  destino.
- No añadir dependencias de terceros a los scripts.
- No debilitar una capa de enforcement sin documentar la razón en el
  `design.md` de la feature.

## Pendientes para el inicio de la app

Trabajo decidido que espera a que exista código de la app. Cada pendiente se carga como
user story (`docs/user-stories.md`) con scope `app` al principio del desarrollo de la app.
Si todavía no está cargado, el `spec_author` de la primera feature `app` se lo recuerda al
humano en las preguntas abiertas de su informe. La feature que lo desarrolla lo quita de
aquí (`## Documentación que se corrige` de su `design.md`).

### Comprobar automáticamente que el frontend solo llama al backend y que la API exige token

Hoy las reglas de `frontend/docs/architecture.md`, «Acceso a datos», y
`backend/docs/architecture.md`, «Seguridad de la API» y «Datos del exterior», solo las
comprueba el `reviewer`. Criterios de aceptación:

- [ ] Un test falla si una operación que no es una excepción se ejecuta sin un token válido, incluida la renovación con un token vencido
- [ ] Un test falla si una operación que exige token no declara su acceso (roles concretos o cualquier token válido)
- [ ] Un test falla si una operación que exige roles concretos se ejecuta con un token que no tiene ninguno de ellos, también con un token sin roles
- [ ] Un test falla si una operación abierta a cualquier token válido rechaza un token sin roles
- [ ] Un test falla si la API ejecuta una operación que no llega por HTTPS, también si es una excepción al token
- [ ] Una comprobación falla si el frontend llama a otro origen para obtener o enviar datos, o al backend sin HTTPS
- [ ] Una comprobación falla si el backend llama a un servicio externo sin HTTPS
