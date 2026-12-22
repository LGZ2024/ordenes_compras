const money = (value, moneda, decimalesMoneda) =>
  Number(value ?? 0).toLocaleString('es-MX', {
    style: 'currency',
    currency: moneda,
    ...(decimalesMoneda != null
      ? { minimumFractionDigits: decimalesMoneda, maximumFractionDigits: decimalesMoneda }
      : {})
  })

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

export const ordenCompraTemplate = ({ folio, data = {} }) => ({
  from: '"Grupo LG" <mezclas.rancho@portalrancho.com.mx>',
  subject: `Orden de Compra ${escapeHtml(folio)}`,
  html: `<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 700px; margin: 0 auto; padding: 20px;">
    <div style="background-color: #1a2744; color: white; text-align: center; padding: 20px;">
        <h1 style="margin: 0;">Grupo LG</h1>
        <p style="margin: 5px 0 0;">Orden de Compra</p>
    </div>
    <div style="background-color: #f9f9f9; border-radius: 5px; padding: 20px; margin-top: 20px;">
        <h2 style="margin-top: 0;">Orden de Compra <b>${escapeHtml(folio)}</b></h2>
        <p>Estimado(a) ${escapeHtml(data.proveedor)},</p>
        <p>Le hacemos llegar la siguiente orden de compra para su atención:</p>

        <h4>Datos de la orden:</h4>
        <ul>
            <li><strong>Folio:</strong> ${escapeHtml(folio)}</li>
            <li><strong>Fecha de orden:</strong> ${escapeHtml(data.fechaOrden) || '—'}</li>
            <li><strong>Fecha de entrega:</strong> ${escapeHtml(data.fechaEntrega) || '—'}</li>
            <li><strong>Proveedor:</strong> ${escapeHtml(data.proveedor)}</li>
            <li><strong>Condición de pago:</strong> ${escapeHtml(data.condicion) || '—'}</li>
            <li><strong>Moneda:</strong> ${escapeHtml(data.moneda)}</li>
        </ul>

        <h4>Conceptos:</h4>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <thead>
                <tr style="background-color: #1a2744; color: white;">
                    <th style="padding: 8px; text-align: left;">Descripción</th>
                    <th style="padding: 8px; text-align: right;">Cantidad</th>
                    <th style="padding: 8px; text-align: right;">Precio</th>
                    <th style="padding: 8px; text-align: right;">Total</th>
                </tr>
            </thead>
            <tbody>
                ${(Array.isArray(data.conceptos) ? data.conceptos : [])
                  .map(
                    (c) => `
                <tr style="border-bottom: 1px solid #e0e0e0;">
                    <td style="padding: 8px;">${escapeHtml(c.descripcion)}</td>
                    <td style="padding: 8px; text-align: right;">${c.cantidad}</td>
                    <td style="padding: 8px; text-align: right;">${money(c.precioUnitario, data.moneda, data.decimalesMoneda)}</td>
                    <td style="padding: 8px; text-align: right;">${money(c.total, data.moneda, data.decimalesMoneda)}</td>
                </tr>`
                  )
                  .join('')}
            </tbody>
        </table>

        <div style="text-align: right; margin-top: 16px; font-size: 14px;">
            <p style="margin: 4px 0;"><strong>Subtotal:</strong> ${money(data.subtotal, data.moneda, data.decimalesMoneda)}</p>
            <p style="margin: 4px 0;"><strong>Impuestos:</strong> ${money(data.impuestos, data.moneda, data.decimalesMoneda)}</p>
            <p style="margin: 4px 0;"><strong>Retenciones:</strong> ${money(data.retenciones, data.moneda, data.decimalesMoneda)}</p>
            <p style="margin: 8px 0 0; font-size: 16px;"><strong>Total:</strong> <b>${money(data.total, data.moneda, data.decimalesMoneda)}</b></p>
        </div>

        <p style="margin-top: 20px;">El documento en PDF va adjunto a este correo.</p>
        <p>Si tiene alguna pregunta, contacte a nuestro equipo de compras.</p>
        <p>Atentamente,<br>El equipo de Grupo LG</p>
    </div>
</body>`
})
