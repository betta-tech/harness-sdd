# Spec author — feature 30-crear-una-skill-de-handoff-para-retomar-sesiones

**Resultado:** spec_ready

Revisión por el pedido de cambio sobre Q4: el leader también hace el handoff por su cuenta.

## Archivos escritos

- `requirements.md`: nueva sección G, «Handoff automático» (R22-R34). Cambian R2 y R5; los
  demás siguen igual.
- `design.md`: qué permite Claude Code con la caché (§1), `leader.md` (§4.5), hook nuevo
  (§4.6), `settings.json` (§4.7), `docs/enforcement.md` (§4.8), alternativas (§5) y
  comprobaciones V17-V27 (§6).
- `tasks.md`: T1-T11, renumeradas (no había ninguna marcada).
- `history.md`: entrada de la Bitácora.

## Cómo queda el handoff automático

- **Ausencia.** Si el humano dice que va a estar ausente, el leader sigue trabajando y
  escribe el handoff cuando termina el último agente y ya no puede avanzar sin él. La
  ausencia no autoriza nada.
- **Caché por vencer.** El leader no puede enterarse solo: Claude Code no avisa y el leader
  no se ejecuta entre turnos. Sí se lo puede despertar con un hook en segundo plano, que
  espera 55 minutos desde el final del turno y no gasta tokens mientras espera.
  - La caché dura una hora con una suscripción de Claude y cinco minutos con clave de API o
    créditos de uso. Las respuestas de esta sesión usan la de una hora.
  - Avisa una sola vez hasta que el humano vuelva a escribir.
  - No avisa con la caché de cinco minutos, con la sesión cerrada ni con la PC suspendida.

**Sin probar:** que el hook despierte al leader está en la documentación de Claude Code, pero
no se probó aquí. Lo comprueba el humano tras la promoción, en una prueba de unos tres
minutos (`design.md` §6). Si falla, la feature no se cierra y se le consulta.

**Draft:** pasa de dos a cinco archivos de enforcement: la skill, el hook, `leader.md`,
`settings.json` y `scripts/init.mjs`. `settings.json` permite además, sin confirmación, leer
y escribir archivos `handoff_*_*.md` y ejecutar cuatro comandos de solo lectura: con el
humano ausente, una confirmación dejaría el handoff sin escribir.

## Requisitos reemplazados

ninguno

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q6 | Tu mensaje dice «si se está por vencer en la calle». ¿Te referías a la caché de la sesión? Si es así, ¿aceptas que lo resuelva un hook nuevo que despierta al leader a los 55 minutos sin que escribas? | Sí a las dos: el spec ya está escrito así y no necesita más cambios. Si no era la caché o no quieres el hook, se quitan R26-R31 y R33 y lo relacionado en R22, R32 y R34; la ausencia y `/handoff` quedan igual. |

Q1, Q2, Q3 y Q5 quedan con su propuesta, sin objeciones del humano.

## Motivo del bloqueo (si aplica)

No aplica.
