# Spec author — feature 33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo

**Resultado:** spec_ready

## Archivos escritos

Relanzamiento por el pedido de cambio del humano del 2026-12-27 (`history.md`,
«Intervenciones del humano»).

- `specs/33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo/requirements.md`:
  R1-R38 en EARS.
  - **Q2 entra en la feature.** R12 se reescribió: antes decía que la copia con
    `PowerShell` se seguía bloqueando; ahora dice que se permite. Hay requisitos
    nuevos en la sección I:
    - R28: regla de la copia analizable de PowerShell.
    - R29: copias del `implementer`.
    - R30: destino dentro del repositorio.
    - R31: la lista de escritura de `Copy-Item` cuenta solo el destino.
    - R32 y R33: copias hacia una ruta protegida o de enforcement, bloqueadas.
    - R34 y R35: casos fail-closed.
    - R36 y R37: `Move-Item` sigue bloqueado.
    - R38: documentación de `docs/enforcement.md`.
  - R14 añade al humo tres casos de `PowerShell`: copia hacia fuera (0), copia hacia
    una ruta protegida (2) y `Move-Item` (2).
  - R18 y R19 ya no presentan `PowerShell` como fuera de alcance.
  - La tabla de cobertura reparte C1-C3 entre `Bash` y `PowerShell`.
- `specs/33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo/design.md`:
  - §1.2 añade P17-P23 (`PowerShell`), medidos con el `command` real del hook.
  - §1.3 explica la causa en `PowerShell`. También recoge un hallazgo: la lista de
    escritura cuenta `-Path` como destino. Lo medí importando
    `powershellWriteTargets` desde un script fuera del repositorio.
  - §3.5 diseña la copia de PowerShell: `psCopyDestination`, que solo se aplica al
    nivel superior, con las marcas `nested` y `degraded` de `powershellAnalysis`.
  - §3.6 cambia la rama `PS_COPY` de `psCommandTargets`.
  - §5 tiene los textos nuevos de `docs/enforcement.md` y `docs/verification.md`.
  - §6 amplía el corpus con K19-K34 y B36-B67. B27-B29 pasan a K19-K21. Las filas de
    `PowerShell` se midieron con el guard de partida.
  - §7: riesgos.
  - §8: verificación. B36 es un segundo control. En §8.3, `PowerShell` no se prueba
    con agentes reales porque ningún agente tiene esa herramienta.
  - §9 añade las alternativas 6-8.
- `specs/33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo/tasks.md`:
  - T9 y T10 son nuevas (copia de `PowerShell` en el draft). Van tras T5 y conservan
    su número.
  - T1, T2, T3, T4, T6 y T7 se actualizaron.
  - Ninguna task estaba marcada.
- `history.md`: entrada nueva en la Bitácora. `feature.json` sigue en `spec_ready`.

**Respuestas del humano incorporadas.**
- Q1: R5 y R30.
- Q2: R12 y R28-R38.
- Q3: la lista cerrada de `cp` no cambia.
- Q4: `design.md` §8.3, sin `mv` en la prueba con agentes reales.
- Q5: queda fuera de la feature; `design.md` §7 remite al issue que crea el leader.

Los arneses de medición se escribieron en la carpeta temporal de la sesión, fuera del
repositorio, y se borraron.

## Requisitos reemplazados

- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R96 (solo los `cp`
  analizables con orígenes protegidos y un destino que el agente puede escribir).
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R12 (solo `Copy-Item`, `cp`,
  `copy` y `cpi` analizables cuya ruta protegida es solo el origen y cuyo destino el
  agente puede escribir).
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R67 (solo el valor de
  `-Path`/`-LiteralPath` de un `Copy-Item`, `cp`, `copy` o `cpi` con destino).

## Preguntas abiertas para el humano

Las dos preguntas salen de incorporar Q2 y no cambian lo que pediste.

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q6 | La copia con `PowerShell` solo se trata por su destino si cumple tres condiciones. (1) Usa parámetros con su nombre completo de una lista cerrada: `-Path`, `-LiteralPath`, `-PSPath`, `-LP`, `-Destination`, `-Recurse`, `-Force`, `-Container`, `-PassThru`, `-Verbose`, `-WhatIf`. (2) Tiene exactamente un origen y un destino. (3) No contiene `$`, comodines, `,`, paréntesis, llaves, `@` ni acento grave. Además, va en el nivel superior del comando: ni dentro de `iex`, `pwsh -c` o `& { }`, ni en un comando sin delimitar (`design.md` §3.5.2). Todo lo demás se bloquea como hoy: las abreviaturas como `cp -r`, varios orígenes con `,` y `-ErrorAction`. ¿Te parece bien? | Sí. Es el mismo criterio fail-closed que aceptaste para `cp` (Q3). Para copiar con abreviaturas o varios orígenes se usan los nombres completos y una llamada por copia. |
| Q7 | Para que se permita la forma `Copy-Item -Path harness.json -Destination <dir>/h.json`, hay que cambiar también la lista de escritura por agente. Hoy cuenta el valor de `-Path` como destino: lo medí y bloquearía esa forma aunque se relajara la comprobación de rutas protegidas. Con R31, de una copia con destino solo cuenta el destino, igual que en `cp` de `Bash`. Esto reemplaza en parte la feature 3 R67. También reemplaza en parte la R12 de esa feature, porque una copia de PowerShell analizable con la ruta protegida solo como origen deja de bloquearse. ¿Lo aceptas? | Sí. `-Path` solo se lee. Sin R31, el criterio solo se cumpliría con la forma posicional (`Copy-Item harness.json <dir>/h.json`). `Move-Item` sigue contando el origen y el destino. |

## Motivo del bloqueo (si aplica)

No aplica.
