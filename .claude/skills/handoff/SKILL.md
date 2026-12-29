---
name: handoff
description: Escribe un resumen corto del estado de una feature, fuera del repositorio, para retomarla en una sesión nueva
argument-hint: <name>
disable-model-invocation: true
---

Escribe el handoff de la feature `$ARGUMENTS` (en adelante, `<name>`; en un handoff
automático, la feature de la rama actual). Lo ejecuta el leader en la sesión principal:
cuando el humano invoca `/handoff` o en el caso de `.claude/agents/leader.md`, «Handoff
automático».

**No modifiques nada dentro del repositorio ni de sus worktrees:** no edites
`history.md` ni `feature.json`, no commitees y no lances agentes. El único archivo que
escribes es el handoff.

1. **Comprueba `<name>`.** Debe tener la forma `<prefijo numérico>-<slug>` (solo
   `[a-z0-9-]`) y debe existir `specs/<name>/feature.json`. Si falta o no es válido, no
   escribas nada: pide al humano el `<name>` y, si la rama actual es la de una feature,
   propónle el suyo.
2. **Calcula la ruta.** Ejecuta
   `git rev-parse --path-format=absolute --git-common-dir`. La salida debe ser una sola
   ruta absoluta terminada en `/.git`; si no, no escribas nada y muéstrasela al humano.
   No uses `..`: desde un worktree apunta a otra carpeta.

   | Parte | Valor | Ejemplo con `C:/trabajo/tienda/.git` |
   |-------|-------|--------------------------------------|
   | Repo principal | la salida sin `/.git` | `C:/trabajo/tienda` |
   | `<repo>` | su último segmento | `tienda` |
   | Carpeta madre | lo anterior a ese segmento | `C:/trabajo` |
   | Handoff | `<carpeta madre>/handoff_<repo>_<name>.md` | `C:/trabajo/handoff_tienda_<name>.md` |

3. **Reúne el estado**, solo con lecturas. Compruébalo en el repositorio, no lo tomes de
   la memoria de la conversación:

   | Dato | Fuente |
   |------|--------|
   | Worktree y rama | `git rev-parse --show-toplevel` y `git branch --show-current`. Si la rama no es la de `node scripts/branch_flow.mjs name <name>`, dilo |
   | Estado | `status` de `specs/<name>/feature.json` |
   | Vuelta | La última nota `vuelta <k>/3 — <veredicto>` de la «Sesión actual» de `specs/<name>/history.md`; si hay un implementer posterior a esa nota, su vuelta. Sin vueltas, `sin vueltas` |
   | Último paso y su commit | Notas de la «Sesión actual» y `git log -5 --format='%h %s'`. Cita siempre el hash del último commit de la rama: por él sabe el hook que este handoff sigue al día y no lo reemplaza |
   | Cambios sin commitear | `git status --porcelain` |
   | Próximo paso | «Próximo paso» de la «Sesión actual» y el flujo de `docs/protocol.md` para ese `status` |
   | Draft por promover | `node scripts/draft_flow.mjs check <name>`; si sale con 1, la línea que imprime `node scripts/draft_flow.mjs command <name>` (con un merge en curso, `merge-command <name>`) |
   | Script de acción humana | Los comandos de «Acciones humanas» de `specs/<name>/process_implementer.md`, si su resultado es `human_action` |
   | Decisiones pendientes | Preguntas abiertas de los informes sin respuesta en `history.md`, aprobación del spec, push y PR, y lo que la conversación haya dejado abierto |

   Copia los comandos tal como los da su fuente: no los redactes ni los ejecutes.
4. **Escribe el handoff** con `Write` en la ruta del paso 2 (si ya existe, léelo y
   reemplázalo entero), con esta plantilla:

   ```markdown
   # Handoff — <name>

   > Generado el <AAAA-MM-DD HH:mm>. Es un resumen: si difiere del
   > repositorio, vale el repositorio. No sustituye ninguna aprobación del humano.

   - **Rama:** `<rama>`, en el worktree `<ruta absoluta>`
   - **Feature:** `<name>` — `<status>` — <vuelta <k>/3, veredicto | sin vueltas>
   - **Último paso:** <una frase> — commit `<hash>`
   - **Sin commitear:** <rutas; omite esta línea si no hay cambios>
   - **Próximo paso:** <una frase>

   ## Acciones pendientes del humano

   <una viñeta por acción, con su comando en un bloque `bash`, o «Ninguna.»>

   ## Decisiones pendientes

   <una viñeta por decisión, o «Ninguna.»>

   ## Leer primero

   1. `specs/<name>/history.md`, «Sesión actual»
   2. <solo los informes o secciones que hacen falta para el próximo paso>
   ```

   - **Corto:** como orientación, hasta 300 palabras y 40 líneas sin contar los comandos.
   - **Remite, no copies:** lo que ya está en `history.md`, en el spec o en un informe se
     cita por su ruta (y su sección). Solo se explica lo que no está escrito en ningún
     archivo.
   - Sin contraseñas, tokens ni otros secretos.
5. **Responde** con la ruta absoluta del handoff y la frase para retomar:
   «Abre `claude` en `<worktree>` y escribe: Lee `<ruta del handoff>` y retoma desde ahí».
