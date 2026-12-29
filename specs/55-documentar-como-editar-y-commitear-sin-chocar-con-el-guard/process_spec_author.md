# Spec author — feature 55-documentar-como-editar-y-commitear-sin-chocar-con-el-guard

**Resultado:** spec_ready

Las reglas van en `AGENTS.md`, «Reglas duras». Para que lo lean todos los agentes del
flujo falta añadirlo al paso 1 de `.claude/agents/reviewer.md`. Ese archivo es de
enforcement: va por draft y el humano tiene que promoverlo.

El spec incluye el pedido de cambio que apareció en `history.md` mientras lo redactaba
(rutas absolutas para escribir o borrar con `Bash`: R7 y R8). Lo contrasté con el
comentario del issue #55 y coinciden.

## Archivos escritos

- `requirements.md`: R1-R9.
- `design.md`: qué documento cumple el criterio 3 y qué bloquea hoy el guard (§1), textos
  exactos (§3 y §4), alternativas (§5) y comprobaciones (§6).
- `tasks.md`: T1-T6.
- `feature.json`: `status` pasa a `spec_ready`.
- `history.md`: entrada de la Bitácora.

## Requisitos reemplazados

ninguno

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | ¿Dónde van las reglas? Ningún documento cumple hoy las dos condiciones del criterio 3: `docs/conventions.md` no se copia a los proyectos y a `AGENTS.md` no lo lee el `reviewer` en una revisión normal. | En `AGENTS.md`, añadiéndolo a lo que lee el `reviewer` (R5). Cuesta una promoción de draft. La alternativa, `CLAUDE.md`, también la necesita. |
| Q2 | El `reviewer` no tiene `Edit` ni `Write`, así que no puede cumplir el criterio 1 al pie de la letra. ¿Se admite una excepción para su informe? | Sí (R2): lo escribe con `cat > <ruta absoluta> <<'EOF'` en una llamada propia, forma que el guard admite. Darle `Write` cambiaría sus permisos, algo que el issue no pide. |
| Q3 | El guard solo bloquea el commit multilínea si se encadena con ciertos comandos (`./init.sh`, `node`, `gh`); con `git status` pasa. ¿La regla prohíbe encadenar cualquier comando? | Sí (R3): es más simple de cumplir que distinguir casos. Es temporal y cita el issue #41 (R4). |

## Pendiente del leader

- El `acceptance` de `feature.json` no recoge el pedido de cambio de las rutas absolutas:
  solo cambié el `status`. R7 y R8 lo cubren y citan la intervención de `history.md`. Si
  se añade como criterio, el spec no necesita cambios.

## Observaciones

- Al redactar el spec, el guard bloqueó un `grep` de solo lectura mío porque su patrón
  contenía el texto `git commit`, encadenado con `sed` (mensaje: «solo el leader puede
  hacer commits»). Hice la misma búsqueda con la herramienta `Grep`. Los issues #41 y #43
  no recogen ese caso en su body; se podría añadir al #41.

## Motivo del bloqueo (si aplica)

No aplica.
