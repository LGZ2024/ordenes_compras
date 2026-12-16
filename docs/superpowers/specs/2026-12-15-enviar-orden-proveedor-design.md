# Enviar Orden de Compra al proveedor (correo + PDF adjunto)

Fecha: 2026-12-15 · Aprobado por diseño: pendiente

## Por qué
El proveedor necesita recibir la OC como documento (correo + PDF). En el sistema la OC
se consulta y guarda, pero el proveedor vive fuera: necesita el archivo adjunto.

## Alcance
- **A**: botón/envío aparte de "Marcar enviada" (estado ≠ correo; reenviable; fallo de SMTP
  no rompe el flujo de estados).
- **C**: PDF adjunto generado en el servidor.

## Fuera de alcance
- No usar `src/config/smtp.js` (legacy de otro proyecto) — se usa `src/emails/index.js`.
- No cambiar transiciones de estado (`enviar`/`completar` siguen iguales).
- No enviar cotizaciones/solicitudes por correo (solo Orden de Compra).
- No probar el envío SMTP real desde tests (se prueban guards + plantilla).

## Componentes

### 1. Dependencia
- `pdfkit` (puro JS, sin navegador — apto para Plesk). Nueva en package.json.
  *(Cambio respecto al borrador: se sustituyó `pdfmake` por `pdfkit` — pdfmake
  requiere configuración frágil de fuentes/vfs en Node, pdfkit trae fuentes
  integradas y su API es estable.)*

### 2. Plantilla de correo
- Nuevo `src/emails/templates/ordenCompra.template.js` → exporta `ordenCompraTemplate`.
- Registrada en `src/emails/index.js`: `templateFns.ordenCompra` +
  `validateEmailData.ordenCompra = ['email', 'folio', 'data']`.
- Asunto: `Orden de Compra {folio}`.
- Cuerpo (estilo consistente con las plantillas existentes): header, datos
  (folio, fecha de orden, fecha de entrega, condición de pago, moneda, proveedor),
  tabla de conceptos (descripción, cantidad, precio, total), totales
  (subtotal/impuestos/retenciones/total), pie.
- `from`: mismo remitente que las plantillas existentes.

### 3. Generador de PDF
- Nuevo `src/emails/ordenCompraPdf.js` → `generarOrdenPdf(orden)` devuelve `Buffer`.
- Contenido espejo del correo: cabecera OC, datos, tabla de conceptos, totales.
- Se adjunta como `OrdenCompra-{folio}.pdf`.

### 4. Endpoint
- `POST /api/ordenes/:id/enviar-proveedor` en `ordenes.routes.js`,
  permiso `ordenes:gestionar`, sin schema (solo params).
- Servicio `enviarOrdenProveedor(ordenId, userId)` en `ordenes.service.js`:
  1. Orden existe + empresa asignada.
  2. Estado ∈ `{generada, enviada}` → si no, 409.
  3. `proveedor.correo` presente → si no, 400
     *"El proveedor no tiene correo registrado"*.
  4. Arma datos → genera PDF → `enviarCorreo({ type: 'ordenCompra', ..., attachments })`.
     (En no-producción el `enviarCorreo` existente ya redirige a DEV_EMAIL — se conserva
     para poder probar sin spam al proveedor.)
  5. Escribe historial `orden_compra` con comentario *"Correo enviado al proveedor"*
     (sin cambio de estado).
  6. Responde `{ success, messageId }`.

### 5. Frontend (`ordenes.js` + `ordenes.ejs`)
- Botón `#ord-enviar-proveedor` "Enviar al proveedor" en el footer del modal Ver.
- Visible cuando estado ∈ `{generada, enviada}` (JS) + permiso `ordenes:gestionar` (EJS).
- Click → `confirm('¿Enviar la orden {folio} al correo del proveedor?')` →
  POST endpoint → toast éxito/error.

### 6. Tests
- **appViews**: asserts — endpoint `enviar-proveedor` en routes, `#ord-enviar-proveedor`
  en EJS, `ordenCompra` en index.js, archivo de plantilla existe, `pdfkit` en package.json.
- **Template unit test** (nuevo o en appViews): `ordenCompraTemplate` devuelve asunto con
  folio y HTML con total.
- **ordenesHttp (DB)**: guards —
  - 409 si estado = borrador
  - 400 si proveedor sin correo
  - 403 sin permiso
  - (happy path con SMTP real NO se prueba)
- `node --check`, lint, suite completa.

## Decisiones (mis calls)
- Estado permitido: `generada` **y** `enviada` (permite reenviar).
- Proveedor sin correo → error explícito, no envío silencioso.
- Marca visual del correo/PDF: mismo estilo "Grupo LG" de las plantillas existentes
  (consistencia con el resto de correos del sistema).
- `dev-mode` → DEV_EMAIL (ya lo hace `enviarCorreo`; se conserva).

## Verificación
1. `npm install pdfmake`
2. `node --check`, `npm run lint`
3. `npm test` (appViews) + `RUN_DB_TESTS=1` suites ordenes/cotizaciones
4. Prueba manual: orden en `generada` → botón → toast; en dev llega el correo a DEV_EMAIL
   con PDF adjunto.
