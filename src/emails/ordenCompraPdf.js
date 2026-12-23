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
  { titulo: 'Descripción', x: 40, width: 200 },
  { titulo: 'Cant.', x: 245, width: 50 },
  { titulo: 'Precio', x: 300, width: 75 },
  { titulo: 'Impuestos', x: 380, width: 80 },
  { titulo: 'Total', x: 465, width: 85 }
]

export const generarOrdenPdf = (orden) =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40, size: 'LETTER', compress: false })
    const chunks = []
    doc.on('data', (chunk) => chunks.push(chunk))
    doc.on('end', () => resolve(Buffer.concat(chunks)))
    doc.on('error', reject)

    const { moneda, decimalesMoneda } = orden
    const margenInferior = () => doc.page.maxY()

    doc
      .fontSize(18)
      .font('Helvetica-Bold')
      .text(`Orden de Compra ${orden.folio}`, { align: 'left' })
    if (!['generada', 'enviada', 'completada'].includes(orden.estado)) {
      doc
        .fontSize(13)
        .font('Helvetica-Bold')
        .fillColor('#b00020')
        .text(`BORRADOR — ${orden.estado || ''} (sin validez)`)
      doc.fillColor('#000000')
    }
    doc.moveDown(0.5)
    doc.fontSize(10).font('Helvetica')
    if (orden.empresa) {
      doc.font('Helvetica-Bold').text('Empresa:')
      doc.font('Helvetica')
      doc.text(
        `${orden.empresa.nombre || '—'}${orden.empresa.rfc ? ` · RFC ${orden.empresa.rfc}` : ''}`
      )
      if (orden.empresa.regimenFiscal) doc.text(`Régimen fiscal: ${orden.empresa.regimenFiscal}`)
    }
    doc.moveDown(0.3)
    doc.font('Helvetica-Bold').text('Proveedor:')
    doc.font('Helvetica')
    const prov = orden.proveedorDetalle || {}
    doc.text(`${orden.proveedor || prov.razon_social || '—'}`)
    if (prov.nombre_comercial) doc.text(`Nombre comercial: ${prov.nombre_comercial}`)
    if (prov.rfc) doc.text(`RFC: ${prov.rfc}`)
    if (prov.regimenFiscal)
      doc.text(`Régimen fiscal: ${prov.regimenFiscal.codigo} — ${prov.regimenFiscal.nombre}`)
    if (prov.contacto || prov.correo || prov.telefono) {
      doc.text([prov.contacto, prov.correo, prov.telefono].filter(Boolean).join(' · '))
    }
    const direccionProv = [prov.direccion, prov.ciudad, prov.estado].filter(Boolean).join(', ')
    if (direccionProv) doc.text(direccionProv)
    doc.moveDown(0.5)
    doc.text(`Solicitud: ${orden.solicitudFolio || '—'}`)
    doc.text(`Fecha de orden: ${orden.fechaOrden || '—'}`)
    doc.text(`Fecha de entrega: ${orden.fechaEntrega || '—'}`)
    if (orden.fechaRequerida) doc.text(`Fecha requerida: ${orden.fechaRequerida}`)
    if (orden.temporada) doc.text(`Temporada: ${orden.temporada}`)
    doc.text(
      `Moneda: ${orden.moneda}${orden.moneda !== 'MXN' && Number(orden.tipoCambio) > 0 ? ` · Tipo de cambio ${orden.tipoCambio}` : ''}`
    )
    if (orden.condicion) doc.text(`Condición de pago: ${orden.condicion}`)
    if (orden.metodoPago) doc.text(`Método de pago: ${orden.metodoPago}`)
    if (orden.cotizacionNumero) {
      doc.text(
        `Cotización: ${orden.cotizacionNumero}${orden.cotizacionVigencia ? ` · Vigencia ${orden.cotizacionVigencia}` : ''}`
      )
    }
    if (orden.elaboradoPor) doc.text(`Elaboró: ${orden.elaboradoPor}`)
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
      let descripcionFila = concepto.unidad
        ? `${concepto.descripcion} (${concepto.unidad})`
        : concepto.descripcion
      // Descripción más alta que una página: se recorta con elipsis para que la fila quepa
      const altoUtil = margenInferior() - doc.page.margins.top - 24
      while (
        doc.heightOfString(descripcionFila, { width: 200 }) > altoUtil &&
        descripcionFila.length > 12
      ) {
        descripcionFila = `${descripcionFila.slice(0, -12).trimEnd()}…`
      }
      const celdas = [
        [descripcionFila, 40, 200],
        [String(concepto.cantidad), 245, 50],
        [money(concepto.precioUnitario, moneda, decimalesMoneda), 300, 75],
        [money(concepto.impuestos ?? 0, moneda, decimalesMoneda), 380, 80],
        [money(concepto.total, moneda, decimalesMoneda), 465, 85]
      ]
      // Alto de fila = alto máximo de todas las celdas (no solo la descripción)
      const altoFila = Math.max(
        ...celdas.map(([txt, , w]) => doc.heightOfString(txt, { width: w }))
      )
      if (y + altoFila > margenInferior() - 24) {
        doc.addPage()
        y = encabezadoTabla(doc.page.margins.top)
        doc.font('Helvetica').fontSize(10)
      }
      for (const [txt, x, w] of celdas) doc.text(txt, x, y, { width: w })
      y += Math.max(18, altoFila + 2)
    }

    if (y > margenInferior() - 110) {
      doc.addPage()
      y = doc.page.margins.top
    }
    y += 10
    doc.font('Helvetica-Bold').fontSize(10)
    doc.text(`Subtotal: ${money(orden.subtotal, moneda, decimalesMoneda)}`, 340, y, {
      width: 210,
      align: 'right'
    })
    doc.text(`Impuestos: ${money(orden.impuestos, moneda, decimalesMoneda)}`, 340, (y += 16), {
      width: 210,
      align: 'right'
    })
    doc.text(`Retenciones: ${money(orden.retenciones, moneda, decimalesMoneda)}`, 340, (y += 16), {
      width: 210,
      align: 'right'
    })
    doc.fontSize(12).text(`Total: ${money(orden.total, moneda, decimalesMoneda)}`, 340, (y += 20), {
      width: 210,
      align: 'right'
    })

    y += 46
    if (y > margenInferior() - 90) {
      doc.addPage()
      y = doc.page.margins.top
    }
    doc.font('Helvetica-Bold').fontSize(10)
    doc.text('Firmas', 40, y)
    y += 34
    doc.font('Helvetica').fontSize(9)
    const bloqueFirma = (x, titulo, nombre) => {
      doc
        .moveTo(x, y + 22)
        .lineTo(x + 150, y + 22)
        .strokeColor('#999999')
        .lineWidth(0.5)
        .stroke()
      doc.text(titulo, x, y + 28, { width: 150 })
      if (nombre) doc.text(nombre, x, y + 40, { width: 150 })
    }
    bloqueFirma(40, 'Elaboró', orden.elaboradoPor)
    bloqueFirma(220, 'Aprobó', orden.aprobadoPor)
    bloqueFirma(400, 'Proveedor (aceptación)', orden.proveedor)
    y += 70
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
