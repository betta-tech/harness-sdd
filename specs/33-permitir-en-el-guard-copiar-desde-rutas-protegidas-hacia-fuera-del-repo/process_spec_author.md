# Spec author — feature 33-permitir-en-el-guard-copiar-desde-rutas-protegidas-hacia-fuera-del-repo

**Resultado:** spec_ready

## Archivos escritos

Me relanzaron por el pedido de cambio del humano del 2026-12-28 (`history.md`,
«Intervenciones del humano»). Pide pasar por el spec el cambio 1 del reviewer de la
vuelta 1/3 de la serie nueva (`process_reviewer.md`, `706a708`). El cambio 2 lo hizo
el leader. El cambio 3 lo hace el `implementer`, y queda como task (T20).

**El problema (cambio 1).** En la lista de escritura, la excepción de `cp` y `copy`
de `PowerShell` con `-Path`/`-LiteralPath`/`-PSPath`/`-LP` (R41) contaba, sin
`-Destination`, solo el **segundo** posicional, como el guard de partida. Con un solo
posicional después del parámetro de origen, ese posicional es el destino real, y no
se contaba. Pasa tanto con el alias de Windows como con el `cp` nativo. Así, el
`spec_author` escribía `progress/x.md`, que no está en su lista, con
`cp -LP <dir>/x progress/x.md` (X6), `copy -Path <dir>/x progress/x.md` (X7) y
`cp -LiteralPath <dir>/x progress/x.md` (X13). Además, `docs/enforcement.md` decía
otra cosa.

**Lo que mido (2026-12-28).** Usé el `command` real del hook en tres raíces temporales
fuera del repositorio: el guard de partida `14245ba`, el de la vuelta 2 (`HEAD`) y un
prototipo, que es `HEAD` con el único cambio propuesto. Los controles B1 y B36 dieron
2 en las tres.

- X6, X7 y X13 dan 0 con la partida, 0 con la vuelta 2 y 2 con el prototipo.
- Las demás filas medidas no cambian del guard de la vuelta 2 al prototipo: las de
  `PowerShell` de copia del corpus (K19-K41, B37-B44, B61 y B77-B83), X8 y X9.
- Las llamadas directas a `powershellWriteTargets` lo confirman.

Borré el arnés y las raíces al terminar.

**Qué cambia:**

| Pieza | Dónde | R |
|-------|-------|---|
| Propuesta del reviewer: sin `-Destination`, contar `named` y **todos** los posicionales (`[...named, ...split(positional)]`, fail-closed). Con `-Destination`, nada cambia | `design.md` §3.6; `guard.mjs` por el draft (T22) | R41 (reescrito) |
| Frase de «Qué escribe cada agente», que no decía lo que hace el guard, y precisión en la viñeta del supuesto de `cp`/`copy` | `docs/enforcement.md` en su sitio (§5.1, §5.7; T21) | R38, R19 |
| X6, X7 y X13 en el corpus como B88-B90 (partida 0, nuevo 2). El corpus pasa de 151 a 154 casos | `design.md` §6.2, §6.4 | R41 |
| La comparación diferencial con el guard de partida acepta esas tres diferencias «0 → 2» declaradas | R23, `design.md` §8.2 | R23 |
| X6 en la tabla de casos obligatorios del humo (12 filas) | `docs/verification.md` (§5.2; T21) | R14 |
| Comparación del guard de la vuelta 2 con el draft de la vuelta 3: solo cambian B88-B90 | `design.md` §8.6 | R52 (nuevo) |
| Tabla P1-P23 de nuevo en «Reproducción» (cambio 3) | `process_implementer.md` (T20) | R1 |

El catálogo de ejemplos no cambia. Ninguna fila cambia de resultado, y X6 no es una
copia hacia fuera (Q14).

- `requirements.md`:
  - nota inicial;
  - tabla de cobertura;
  - R14, R23, R38 y R41 revisados;
  - sección L nueva, con R52;
  - fila nueva en «Requisitos reemplazados».
- `design.md`:
  - nota inicial;
  - §2, §3.6, §5.1 y §5.2;
  - §5.7 (nuevo);
  - §6, con B88-B90 y §6.4 (nuevo);
  - §7, con un falso positivo nuevo;
  - §8.1, pasos 1c-5c;
  - §8.2 y §8.4;
  - §8.6 (nuevo);
  - §9, alternativas 18 y 19;
  - §13 (nuevo).
- `tasks.md`:
  - T20-T24 son nuevas: la tabla de «Reproducción», la documentación, el draft, la
    verificación en `stage` y la promoción;
  - T7 se precisa (154 casos);
  - las tasks hechas conservan su número y su `[x]`.
- `history.md`: entrada nueva en la Bitácora. `feature.json` sigue en `spec_ready`.

## Requisitos reemplazados

- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R96 (solo los `cp`
  analizables con orígenes protegidos y un destino que el agente puede escribir).
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R12 (solo `Copy-Item`, `cp`,
  `copy` y `cpi` analizables cuya ruta protegida es solo el origen y cuyo destino el
  agente puede escribir).
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R67 (solo el valor de
  `-Path`/`-LiteralPath` de un `Copy-Item` o `cpi` con destino).
- `3-migrar-los-scripts-del-harness-de-python-a-node-js` R67, **además** (nuevo en
  esta revisión): solo los argumentos posicionales de un `cp` o `copy` de `PowerShell`
  con `-Path`/`-LiteralPath`/`-PSPath`/`-LP` por nombre y sin `-Destination` que, con
  el `cp` nativo, son orígenes que solo se leen.

Busqué en los `requirements.md` de las demás features requisitos sobre la lista de
escritura de `PowerShell`. Solo la feature 3 los tiene (R12, R67). R12 no se pierde:
el cambio solo cuenta más destinos. R67 cuenta «el primer argumento posicional» y dice
que los orígenes de una copia no son destinos de escritura. Con el `cp` nativo, los
posicionales que no son el último son orígenes, y R41 ahora los cuenta. Esa parte
deja de cumplirse, así que la declaro.

## Preguntas abiertas para el humano

Q8-Q13 ya las respondiste al aprobar el spec anterior (propuestas por defecto). Estas
son las nuevas:

| Q | Pregunta | Propuesta por defecto |
|---|----------|-----------------------|
| Q14 | El caso del hueco (`cp -LP <dir>/x progress/x.md` del `spec_author`, que debe bloquearse) pasaría a ser un caso obligatorio del humo del guard en `docs/verification.md`. Así, una feature futura que reabra el hueco falla en el humo. No lo añado al catálogo de ejemplos: no es una copia hacia fuera y ninguna fila cambia de resultado. ¿Lo aceptas? | Sí a las dos cosas. Si prefieres no tocar el humo, se quita la fila 12 de R14 y el hueco queda cubierto solo por el corpus de esta feature (B88-B90). |
| Q15 | Para cerrar el hueco, un `cp` o `copy` de `PowerShell` con `-Path`, `-LiteralPath`, `-PSPath` o `-LP` y sin `-Destination` contará como destino de escritura **todos** sus argumentos posicionales. Fuera de Windows, con el `cp` nativo, algunos son orígenes que solo se leen. Por eso se reemplaza en parte la feature 3 R67 (arriba). Solo bloquea si uno de ellos está dentro del repositorio y fuera de la lista del agente. ¿Aceptas ese falso positivo y el reemplazo? | Sí. En Windows esa forma (más de un posicional) da error sin copiar nada, así que no se pierde ninguna copia correcta. La alternativa es `Copy-Item` con los mismos parámetros. Contar solo el último posicional también cerraría los casos medidos, pero su seguridad depende de cómo liga cada lectura los argumentos (`design.md` §9, alternativa 18). |

## Motivo del bloqueo (si aplica)

No aplica.
