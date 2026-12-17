# Adjuntos de factura (PDF + XML opcional) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Adjuntar PDF y/o XML de la factura del proveedor, con validación de UUID del XML cuando llega.

**Architecture:** Tabla simple por entidad, storage servidor bajo `uploads/facturas/{facturaId}/`, sniff de contenido con `file-type` (+fallback texto XML), servicio de documentos separado en compras, UI en detalle de factura.

**Tech Stack:** Node ESM, Express 5 + express-fileupload (ya montado), `file-type` 19 (ya en deps), Sequelize/MySQL, Jest ESM (FormData nativo), EJS + JS vanilla.

**Spec:** `docs/superpowers/specs/2026-12-16-factura-documentos-design.md`

## Global Constraints

- XML **opcional**: PDF solo es válido; XML solo valida si llega. Nunca confiar en extensión ni mime declarado.
- Máx 10 MB por archivo (validar en servicio, bajo el límite global de 100 MB del middleware).
- Nombre de archivo en disco siempre servidor (`randomUUID()+ext`); `nombre_original` es solo display saneado.
- Sin cambios a presupuestos/pagos. SW → v49 en T3.

## Review Focus

1. **Archivo disfrazado** (.exe renombrado .pdf, o PDF renombrado .xml): se decide por magic/contenido, nunca por nombre. PIN: test T2 con buffer texto plano como .pdf → 400.
2. **Path traversal** vía nombre_original (`../../x`): nunca se usa en ruta. PIN: nombre con `../` sube y ruta_relativa no contiene `..`.
3. **XML de otra factura (UUID distinto)**: 400 y no queda fila ni archivo. PIN: test T2 mismatch + conteo archivos en disco.
4. **Descarga sin permiso o de otra empresa**: 403. PIN: test T2 limited/foraneo.
5. **Huérfanos en disco si falla DB**: cleanup unlink en catch. PIN: por construcción (try/catch unlink) + delete borra archivo (descarga posterior 404).

---

### Task 1: Migración factura_documentos + modelo/asociaciones

**Files:**
- Create: `src/db/migrations/20261216900000-create-factura-documentos.cjs`, `src/models/factura_documentos.js`
- Modify: `src/config/modelAssociations.js`
- Test: extender `src/__tests__/pagosMigrations.test.js`? No — nuevo bloque en `src/__tests__/facturaDocumentosMigrations.test.js` (patrón describeDb)

**Interfaces:**
- Consumes: facturas_proveedor UUID (existente).
- Produces: tabla spec §1; `FacturaProveedor.hasMany(FacturaDocumento, as 'documentos')`, documento belongsTo `factura` y `creadoPor` (Usuario created_by).

- [ ] **Step 1: Test RED** — tabla existe, FK a facturas_proveedor, enum tipo contiene pdf/xml. Correr DB → FAIL.
- [ ] **Step 2: Migración guarded + modelo espejo + asociaciones.**
- [ ] **Step 3: Migrar ×2 + PASS. Commit** — `feat(db): tabla de documentos de factura`.

### Task 2: Servicio de documentos + rutas + detalle

**Files:**
- Create: `src/modules/compras/services/factura-documentos.service.js`, modificar `src/modules/compras/controllers/facturas.controller.js` (handlers documentos) o controller nuevo `factura-documentos.controller.js` (preferido, archivo separado), `src/modules/compras/routes/facturas.routes.js` (3 rutas)
- Modify: `src/modules/compras/services/facturas.service.js` (`facturaCargada` incluye documentos sin ruta)
- Modify: `src/modules/users/tests/helpers/cleanup.js` (purge documentos antes de facturas en ambos paths)
- Test: `src/__tests__/facturaDocumentosHttp.test.js`

**Interfaces:**
- Consumes: T1 tabla/modelo; `file-type` `fileTypeFromBuffer`; `paths.uploads`; express-fileupload ya montado global.
- Produces:
  - `subirDocumento(facturaId, archivo, userId)` — archivo `{ data: Buffer, name, size }`; valida tamaño/tipo/UUID (spec §2), escribe archivo, crea fila; retorna documento creado (sin ruta).
  - `obtenerDescarga(facturaId, documentoId, userId)` → `{ rutaAbsoluta, nombreDescarga, mime }`.
  - `eliminarDocumento(facturaId, documentoId, userId)`.
  - Rutas: `POST /api/facturas/:id/documentos` (gestionar), `GET /api/facturas/:id/documentos/:documentoId/descargar` (any gestionar|aprobar), `DELETE /api/facturas/:id/documentos/:documentoId` (gestionar).

- [ ] **Step 1: Tests RED** multipart (FormData+Blob nativo): subir PDF buffer `%PDF-1.4...` → 201 tipo pdf; descargar → 200 body igual + disposition inline; subir XML con UUID = factura.uuid_cfdi → 201; XML con otro UUID → 400; XML en factura sin uuid → 201 y factura queda con ese UUID (GET factura); texto plano como `x.pdf` → 400; nombre `../evil.pdf` con contenido PDF → 201 y ruta sin `..`; subir a cancelada → 409; delete en borrador → 200 + descarga 404; delete en aprobada → 409; limited upload → 403; foraneo (otra empresa) upload/descarga → 403. afterAll: rm directorios `uploads/facturas/{ids}` + cleanupFixtures. Correr → FAIL (rutas no existen).
- [ ] **Step 2: Implementar** service/controller/rutas/include detalle; cleanup helper (documentos antes de facturas en path órdenes y path PAGX directo).
- [ ] **Step 3: Correr** facturaDocumentosHttp + facturasHttp DB → PASS; lint.
- [ ] **Step 4: Commit** — `feat(facturas): adjuntos PDF y XML opcional con validacion UUID`.

### Task 3: UI documentos en detalle + api.js FormData + SW v49

**Files:**
- Modify: `src/views/app/facturas.ejs` (sección documentos en dialog detalle: lista `#factura-documentos`, input file, botón subir)
- Modify: `public/js/facturas.js` (render documentos, subir con FormData vía apiFetch, descargar link, quitar en borrador)
- Modify: `public/js/api.js` (FormData passthrough sin Content-Type JSON)
- Modify: `public/service-worker.js` (v49)
- Test: pins en `src/__tests__/facturasViews.test.js`

**Interfaces:**
- Consumes: T2 endpoints; `r.documentos` del detalle.

- [ ] **Step 1: Pins RED** — ejs contiene `id="factura-documentos"` e input file; js contiene `/documentos` y `FormData`; api.js contiene `instanceof FormData`. Correr → FAIL.
- [ ] **Step 2: Implementar** según spec §3.
- [ ] **Step 3: Correr** facturasViews + appViews + node --check + lint → PASS.
- [ ] **Step 4: Commit** — `feat(facturas): UI de adjuntos PDF/XML en detalle (SW v49)`.

### Task 4: Verificación final + dist + cierre

- [ ] `db:migrate` ×2; lint; suite DB serial verde (63+ suites); sin-env verde.
- [ ] `build:clean`; ledger `.superpowers/sdd/2026-12-16-factura-documentos/progress.md`; checkboxes; push.

**Fuera de alcance:** validación fiscal SAT completa, parseo totales XML, adjuntos en otras entidades, imágenes/excel, versiones/límites por tipo.
