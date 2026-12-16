# Cierre de pendientes: race de folio + integridad de cotizaciones — diseño corto

Fecha: 2026-12-16 · Aprobado: usuario (análisis + "ok procede")

## Por qué
Cerrar los dos pendientes accionables antes de recepciones: el flake de folio en
baterías paralelas y la integridad real de cotizaciones (índice actual inútil).

## Alcance

### 1. Race de folio de solicitudes
- `createSolicitud` reintenta pero solo 2 veces (solicitudes.service.js:188) →
  subir a **5 intentos**.
- Test: spy de `SolicitudCompra.create` que falla1ª vez con
  `SequelizeUniqueConstraintError` → POST /api/solicitudes → espera 201 (retry).

### 2. Integridad mínima de cotizaciones (no la feature de versionado)
- Migración `20261216000000-cotizaciones-unique-version.cjs`:
  - DROP `uq_cotizacion_solicitud_proveedor` (inútil: incluye `id`)
  - ADD UNIQUE `uq_cotizacion_solicitud_proveedor_version (solicitud_id, proveedor_id, numero_version)`
  - `down` reversa. Verificado: 0 pares duplicados en BD → entrada limpia.
- Modelo `cotizaciones.js`: actualizar def del índice para parear con la BD.
- `createCotizacion` (dentro del tx, tras lock de solicitud): si ya existe
  cotización del par → `ConflictError('El proveedor ya tiene una cotización para
  esta solicitud')`. Colocar DESPUÉS de `assertCitasValidas` para no pisar los400 de citas.
- Tests:
  - RED: segunda cotización mismo par →409 con ese mensaje.
  - RED: migración — índice nuevo existe con3 columnas (cotizacionesMigrations).
  - Race test:5 cotizaciones ahora necesitan proveedores distintos (hoy mismo
    proveedor → chocarían) →5 proveedores `Cot Prov …` (prefijo ya en cleanup).

### 3. Moneda no-ISO — sin código
- Evidencia: Node24 y Chrome formatean `'ZZZ'`/`'FOO'` sin error → riesgo
  teórico. Registrado en ledger, sin acción.

## Fuera de alcance
- Feature de versionado (v2 encadenada con `cotizacion_anterior_id` + UI).
- Whitelist ISO4217.

## Verificación
`npm run db:migrate` ×2, lint, `npm test` completa, batería DB completa, push.
