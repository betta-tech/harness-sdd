# Spec author — feature 33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo

**Resultado:** spec_ready

## Archivos escritos

- `specs/33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo/requirements.md`:
  R1-R27 en EARS. La introducción recoge la reproducción del bloqueo y su causa. Hay
  una tabla de cobertura de C1-C4 y la sección `## Requisitos reemplazados`.
- `specs/33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo/design.md`:
  - §1: reproducción (bloqueo real y 16 casos con el `command` real del hook) y causa.
  - §3: diseño del guard (`cpDestinations`, lista cerrada de opciones de `cp`,
    análisis degradado).
  - §4: por qué se puede relajar.
  - §5: textos exactos para `docs/enforcement.md` y `docs/verification.md`.
  - §6: corpus de 53 casos.
  - §7: riesgos aceptados.
  - §8: verificación.
  - §9: alternativas descartadas.
- `specs/33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo/tasks.md`:
  T1-T8. T1 reproduce el bloqueo con el guard de partida antes de tocar nada. T4 y T5
  cambian el guard solo en el draft de enforcement.
- `feature.json`: `status` → `spec_ready`.
- `history.md`: entrada nueva en la Bitácora.

**Reproducción (lo que pedía el issue).** Como `spec_author` ejecuté
`cp -r scripts harness.json <carpeta temporal de la sesión>/repro33/` y el guard lo
bloqueó con
`el comando modifica rutas protegidas (harness.json, scripts) y solo el implementer puede hacerlo`.
Después lo medí con un arnés fuera del repositorio. Todo `cp` con un origen
protegido sale con 2 aunque el destino esté fuera del repositorio. Con un origen de
enforcement, pasa también al `implementer`. La causa es que `bashProtectedTargets` y
`legacyProtectedTargets` (el algoritmo original, que siempre se une al resultado)
toman cada argumento de `cp` como destino. La lista de escritura por agente ya miraba
solo el destino. El arnés y las copias temporales ya están borrados.

## Requisitos reemplazados

- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R96 (solo los `cp`
  analizables con orígenes protegidos y un destino que el agente puede escribir).

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | Un `cp` con origen protegido y destino **dentro** del repositorio que no es una ruta protegida (p. ej. el `leader` con `cp harness.json progress/h.json`). ¿Lo decide solo la lista de escritura del agente, o se sigue bloqueando por el origen? | Que decida la lista de escritura (R5): copiar no modifica el origen. Con la otra opción, solo se permiten los destinos fuera del repositorio (`design.md` §9, alternativa 1). |
| Q2 | En `PowerShell`, `Copy-Item`/`cp`/`copy` desde una ruta protegida hacia fuera del repositorio tiene el mismo falso positivo (P15, P16). El criterio habla de «un `cp`» y el caso del issue era en `Bash`. ¿Entra en esta feature? | No entra: R12 lo deja como está y queda documentado (R19). Propongo crear el issue «Permitir en el guard copiar con PowerShell desde rutas protegidas hacia fuera del repo», con estos criterios: «`Copy-Item` con origen protegido y destino fuera del repositorio se permite»; «`Copy-Item` hacia una ruta protegida se sigue bloqueando»; «`Move-Item` desde una ruta protegida se sigue bloqueando»; «el humo del guard de `docs/verification.md` incluye los tres casos». |
| Q3 | El `cp` solo se trata por su destino si todas sus opciones están en una lista cerrada (`design.md` §3.2). Con cualquier otra (incluidas `-l`/`-s`, que crean enlaces al origen, las abreviadas y las de valor pegado) o con `$`, `*` o `~` inicial en un argumento, se sigue bloqueando como hoy. ¿Te parece bien esa lista? | Sí. Es fail-closed: lo que no se puede analizar con seguridad se bloquea como antes. |
| Q4 | En la prueba con agentes reales no se prueba un `mv` desde una ruta protegida: si no se bloqueara, movería el archivo. Queda cubierto por el humo del hook (R14). ¿Lo aceptas? | Sí. La prueba con agentes reales solo usa la copia permitida y una copia bloqueada hacia un archivo nuevo `guard_probe*` (`design.md` §8.3). |
| Q5 | Hueco previo, ajeno a esta feature y que no se amplía. `relativeToRoot` resuelve una ruta de Git Bash del propio repositorio (`/g/proyectos/…/scripts/x`) como fuera del repositorio, así que `echo x > /g/…/scripts/x` no se bloquea. Lo comprobé con `relativeToRoot`. ¿Creo un issue? | Sí. Título: «Reconocer en el guard las rutas de Git Bash del propio repositorio». Criterios: «una ruta `/<unidad>/…` que apunta dentro del repositorio se trata como ruta del repositorio en Windows»; «una redirección o un comando de escritura hacia una ruta protegida escrita así se bloquea»; «el humo del guard incluye el caso». |

C4 pide una «comprobación reproducible», no tests. No hay ningún criterio que pida
tests.

## Motivo del bloqueo (si aplica)

No aplica.
