# Cierre de diferidos de auditoría (CSP, Grupo, FKs) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cerrar los 3 puntos diferidos de la auditoría 2026-12-21: CSP sin `scriptSrcAttr 'unsafe-inline'`, consumo presupuestal correcto con múltiples grupos por centro/periodo, y matriz FK RESTRICT/CASCADE verificada y fijada con pruebas.

**Architecture:** Tres tracks independientes y entregables por separado, en este orden: (1) CSP — el código ya no usa handlers inline, solo quedan 2 fugas concretas; (2) Grupo — helper de pool en presupuestos que reparte consumos nuevos entre filas FIFO y revierte conversiones siguiendo los movimientos vivos por fila; (3) FKs — sin cambio de esquema blanket: clasificar las FK RESTRICT restantes (todas apuntan a tablas maestro/operativas, donde RESTRICT es correcto) y fijar el comportamiento con una prueba de integridad referencial.


**Tech Stack:** Node 24, Express 5, helmet CSP, Sequelize/MySQL (MariaDB 10.4), EJS + JS vanilla, Jest (`RUN_DB_TESTS=1 ... --runInBand`).

**Spec:** Auditoría completa 2026-12-21 (reporte en chat) — sección "Queda diferido (consciente)" + hallazgos verificados en recon 2026-12-21 (abajo, por track).

## Global Constraints

- Tests DB siempre serial: `$env:RUN_DB_TESTS='1'; npm test -- <suite> --runInBand` (paralelo contra una BD ya causó deadlocks).
- `npm run format` + `npm run lint` antes de cada commit; build con `npm run build:clean` cuando cambie código de servidor o JS público.
- Bump de `public/service-worker.js` (CACHE_NAME + VERSION) en **todo** commit que toque `public/js/**` o vistas con JS inline; commits solo-backend no lo llevan.
- Migraciones idempotentes con guard `information_schema` (patrón del proyecto) y `down()` fail-closed.
- Commits en español, convencionales, 1 por tarea; no commitear `tmp/tmp-*` (ya en .gitignore).
- Nunca debilitar una validación existente para pasar una prueba: si un test codifica comportamiento viejo, se actualiza el test **y** se documenta el cambio de semántica en el mensaje de commit.

## Review Focus

1. CSP: algún handler inline escondido en un parcial/template no escaneado rompe al quitar `scriptSrcAttr` → la prueba de guardia escanea **todo** `src/views` recursivo.
2. Grupo: conversión `comprometido_a_real` cuando el compromiso quedó repartido en 2 filas y la factura cubre solo una parte → debe convertir solo hasta el vivo de cada fila, en orden FIFO por `id`.
3. Grupo: fallback mensual→anual — el pool nunca mezcla filas de mes≠0 con mes=0 en un mismo consumo.
4. Grupo: cierre de facturación libera residual por fila (`facturas.service.js` ya agrupa por `presupuesto_id`) — no debe duplicar liberaciones tras el cambio de pool.
5. FK: borrar un maestro con hijos (moneda/proveedor/centro con usos) debe seguir bloqueado (RESTRICT); la prueba fija 3 casos representativos para que una migración futura no lo rompa en silencio.

---

## Track 1 — CSP sin `unsafe-inline` en atributos

**Recon verificada (2026-12-21):** `grep` de `onclick|onchange|oninput|onsubmit|onkeydown|onkeyup|onmouseover` en todo `src/views/**/*.ejs` = **0 handlers**. El comentario en `src/server/server.mjs:137` ("los handlers inline son parte de la arquitectura") está obsoleto. Fugas reales: (a) `src/views/errorPage.ejs:19` usa `href="javascript:history.back()"`; (b) `src/views/templates/master/scripts.ejs:1` tiene `<script>` inline sin nonce y la carpeta `templates/` no está referenciada por ningún include (verificado por grep). Los scripts inline vivos (`partials/head.ejs:3`, `main.ejs:45`) ya llevan `nonce="<%= locals.nonce %>"`.

### Task 1.1: Quitar `scriptSrcAttr` y la fuga de errorPage

**Files:**
- Modify: `src/server/server.mjs` (directiva `scriptSrcAttr`, ~línea 138)
- Modify: `src/views/errorPage.ejs:19`
- Create: `public/js/errorPage.js`
- Modify: `src/views/errorPage.ejs` (script tag al final)
- Test: `src/__tests__/appViews.test.js`

**Interfaces:**
- Consumes: `res.locals.nonce` (middleware existente), helmet CSP actual.
- Produces: CSP efectiva con `script-src-attr 'none'` (default de helmet al omitir la directiva).

- [ ] **Step 1: Write the failing test** — en `appViews.test.js` agregar caso: escanea `src/views` recursivo y falla si encuentra `on(click|change|input|submit|keydown|keyup|mouseover|mouseout)\s*=` o `href="javascript:`; además `server.mjs` no debe contener `scriptSrcAttr`.
- [ ] **Step 2: Run test to verify it fails** — `npm test -- src/__tests__/appViews.test.js` → FAIL por `errorPage.ejs` (javascript:) y por `scriptSrcAttr` presente.
- [ ] **Step 3: Implement** — (a) en `errorPage.ejs` cambiar el link a `<a href="#" id="error-back" class="home-link">Regresar</a>` y agregar `<script src="/js/errorPage.js"></script>` antes de `</body>`; (b) crear `public/js/errorPage.js` IIFE que hace `document.getElementById('error-back')?.addEventListener('click', (e) => { e.preventDefault(); history.back() })`; (c) borrar la línea `scriptSrcAttr: ["'unsafe-inline'"],` y su comentario obsoleto en `server.mjs`.
- [ ] **Step 4: Run tests** — `npm test -- src/__tests__/appViews.test.js` PASS; smoke manual: página de error → botón Regresar vuelve atrás.
- [ ] **Step 5: Commit** — `fix(csp): quitar scriptSrcAttr unsafe-inline y handler javascript en errorPage (SW v113)`

### Task 1.2: Borrar templates legacy sin nonce

**Files:**
- Delete: `src/views/templates/` (6 archivos: `head-pwa.ejs`, `master/{cabecera,footer,navCabecera,navLateral,scripts}.ejs`)
- Test: `src/__tests__/appViews.test.js` (misma guardia de Task 1.1 cubre que no queden `<script>` inline sin nonce en vistas vivas: assert adicional de que todo `<script` sin `src=` en `src/views` contiene `nonce=`)

**Interfaces:**
- Consumes: nada (delete verificado sin referencias).
- Produces: `src/views` sin templates muertos.

- [ ] **Step 1: Write the failing test** — extender la guardia: todo `<script` inline en `src/views` debe contener `nonce=`; correr y verificar FAIL por `templates/master/scripts.ejs:1`.
- [ ] **Step 2: Run test to verify it fails**
- [ ] **Step 3: Implement** — `Remove-Item src/views/templates -Recurse`; confirmar con `grep templates/master` = 0 referencias antes de borrar.
- [ ] **Step 4: Run tests** — `npm test -- src/__tests__/appViews.test.js` PASS + smoke de login (script inline con nonce en `main.ejs` sigue funcionando).
- [ ] **Step 5: Commit** — `chore(csp): eliminar templates legacy sin nonce`

---

## Track 2 — Consumo presupuestal por Grupo (pool FIFO)

**Recon verificada:** hoy `findPresupuestoDestino` (ordenes/facturas) y `destinoPorCentro` (solicitudes) eligen **una** fila por centro/periodo (mayor `monto_asignado`, `id ASC`). Las liberaciones desde movimientos ya son por fila: `ordenes.service.js` `compromisoPresupuestal` libera reserva agrupando `movimientos_presupuesto` por `presupuesto_id`, y el cierre de facturación libera residual igual. Solo faltan los **consumos nuevos** (`reservado`, `comprometido`) y la **conversión** (`comprometido_a_real`), que asumen una sola fila.

**Semántica decidida:** FIFO por `id` dentro del periodo (mensual si existe, si no anual mes=0 — nunca mezclar). Consumo nuevo se reparte secuencialmente llenando cada fila hasta su disponible. Conversión a real consume del vivo comprometido por fila en el mismo orden FIFO. Liberaciones siguen saliendo de los movimientos vivos por fila (ya correcto).

### Task 2.1: Helper de pool en presupuestos.service

**Files:**
- Modify: `src/modules/compras/services/presupuestos.service.js` (nuevos exports junto a `registrarMovimiento`, ~línea 217+)
- Test: `src/__tests__/presupuestosHttp.test.js`

**Interfaces:**
- Consumes: `registrarMovimiento(data, transaction)` existente (firma intacta).
- Produces:
  - `registrarMovimientoPool({ empresaId, centroCostoId, anio, mes, tipo, monto, entidad, entidad_id, orden_compra_id, usuario_id, comentario }, transaction)` → `Promise<Array<{ presupuesto_id, monto }>>`; `tipo` solo `'reservado' | 'comprometido'`; busca filas activas del periodo exacto `mes`, si no hay ninguna usa `mes: 0`; orden `id ASC`; pre-chequea suma de disponibles y lanza `ValidationError('El movimiento excede el presupuesto disponible')` si no alcanza; aplica porciones con `registrarMovimiento` (cada porción = 1 movimiento).
  - `registrarConversionRealPool({ ordenId, centroCostoId, empresaId, anio, mes, monto, usuario_id, comentario }, transaction)` → `Promise<number>` (monto convertido); lee vivo comprometido por fila desde `movimientos_presupuesto` (`entidad='orden'`, `entidad_id=ordenId`, tipos `comprometido`/`liberacion_compromiso`/`comprometido_a_real`), convierte FIFO con tipo `'comprometido_a_real'` vía `registrarMovimiento`; si no hay vivo en ninguna fila, cae al comportamiento actual de una fila (primera destino) para no cambiar el caso sin compromiso previo; si el vivo total < monto y tampoco hay disponible en destino, `registrarMovimiento` lanza el error existente.

- [ ] **Step 1: Write the failing test** — en `presupuestosHttp.test.js`: centro con Grupo A $100 y Grupo B $100 (anio 2028 mes 0, reusar fixtures del bloque Grupo); llamar a `registrarMovimientoPool` vía API no existe → probar a nivel servicio importado en el test (los tests HTTP ya importan services en otros archivos del proyecto; si el patrón del archivo es solo HTTP, crear el escenario por API: aprobar solicitud directa de $150 contra ese centro y assert reserva A=100, B=50 por movimientos).
- [ ] **Step 2: Run test to verify it fails** — hoy: la aprobación falla o reserva todo en una fila.
- [ ] **Step 3: Implement** los dos helpers en `presupuestos.service.js` (sin tocar `registrarMovimiento`).
- [ ] **Step 4: Run test to verify it passes**
- [ ] **Step 5: Commit** — `feat(presupuestos): helper de pool FIFO para consumo por grupo`

### Task 2.2: Solicitudes — reserva por pool

**Files:**
- Modify: `src/modules/compras/services/solicitudes.service.js` (`reservarPresupuestoPorAprobacion`, ~líneas 639-698: `destinoPorCentro` + totales por `destino.id`)
- Test: `src/__tests__/presupuestosHttp.test.js`

**Interfaces:**
- Consumes: `registrarMovimientoPool` (Task 2.1).
- Produces: comportamiento observable = reserva repartida FIFO entre grupos del centro; totales por centro idénticos a los actuales.

- [ ] **Step 1: Failing test** — escenario Grupo A $100 / B $100, solicitud directa $150 en ese centro/periodo: al aprobar, `monto_reservado` A=100, B=50.
- [ ] **Step 2: Run to verify fail**
- [ ] **Step 3: Implement** — acumular totales por `centroCostoId` (no por presupuesto_id) y llamar `registrarMovimientoPool({tipo:'reservado', ...})` una vez por centro.
- [ ] **Step 4: Run tests** — presupuestosHttp + solicitudesHttp PASS.
- [ ] **Step 5: Commit** — `fix(presupuestos): reserva de solicitud consume grupos en pool FIFO`

### Task 2.3: Órdenes — compromiso por pool

**Files:**
- Modify: `src/modules/compras/services/ordenes.service.js` (`compromisoPresupuestal`: totales por `destino.id` → por centro; la liberación de reserva por movimientos vivos **no cambia**)
- Test: `src/__tests__/presupuestosHttp.test.js`

**Interfaces:**
- Consumes: `registrarMovimientoPool` tipo `'comprometido'`.
- Produces: compromiso repartido FIFO; la liberación previa sigue por `presupuesto_id` desde movimientos.

- [ ] **Step 1: Failing test** — tras Task 2.2, al generar la orden: reserva liberada por fila (A100/B50) y compromiso $150 repartido A100/B50.
- [ ] **Step 2: Run to verify fail**
- [ ] **Step 3: Implement** — totales por centro y llamada al pool por centro; si un centro no tiene presupuesto destino, se omite igual que hoy (`if (!destino) continue` → si el pool no encuentra filas, omitir).
- [ ] **Step 4: Run tests** — presupuestosHttp + ordenesHttp PASS.
- [ ] **Step 5: Commit** — `fix(presupuestos): compromiso de orden consume grupos en pool FIFO`

### Task 2.4: Facturas — conversión a real por pool

**Files:**
- Modify: `src/modules/compras/services/facturas.service.js` (`aplicarCostoReal`: destino único → `registrarConversionRealPool` por centro/distribución)
- Test: `src/__tests__/facturasHttp.test.js` + `src/__tests__/presupuestosHttp.test.js`

**Interfaces:**
- Consumes: `registrarConversionRealPool` (Task 2.1) con `ordenId`, centro de cada distribución, `monto` ya prorrateado por porcentaje y TC (sin cambio en ese cálculo).
- Produces: costo real jamás excede el compromiso vivo por fila; cierre de facturación posterior libera residual por fila como hoy (sin cambios en esa ruta).

- [ ] **Step 1: Failing test** — factura parcial sobre orden con compromiso A100/B50: aprobar factura de $120 → real A=100, B=20; `monto_real` total 120; el cierre posterior libera B=30.
- [ ] **Step 2: Run to verify fail**
- [ ] **Step 3: Implement** usando el helper; mantener `findPresupuestoDestino` solo como fallback sin compromiso vivo.
- [ ] **Step 4: Run tests** — facturasHttp + presupuestosHttp PASS (incluye escenario de reversa por exceder, que debe seguir en 400).
- [ ] **Step 5: Commit** — `fix(presupuestos): costo real convierte compromiso por grupo en pool FIFO`

---

## Track 3 — FKs: matriz RESTRICT/CASCADE verificada

**Recon verificada (information_schema, 2026-12-21):** tras la migración `20261217120000`, las FK RESTRICT restantes referencian solo tablas maestro/operativas: `usuarios` (23), `monedas` (9), `empresas` (9), `proveedores` (7), `condiciones_pago` (5), `centros_costos` (5), `almacenes` (4), `regimenes_fiscales` (4), `cotizaciones` (3), `ordenes_compra` (2: recepciones/facturas), `unidades_medida` (2), `solicitudes_compra` (2), `productos` (2), `temporadas/servicios/roles/usuario_empresas` (1 c/u). **Conclusión: RESTRICT es correcto en todos** — son padres que nunca se borran en cascada porque todo el sistema usa soft-delete/`activo=false` y los deletes duros son solo de limpieza de fixtures, que ya borra hijos primero en orden manual. Cambiar cualquiera a CASCADE permitiría perder históricos (facturas/órdenes/movimientos) al borrar un maestro. Este track no cambia esquema: fija la decisión con pruebas.

### Task 3.1: Prueba de integridad referencial (pin de la matriz)

**Files:**
- Create: `src/__tests__/integridadReferencial.test.js` (DB-gated `RUN_DB_TESTS=1`, como `migracionesDic2026.test.js`)
- Test: el mismo archivo

**Interfaces:**
- Consumes: `information_schema.REFERENTIAL_CONSTRAINTS` vía `sequelize.query` (mismo patrón que `migracionesDic2026.test.js`).
- Produces: suite que falla si cambia el `DELETE_RULE` de cualquier FK sin actualizar la matriz a propósito.

- [ ] **Step 1: Write the failing test** — helper que lee `(TABLE_NAME, COLUMN_NAME) → DELETE_RULE` y asserts: (a) toda FK de tablas hijas (`conceptos_*`, `distribuciones_centro_costo`, `*_documentos`, `aplicaciones_pago`, `movimientos_*`, `rol_permisos`, `permiso_acciones`, `usuario_empresas`, `solicitudes_inventario_detalle`, `historial_estados`, `solicitud_aprobaciones`, `orden_aprobaciones`) es `CASCADE`; (b) toda FK que referencia a `usuarios|monedas|empresas|proveedores|condiciones_pago|centros_costos|almacenes|regimenes_fiscales|unidades_medida|temporadas|roles|productos|servicios|cotizaciones|ordenes_compra|solicitudes_compra|usuario_empresas` es `RESTRICT` (excepto las hijas ya cubiertas en (a) cuando referencian entre sí, p. ej. `pagos→facturas` vía `aplicaciones_pago` queda CASCADE por la tabla hija).
- [ ] **Step 2: Run test to verify it fails** — ajustar la matriz del test hasta que coincida con la BD actual (debe coincidir sin tocar esquema; si aparece una excepción real, documentarla en la matriz del test con comentario, no cambiar la FK).
- [ ] **Step 3: Implement** — solo el test (sin migración), con comentario de cabecera que explique la decisión RESTRICT=Cascada-protegida por soft-delete.
- [ ] **Step 4: Run tests** — `integridadReferencial` + `migracionesDic2026` PASS.
- [ ] **Step 5: Commit** — `test(db): fijar matriz FK RESTRICT/CASCADE verificada`

---

## Verificación final (todos los tracks)

- [ ] `npm run lint` + `npm run format:check`
- [ ] `npm run test:db` serial completo en verde (67 suites + las nuevas)
- [ ] Smoke manual: login (script nonce), página de error (botón Regresar), alta de presupuesto multigrupo en navegador
- [ ] `git status` limpio; commits por tarea en el orden Track 1 → 2 → 3

## Fuera de alcance

- `styleSrcAttr`/`styleSrc 'unsafe-inline'`: se mantiene (hay cientos de `style=""` en EJS); endurecerlo es un track propio posterior si se desea.
- `fileUpload` global sigue antes de auth en `server.mjs` (acotado a 10MB desde el lote H); moverlo tras auth/permiso por ruta queda como deuda menor documentada.
- Renombrar grupos o permitir porcentaje manual en el reparto de presupuestos (hoy: partes iguales al alta, FIFO al consumo).
