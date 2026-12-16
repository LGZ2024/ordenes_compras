# Endurecer cotizaciones + git + limpieza legacy — diseño corto

Fecha: 2026-12-16 · Aprobado: usuario (outline + "procede")

## Por qué
Cerrar los dos huecos API de cotizaciones antes de pasar a recepciones, poner el
repo bajo control de versiones (hoy cero commits) y poder borrar código legacy
sin riesgo irreversible.

## Alcance

### 1. Git foundation (PRIMERO, antes de tocar código)
- `.gitignore` estricto **antes** del primer commit: `node_modules/`, `.env`,
  `logs/`, `dist/`, `.superpowers/`, `*.log`.
- Verificación obligatoria: `git check-ignore .env` → ignorado; ningún archivo
  con credenciales staged.
- `git init` (rama `main`) + **commit inicial** con el estado actual de la sesión
  (incluye todas las features ya construidas).

### 2. Borrar legacy (solo después del commit inicial)
- `src/config/smtp.js` (muerto, nunca importado).
- `src/emails/templates/*.template.js` excepto `ordenCompra.template.js`.
- `src/emails/helpers.js` + su import/args en `index.js` (solo lo usaban las
  plantillas legacy).
- Verificación: grep sin referencias + tests verdes.

### 3. Opción B — producto citado debe coincidir (backend)
En `assertCitasValidas` (create + update), por cada concepto **citado**:
- `tipo_concepto` igual al renglón de la solicitud.
- `producto_id`/`servicio_id` idénticos al del renglón.
- Si no → `ValidationError` (400) *"El producto/servicio debe coincidir con el
  renglón de la solicitud"*.
- Test RED: cita con producto distinto →400.

### 4. Cita obligatoria (backend)
- Todo concepto en create/update debe traer `concepto_solicitud_id` → si no →
  400 *"Todos los conceptos deben citar un renglón de la solicitud"*.
- Efecto en tests: todos los payloads que crean cotizaciones sin cita deben
  pasar a citar el renglón de **su** solicitud (buildCreate de cotizacionesHttp,
  preparar/quoteC de ordenesHttp, facturasFixture u otros — enumerar con grep
  `api/cotizaciones` en `src/__tests__` y helpers).
- Test RED: create sin cita →400.

## Fuera de alcance (aceptado por el usuario)
- Versionado de cotizaciones (feature; rompería test de carreras) → diferido.
- Moneda no-ISO → aceptado.
- Push a remoto → pendiente de URL/credenciales del usuario.

## Verificación final
`node --check`, lint, suite completa, DB suites (cotizaciones/ordenes),
commits limpios sin secretos.
