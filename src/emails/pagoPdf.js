import PDFDocument from 'pdfkit'

const money = (value, moneda, decimalesMoneda) =>
  Number(value ?? 0).toLocaleString('es-MX', {
    style: 'currency',
    currency: moneda,
    ...(decimalesMoneda != null
      ? { minimumFractionDigits: decimalesMoneda, maximumFractionDigits: decimalesMoneda }
      : {})
  })

const COLUMNAS = [
  { titulo: 'Factura', x: 40, width: 170 },
  { titulo: 'Total factura', x: 215, width: 110 },
  { titulo: 'Aplicado', x: 330, width: 110 },
  { titulo: 'Saldo restante', x: 445, width: 105 }
]

export const generarPagoPdf = (data) =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40, size: 'LETTER', compress: false })
    const chunks = []
    doc.on('data', (chunk) => chunks.push(chunk))
    doc.on('end', () => resolve(Buffer.concat(chunks)))
    doc.on('error', reject)

    const { moneda, decimalesMoneda } = data

    doc.fontSize(18).font('Helvetica-Bold').text(`Comprobante de Pago ${data.folio}`)
    doc.moveDown(0.5)
    doc.fontSize(10).font('Helvetica')
    doc.font('Helvetica-Bold').text('Empresa:')
    doc.font('Helvetica')
    doc.text(data.empresa || '—')
    doc.moveDown(0.3)
    doc.font('Helvetica-Bold').text('Proveedor:')
    doc.font('Helvetica')
    doc.text(data.proveedor || '—')
    if (data.proveedorRfc) doc.text(`RFC: ${data.proveedorRfc}`)
    doc.moveDown(0.3)
    doc.font('Helvetica-Bold').text('Detalle del pago:')
    doc.font('Helvetica')
    doc.text(`Fecha de pago: ${data.fechaPago || '—'}`)
    doc.text(`Método de pago: ${data.metodoPago || '—'}`)
    if (data.referenciaBancaria) doc.text(`Referencia: ${data.referenciaBancaria}`)
    if (data.moneda && data.moneda !== 'MXN') {
      doc.text(`Moneda: ${data.moneda} · Tipo de cambio: ${data.tipoCambioMxn ?? '—'}`)
    }
    doc.moveDown(0.6)

    let y = doc.y
    doc.font('Helvetica-Bold').fontSize(10)
    for (const col of COLUMNAS) doc.text(col.titulo, col.x, y, { width: col.width })
    y += 16
    doc.font('Helvetica')
    for (const a of data.aplicaciones || []) {
      if (y > doc.page.maxY() - 40) {
        doc.addPage()
        y = doc.y
      }
      doc.text(a.factura, COLUMNAS[0].x, y, { width: COLUMNAS[0].width })
      doc.text(money(a.total, moneda, decimalesMoneda), COLUMNAS[1].x, y, {
        width: COLUMNAS[1].width,
        align: 'right'
      })
      doc.text(money(a.montoAplicado, moneda, decimalesMoneda), COLUMNAS[2].x, y, {
        width: COLUMNAS[2].width,
        align: 'right'
      })
      doc.text(
        a.saldoRestante != null ? money(a.saldoRestante, moneda, decimalesMoneda) : '—',
        COLUMNAS[3].x,
        y,
        { width: COLUMNAS[3].width, align: 'right' }
      )
      y += 16
    }
    doc.y = y + 8
    doc.font('Helvetica-Bold').fontSize(11)
    doc.text(`Total aplicado: ${money(data.monto, moneda, decimalesMoneda)}`, { align: 'right' })
    doc.moveDown(0.8)
    doc.font('Helvetica').fontSize(9)
    doc.text('Documento informativo generado por el área de pagos. No sustituye el CFDI timbrado.')
    doc.end()
  })
