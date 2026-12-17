# Adjuntos de factura (PDF + XML opcional) — diseño corto

Fecha: 2026-12-16 · Aprobado: usuario (PDF del proveedor; XML opcional — si se pasa, se valida)

## Decisión PDF vs XML

Se guardan **ambos cuando existen**, independientes: la factura puede tener solo PDF, solo XML o ambos (sin límite de versiones por tipo en MVP).

- **PDF**: representación legible para humanos/auditoría.
- **XML**: documento fiscal válido (SAT), fuente de verdad contable. Si llega, se valida: extrae su UUID; si la factura ya capturó `uuid_cfdi` y no coincide → 400; si está vacío, lo rellena. Sin XML no se exige nada.

## Alcance

### 1. Migración + modelo

`20261216900000-create-factura-documentos.cjs` (guarded): tabla `factura_documentos` — `id` AI, `factura_id` UUID FK a `facturas_proveedor.id` CASCADE, `tipo` ENUM(`pdf`,`xml`), `nombre_original` VARCHAR(255), `ruta_relativa` VARCHAR(500), `mime` VARCHAR(100), `tamano_bytes` BIGINT, `created_by` FK usuarios, `created_at`. Índice factura_id. Modelo nuevo espejo; asociaciones: Factura hasMany `documentos`, documento belongsTo factura/`creadoPor`. (Tabla simple por entidad; el genérico `documentos` del dump queda fuera — extensible después por entidad.)

### 2. API (en facturas.routes, prefijo `/api/facturas/:id/documentos`)

- `POST /` (`facturas:gestionar`, multipart campo `archivo`, máx 10 MB): detecta tipo por **contenido** (`file-type`: PDF por magic; XML por inicio `<?xml`/`<Comprobante` tras BOM/trim) — extensión/mime declarado no se creen. Otro contenido → 400. Factura en borrador/pendiente_revision/aprobada (cancelada/rechazada → 409). Lock factura en tx; XML valida/rellena UUID (§ arriba) en la misma tx. Archivo a `uploads/facturas/{facturaId}/{uuid}.{pdf|xml}` (nombre servidor; `nombre_original` = basename saneado solo para mostrar). Si DB falla tras escribir, se borra el archivo (sin huérfanos).
- `GET /:documentoId/descargar` (`facturas:gestionar|aprobar`): stream con `Content-Disposition: inline` (nombre saneado ASCII), `X-Content-Type-Options: nosniff`.
- `DELETE /:documentoId` (`facturas:gestionar`): solo factura en borrador (409 si no); borra fila + archivo.
- Detalle de factura (`getFactura`) incluye `documentos[]` (id, tipo, nombre_original, mime, tamano_bytes, created_at — **sin ruta**).

### 3. UI (detalle de factura)

Sección Documentos en el dialog: lista (tipo, nombre, fecha, Descargar; Quitar solo borrador+gestionar), input archivo `accept=".pdf,.xml"` + botón Subir (visible gestionar en borrador/pendiente/aprobada). `api.js` aprende a pasar FormData sin tocar (fix genérico: no JSON.stringify ni Content-Type forzado si es FormData). SW v48→v49.

## Fuera de alcance

Validación fiscal SAT completa (sello, cadena original, estado CFDI en SAT), parseo de totales del XML (solo UUID), adjuntos en otras entidades (orden/pago — patrón reusable), imágenes/excel, límite versiones por tipo, miniaturas.

## Verificación

- Migración ×2 + pins (tabla, FK UUID, enum).
- HTTP DB multipart: subir PDF OK + descargar contenido/tipo; XML match OK; XML mismatch 400; XML rellena uuid vacío; .txt/disguised 400; cancelada 409; delete aprobada 409 / borrador 200 + descarga 404; sin permiso 403; empresa ajena 403. Limpieza DB+archivos en afterAll.
- No-DB: pins vista (sección, input, endpoint) + api.js FormData pin si aplica.
- Final: lint, serial completa, rebuild dist, push.
