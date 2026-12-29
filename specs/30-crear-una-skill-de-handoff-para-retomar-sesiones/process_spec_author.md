# Spec author — feature 30-crear-una-skill-de-handoff-para-retomar-sesiones

**Resultado:** spec_ready

Revisión por el pedido de cambio: ¿es muy costoso generar un handoff cada vez que se le
devuelve el control al usuario?

## Respuesta

**Si lo redacta el leader, sí: encarece su sesión un 50 % y la llena antes. Si lo escribe un
hook, no gasta tokens.** Recomiendo el hook en cada turno, y el spec quedó escrito así.

El hook escribe el mismo archivo, `handoff_<repo>_<name>.md`, con el estado del repositorio
y el último mensaje del leader. Como el archivo ya existe cuando vence la caché, **reemplaza
al aviso de los 55 minutos** que confirmaste en Q6. `/handoff` y el handoff cuando avisas
que te ausentas quedan igual: esos los redacta el leader.

## Cifras

Medí 43 sesiones del leader en este proyecto (5 al 29 de diciembre) y simulé cada opción
sobre las 41 que tienen turnos registrados. Los dólares son el equivalente a precio de API,
no un cobro.

| Opción | Handoffs por sesión | USD por sesión | Sobre el gasto del leader | Contexto añadido por sesión (tokens) |
|--------|------|------|------|------|
| El leader, en todos los turnos | 11 | 0,79 | +97 % | 54 000 |
| El leader, en cada turno que te espera a ti | 6 | 0,46 | +50 % | 31 000 |
| Igual, solo si hubo un commit desde el anterior | 3 | 0,26 | +28 % | 17 000 |
| Aviso a los 55 minutos (spec anterior) | 1 | 0,09 | +12 % como máximo | 8000 |
| **Hook en cada turno (recomendada)** | **11** | **0** | **0** | **0** |

Las columnas por sesión son medianas; el porcentaje es sobre el total de las sesiones.

- **Cada handoff del leader (estimado):** 2 o 3 llamadas al modelo, unos 170 000 a 255 000
  tokens leídos de la caché, 1400 a 1500 de salida, 0,05 a 0,07 USD y 9 a 12 segundos más de
  espera.
- **Comparado con el flujo completo es poco:** los subagentes gastaron 353 USD y el leader
  57. El +50 % del leader es un +7 % del total. El problema mayor es el contexto: una sesión
  llega en la mediana a 100 000 tokens y seis handoffs le suman 31 000.
- **El hook (medido con un prototipo):** 0,5 a 0,9 segundos por turno.

**Qué se pierde con el hook.** No redacta: copia el último mensaje del leader tal cual, no
reúne decisiones de turnos anteriores y puede quedar más largo que el de `/handoff`.

**Qué se gana frente al aviso de los 55 minutos.** También hay handoff si cierras la sesión
sin avisar, si la PC se suspende o si la caché dura cinco minutos. Además, ya no tienes que
hacer la prueba manual de tres minutos.

**Sin comprobar:** cuánto pesan estos tokens en los límites de tu suscripción (la
documentación consultada no lo dice) y el hook dentro de una sesión real. Esto último lo
comprueba el leader tras la promoción.

El detalle, los supuestos y las fuentes están en `design.md` §7.

## Archivos escritos

- `requirements.md`: sección H nueva (R35-R42). Cambian R2, R14, R22 y R32-R34. Se retiran
  R26-R31, los del aviso de 55 minutos; sus números no se reutilizan.
- `design.md`: hook `handoff.mjs` (§4.6), textos ajustados (§1 a §6) y análisis de costo (§7).
- `tasks.md`: T2, T3, T9 y T10.
- `history.md`: entrada de la Bitácora.

El draft sigue teniendo cinco archivos de enforcement: la skill, el hook, `leader.md`,
`settings.json` y `scripts/init.mjs`. Los permisos de `settings.json` no cambian respecto de
la versión anterior del spec.

## Requisitos reemplazados

ninguno

## Preguntas abiertas para el humano

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q7 | ¿Aceptas que un hook escriba el handoff al final de cada turno, sin gastar tokens, y que reemplace al aviso de los 55 minutos? | Sí: el spec ya está escrito así y no necesita más cambios. Quedará un archivo por feature en la carpeta madre, que puedes borrar. Si prefieres que lo redacte siempre el leader, la opción más barata es volver al aviso de los 55 minutos. |

Q6 quedó resuelta: era la caché.

## Motivo del bloqueo (si aplica)

No aplica.
