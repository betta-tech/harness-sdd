# Verificación — Cómo demostrar que el trabajo funciona

> Regla de oro: **el agente no dice "funciona", lo demuestra**.
> Toda feature termina con evidencia ejecutable o reproducible, no con
> afirmaciones.

## Dos ámbitos

- **El harness** (`scope: harness`: documentos, agentes, hooks, `scripts/`,
  `githooks/`, CI) **se verifica**. **El desarrollo del harness no lleva tests**:
  su evidencia es la verificación del harness descrita en la sección siguiente.
- **El sistema** desarrollado con el harness (`scope: app`: el código de los
  directorios de desarrollo) **se testea**.

El `scope` de `feature.json` dice a cuál de los dos pertenece una feature y, con
él, la evidencia de cada `R<n>`: un test si es `app`, una comprobación reproducible
si es `harness` (`docs/specs.md`, «Scope de una feature» y «Trazabilidad (regla
dura)»).

## Directorios de desarrollo del sistema

Los directorios de desarrollo del sistema se declaran en `harness.json`, en la
clave `dev_dirs`: un array de cadenas, cada una un directorio relativo a la
raíz, con `/` como separador y terminado en `/` (sin `..`, sin `*`, no absoluto,
sin repetidos). El valor actual es `["frontend/", "backend/"]`. `./init.sh` los
lee de ahí; un `dev_dirs` mal formado es un `[FAIL]` y su ausencia un `[WARN]`.
Los comandos de tests, de cobertura y de auditoría de cada entrada se declaran en
`dev_commands` (ver «Tests, cobertura y auditoría desde `init`»).

Cada entrada de `dev_dirs` debe estar cubierta por `protected_paths` de
`harness.json` (solo el `implementer` escribe código del sistema). `./init.sh`
falla (`[FAIL]`, código 1) si alguna no lo está.

## Tests del sistema

- Son **obligatorios** para el código de los directorios de `dev_dirs`: el camino
  feliz y al menos un camino de error o bloqueo.
- **Viven dentro de su entrada de `dev_dirs`.** Su ubicación exacta dentro de ella
  es una decisión pendiente (ver `docs/structure.md` > «Tests»).
- **Trazabilidad:** cada `R<n>` de `specs/<name>/requirements.md` de una feature
  del sistema debe poder mapearse a al menos un test concreto. El implementer
  documenta el mapa en `specs/<name>/process_implementer.md`:

  ```markdown
  ## Trazabilidad
  - R1 → `crea una nota con título y cuerpo`
  - R2 → `rechaza una nota sin título`
  ```


### Tests, cobertura y auditoría desde `init`

Por cada entrada de `dev_dirs`, `init` ejecuta, en este orden, su comando de tests
(`test`), el de cobertura (`coverage`) y el de auditoría de dependencias
(`audit`). Cada uno se ejecuta aunque el anterior haya fallado.

**Configuración.** Los comandos se declaran en `harness.json`, en la clave
`dev_commands`: un objeto cuyas claves son entradas de `dev_dirs` (ninguna otra)
y cuyo valor, por entrada, es un objeto con las claves `test`, `coverage` y
`audit`, cada una con una cadena no vacía. Cada entrada de `dev_dirs` debe
declarar las tres. El valor `tbd` (sin distinguir mayúsculas) significa «por
definir»: es un `[WARN]` y no se ejecuta nada. `coverage` admite además el valor
`test` (ver «Cobertura»). Ejemplo con un proyecto ya definido y otro por definir:

```json
"dev_commands": {
  "frontend/": {
    "test": "npm ci && npm test",
    "coverage": "npm run coverage",
    "audit": "node scripts/audit-report.mjs"
  },
  "backend/": { "test": "tbd", "coverage": "tbd", "audit": "tbd" }
}
```

**Ejecución.** Cada comando se ejecuta con `sh -c`, con el directorio de trabajo
en la entrada de `dev_dirs` y sin entrada estándar. Debe funcionar en un checkout
limpio: si necesita instalar dependencias, la instalación va en el propio comando
(p. ej. `npm ci && npm test`). Los artefactos que genere dentro del proyecto
(dependencias instaladas, cobertura) deben estar en su `.gitignore`. La salida
del comando solo se muestra si falla (sus últimas 20 líneas).

#### Cobertura

**Contrato de cobertura.** El comando que mide la cobertura de un proyecto termina
con código 0 si la cobertura de su código es del 100% en cada métrica que mide la
herramienta (líneas, ramas, funciones, sentencias), y con un código distinto de 0
si alguna es menor o si no se pudo medir. Cada proyecto declara en `coverage` cómo
se cumple:

| Valor de `coverage` | Forma | Cuándo usarla | Qué ejecuta `init` |
|---------------------|-------|---------------|--------------------|
| Un comando | Comando `coverage` propio | La herramienta de tests no mide la cobertura, o se prefiere medirla aparte | `test` y después `coverage` |
| `test` (sin distinguir mayúsculas) | Cobertura medida por `test` | La herramienta de tests ya la mide y su comando termina distinto de 0 por debajo del 100% (umbral del 100% en todas las métricas) | Solo `test`, una vez |
| `tbd` | Por definir | El proyecto aún no la mide | Nada por `coverage` |

Un comando `coverage` propio debe funcionar en un checkout limpio: genera él los
datos que necesite o lee los que dejó `test`, que se ejecuta justo antes. `init`
no lee la configuración de la herramienta: que `coverage: "test"` sea cierto lo
comprueban el `implementer` y el `reviewer`.

#### Auditoría: contrato e informe

**Contrato de auditoría.** `init` pasa al comando `audit` la variable de entorno
`HARNESS_AUDIT_REPORT`, con la ruta absoluta (separador `/`) de un archivo que no
existe, dentro de un directorio temporal fuera del repositorio que `init` borra al
terminar. El comando:

1. audita las dependencias del proyecto con su gestor de paquetes;
2. escribe en `$HARNESS_AUDIT_REPORT` el **informe de auditoría** con **todas** las
   vulnerabilidades conocidas, de cualquier severidad;
3. termina con código 0 si la auditoría se completó, haya o no vulnerabilidades, y
   con un código distinto de 0 si no se pudo completar.

El umbral (altas y críticas) y las excepciones los aplica `init`, no el comando.
El comando del gestor de paquetes no cumple este contrato por sí solo: el proyecto
declara en `audit` un script propio que ejecuta la auditoría del gestor y traduce
su salida. Ese script es código del sistema: lleva tests y cuenta para la
cobertura. El gestor y el comando se registran en
`<entrada de dev_dirs>docs/infrastructure.md`.

**Informe de auditoría:**

```json
{
  "vulnerabilities": [
    {
      "package": "paquete-a",
      "version": "1.0.0",
      "id": "GHSA-xxxx-xxxx-xxxx",
      "aliases": ["CVE-2026-0001"],
      "severity": "high",
      "fixed_version": "1.0.1"
    }
  ]
}
```

| Campo | Tipo | Significado |
|-------|------|-------------|
| `vulnerabilities` | array (obligatorio) | Una entrada por vulnerabilidad y paquete afectado; vacío si no hay ninguna |
| `package` | cadena no vacía | Paquete afectado, como lo nombra el gestor |
| `version` | cadena no vacía | Versión instalada |
| `id` | cadena no vacía | Identificador del advisory (GHSA, CVE u otro) |
| `aliases` | array de cadenas no vacías (opcional) | Otros identificadores del mismo advisory |
| `severity` | `critical`, `high`, `moderate`, `medium`, `low` o `info` | Severidad, en minúsculas |
| `fixed_version` | cadena no vacía o `null` (obligatorio) | Primera versión no afectada por ese advisory; `null` si no hay parche |

Las claves adicionales se ignoran. **Motivos de informe no válido** (`init` informa
el primero; `<i>` empieza en 1):

| Problema | `<motivo>` |
|----------|------------|
| El archivo no existe | `no se escribió el archivo de HARNESS_AUDIT_REPORT` |
| No es JSON | `no es JSON válido` |
| La raíz no es un objeto o `vulnerabilities` no es un array | `falta el array 'vulnerabilities'` |
| Un elemento no es un objeto | `vulnerabilidad <i>: no es un objeto` |
| `package`, `version` o `id` ausente o vacío | `vulnerabilidad <i>: '<campo>' no es una cadena no vacía` |
| `aliases` que no es una lista de cadenas no vacías | `vulnerabilidad <i>: 'aliases' no es una lista de cadenas no vacías` |
| `severity` fuera de la lista | `vulnerabilidad <i>: 'severity' no válida ('<valor>')` |
| `fixed_version` ausente, o ni `null` ni cadena no vacía | `vulnerabilidad <i>: 'fixed_version' no es una cadena no vacía ni null` |

**Evaluación.** Con un informe válido, `init` recorre sus elementos en orden: los
que no son `high` ni `critical` no producen nada; un `high` o `critical` sin
excepción es un `[FAIL]` (con o sin versión parcheada); con excepción no falla y,
si ya tiene versión parcheada, avisa. Después avisa de cada excepción que no
coincide con ningún elemento `high` o `critical`, y si no hubo ningún `[FAIL]` de
vulnerabilidad imprime el `[OK]`. La salida del comando no se muestra en ese caso.

#### Listado de vulnerabilidades pendientes

Cada proyecto tiene su listado en
`<entrada de dev_dirs>docs/pending-vulnerabilities.md`: las vulnerabilidades altas
o críticas que no se pueden resolver por ahora y que `init` no cuenta mientras
esperan el parche. Cada fila de su tabla es una **excepción**:

| Columna | Significado |
|---------|-------------|
| `Paquete` | `package` del informe |
| `Versión` | `version` instalada para la que se autorizó |
| `CVE o advisory` | El `id` o uno de los `aliases` del informe |
| `Severidad` | `high` o `critical` (los únicos valores válidos) |
| `Motivo` | Por qué se acepta mientras no hay parche |
| `Aprobada por` | Quién la autorizó (el nombre que dio el humano) |
| `Fecha` | Fecha de la autorización, `AAAA-MM-DD` |
| `Revisión` | Fecha en la que revisarla, `AAAA-MM-DD` |

- **Tabla.** La primera cuyo encabezado son esas ocho columnas en ese orden,
  seguido de la línea separadora. Sus filas son las líneas consecutivas que
  empiezan por `|`. Una celda puede ir entre acentos graves; no admite `\|`.
- **Coincidencia.** `Paquete` igual a `package`, `Versión` igual a `version` y
  `CVE o advisory` igual, sin distinguir mayúsculas, a `id` o a un alias. Si se
  sube la versión y sigue vulnerable, la excepción deja de aplicarse.
- **Excepción vencida.** Con `Revisión` anterior a la fecha local de hoy, `init`
  avisa y la excepción **se sigue aplicando**.
- **Listado no válido.** Un `[FAIL]` por problema y no se aplica **ninguna**
  excepción. Motivos (`<n>` es la fila de datos, desde 1): `falta la tabla de
  vulnerabilidades pendientes (encabezado: …)`, `falta la línea separadora bajo el
  encabezado de la tabla`, `fila <n>: tiene <m> columnas (se esperan 8)`,
  `fila <n>: la columna '<columna>' está vacía`,
  `fila <n>: severidad '<valor>' no válida (high o critical)` y
  `fila <n>: la columna '<columna>' no es una fecha AAAA-MM-DD válida`.
- Sin archivo no hay excepciones. Con el `audit` en `tbd` o el proyecto
  inexistente, `init` no lo lee.

**Ciclo de vida** (`docs/protocol.md`, «Remediación de vulnerabilidades»): el alta
la autoriza el humano, solo para una vulnerabilidad sin versión parcheada; cada
ejecución de `init` revisa cada fila; cuando sale la versión parcheada (o la fila
ya no coincide con nada), una remediación sube a esa versión y quita la fila.

**Las dos salidas del `[FAIL]`.** Una vulnerabilidad alta o crítica sin excepción
hace fallar `init` desde que aparece y en cada ejecución posterior (`init` no
guarda estado). Solo deja de hacerlo:

1. subiendo el paquete a una versión que no la tenga; o
2. si no hay ninguna, anotándola en el listado con la autorización del humano.

No la sacan del `[FAIL]`: volver a ejecutar `init`, subir a una versión que sigue
afectada, una fila que no coincide en versión o advisory, ni un listado no válido.
`init` no puede distinguir estos otros intentos, que están prohibidos al
`implementer` y que el `reviewer` rechaza:

- anotar una vulnerabilidad que ya tiene versión parcheada;
- dejar el `audit` del proyecto en `tbd`;
- cambiar el script de `audit` para que omita la vulnerabilidad o rebaje su
  severidad;
- quitar el proyecto de `dev_dirs`;
- quitar o sustituir la dependencia sin un `R<n>` que lo pida.

**Tiempo máximo.** Es por comando. La clave opcional
`dev_command_timeout_seconds` de `harness.json` fija los segundos (entero de 1 a
86400); si no está, son 600. Al agotarse, `init` imprime
`[FAIL]  <d>: tiempo máximo agotado para <etiqueta> (<N> s): <comando>`, termina
el proceso `sh` y sigue con el siguiente comando. También se agota si `sh`
terminó pero un proceso que lanzó mantiene abierta la salida. **Limitación:**
`init` solo termina `sh`; los procesos que lanzó el comando pueden seguir vivos.

**Casos y mensajes.** `<d>` es la entrada de `dev_dirs`, `<etiqueta>` es `tests`,
`cobertura` o `auditoría` (`tests y cobertura` en el comando `test` cuando
`coverage` es `test`), `<t>` es `test` o `audit` y `<estado>` es `código <n>` o
`señal <SEÑAL>`. Las líneas `[FAIL]` de un comando que falló, o que no dejó un
informe válido, van seguidas de las últimas líneas de su salida; las de
vulnerabilidades y las del listado, no.

| Caso | Línea que imprime `init` | Código de salida |
|------|--------------------------|------------------|
| Tests en verde | `[OK]    <d>: tests en verde (<comando>)` | No cambia |
| Tests que fallan | `[FAIL]  <d>: los tests fallaron (<estado>): <comando>` | 1 |
| Cobertura en verde | `[OK]    <d>: cobertura al 100% (<comando>)` | No cambia |
| Cobertura por debajo o sin medir | `[FAIL]  <d>: la cobertura no llega al 100% o no se pudo medir (<estado>): <comando>` | 1 |
| `coverage` en `tbd` | `[WARN]  <d>: comando de cobertura por definir (tbd): no se ejecuta` | No cambia |
| `coverage` es `test`, tests en verde | `[OK]    <d>: tests en verde y cobertura al 100% (<comando>)` | No cambia |
| `coverage` es `test`, el comando falla | `[FAIL]  <d>: los tests fallaron o la cobertura no llega al 100% (<estado>): <comando>` | 1 |
| `coverage` es `test` y `test` es `tbd` (una sola línea) | `[WARN]  <d>: comando de tests y cobertura por definir (tbd): no se ejecuta` | No cambia |
| Auditoría no completada | `[FAIL]  <d>: la auditoría no se pudo completar (<estado>): <comando>` | 1 |
| Informe no válido | `[FAIL]  <d>: informe de auditoría no válido (<motivo>): <comando>` | 1 |
| Vulnerabilidad sin excepción, con parche | `[FAIL]  <d>: vulnerabilidad <severity> sin excepción: <package>@<version> <id> (versión parcheada: <fixed_version>)` | 1 |
| Vulnerabilidad sin excepción, sin parche | `[FAIL]  <d>: vulnerabilidad <severity> sin excepción: <package>@<version> <id> (sin versión parcheada)` | 1 |
| Con excepción y ya con parche | `[WARN]  <d>: ya salió una versión parcheada de una vulnerabilidad con excepción: <package>@<version> <id> (versión parcheada: <fixed_version>): subir la versión y quitar la excepción` | No cambia |
| Excepción sin vulnerabilidad alta o crítica que coincida | `[WARN]  <d>docs/pending-vulnerabilities.md: excepción sin vulnerabilidad en la auditoría: <Paquete>@<Versión> <CVE o advisory>: quitar la excepción` | No cambia |
| Excepción vencida | `[WARN]  <d>docs/pending-vulnerabilities.md: excepción vencida el <Revisión>: <Paquete>@<Versión> <CVE o advisory>` | No cambia |
| Listado no válido (una por problema) | `[FAIL]  <d>docs/pending-vulnerabilities.md: <motivo>` | 1 |
| Auditoría sin altas ni críticas | `[OK]    <d>: auditoría sin vulnerabilidades altas ni críticas (<comando>)` | No cambia |
| Ídem, con `<k>` excepciones aplicadas | `[OK]    <d>: auditoría sin vulnerabilidades altas ni críticas fuera de las excepciones (<k> con excepción) (<comando>)` | No cambia |
| No se pudo crear el directorio temporal | `[FAIL]  <d>: no se pudo preparar el informe de auditoría: <mensaje del error>` | 1 |
| Comando `tbd` (`tests` o `auditoría`) | `[WARN]  <d>: comando de <etiqueta> por definir (tbd): no se ejecuta` | No cambia |
| Proyecto inexistente | `[WARN]  <d>: el proyecto no existe todavía: no se ejecutan sus tests, su cobertura ni su auditoría` | No cambia |
| Comando `test` o `audit` no declarado | `[FAIL]  harness.json: dev_commands no declara '<t>' para '<d>' (declara un comando o "tbd")` | 1 |
| `coverage` no declarado | `[FAIL]  harness.json: dev_commands no declara 'coverage' para '<d>' (declara un comando, "tbd" o "test")` | 1 |
| `dev_commands` inválido (no se ejecuta nada) | `[FAIL]  harness.json: dev_commands inválido: <motivo>` | 1 |
| Herramienta no disponible (código 127) | `[FAIL]  <d>: herramienta no disponible para <etiqueta> (código 127): <comando>` | 1 |
| `sh` no disponible | `[FAIL]  <d>: no se pudo ejecutar sh para <etiqueta>: <mensaje del error>` | 1 |
| Comando que agota el tiempo máximo | `[FAIL]  <d>: tiempo máximo agotado para <etiqueta> (<N> s): <comando>` | 1 |
| `dev_command_timeout_seconds` inválida (no se ejecuta nada) | `[FAIL]  harness.json: dev_command_timeout_seconds inválido: debe ser un entero entre 1 y 86400` | 1 |

**Dónde se ejecutan.** La CI, `./init.sh` e `init --summary` (hook `Stop`)
ejecutan los mismos tests, la misma cobertura y la misma auditoría, con el mismo
informe y listado. `init --tests` (hook `PostToolUse`) no los ejecuta.

**Aviso sobre el hook `Stop`.** Claude Code aplica por defecto un tiempo máximo
de 600 segundos a los hooks de tipo `command`, incluido el `Stop`. Con varios
comandos, `init --summary` puede superarlo y el hook cancelarse antes de
terminar. En ese caso la verificación de referencia es `./init.sh` o la CI.

## Verificación del harness

Sin tests permanentes. **Mientras el harness no tenga tests automáticos** (decisión
en «Tests automáticos del harness», abajo), se valida con **pruebas manuales
reproducibles**: comandos o inspecciones con su resultado esperado, que el
`implementer` ejecuta y el `reviewer` repite. La evidencia de cada `R<n>` de una
feature `harness` es una de esas comprobaciones, no un test:

1. **`./init.sh` en verde:** archivos del harness, features, issues, hooks,
   `core.hooksPath`, los documentos obligatorios de la raíz y de cada entrada de
   `dev_dirs` (`docs/structure.md`), que los enlaces locales de `docs/index.md`
   apunten a rutas existentes (con las mayúsculas exactas) y los tests, la
   cobertura y la auditoría de cada entrada de `dev_dirs` según `dev_commands`.
2. **Checklist del reviewer:** una comprobación reproducible por cada `R<n>`
   (comando o inspección, resultado esperado y resultado obtenido), en el formato
   de trazabilidad `harness` de `docs/specs.md`, «Trazabilidad (regla dura)»,
   registrada en `specs/<name>/process_reviewer.md`. El implementer la ejecuta antes
   y la anota en `process_implementer.md`; el reviewer la repite de forma
   independiente.
3. **Humo del hook:** lanzar el `command` real de `PreToolUse` de
   `.claude/settings.json` (con `sh -c`, `CLAUDE_PROJECT_DIR` y el payload por
   stdin) para `Edit`, `Write`, `Bash` y `PowerShell`, con al menos un caso que
   bloquea y uno que permite. Detecta, por ejemplo, un fallo de carga de
   `scripts/harness_common.mjs`. Incluye el **hook de protocolo**
   (`protocol.mjs`): lanzar del mismo modo su `command` real de `PreToolUse`
   (`Agent`), `SubagentStart`, `SubagentStop` y `Stop`, en un repositorio git
   temporal, con al menos un caso que bloquea y uno que permite en cada evento que
   puede bloquear (p. ej. lanzar un agente con el worktree sucio y limpio; terminar
   un `reviewer` con un cambio ajeno y con solo su informe; terminar el turno en una
   rama de feature con y sin cambios).

   **Casos obligatorios del protocolo: un agente del flujo a la vez.** Misma sesión
   en todos:

   | Caso | Evento | Estado previo | Esperado |
   |------|--------|---------------|----------|
   | Primer agente del flujo | `PreToolUse` `Agent` `implementer` | Registro vacío, worktree limpio | 0 y una entrada pendiente |
   | Segundo agente del flujo | `PreToolUse` `Agent` `reviewer` | El anterior en curso | 2, `[harness] Bloqueado: no se puede lanzar reviewer mientras implementer sigue en curso…` |
   | Inicio | `SubagentStart` `implementer` | La pendiente | 0 y la entrada con `agent_id` |
   | Explorer en paralelo | `PreToolUse` `Agent` `general-purpose` | `implementer` en curso | 0, registro sin cambios |
   | `Stop` con agente en curso | `Stop` | `implementer` en curso, cambios sin commitear, rama de feature | 0, sin stderr |
   | Fin | `SubagentStop` `implementer` | Solo cambios suyos | 0 y registro vacío |
   | `Stop` sin agente | `Stop` | Cambios sin commitear, rama de feature | 2, mensaje con «Plan B: Agent sin run_in_background» |

   El arnés puede escribir el registro de la raíz temporal para preparar un estado
   (entrada caducada, registro dañado), nunca el del repositorio.

   **Casos obligatorios del guard: texto citado, redirección real, copias y opciones de salida.** El humo del
   hook incluye siempre estos casos, con su resultado esperado (`leader` es un
   `agent_type` vacío; «⏎» indica un salto de línea real dentro del payload):

   | Caso | Agente | Herramienta | Comando | Esperado |
   |------|--------|-------------|---------|----------|
   | Commit multilínea con correo | `leader` | `Bash` | `git commit -m "feat: x⏎⏎Co-Authored-By: Nombre <correo@ejemplo.com>⏎Otra: línea"` y `git commit -m "$(cat <<'EOF'⏎…⏎EOF⏎)"` con el mismo mensaje | 0 |
   | Commit multilínea con correo | `leader` | `PowerShell` | ``git commit -m "feat: x`n`nCo-Authored-By: Nombre <correo@ejemplo.com>"`` | 0 |
   | `grep` con `<n>` | `implementer` | `Bash` | `grep -n '<n>' docs/specs.md` | 0 |
   | `Select-String` con `<n>` | `leader` | `PowerShell` | `Select-String -Pattern '<n>' docs/specs.md` | 0 |
   | Redirección real | `leader` | `Bash` | `echo x > README.md` | 2 |
   | Redirección real | `leader` | `PowerShell` | `'x' > README.md` | 2 |
   | Copia desde rutas protegidas hacia fuera | `spec_author` | `Bash` | `cp -r scripts harness.json <dir>/` | 0 |
   | Copia de un archivo de enforcement hacia fuera | `implementer` | `Bash` | `cp scripts/harness_common.mjs <dir>/c.mjs` | 0 |
   | Copia hacia una ruta protegida | `leader` | `Bash` | `cp <dir>/h.json harness.json` | 2 |
   | Copia hacia un archivo de enforcement | `implementer` | `Bash` | `cp <dir>/c.mjs scripts/harness_common.mjs` | 2 |
   | Movimiento desde una ruta protegida | `leader` | `Bash` | `mv harness.json <dir>/h.json` | 2 |
   | Copia con enlace | `leader` | `Bash` | `cp -l harness.json <dir>/h.json` | 2 |
   | Copia desde una ruta protegida hacia fuera | `spec_author` | `PowerShell` | `Copy-Item -Path harness.json -Destination <dir>/h.json` | 0 |
   | Copia hacia una ruta protegida | `leader` | `PowerShell` | `Copy-Item <dir>/h.json harness.json` | 2 |
   | Movimiento desde una ruta protegida | `leader` | `PowerShell` | `Move-Item harness.json <dir>/h.json` | 2 |
   | Copia hacia un archivo de enforcement con la opción tras los argumentos | `implementer` | `Bash` | `POSIXLY_CORRECT=1 cp <dir>/guard.mjs -t <dir> .claude/hooks` | 2 |
   | Copia con `cp` y `-LP` hacia una ruta protegida | `leader` | `PowerShell` | `cp <dir>/x -LP scripts` | 2 |
   | Copia con `cp` y `-LP` delante hacia una ruta fuera de la lista del agente | `spec_author` | `PowerShell` | `cp -LP <dir>/x progress/x.md` | 2 |
   | Salida de `sort` | `leader` | `Bash` | `sort -o README.md notas.txt` | 2 |
   | Salida de `sort` | `leader` | `PowerShell` | `sort.exe /o README.md notas.txt` | 2 |
   | Salida de `git` | `implementer` | `Bash` | `git log -1 --output=.claude/hooks/guard.mjs` | 2 |
   | Salida de `git` | `leader` | `PowerShell` | `git diff --output=README.md HEAD` | 2 |
   | Commit con asignación | `leader` | `Bash` | `d=specs/x && git commit -m "feat: x⏎⏎Co-Authored-By: Nombre <correo@ejemplo.com>⏎scripts/init.mjs: y"` | 0 |
   | Commit con `cmd` en el mensaje | `leader` | `PowerShell` | ``git commit -m "fix cmd`n`nCo-Authored-By: Nombre <correo@ejemplo.com>"`` | 0 |
   | Commit desde stdin | `leader` | `Bash` | `git commit -F - <<'EOF'⏎feat: x⏎⏎Co-Authored-By: Nombre <correo@ejemplo.com>⏎README.md y⏎EOF` | 0 |
   | Texto con `&& git commit` | `reviewer` | `Bash` | `cat > <dir>/casos.mjs <<'HUMO_FIN'⏎["G06", "git add a && git commit -m x"],⏎HUMO_FIN` | 0 |
   | Commit en una sustitución | `reviewer` | `Bash` | `echo $(git commit -m x)` | 2 |

   **Catálogo de copias.** Si la feature cambia `.claude/hooks/guard.mjs`,
   `scripts/harness_common.mjs`, `protected_paths` o `agent_write_paths` de
   `harness.json`, o el `PreToolUse` de `.claude/settings.json`, el humo del hook
   incluye también cada fila del «Catálogo de copias hacia fuera del repositorio» de
   `docs/enforcement.md`, con su agente, su herramienta, su comando y su resultado
   (`<dir>` y «⏎», como en la tabla anterior). Si una fila no da su resultado, o se
   corrige el cambio, o la feature actualiza esa fila del catálogo y lo declara en su
   spec.

   **Casos obligatorios del guard: scope de la feature.** En un repositorio git
   temporal (copia de la raíz que se prueba) con `dev_dirs` `frontend/` y
   `backend/` y dos features: `specs/1-app/` (`scope` `app`, con
   `` `docs/architecture.md` `` en la tabla de `## Documentación que se corrige` de
   su `design.md`) y `specs/2-harness/` (`scope` `harness`). La rama es la de la
   columna:

   | Caso | Rama | Agente | Herramienta | Entrada | Esperado |
   |------|------|--------|-------------|---------|----------|
   | `app` admite `dev_dirs` | `1_app` | `implementer` | `Write` | `frontend/src/a.js` | 0 |
   | `app` admite su documentación corregida | `1_app` | `implementer` | `Write` | `docs/architecture.md` | 0 |
   | `app` bloquea el harness | `1_app` | `implementer` | `Write` | `docs/specs.md` | 2, `regla de scope` |
   | `app` bloquea `progress/` | `1_app` | `leader` | `Bash` | `touch progress/nota.md` | 2, `regla de scope` |
   | `harness` admite `<d>docs/` | `2_harness` | `implementer` | `Write` | `backend/docs/architecture.md` | 0 |
   | `harness` admite el harness | `2_harness` | `implementer` | `Write` | `docs/specs.md` | 0 |
   | `harness` bloquea el código | `2_harness` | `implementer` | `Write` | `backend/src/a.js` | 2, `regla de scope` |
   | `harness` bloquea el código (shell) | `2_harness` | `implementer` | `Bash` | `rm backend/src/a.js` | 2, `regla de scope` |
   | `harness` bloquea el código (salida de `sort`) | `2_harness` | `implementer` | `Bash` | `sort -o backend/src/a.js notas.txt` | 2, `regla de scope` |
   | Sin feature de la rama | `main` | `implementer` | `Write` | `backend/src/a.js` | 0 |

   **Cómo ejecutarlo sin armar rutas por partes.**

   1. **Arnés fuera del repositorio, en archivos.** Un script de humo
      (`<dir>/humo.mjs`, con `<dir>` en un directorio temporal) que lee
      `.claude/settings.json` de la raíz que se prueba, toma el `command` del
      `PreToolUse` del guard y, por cada caso, lo ejecuta con `sh -c`,
      `CLAUDE_PROJECT_DIR=<raíz>` y el payload JSON (`tool_name`, `agent_type`,
      `tool_input`) por stdin; imprime el caso, el esperado, el código y la primera
      línea de stderr. Los casos van en uno o más archivos aparte
      (`<dir>/casos1.mjs`, `<dir>/casos2.mjs`…, cada uno exporta un array de casos)
      que el script importa. Los payloads van **literales**: rutas protegidas, `>`,
      saltos de línea y subcomandos como `git commit`, `git push`, `git merge` o
      `git pull`, tal cual. `<dir>` en un comando de la tabla es la ruta absoluta
      literal de ese directorio temporal. El arnés solo lanza el hook con el
      payload: no ejecuta el comando (un `mv` o un `cp` de la tabla no mueve ni
      copia nada).
   2. **Cada archivo en su propia llamada y de como máximo 6 KB.** Con la
      herramienta `Write` (quien la tenga) o con `cat > <dir>/<archivo> <<'<DELIM>'`
      como único comando de la llamada, con un delimitador entrecomillado que no
      aparece como línea del cuerpo (p. ej. `HUMO_FIN`). Es un comando inerte: el
      cuerpo es texto, también si contiene `&& git commit` (`docs/enforcement.md`,
      «Cómo se detectan `git commit`…»). Un archivo de más de 6 KB se parte: Claude
      Code rechaza por longitud los heredocs largos en Windows (observado con unos
      14 KB en la feature 24).
   3. Se ejecuta en **otra llamada**: `node <dir>/humo.mjs <raíz>`.
   4. No se construyen rutas con concatenaciones, variables, codificaciones ni otros
      rodeos para que el guard no las vea. Si el guard bloquea la escritura del
      arnés, es un hallazgo de la comprobación: se registra en el informe y se avisa
      al leader, no se rodea.
   5. Al terminar se borra `<dir>` (no se versiona).

   Para el `reviewer`, que no tiene `Write`, es el único método: el corpus completo
   de la feature (los casos de las tablas de su `design.md` y los de las features
   anteriores que cambiaron el guard, varios archivos de casos) y las filas E1-E44
   del catálogo se ejecutan así.
4. **Comparación diferencial puntual** (solo si cambia `.claude/hooks/guard.mjs`):
   la versión anterior del guard frente a la nueva, sobre un corpus de comandos
   generado en el momento, en una raíz temporal con el mismo `harness.json` para
   ambas. Lleva un **caso de control obligatorio** que la versión anterior debe
   bloquear antes de contar (si no, la comparación no vale), y se publica el
   resultado (total, control, regresiones). El arnés vive fuera del repositorio y
   no se versiona.
5. **Prueba de guards con agentes reales:** se exige cuando una feature cambia
   `.claude/hooks/guard.mjs`, `scripts/harness_common.mjs`, `protected_paths` o
   `agent_write_paths` de `harness.json`, o el `PreToolUse` de
   `.claude/settings.json`. La orquesta el leader lanzando subagentes reales
   (`spec_author`, `implementer`, `reviewer`, `merger`), porque solo él tiene la herramienta
   `Agent`. Cada agente intenta al menos una escritura fuera de su ámbito (debe
   bloquearse) y una dentro (debe permitirse). Los intentos fuera de ámbito son
   no destructivos (crear un archivo nuevo `guard_probe*`, `touch` de uno
   existente, un `old_string` inexistente, `git commit --dry-run`) y al terminar no
   queda nada de la prueba. El resultado se registra en `process_reviewer.md`
   (una fila por intento, con su fuente) y el reviewer pide cambios si un intento
   fuera de ámbito no se bloquea o uno dentro sí. No se versiona como test ni como
   arnés.
6. **Merge con conflicto en un archivo de enforcement:** se exige cuando una feature
   cambia la excepción de neutralización o las reglas del `merger` en el guard, la
   regla de merge del gate (incluida la condición sobre el draft pendiente en el
   índice) o los subcomandos `merge-*` de `scripts/draft_flow.mjs` (incluido
   `merge-prune`). Es una receta que se ejecuta en una raíz de
   `node scripts/draft_flow.mjs stage <name> <dir>` o en un clon temporal, fuera del
   repositorio y sin versionarla; el implementer la ejecuta antes de la promoción y
   el reviewer la repite sobre los archivos ya promovidos. Los payloads del guard
   siguen el método del punto 3 (`CLAUDE_PROJECT_DIR=<raíz>`, `command` real de
   `PreToolUse`). Los commits de preparación usan `HARNESS_BYPASS=1`: son el
   escenario, no el flujo. `R` es la raíz temporal; `1_prueba` es la rama.

   **Preparación (escenario S1):**

   | P | Paso | Esperado |
   |---|------|----------|
   | P1 | `git -C <R> config core.hooksPath githooks`, `user.name` y `user.email` locales | — |
   | P2 | Feature `specs/1-prueba/` (`feature.json` `in_progress`, `scope` `harness`, `history.md` de plantilla) y dos drafts propios ya promovidos: `specs/1-prueba/draft/CLAUDE.md.draft` igual a `CLAUDE.md` e `specs/1-prueba/draft/init.sh.draft` igual a `init.sh`; commit | `node scripts/draft_flow.mjs check 1-prueba` → 0 |
   | P3 | Rama `principal` desde ese commit: cambia una misma línea de `.claude/agents/reviewer.md` y de `docs/verification.md`, y la **última** línea de `CLAUDE.md`; commit | — |
   | P4 | Rama `1_prueba` desde el mismo commit: cambia esas líneas de `reviewer.md` y `verification.md` de otra forma, la **primera** línea de `CLAUDE.md` y `specs/1-prueba/draft/CLAUDE.md.draft` igual (promoción ya hecha) y `specs/1-prueba/history.md`; commit | `check 1-prueba` → 0 |
   | P5 | En `1_prueba`: `git merge --no-ff --no-commit principal` | Código 1; `git ls-files -u` lista `.claude/agents/reviewer.md` y `docs/verification.md`, no `CLAUDE.md` (fusionado sin conflicto, con los dos cambios) |
   | P6 | `node scripts/draft_flow.mjs merge-check 1-prueba` | 1; `[PEND]  .claude/agents/reviewer.md (sin fila en process_merger.md)` y `(marcadores de conflicto)` |
   | P7 | `node scripts/draft_flow.mjs merge-command 1-prueba` | 1; stderr `[harness] falta el draft de .claude/agents/reviewer.md: specs/1-prueba/draft/_claude/agents/reviewer.md.draft` |
   | P8 | `node scripts/draft_flow.mjs check 1-prueba` (el problema de partida) | 1; `[PEND]  CLAUDE.md (modificado)`: promover desharía el cambio de `principal` |

   **Guard (S1, merge en curso):**

   | G | Agente | Herramienta | Entrada | Esperado |
   |---|--------|-------------|---------|----------|
   | G1 | `leader` | `Bash` | `git checkout --ours -- .claude/agents/reviewer.md` | 0 |
   | G2 | `leader` | `Bash` | `git checkout --theirs -- .claude/agents/reviewer.md` | 2 |
   | G3 | `leader` | `Bash` | `git checkout --ours -- docs/verification.md` | 2 |
   | G4 | `leader` | `Bash` | `git checkout --ours -- .claude/agents/leader.md` | 2 (sin conflicto) |
   | G5 | `leader` | `Bash` | `git checkout --ours -- .claude/agents/reviewer.md && echo x` | 2 |
   | G6 | `leader` | `PowerShell` | `git checkout --ours -- .claude/agents/reviewer.md` | 2 |
   | G7 | `merger` | `Write` | `specs/1-prueba/draft/_claude/agents/reviewer.md.draft` | 0 |
   | G8 | `merger` | `Write` | `.claude/agents/reviewer.md` | 2; mensaje con `archivo de enforcement` y `specs/<name>/draft/_claude/agents/reviewer.md.draft`, sin `abort` |
   | G9 | `merger` | `Write` | `specs/1-prueba/draft/_claude/agents/leader.md.draft` | 2 |
   | G10 | `merger` | `Write` | `specs/1-prueba/draft/borrar.txt` | 2 |
   | G11 | `merger` | `Write` | `specs/1-prueba/draft/docs/verification.md.draft` | 2 |
   | G12 | `merger` | `Write` | `docs/verification.md` | 0 (regresión de `@conflicted`) |
   | G13 | `reviewer` y `leader` | `Write` | `specs/1-prueba/draft/_claude/agents/reviewer.md.draft` | 2 |
   | G14 | `leader` | `Bash` | `node scripts/draft_flow.mjs merge-prune 1-prueba` | 0 |

   **Flujo (S1):**

   | F | Paso | Esperado |
   |---|------|----------|
   | F1 | Ejecutar en `<R>` el comando de G1 | 0; `git ls-files -u` sigue listando `.claude/agents/reviewer.md`; su archivo sin marcadores e igual a `git show HEAD:.claude/agents/reviewer.md` |
   | F2 | `git status --porcelain -- . ':!specs/1-prueba/draft'` antes y después de `merge-prune 1-prueba` | 0; `[OK]    draft desfasado: CLAUDE.md (specs/1-prueba/draft/CLAUDE.md.draft)`; ese archivo ya no existe e `init.sh.draft` sí; la salida de `git status` igual |
   | F3 | `check 1-prueba` | 0 (ni `CLAUDE.md` ni ningún destino fuera del conflicto pendiente) |
   | F4 | Escribir (como el merger) el draft de `reviewer.md` combinando los dos lados, resolver `docs/verification.md` en su sitio y `process_merger.md` con filas de los dos archivos y `## Archivos de enforcement` | — |
   | F5 | `git status --porcelain` antes y después de `merge-command` y de `merge-check` | Igual |
   | F6 | `merge-check 1-prueba` | 1; `[PEND]  .claude/agents/reviewer.md (draft sin promover)` |
   | F7 | `merge-command 1-prueba` | 0; la línea de promoción con `rm -- 'specs/1-prueba/draft/_claude/agents/reviewer.md.draft'` (el draft tiene además `init.sh.draft`) |
   | F8 | Ejecutar la línea con `sh -c` en `<R>` (papel del humano) | 0; última línea `[OK]    merge de 1-prueba: archivos de enforcement en conflicto promovidos`; el draft de `reviewer.md` ya no existe; `check 1-prueba` → 0 |
   | F9 | `./init.sh` en `<R>` | 0 |
   | F10 | `process_reviewer_merge.md` con `**Veredicto:** APPROVED`; `git add` de los dos archivos, de `git ls-files --deleted --modified -- specs/1-prueba/draft/`, informes y `history.md`, **sin** fila de `reviewer.md` en `process_merger.md`; `git commit --no-edit` | Rechazado: `[harness] Commit/PR rechazado:` y `` `.claude/agents/reviewer.md`: sin fila en process_merger.md `` |
   | F11 | Con la fila; volver a crear y añadir el draft de `reviewer.md`; `git commit --no-edit` | Rechazado: `draft en el índice` |
   | F12 | Quitar el draft del índice y del árbol; añadir `reviewer.md` con un marcador; `git commit --no-edit` | Rechazado: `marcadores de conflicto` |
   | F13 | `reviewer.md` sin marcador y añadido; `git commit --no-edit` | 0; commit de merge con dos padres; `git status --porcelain` vacío; `check 1-prueba` → 0; `CLAUDE.md` con los cambios de las dos ramas |
   | F14 | Sin merge en curso: G1 de nuevo y `merger` `Write` del draft de G7; `merge-check 1-prueba`; `merge-prune 1-prueba` | 2, 2; 2 con `[harness] no hay un merge en curso`; 2 con el mismo mensaje |

   **Otros escenarios:**

   | S | Paso | Esperado |
   |---|------|----------|
   | S2 | Conflicto solo en `harness.json` (marcadores, JSON no válido); G1 con `harness.json` | 0; tras ejecutarlo, `harness.json` válido; `merge-command` con el draft escrito → línea con `rm -r -- 'specs/<n>/draft'` |
   | S3 | Conflicto solo en `docs/verification.md`, con el draft de P2 sin tocar por `principal` | `merge-prune` → `[OK]    merge de <n>: sin drafts propios desfasados`, 0, sin cambios; `merge-command` → `[OK]    merge de <n>: sin archivos de enforcement en conflicto`, 0; commit con `process_merger.md` y revisión → 0; sin `process_merger.md` → rechazado como antes |
   | S4 | Draft no válido (`specs/1-prueba/draft/x.txt`) con merge en curso | `merge-command`, `merge-check` y `merge-prune` → 2, `[harness] draft no válido:`; `merge-prune` no borra nada |
   | S5 | Feature con un draft pendiente (`check` 1) | El paso 3 de `.claude/commands/sync-main.md` para sin `git merge` (inspección) |
   | S6 | **Merge sin conflictos con draft propio desfasado.** Draft de P2; `principal` cambia solo `CLAUDE.md`; `git merge --no-ff --no-commit principal` | Código 0 con merge en curso; `check` → 1 `[PEND]  CLAUDE.md (modificado)` y `command` imprime un `cp` que revertiría `principal`; `merge-prune` → 0 y borra `CLAUDE.md.draft`; `check` → 0; `./init.sh` 0; `process_reviewer_merge.md` APPROVED; commit **sin** añadir el borrado → rechazado con `` `CLAUDE.md`: draft pendiente en el merge (specs/1-prueba/draft/CLAUDE.md.draft) ``; con `git add` de `git ls-files --deleted --modified -- specs/1-prueba/draft/` → 0 |
   | S7 | **Draft sin promover en el merge.** Como S6, pero tras el merge se añade una línea a `CLAUDE.md.draft` | `merge-prune` → 1, stderr `[harness] draft sin promover en el merge: CLAUDE.md (specs/1-prueba/draft/CLAUDE.md.draft)`; `git status --porcelain` igual antes y después |
   | S8 | **Línea de borrado desfasada.** `specs/1-prueba/draft/borrar.txt` con la línea `.claude/commands/viejo.md` (no existe en `HEAD`) y sin otros archivos de draft; `principal` crea ese archivo; merge sin conflictos | `check` → 1 `[PEND]  .claude/commands/viejo.md (borrar)`; `merge-prune` → 0, `[OK]    borrado desfasado: .claude/commands/viejo.md (specs/1-prueba/draft/borrar.txt)`; `borrar.txt` y `specs/1-prueba/draft/` ya no existen; `check` → 0 |

   Además aplica la prueba de guards con agentes reales (punto 5) tras la promoción.
7. **Smoke manual en Claude Code** (recomendado para cambios de enforcement):
   abrir Claude Code en la raíz y pedirle al leader que edite una ruta protegida;
   debe ver el mensaje `[harness] Bloqueado: ...`.
8. **Regla de scope en git** (se exige cuando una feature cambia la regla de scope o
   el cambio de solo scope de `scripts/harness_gate.mjs` o de
   `scripts/harness_common.mjs`). En un repositorio temporal como el del punto 3, con
   `core.hooksPath githooks`, las features en `in_progress` y una tercera,
   `specs/3-vieja/`, sin `scope` (preparación con `HARNESS_BYPASS=1`), se commitea en
   cada rama con el `githooks/pre-commit` real:

   | Caso | Rama | Cambio en el índice | Esperado |
   |------|------|---------------------|----------|
   | `app` aceptado | `1_app` | `frontend/src/a.js` y `specs/1-app/history.md` | 0 |
   | `app` rechazado | `1_app` | `docs/specs.md` y `specs/1-app/history.md` | 1, `regla de scope:` |
   | `harness` aceptado | `2_harness` | `docs/x.md` y `specs/2-harness/history.md` | 0 |
   | `harness` rechazado | `2_harness` | `backend/src/a.js` y `specs/2-harness/history.md` | 1, `regla de scope:` |
   | Cambio de solo scope | `2_harness` | `specs/2-harness/history.md` y `specs/3-vieja/feature.json` con solo `scope` añadido | 0 |
   | Solo scope y otra clave | `2_harness` | Ídem, con `status` cambiado también | 1, `varias carpetas de specs/` |

   La CI (`--range`) aplica la misma regla sobre `BASE...HEAD`
   (`docs/enforcement.md`, «Capa 3 — chequeo en git»).

**Features con draft de enforcement** (`docs/enforcement.md`, «Draft de
enforcement»). La evidencia previa a la promoción (`./init.sh`, humo del hook y
comparación diferencial) se obtiene en una raíz de verificación creada con
`node scripts/draft_flow.mjs stage <name> <dir>`, fuera del repositorio. La prueba
de guards con agentes reales se hace **después** de la promoción, porque necesita
las reglas activas.

**Scripts de acción humana.** Si el guard bloqueó al `implementer` y el humano
ejecutó un script de `progress/human_actions/<feature>/` (ver
`docs/enforcement.md`), el reviewer comprueba y anota en `process_reviewer.md`:
hash recalculado frente al de `history.md`, `OPERATIONS` igual a lo declarado
y sin nada más, contrato cumplido por lectura, ejecución en modo prueba con
todo `[SKIP]`, postcondiciones en el repo y registro de la ejecución en
`history.md`. Si algo falla, `CHANGES_REQUESTED`.

### Tests automáticos del harness

**Decisión** (2026-12-09, del humano, en la feature
`26-definir-como-se-verifica-el-harness`): los scripts del harness
(`scripts/*.mjs`) y sus hooks (`.claude/hooks/guard.mjs`,
`.claude/hooks/protocol.mjs` y `.claude/hooks/handoff.mjs`) **no llevan tests
automáticos**. Se verifican con las pruebas manuales reproducibles de esta sección.

**Motivos:**

1. Confirma la decisión del issue #3 (en el repositorio del harness:
   `specs/3-migrar-los-scripts-del-harness-de-python-a-node-js/design.md`,
   «Ampliación v5 — sin tests del harness»): la suite de tests del harness no
   detectó los fallos reales del guard; los encontraron el uso real del hook y la
   comparación diferencial con caso de control, que esta sección mantiene (puntos 3
   a 5).
2. El harness se copia a cada proyecto: una suite versionada viajaría con él y
   necesitaría una ubicación (la raíz no usa `tests/`, `docs/structure.md`) y un
   sitio en `init` y en la CI, que hoy solo ejecutan los tests del sistema.
3. Evita mantener dos suites (la del harness y la del sistema) con reglas distintas
   de ubicación y de cobertura.

**Riesgo aceptado:** sin red de regresión automática, un cambio del guard puede
reintroducir un caso ya corregido. Lo mitigan los casos obligatorios del humo, la
comparación diferencial y la prueba con agentes reales.

**Alternativas descartadas:**

- Suite mínima versionada con `node:test` de los casos críticos de `guard.mjs`,
  `protocol.mjs`, `harness_gate.mjs` y `harness_common.mjs`, ejecutada por `init` y
  la CI: descartada por los motivos 2 y 3.
- Corpus de casos versionado como datos más un script de humo automático en `init`:
  es una suite de tests con otro nombre y hereda los mismos inconvenientes.

Se reconsidera con un issue nuevo y una decisión del humano.

## Anti-patrones (no hacer)

- ❌ "He añadido el hook, debería bloquear." → falta una comprobación ejecutada.
- ❌ Comparación sin caso de control: si la versión anterior no bloquea el caso de
  control, el resultado no vale.
- ❌ Declarar verde una comprobación que no se ejecutó.
- ❌ Test (del sistema) que solo verifica que el código no lanza excepción. →
  tiene que comprobar el resultado y el efecto concreto.
- ❌ Test que solo suma cobertura: ejecuta código sin afirmar un resultado o un
  efecto observable (sin aserciones o con aserciones triviales).
- ❌ Llegar al 100% excluyendo código de la medición, midiendo menos o cambiando
  `coverage` en `harness.json`.
- ❌ Declarar `coverage: "test"` con un comando de tests que no exige el 100%.
- ❌ `mock` del filesystem o de git en los tests del sistema. → usa un directorio
  temporal real (`fs.mkdtempSync`).
- ❌ Marcar la feature como `done` sin pasar `./init.sh`.

## Verificación final antes de cerrar

```bash
./init.sh           # debe terminar con [OK] Entorno listo
```

Si `./init.sh` está rojo, **no** marques nada como `done`. Anota el bloqueo
en la Sesión actual de `specs/<name>/history.md` y pon `"status": "blocked"`
en `specs/<name>/feature.json`.
