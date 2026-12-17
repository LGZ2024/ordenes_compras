import PDFDocument from 'pdfkit'

const money = (value, moneda) =>
  Number(value ?? 0).toLocaleString('es-MX', { style: 'currency', currency: moneda })

const COLUMNAS = [
  { titulo: 'Descripción', x: 40, width: 260 },
  { titulo: 'Cant.', x: 310, width: 60 },
  { titulo: 'Precio', x: 380, width: 80 },
  { titulo: 'Total', x: 470, width: 80 }
]

export const generarOrdenPdf = (orden) =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40, size: 'LETTER', compress: false })
    const chunks = []
    doc.on('data', (chunk) => chunks.push(chunk))
    doc.on('end', () => resolve(Buffer.concat(chunks)))
    doc.on('error', reject)

    const { moneda } = orden
    const margenInferior = () => doc.page.maxY()

    doc
      .fontSize(18)
      .font('Helvetica-Bold')
      .text(`Orden de Compra ${orden.folio}`, { align: 'left' })
    doc.moveDown(0.5)
    doc.fontSize(10).font('Helvetica')
    doc.text(`Fecha de orden: ${orden.fechaOrden || '—'}`)
    doc.text(`Fecha de entrega: ${orden.fechaEntrega || '—'}`)
    doc.text(`Proveedor: ${orden.proveedor || '—'}`)
    doc.text(`Moneda: ${orden.moneda}`)
    doc.moveDown(1)

    const encabezadoTabla = (y) => {
      doc.font('Helvetica-Bold').fontSize(10)
      for (const col of COLUMNAS) {
        doc.text(col.titulo, col.x, y, { width: col.width })
      }
      let yy = y + 16
      doc
        .moveTo(40, yy - 2)
        .lineTo(550, yy - 2)
        .strokeColor('#999999')
        .lineWidth(0.5)
        .stroke()
      return yy + 4
    }

    let y = encabezadoTabla(doc.y)
    doc.font('Helvetica').fontSize(10)
    for (const concepto of orden.conceptos) {
      if (y > margenInferior() - 24) {
        doc.addPage()
        y = encabezadoTabla(doc.page.margins.top)
        doc.font('Helvetica').fontSize(10)
      }
      doc.text(concepto.descripcion, 40, y, { width: 260 })
      doc.text(String(concepto.cantidad), 310, y, { width: 60 })
      doc.text(money(concepto.precioUnitario, moneda), 380, y, { width: 80 })
      doc.text(money(concepto.total, moneda), 470, y, { width: 80 })
      y += 18
    }

    if (y > margenInferior() - 110) {
      doc.addPage()
      y = doc.page.margins.top
    }
    y += 10
    doc.font('Helvetica-Bold').fontSize(10)
    doc.text(`Subtotal: ${money(orden.subtotal, moneda)}`, 340, y, { width: 210, align: 'right' })
    doc.text(`Impuestos: ${money(orden.impuestos, moneda)}`, 340, (y += 16), {
      width: 210,
      align: 'right'
    })
    doc.text(`Retenciones: ${money(orden.retenciones, moneda)}`, 340, (y += 16), {
      width: 210,
      align: 'right'
    })
    doc.fontSize(12).text(`Total: ${money(orden.total, moneda)}`, 340, (y += 20), {
      width: 210,
      align: 'right'
    })

    y += 40
    if (y > margenInferior() - 20) {
      doc.addPage()
      y = doc.page.margins.top
    }
    doc
      .fontSize(8)
      .font('Helvetica')
      .fillColor('#666666')
      .text('Documento generado desde el sistema de Órdenes de Compra', 40, y, {
        width: 510,
        align: 'center'
      })

    doc.end()
  })
