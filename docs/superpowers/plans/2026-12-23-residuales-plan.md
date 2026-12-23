# Plan de residuales aceptados (2026-12-23)

> **Estado (2026-12-23): COMPLETADO (R1–R3); R4 verificado por código, pendiente solo prueba manual en navegador.** Suite completa 266/266, lint y build verdes. Migración nueva al desplegar: `20261218230000-add-correo-reclamo-at-ordenes.cjs`.

Residuales documentados tras la auditoría quirúrgica, analizados contra código actual.
Cuatro frentes; R4 es verificación sin cambio previsto.

## R1 — Reclamo de correo sin heartbeat (órdenes)

**Hoy:** una sola marca `correo_enviado_at` cumple doble función (reclamo pre-SMTP
y confirmación). Ventana de 300 s: dentro → 409; fuera → `alreadySent`.
Falso positivo: SMTP colgado >300 s o proceso caído a media ventana deja la marca
como “enviado” sin haber salido el correo.

**Recomendado — dos marcas separadas (esfuerzo M):**
- Migración: nueva columna `correo_reclamo_at` (claim) junto a `correo_enviado_at`
  (confirmado, solo post-SMTP exitoso).
- Lógica: `enviado_at` presente → `alreadySent`. Solo `reclamo_at` fresco (<300 s) →
  409 enviando. Reclamo viejo (>300 s, crash) → se puede retomar el envío.
- Éxito SMTP: tx fija `enviado_at = now`, limpia `reclamo_at`, escribe historial.
- Falla SMTP: compensación existente + limpia **reclamo_at** (no enviado_at).
- Crash a media ventana: reclamo expira solo y el reintento reenvía. Cero falsos `alreadySent`.
- Alternativa descartada: heartbeat refrescando el timestamp durante el SMTP
  (sigue sin distinguir enviado de en-vuelo; complejidad sin beneficio).

Tests: `enviarOrdenProveedor.test.js` — segundo envío inmediato tras éxito →
`alreadySent`; reclamo simulado viejo sin `enviado_at` → reenvía (mock +1);
reclamo fresco → 409.

## R2 — Parser XML leniente + nodos duplicados (facturas)

**Hoy:** `fast-xml-parser` no valida buena formación (tags sin cerrar pasan) y
`buscarNodoLocal` busca Emisor/Receptor/Timbre desde la raíz del documento,
con mismo nombre en varios nodos los campos se pueden mezclar.

**Recomendado (esfuerzo M):**
- Búsquedas **acotadas al subárbol del Comprobante** encontrado (Emisor, Receptor
  y Timbre dentro de él) — elimina mezcla entre nodos hermanos ficticios.
- **Unicidad:** contar coincidencias de Comprobante/Emisor/Receptor/Timbre dentro
  del alcance; >1 → extractor marca `duplicado` y `validarXml` rechaza.
- **Balanceo ligero pre-parse:** escáner de tags respetando comillas, comentarios,
  CDATA, PI y DOCTYPE (misma lógica del sniff de `detectarDocumento` llevada a
  buffer completo): stack de nombres locales; desbalanceo/sin cerrar → `invalido`
  y `validarXml` rechaza (“El XML no está bien formado”).
- Alternativa descartada por ahora: cambiar a `@xmldom/xmldom` (reescritura del
  extractor + nueva dependencia; el balanceo propio cubre el riesgo real, que es
  adjuntar basura “parecida a CFDI”).

Tests: XML con Emisor duplicado → 400; tags sin cerrar → 400; CFDI válido actual → 201
(suite `facturaDocumentosHttp` verde).

## R3 — Fila de PDF más alta que una página (órdenes)

**Hoy:** alto de fila = máx. de celdas y page-break previo; una descripción más
alta que la página útil igual se dibuja desbordada/recortada.

**Recomendado (esfuerzo S):** tras el page-break, si `altoFila` aún excede el alto
útil de página, **truncar la descripción con elipsis** (recortar hasta que
`heightOfString` quepa). Las demás celdas son cortas por naturaleza (cantidades,
montos). Sin cambios de layout en filas normales.

## R4 — Rollback de refs en Solicitudes (verificación, sin cambio previsto)

**Hoy:** el rollback restaura snapshot de reparto (reconstruido con
`addRepartoRowTo`, listeners correctos), `centrosDisponibles`, valores/datalist y
estado completo del combo (`comboId`, `_comboItem`, `_comboItems`).

**Plan:** verificación manual en navegador del escenario “cambiar empresa con la
carga de refs fallando” (offline/throttle). Si aparece hueco puntual, micro-fix
acotado en ese momento. Sin cambios de código anticipados.

## Verificación del plan

- Migración R1 aplicada en local (`20261218220000` ya existe para la columna
  `correo_enviado_at`; nueva `20261218230000` para `correo_reclamo_at`).
- Por fase: lint + suites afectadas (`enviarOrdenProveedor`, `facturaDocumentosHttp`,
  `ordenCompraPdf`).
- Cierre: suite completa + build + bump SW. Docs: FLUJO §7.4/§9.1 si cambian semánticas.
