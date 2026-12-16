# Endurecer cotizaciones + limpieza legacy Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans to implement task-by-task.

**Goal:** Cerrar los dos huecos API de cotizaciones (producto citado distinto; conceptos sin cita) y borrar el código legacy de email, con git ya inicializado por el usuario (main == origin/main).

**Architecture:** Refuerzo en `assertCitasValidas` (servicio, create+update); payloads de tests actualizados para citar siempre; borrado de plantillas legacy ya registradas en git.

**Tech Stack:** Node ESM, zod, Jest ESM, MySQL.

**Spec:** `docs/superpowers/specs/2026-12-16-endurecer-cotizaciones-git-design.md`

## Global Constraints
- Commits convencionales, uno por fase; NUNCA stagear `.env` (ya ignorado).
- PowerShell para comandos; `RUN_DB_TESTS=1` para suites DB.
- Rama `main`; push a `origin` solo al final (usuario lo pidió).
- Versionado de cotizaciones y moneda no-ISO: FUERA de alcance.

## Review Focus
1. Fix1 rompe tests que citan con producto distinto al renglón → test RED nuevo + corrida de cotizacionesHttp.
2. Fix2 rompe payloads sin cita → enumera y actualiza: cotizacionesHttp (buildCreate + 4 conceptos explícitos ret/exento/cuota/base + ops + race×6), ordenesHttp (preparar, quoteLibre, quoteC) → RED antes de tocar service.
3. Borrado legacy rompe imports → grep de referencias antes de borrar + node --check de index.js.
4. Push con secretos → verificación post-stage `git diff --cached` sin .env (ya ignorado; re-verificar antes de cada push).
5. createPending (TOCTOU) espera 409 → si fix2 lo pilla antes con 400, debe citar la renglón de raceSolicitud.

---

### Task 1: Commit del spec + limpieza legacy
**Files:** Modify `src/emails/index.js`; Delete `src/config/smtp.js`, `src/emails/helpers.js`, `src/emails/templates/*.template.js` (except `ordenCompra.template.js`)
- [ ] Commit spec (`docs/superpowers/specs/2026-12-16-…md`).
- [ ] grep referencias a `smtp.js|helpers.js|status.template|usuario.template|solicitud.template|notificacion|respuestaSolicitante|cancelacion|aprobada.template|confirmacionInicial|reevaluacion|devolucion.template|reporteMensual` en `src/` (solo deben aparecer en el propio index.js).
- [ ] Quitar de `index.js`: import de `helpers.js`, args `getStatusColor/getAdditionalDetails` de la llamada `templateFn`, y borrar archivos.
- [ ] `node --check src/emails/index.js` + `npm test -- --testPathPattern="ordenCompraTemplate|appViews"` → PASS.
- [ ] Commit `chore: elimina smtp.js y plantillas legacy de email`.

### Task 2: Fix1 — producto citado debe coincidir
**Files:** Modify `src/modules/compras/services/cotizaciones.service.js` (`assertCitasValidas`); Test `src/__tests__/cotizacionesHttp.test.js`
- [ ] RED: fixture `productoAlt` + caso: cita `ownConceptoA.id` con `producto_id: productoAlt.id` → esperado 400 message contiene 'coincidir'.
- [ ] Correr → FALLA (crea con 201).
- [ ] Implementar en `assertCitasValidas`: traer `tipo_concepto, producto_id, servicio_id` de los renglones; validar igualdad de tipo y de producto/servicio → `ValidationError('…debe coincidir con el renglón de la solicitud')`.
- [ ] Correr → PASS.
- [ ] Commit `feat(cotizaciones): valida producto citado contra renglón de solicitud`.

### Task 3: Fix2 — cita obligatoria
**Files:** Modify `cotizaciones.service.js`; Tests `cotizacionesHttp.test.js`, `ordenesHttp.test.js`
- [ ] RED A: caso create con concepto sin `concepto_solicitud_id` → 400 message contiene 'citar un renglón'.
- [ ] RED B (correr suites): enumerar roturas — cotizacionesHttp: `buildCreate` (agregar `conceptoSolicitudId` con default `ownConceptoA.id`; calls de ops/race pasan su cita), conceptos explícitos de retRes/exentoRes/cuotaRes/baseRes (agregar `concepto_solicitud_id: ownConceptoA.id`), race: capturar `raceConceptoId` de la respuesta de creación y pasarlo en los 6 `buildCreate` de race + `createPending`; ordenesHttp: preparar/quoteLibre/quoteC (agregar `concepto_solicitud_id: sol.conceptos[0].id`).
- [ ] Implementar: primer guard en `assertCitasValidas` → si algún concepto sin cita → 400.
- [ ] Correr cotizacionesHttp + ordenesHttp DB → PASS (ajustar lo que haga falta).
- [ ] Commit `feat(cotizaciones): exige cita a renglón de solicitud en todos los conceptos`.

### Task 4: Verificación final + push
- [ ] `npm run lint`, `node --check` de modificados, `npm test` completa, DB suites (cotizaciones|ordenes|enviar*|recepciones).
- [ ] `git status` limpio tras commits; `git push origin main`.
