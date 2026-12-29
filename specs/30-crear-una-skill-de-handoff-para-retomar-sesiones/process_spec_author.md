# Spec author — feature 30-crear-una-skill-de-handoff-para-retomar-sesiones

**Resultado:** spec_ready

## Archivos escritos

- `requirements.md`: R1-R21. Invocación (R1-R3), destino (R4-R7), contenido (R8-R13), sin
  efectos en el repo (R14), `README.md` (R15-R17), coherencia con el harness (R18-R21).
- `design.md`: texto completo de la skill (§3) y de los demás cambios (§4), alternativas
  (§5) y comprobaciones (§6).
- `tasks.md`: T1-T8.
- `feature.json`: `status` pasa a `spec_ready`.
- `history.md`: entrada de la Bitácora.

Comprobado al redactar: el comando de git da la misma ruta desde el repo principal y desde
dos worktrees, y el guard actual permite al leader ese comando y escribir en la carpeta
madre. La skill en sí no se probó: se verifica en la implementación (`design.md` §6).

El handoff de la feature 13 que cita el issue ya no está en la carpeta madre. La plantilla
se basa en los de las features 26 y 44, que sí están.

Hay dos archivos de enforcement (la skill y `scripts/init.mjs`): el humano tendrá que
promover el draft. Después, el leader le pide que pruebe `/handoff` una vez, porque un
subagente no puede invocarla.

## Requisitos reemplazados

ninguno

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q1 | ¿`<name>` es el nombre de la feature (su carpeta en `specs/`)? El issue no lo define. | Sí (R3): el handoff remite a `specs/<name>/history.md`. Con otro valor, la skill no escribe nada y pide uno válido. |
| Q2 | Si ya existe un handoff de esa feature, ¿se reemplaza? | Sí (R5): solo sirve el estado más reciente. |
| Q3 | ¿Qué límite se usa para «menos de una pantalla»? | 300 palabras y 40 líneas, sin contar los comandos (R12). Es orientativo: nada lo impone. |
| Q4 | ¿Solo la invoca el humano, o también el leader por su cuenta (p. ej. si el humano se ausenta)? | Solo el humano (R2), como dice el criterio 1. |
| Q5 | ¿`./init.sh` falla si falta la skill, como con `/import-issue` y `/sync-main`? El issue no lo pide. | Sí (R20): es una línea en `scripts/init.mjs`, que va en el mismo draft. |

## Motivo del bloqueo (si aplica)

No aplica.
