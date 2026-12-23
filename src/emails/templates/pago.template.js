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

export const pagoTemplate = ({ folio, data = {} }) => ({
  from: '"Grupo LG" <mezclas.rancho@portalrancho.com.mx>',
  subject: `Comprobante de pago ${escapeHtml(folio)}`,
  html: `<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 700px; margin: 0 auto; padding: 20px;">
    <div style="background-color: #1a2744; color: white; text-align: center; padding: 20px;">
        <h1 style="margin: 0;">Grupo LG</h1>
        <p style="margin: 5px 0 0;">Comprobante de pago</p>
    </div>
    <div style="background-color: #f9f9f9; border-radius: 5px; padding: 20px; margin-top: 20px;">
        <h2 style="margin-top: 0;">Pago <b>${escapeHtml(folio)}</b></h2>
        <p>Estimado(a) ${escapeHtml(data.proveedor)},</p>
        <p>Le hacemos llegar el comprobante del siguiente pago:</p>

        <h4>Datos del pago:</h4>
        <ul>
            <li><strong>Folio:</strong> ${escapeHtml(folio)}</li>
            <li><strong>Fecha de pago:</strong> ${escapeHtml(data.fechaPago) || '—'}</li>
            <li><strong>Proveedor:</strong> ${escapeHtml(data.proveedor)}</li>
            <li><strong>Método de pago:</strong> ${escapeHtml(data.metodoPago) || '—'}</li>
            <li><strong>Moneda:</strong> ${escapeHtml(data.moneda)}</li>
            <li><strong>Total aplicado:</strong> ${money(data.monto, data.moneda, data.decimalesMoneda)}</li>
        </ul>

        <h4>Facturas aplicadas:</h4>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <thead>
                <tr style="background-color: #1a2744; color: white;">
                    <th style="padding: 8px; text-align: left;">Factura</th>
                    <th style="padding: 8px; text-align: right;">Total factura</th>
                    <th style="padding: 8px; text-align: right;">Aplicado</th>
                    <th style="padding: 8px; text-align: right;">Saldo restante</th>
                </tr>
            </thead>
            <tbody>
                ${(Array.isArray(data.aplicaciones) ? data.aplicaciones : [])
                  .map(
                    (a) => `
                <tr style="border-bottom: 1px solid #e0e0e0;">
                    <td style="padding: 8px;">${escapeHtml(a.factura)}</td>
                    <td style="padding: 8px; text-align: right;">${money(a.total, data.moneda, data.decimalesMoneda)}</td>
                    <td style="padding: 8px; text-align: right;">${money(a.montoAplicado, data.moneda, data.decimalesMoneda)}</td>
                    <td style="padding: 8px; text-align: right;">${a.saldoRestante != null ? money(a.saldoRestante, data.moneda, data.decimalesMoneda) : '—'}</td>
                </tr>`
                  )
                  .join('')}
            </tbody>
        </table>

        <p style="margin-top: 20px;">El comprobante en PDF va adjunto a este correo.</p>
        <p>Si tiene alguna pregunta, contacte a nuestro equipo de pagos.</p>
        <p>Atentamente,<br>El equipo de Grupo LG</p>
    </div>
</body>`
})
