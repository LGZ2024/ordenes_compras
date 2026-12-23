;(function () {
  const state = {
    page: 1,
    limit: 10,
    total: 0,
    estado: '',
    empresaId: '',
    search: '',
    detalle: null,
    opciones: [],
    preview: null
  }
  const tbody = document.querySelector('#ordenes-table tbody')
  document.getElementById('ordenes-size')?.addEventListener('change', (event) => {
    state.limit = Number(event.target.value)
    state.page = 1
    load()
  })
  const dialog = document.getElementById('orden-dialog')
  const form = document.getElementById('orden-form')
  const detalle = document.getElementById('orden-detalle')
  const ordenesView = document.querySelector('[data-view="ordenes-view"]')
  const canManage = ordenesView?.dataset.canGestionar === 'true'
  const currentUserId = Number(ordenesView?.dataset.userId)

  const ESTADOS = {
    borrador: 'Borrador',
    pendiente_aprobacion: 'Pendiente de aprobación',
    generada: 'Generada',
    enviada: 'Enviada',
    completada: 'Completada',
    rechazada: 'Rechazada',
    cancelada: 'Cancelada'
  }

  const ESTADOS_FACTURA = {
    pendiente: 'Pendiente de factura',
    registrada: 'Factura registrada',
    en_revision: 'En revisión',
    mixta: 'Facturada parcial',
    facturada: 'Facturada'
  }

  const ESTADOS_RECEPCION = {
    parcial: 'Parcial',
    completa: 'Completa',
    rechazada: 'Rechazada'
  }
  const ESTADO_TONOS = {
    borrador: 'gris',
    pendiente_aprobacion: 'ambar',
    generada: 'azul',
    enviada: 'azul',
    completada: 'verde',
    rechazada: 'rojo',
    cancelada: 'rojo'
  }
  const FACTURA_TONOS = {
    pendiente: 'ambar',
    registrada: 'azul',
    en_revision: 'ambar',
    mixta: 'teal',
    facturada: 'verde'
  }
  const RECEPCION_TONOS = { parcial: 'teal', completa: 'verde', rechazada: 'rojo' }

  const escapeHtml = (value) =>
    String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')

  const money = (value, moneda = 'MXN', decimalesSnapshot) => {
    const dec = decimalesSnapshot ?? decDe(moneda)
    return `$${Number(value ?? 0).toLocaleString('es-MX', {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec
    })}`
  }

  const filaImpuestoOrdenHtml = (imp = {}) => `
    <div class="concepto-impuesto-fila">
      <input type="text" data-ord-codigo placeholder="IVA16" value="${escapeHtml(imp.codigo_impuesto || 'IVA16')}" aria-label="Código del impuesto">
      <select data-ord-tipo aria-label="Tipo de impuesto">
        <option value="traslado"${imp.tipo_impuesto === 'retencion' ? '' : ' selected'}>Traslado</option>
        <option value="retencion"${imp.tipo_impuesto === 'retencion' ? ' selected' : ''}>Retención</option>
      </select>
      <select data-ord-factor aria-label="Factor">
        <option value="tasa"${imp.tipo_factor === 'cuota' || imp.tipo_factor === 'exento' ? '' : ' selected'}>Tasa</option>
        <option value="cuota"${imp.tipo_factor === 'cuota' ? ' selected' : ''}>Cuota</option>
        <option value="exento"${imp.tipo_factor === 'exento' ? ' selected' : ''}>Exento</option>
      </select>
      <input type="number" data-ord-tasa placeholder="Tasa/Cuota" min="0" step="0.0001" value="${imp.tipo_factor === 'exento' ? '' : (imp.tasa_cuota ?? 16)}" aria-label="Tasa o cuota">
      <button type="button" class="orden-impuesto-quitar" data-ord-quitar-imp>Quitar</button>
    </div>`

  const syncTcDirecta = () => {
    const select = document.getElementById('orden-directa-moneda')
    const tcInput = document.getElementById('orden-directa-tc')
    if (!select || !tcInput) return
    if (select.value === 'MXN') {
      tcInput.value = '1.0000'
      return
    }
    const tasa = select.selectedOptions[0]?.dataset?.tipoCambio
    tcInput.value = tasa ? Number(tasa).toFixed(4) : ''
  }

  const fillDirectaCampos = async (preferida = {}) => {
    const conds = await readJson(await window.apiFetch('/api/condiciones-pago/opciones'))
    const mons = await readJson(await window.apiFetch('/api/monedas/opciones'))
    const metodos = await readJson(await window.apiFetch('/api/metodos-pago/opciones'))
    const metodoSelect = document.getElementById('orden-directa-metodo')
    if (metodoSelect) {
      const actualMetodo = metodoSelect.value
      metodoSelect.innerHTML =
        '<option value="">Seleccionar método...</option>' +
        metodos.data.map((m) => `<option value="${m.id}">${escapeHtml(m.nombre)}</option>`).join('')
      if (actualMetodo && [...metodoSelect.options].some((o) => o.value === actualMetodo)) {
        metodoSelect.value = actualMetodo
      }
    }
    const condSelect = document.getElementById('orden-directa-condicion')
    if (condSelect) {
      condSelect.innerHTML =
        '<option value="">Seleccionar condición...</option>' +
        conds.data.map((c) => `<option value="${c.id}">${escapeHtml(c.nombre)}</option>`).join('')
      if (
        preferida.condicionId != null &&
        [...condSelect.options].some((o) => o.value === String(preferida.condicionId))
      ) {
        condSelect.value = String(preferida.condicionId)
      }
    }
    const monSelect = document.getElementById('orden-directa-moneda')
    if (monSelect) {
      monSelect.innerHTML = mons.data
        .map(
          (m) =>
            `<option value="${m.codigo}" data-tipo-cambio="${m.tipo_cambio_mxn ?? ''}">${escapeHtml(m.codigo)} — ${escapeHtml(m.nombre)}</option>`
        )
        .join('')
      if (preferida.moneda && [...monSelect.options].some((o) => o.value === preferida.moneda)) {
        monSelect.value = preferida.moneda
      } else if ([...monSelect.options].some((o) => o.value === 'MXN')) {
        monSelect.value = 'MXN'
      }
      monSelect.onchange = () => {
        syncTcDirecta()
        recalcularTotalesDirecta()
      }
      syncTcDirecta()
      recalcularTotalesDirecta()
    }
    decimalesPorMoneda = new Map((mons.data || []).map((m) => [m.codigo, m.decimales ?? 4]))
  }

  const leerImpuestosOrden = (conceptoSolicitudId) => {
    const bloque = document.querySelector(`[data-imp-concepto="${conceptoSolicitudId}"]`)
    if (!bloque) return []
    return [...bloque.querySelectorAll('.concepto-impuesto-fila')]
      .map((row) => {
        const factor = row.querySelector('[data-ord-factor]').value
        return {
          codigo_impuesto: row.querySelector('[data-ord-codigo]').value.trim() || 'IVA16',
          tipo_impuesto: row.querySelector('[data-ord-tipo]').value,
          tipo_factor: factor,
          tasa_cuota:
            factor === 'exento' ? null : Number(row.querySelector('[data-ord-tasa]').value || 0)
        }
      })
      .filter((imp) => imp.codigo_impuesto)
  }

  const round4Preview = (value) => Math.round(Number(value || 0) * 10000) / 10000

  const importeImpuestoPreview = (imp, linea) => {
    if (imp.tipo_factor === 'exento' || imp.tasa_cuota == null) return 0
    if (imp.tipo_factor === 'cuota') return round4Preview(linea.cantidad * Number(imp.tasa_cuota))
    return round4Preview((linea.base * Number(imp.tasa_cuota)) / 100)
  }

  // Recalcula totales del preview de orden directa desde el editor de impuestos
  // (misma fórmula que el backend: tasa base*tasa/100, cuota cantidad*tasa).
  function recalcularTotalesDirecta() {
    const prev = state.preview
    if (!prev?.lineas?.length) return
    const monedaSel = document.getElementById('orden-directa-moneda')?.value || prev.moneda
    const decSel = decDe(monedaSel)
    let totSub = 0
    let totImp = 0
    let totRet = 0
    for (const linea of prev.lineas) {
      let traslado = 0
      let retencion = 0
      for (const imp of leerImpuestosOrden(linea.id)) {
        const importe = importeImpuestoPreview(imp, linea)
        if (imp.tipo_impuesto === 'retencion') retencion += importe
        else traslado += importe
      }
      traslado = round4Preview(traslado)
      retencion = round4Preview(retencion)
      totSub += linea.base
      totImp += traslado
      totRet += retencion
      const cellImp = document.querySelector(`[data-imp-cell="${linea.id}"]`)
      if (cellImp) cellImp.textContent = money(traslado, monedaSel, decSel)
      const cellTotal = document.querySelector(`[data-total-cell="${linea.id}"]`)
      if (cellTotal)
        cellTotal.textContent = money(linea.base + traslado - retencion, monedaSel, decSel)
    }
    const setTotal = (id, value) => {
      const el = document.getElementById(id)
      if (el) el.textContent = money(value, monedaSel, decSel)
    }
    setTotal('orden-tot-subtotal', round4Preview(totSub))
    setTotal('orden-tot-impuestos', round4Preview(totImp))
    setTotal('orden-tot-retenciones', round4Preview(totRet))
    const totalNeto = round4Preview(totSub + totImp - totRet)
    setTotal('orden-tot-total', totalNeto)
    // Equivalente en MXN visible cuando la moneda no es MXN (el precio nominal no cambia)
    const eqEl = document.getElementById('orden-tot-eqmxn')
    if (eqEl) {
      const monSelect = document.getElementById('orden-directa-moneda')
      const tcDataset = Number(monSelect?.selectedOptions?.[0]?.dataset?.tipoCambio)
      const tcSel = tcDataset > 0 ? tcDataset : monedaSel === prev.moneda ? Number(prev.tc) : 0
      if (monedaSel !== 'MXN' && tcSel > 0) {
        eqEl.hidden = false
        eqEl.textContent = `Total en MXN (TC ${tcSel.toFixed(4)}): ${money(round4Preview(totalNeto * tcSel), 'MXN', decDe('MXN'))}`
      } else {
        eqEl.hidden = true
        eqEl.textContent = ''
      }
    }
  }

  const toast = (text, ok = true) => {
    if (typeof Toastify !== 'function') return
    Toastify({ text, duration: 2500, backgroundColor: ok ? '#28a745' : '#dc3545' }).showToast()
  }

  const readJson = async (res) => {
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(data.message || data.error || 'Error de solicitud')
    }
    return data
  }

  let decimalesPorMoneda = new Map()
  const decDe = (moneda) => decimalesPorMoneda.get(String(moneda || 'MXN').toUpperCase()) ?? 4
  const decimalesListos = (async () => {
    try {
      const ops = await readJson(await window.apiFetch('/api/monedas/opciones'))
      decimalesPorMoneda = new Map((ops.data || []).map((m) => [m.codigo, m.decimales ?? 4]))
    } catch {}
  })()

  const load = async () => {
    await decimalesListos
    const params = new URLSearchParams({ page: state.page, limit: state.limit })
    if (state.estado) params.set('estado', state.estado)
    if (state.empresaId) params.set('empresa_id', state.empresaId)
    if (state.search) params.set('search', state.search)
    const data = await readJson(await window.apiFetch(`/api/ordenes?${params}`))
    state.total = data.total
    const maxPage = Math.max(1, Math.ceil(state.total / state.limit))
    if (state.page > maxPage) {
      state.page = maxPage
      return load()
    }
    window.paginacion.actualizar({
      infoId: 'ordenes-page',
      prevId: 'ordenes-prev',
      nextId: 'ordenes-next',
      page: data.page,
      total: data.total,
      limit: state.limit
    })
    tbody.innerHTML = data.data
      .map(
        (row) => `
      <tr>
        <td>${escapeHtml(row.folio)}</td>
        <td>${escapeHtml(row.solicitud ? row.solicitud.folio : '')}</td>
        <td>${escapeHtml(row.solicitud?.empresa?.nombre || '')}</td>
        <td>${escapeHtml(row.proveedor ? row.proveedor.razon_social : '')}</td>
        <td>${escapeHtml(row.metodoPago?.nombre || '—')}</td>
        <td>${money(row.total, row.moneda, row.decimales_moneda)}</td>
        <td>${window.estadoPill(ESTADOS[row.estado] || row.estado, ESTADO_TONOS[row.estado])}</td>
        <td>${window.estadoPill(
          ESTADOS_FACTURA[row.factura_estatus] || 'Pendiente de factura',
          FACTURA_TONOS[row.factura_estatus] || 'ambar'
        )}</td>
        <td><button type="button" data-ver="${row.id}">Ver</button></td>
      </tr>`
      )
      .join('')
    state.rows = data.data
  }

  // Fecha local del negocio (no UTC): hoy en huso del usuario
  const hoyLocal = () => {
    const f = new Date()
    const pad = (n) => String(n).padStart(2, '0')
    return `${f.getFullYear()}-${pad(f.getMonth() + 1)}-${pad(f.getDate())}`
  }

  const openCreate = async () => {
    state.preview = null
    form.reset()
    document.getElementById('orden-quote-info').innerHTML = ''
    document.getElementById('orden-directa-pago').innerHTML = ''
    document.getElementById('orden-conceptos').innerHTML = ''
    document.getElementById('orden-fecha').value = hoyLocal()
    const opciones = await readJson(await window.apiFetch('/api/ordenes/opciones-solicitudes'))
    state.opciones = opciones.data
    const select = document.getElementById('orden-solicitud')
    select.innerHTML =
      '<option value="">Seleccionar solicitud...</option>' +
      opciones.data
        .map(
          (o) =>
            `<option value="${o.solicitud_id}">${escapeHtml(o.folio)} — ${escapeHtml(o.proveedor?.razon_social || '')}${o.es_directa ? ' (directa)' : ''}</option>`
        )
        .join('')
    dialog.showModal()
  }

  document.getElementById('orden-solicitud').addEventListener('change', (event) => {
    const opcion = state.opciones.find((o) => String(o.solicitud_id) === event.target.value)
    const info = document.getElementById('orden-quote-info')
    const cont = document.getElementById('orden-conceptos')
    if (!opcion) {
      state.preview = null
      info.innerHTML = ''
      document.getElementById('orden-directa-pago').innerHTML = ''
      cont.innerHTML = ''
      return
    }
    const lineaPreview = (c) => {
      const base = Number(c.cantidad || 0) * Number(c.precio_unitario || 0)
      let traslado = 0
      let retencion = 0
      for (const imp of c.impuestosDetalle || []) {
        const importe = Number(imp.importe || 0)
        if (imp.tipo_impuesto === 'retencion' || imp.naturaleza === 'retencion') {
          retencion += importe
        } else {
          traslado += importe
        }
      }
      return { base, traslado, retencion, total: base + traslado - retencion }
    }
    const lineasPreview = opcion.conceptos.map((c) => ({ c, ...lineaPreview(c) }))
    const totSub = lineasPreview.reduce((acc, l) => acc + l.base, 0)
    const totImp = lineasPreview.reduce((acc, l) => acc + l.traslado, 0)
    const totRet = lineasPreview.reduce((acc, l) => acc + l.retencion, 0)
    const monedaPreview = opcion.cotizacion?.moneda || opcion.moneda || 'MXN'
    const decPreview = opcion.cotizacion?.decimales_moneda ?? opcion.decimales_moneda
    const detalleCotizacion = opcion.es_directa
      ? 'Solicitud directa sin cotización — el precio viene de la solicitud.'
      : `Cotización ${escapeHtml(opcion.cotizacion.numero_cotizacion || `#${opcion.cotizacion.id}`)} · vigencia ${escapeHtml(opcion.cotizacion.fecha_vigencia || 'sin límite')}`
    info.innerHTML = `
      <div class="orden-info-grid">
        <div><span>Solicitud</span><strong>${escapeHtml(opcion.folio)}</strong></div>
        <div><span>Proveedor</span><strong>${escapeHtml(opcion.proveedor?.razon_social || '')}</strong></div>
        <div><span>Temporada</span><strong>${escapeHtml(opcion.temporada || '—')}</strong></div>
      </div>
      <div class="orden-totales-bar">
        <div><span>Subtotal</span><strong id="orden-tot-subtotal">${money(totSub, monedaPreview, decPreview)}</strong></div>
        <div><span>Impuestos</span><strong id="orden-tot-impuestos">${money(totImp, monedaPreview, decPreview)}</strong></div>
        <div><span>Retenciones</span><strong id="orden-tot-retenciones">${money(totRet, monedaPreview, decPreview)}</strong></div>
        <div><span>Total</span><strong class="tot-neto" id="orden-tot-total">${money(totSub + totImp - totRet, monedaPreview, decPreview)}</strong></div>
      </div>
      <p class="adjuntos-ayuda" id="orden-tot-eqmxn" hidden></p>
      <p class="adjuntos-ayuda">${detalleCotizacion}</p>`
    const pagoDirecta = document.getElementById('orden-directa-pago')
    pagoDirecta.innerHTML = `
      <fieldset class="orden-directa-pago">
        <legend>Condiciones de pago</legend>
        <div class="orden-pago-grid">
          <label class="req">Método de pago <span class="orden-req">*</span>
            <select id="orden-directa-metodo" required>
              <option value="">Seleccionar método...</option>
            </select>
          </label>
          <label class="req">Condición de pago <span class="orden-req">*</span>
            <select id="orden-directa-condicion" required></select>
          </label>
          <label class="req">Moneda <span class="orden-req">*</span>
            <select id="orden-directa-moneda" required></select>
          </label>
          <label class="opt">Tipo de cambio (MXN) <span class="orden-opt">(opcional)</span>
            <input type="number" id="orden-directa-tc" min="0.0001" step="0.0001" disabled placeholder="Se configura en Monedas">
          </label>
        </div>
      </fieldset>`
    cont.innerHTML = `<div class="tabla-scroll"><table class="data-table"><thead><tr><th>Descripción</th><th>Cantidad</th><th>Precio</th><th>Impuestos</th><th>Total</th></tr></thead><tbody>${lineasPreview
      .map(
        (l) => `
      <tr>
        <td>${escapeHtml(l.c.descripcion)}</td>
        <td>${l.c.cantidad}</td>
        <td>${money(l.c.precio_unitario, monedaPreview, decPreview)}</td>
        <td data-imp-cell="${l.c.id}">${money(l.traslado, monedaPreview, decPreview)}</td>
        <td data-total-cell="${l.c.id}">${money(l.total, monedaPreview, decPreview)}</td>
      </tr>`
      )
      .join('')}</tbody></table></div>
      <p class="adjuntos-ayuda">Conceptos de solo lectura: se toman tal cual de la ${opcion.es_directa ? 'solicitud directa' : 'cotización seleccionada'}.</p>`
    cont.innerHTML += `<div>${lineasPreview
      .map(
        (l) => `
        <div class="concepto-impuestos" data-imp-concepto="${l.c.id}">
          <strong>Impuestos — ${escapeHtml(l.c.descripcion)}</strong>
          <div class="concepto-impuesto-head"><span>Código</span><span>Tipo</span><span>Factor</span><span>Tasa / Cuota</span><span></span></div>
          <div data-imp-rows>${
            // Sin detalle previo: estado vacío (no precargar IVA por defecto); se agrega con el botón
            l.c.impuestosDetalle?.length
              ? l.c.impuestosDetalle.map((imp) => filaImpuestoOrdenHtml(imp)).join('')
              : ''
          }</div>
          <button type="button" class="orden-add-impuesto" data-ord-add-imp="${l.c.id}">+ Impuesto</button>
        </div>`
      )
      .join('')}</div>`
    state.preview = {
      moneda: monedaPreview,
      dec: decPreview,
      tc: opcion.cotizacion?.tipo_cambio_mxn ?? opcion.tipo_cambio_mxn ?? null,
      lineas: lineasPreview.map((l) => ({
        id: l.c.id,
        cantidad: Number(l.c.cantidad || 0),
        base: l.base
      }))
    }
    recalcularTotalesDirecta()
    fillDirectaCampos({
      moneda: monedaPreview,
      condicionId: opcion.cotizacion?.condicion_pago_id || null
    }).catch((error) => toast(error.message, false))
  })

  document.getElementById('orden-conceptos')?.addEventListener('click', (event) => {
    const quitar = event.target.closest('[data-ord-quitar-imp]')
    if (quitar) {
      quitar.closest('.concepto-impuesto-fila')?.remove()
      recalcularTotalesDirecta()
      return
    }
    const agregar = event.target.closest('[data-ord-add-imp]')
    if (agregar) {
      const bloque = agregar.closest('[data-imp-concepto]')
      bloque
        ?.querySelector('[data-imp-rows]')
        ?.insertAdjacentHTML('beforeend', filaImpuestoOrdenHtml())
      recalcularTotalesDirecta()
    }
  })

  const recalcularAlEditarImpuesto = (event) => {
    if (event.target.closest?.('.concepto-impuesto-fila')) recalcularTotalesDirecta()
  }
  document.getElementById('orden-conceptos')?.addEventListener('input', recalcularAlEditarImpuesto)
  document.getElementById('orden-conceptos')?.addEventListener('change', recalcularAlEditarImpuesto)

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const solicitudId = document.getElementById('orden-solicitud').value
    const opcion = state.opciones.find((o) => String(o.solicitud_id) === solicitudId)
    if (!opcion) {
      toast('Selecciona una solicitud', false)
      return
    }
    const conceptos = opcion.conceptos.map((c) =>
      opcion.es_directa
        ? {
            concepto_solicitud_id: Number(c.id),
            cantidad: Number(c.cantidad),
            impuestos: leerImpuestosOrden(c.id)
          }
        : {
            concepto_cotizacion_id: Number(c.id),
            cantidad: Number(c.cantidad),
            impuestos: leerImpuestosOrden(c.id)
          }
    )
    const metodo = document.getElementById('orden-directa-metodo')?.value || ''
    const condicion = document.getElementById('orden-directa-condicion')?.value || ''
    const moneda = document.getElementById('orden-directa-moneda')?.value || ''
    if (!metodo || !condicion || !moneda) {
      toast('Completa método de pago, condición de pago y moneda de la orden', false)
      return
    }
    const camposDirecta = {
      metodo_pago_id: Number(metodo),
      condicion_pago_id: Number(condicion),
      moneda
    }
    try {
      await readJson(
        await window.apiFetch(opcion.es_directa ? '/api/ordenes/desde-solicitud' : '/api/ordenes', {
          method: 'POST',
          body: opcion.es_directa
            ? {
                solicitud_id: Number(opcion.solicitud_id),
                fecha_orden: document.getElementById('orden-fecha').value,
                fecha_entrega: document.getElementById('orden-entrega').value || null,
                ...camposDirecta,
                conceptos
              }
            : {
                cotizacion_id: opcion.cotizacion.id,
                fecha_orden: document.getElementById('orden-fecha').value,
                fecha_entrega: document.getElementById('orden-entrega').value || null,
                ...camposDirecta,
                conceptos
              }
        })
      )
      toast('Orden creada')
      dialog.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  const renderDocumentosOrden = (o) => {
    const cont = document.getElementById('detalle-ord-documentos')
    const puedeSubir =
      canManage &&
      ['borrador', 'pendiente_aprobacion', 'generada', 'enviada', 'completada'].includes(o.estado)
    document.getElementById('ord-subir-wrap').style.display = puedeSubir ? '' : 'none'
    const docs = o.documentos || []
    if (!docs.length) {
      cont.innerHTML =
        '<div class="adjunto-vacio"><i class="fa fa-paperclip" aria-hidden="true"></i> Sin documentos adjuntos</div>'
      return
    }
    const puedeQuitar = canManage && o.estado === 'borrador'
    cont.innerHTML = docs
      .map(
        (d) => `
      <div class="adjunto-item">
        <span class="adjunto-badge adjunto-badge-${d.tipo}">${escapeHtml(d.tipo.toUpperCase())}</span>
        <span class="adjunto-nombre" title="${escapeHtml(d.nombre_original)}">${escapeHtml(d.nombre_original)}</span>
        <span class="adjunto-fecha">${escapeHtml(d.created_at ? new Date(d.created_at).toLocaleDateString('es-MX') : '')}</span>
        <a class="adjunto-btn" href="/api/ordenes/${o.id}/documentos/${d.id}/descargar?inline=1" target="_blank" rel="noopener">Ver</a>
        <a class="adjunto-btn" href="/api/ordenes/${o.id}/documentos/${d.id}/descargar?inline=0" target="_blank" rel="noopener">Descargar</a>
        ${puedeQuitar ? `<button type="button" class="adjunto-btn adjunto-btn-danger" data-quitar-ord-doc="${d.id}">Quitar</button>` : ''}
      </div>`
      )
      .join('')
  }

  const pintarDetalle = async (id) => {
    const orden = await readJson(await window.apiFetch(`/api/ordenes/${id}`))
    state.detalle = orden.data
    const o = state.detalle
    document.getElementById('detalle-ord-folio').textContent =
      `${o.folio} — ${ESTADOS[o.estado] || o.estado}`
    document.getElementById('orden-detalle').dataset.ordenId = String(o.id)
    const campo = (etiqueta, valor) =>
      `<div class="detalle-campo"><span class="etiqueta">${etiqueta}</span><span class="valor">${valor}</span></div>`
    // Solo lo que porta la orden (sin fallback a solicitud/cotización)
    const metodoPagoLabel = o.metodoPago?.nombre || '—'
    const condicionPagoLabel = o.condicionPago?.nombre || '—'
    document.getElementById('detalle-ord-info').innerHTML = `
      <div class="detalle-grid">
        ${campo('Solicitud', escapeHtml(o.solicitud ? o.solicitud.folio : '—'))}
        ${campo('Proveedor', escapeHtml(o.proveedor ? o.proveedor.razon_social : '—'))}
        ${campo(
          'Régimen fiscal proveedor',
          escapeHtml(
            o.proveedor?.regimenFiscal
              ? `${o.proveedor.regimenFiscal.codigo} — ${o.proveedor.regimenFiscal.nombre}`
              : '—'
          )
        )}
        ${campo('Fecha', escapeHtml(o.fecha_orden || '—'))}
        ${campo('Entrega', escapeHtml(o.fecha_entrega || '—'))}
        ${campo('Moneda', escapeHtml(o.moneda))}
        ${campo(
          'Tipo de cambio',
          Number(o.tipo_cambio_mxn) > 0 ? Number(o.tipo_cambio_mxn).toFixed(4) : '—'
        )}
        ${campo('Temporada', escapeHtml(o.solicitud?.temporada?.temporada || '—'))}
        ${campo('Método de pago', escapeHtml(metodoPagoLabel))}
        ${campo('Condición de pago', escapeHtml(condicionPagoLabel))}
        ${campo('Factura', escapeHtml(ESTADOS_FACTURA[o.factura_estatus] || 'Pendiente de factura'))}
      </div>`
    document.getElementById('detalle-ord-totales').innerHTML = `
      <div class="campo-total"><span>Subtotal</span><strong>${money(o.subtotal, o.moneda, o.decimales_moneda)}</strong></div>
      <div class="campo-total"><span>Impuestos</span><strong>${money(o.impuestos, o.moneda, o.decimales_moneda)}</strong></div>
      <div class="campo-total"><span>Retenciones</span><strong>${money(o.retenciones, o.moneda, o.decimales_moneda)}</strong></div>
      <div class="campo-total destacado"><span>Total</span><strong>${money(o.total, o.moneda, o.decimales_moneda)}</strong></div>`
    document.querySelector('#detalle-ord-conceptos tbody').innerHTML = (o.conceptos || [])
      .map(
        (c) => `
      <tr>
        <td>${escapeHtml(c.descripcion)}</td>
        <td>${c.cantidad}</td>
      <td>${money(c.precio_unitario, o.moneda, o.decimales_moneda)}</td>
      <td>${money(Number(c.impuestos) - Number(c.retenciones), o.moneda, o.decimales_moneda)}</td>
        <td>${money(c.total, o.moneda, o.decimales_moneda)}</td>
      </tr>`
      )
      .join('')
    const filasRepartoOrd = []
    const porCentroOrd = new Map()
    for (const c of o.conceptos || []) {
      for (const d of c.distribuciones || []) {
        // Base de compromiso (paridad backend): cantidad×precio + impuestos, sin retenciones
        const baseReparto =
          round4Preview(Number(c.cantidad || 0) * Number(c.precio_unitario || 0)) +
          Number(c.impuestos || 0)
        const monto = round4Preview((baseReparto * Number(d.porcentaje || 0)) / 100)
        const centroLabel = d.centroCosto
          ? `${d.centroCosto.clave} — ${d.centroCosto.nombre}`
          : `Centro #${d.centro_costo_id}`
        filasRepartoOrd.push({
          descripcion: c.descripcion,
          centroLabel,
          porcentaje: d.porcentaje,
          monto
        })
        porCentroOrd.set(centroLabel, round4Preview((porCentroOrd.get(centroLabel) || 0) + monto))
      }
    }
    document.getElementById('detalle-ord-reparto').innerHTML = filasRepartoOrd.length
      ? `<div class="tabla-scroll"><table class="data-table"><thead><tr><th>Concepto</th><th>Centro de costo</th><th>%</th><th>Monto</th></tr></thead><tbody>${filasRepartoOrd
          .map(
            (r) =>
              `<tr><td>${escapeHtml(r.descripcion)}</td><td>${escapeHtml(r.centroLabel)}</td><td>${r.porcentaje}%</td><td>${money(r.monto, o.moneda, o.decimales_moneda)}</td></tr>`
          )
          .join(
            ''
          )}</tbody></table></div><p class="adjuntos-ayuda" style="text-align:right">Reparto por centro: ${[...porCentroOrd.entries()].map(([clave, monto]) => `${escapeHtml(clave)} ${money(monto, o.moneda, o.decimales_moneda)}`).join(' · ')}</p>`
      : '<p class="adjuntos-ayuda">Sin reparto por centro de costo</p>'

    const aprobaciones = o.aprobaciones || []
    document.getElementById('detalle-aprobaciones').innerHTML = aprobaciones
      .map(
        (a) =>
          `<li>Nivel ${a.nivel} — ${escapeHtml(
            a.aprobador ? a.aprobador.nombre_completo : `#${a.aprobador_id}`
          )}: <strong>${escapeHtml(a.estado)}</strong>${
            a.comentario ? ` (${escapeHtml(a.comentario)})` : ''
          }</li>`
      )
      .join('')

    document.getElementById('detalle-ord-historial').innerHTML = (o.historial || [])
      .map(
        (h) =>
          `<li>${escapeHtml(h.fecha ? new Date(h.fecha).toLocaleString() : '')} — ${escapeHtml(
            h.estado_anterior || 'inicio'
          )} → <strong>${escapeHtml(h.estado_nuevo)}</strong>${
            h.comentario ? ` (${escapeHtml(h.comentario)})` : ''
          }</li>`
      )
      .join('')

    // Recepciones de la orden (módulo recepciones)
    const recepcionesList = document.getElementById('detalle-ord-recepciones')
    if (recepcionesList) {
      try {
        const rcs = await readJson(
          await window.apiFetch(`/api/recepciones?orden_compra_id=${o.id}`)
        )
        recepcionesList.innerHTML = rcs.data.length
          ? rcs.data
              .map(
                (rc) =>
                  `<li>${escapeHtml(rc.folio)} — ${window.estadoPill(
                    ESTADOS_RECEPCION[rc.estado] || rc.estado,
                    RECEPCION_TONOS[rc.estado]
                  )} (${escapeHtml(
                    rc.recibidoPor ? rc.recibidoPor.nombre_completo : `#${rc.recibido_por}`
                  )})</li>`
              )
              .join('')
          : '<li>Sin recepciones</li>'
      } catch {
        recepcionesList.innerHTML = ''
      }
    }

    // Botones por estado (los de aprobación ya vienen gateados por permiso en EJS)
    document.getElementById('ord-completar').style.display =
      canManage && o.estado === 'enviada' ? '' : 'none'
    const envProvBtn = document.getElementById('ord-enviar-proveedor')
    if (envProvBtn) {
      envProvBtn.style.display =
        canManage && ['generada', 'enviada'].includes(o.estado) ? '' : 'none'
    }
    const rcBtn = document.getElementById('ord-recepcion')
    if (rcBtn) rcBtn.style.display = o.estado === 'enviada' ? '' : 'none'
    document.getElementById('ord-cancelar').style.display =
      canManage && ['borrador', 'pendiente_aprobacion'].includes(o.estado) ? '' : 'none'
    const facturarBtn = document.getElementById('ord-facturar-cerrar')
    if (facturarBtn) {
      facturarBtn.dataset.ordenId = String(o.id)
      facturarBtn.style.display =
        o.estado === 'completada' && !o.facturacion_cerrada_en ? '' : 'none'
    }
    const aprobarBtn = document.getElementById('ord-aprobar')
    const rechazarBtn = document.getElementById('ord-rechazar')
    const pendienteNivel = (o.aprobaciones || [])
      .filter((a) => a.estado === 'pendiente')
      .sort((a, b) => a.nivel - b.nivel)[0]
    const esMiTurno = pendienteNivel
      ? Number(pendienteNivel.aprobador_id) === currentUserId
      : o.estado === 'borrador' && Number(o.elaborado_por) === currentUserId
    const decidible = ['borrador', 'pendiente_aprobacion'].includes(o.estado) && esMiTurno
    if (aprobarBtn) aprobarBtn.style.display = decidible ? '' : 'none'
    if (rechazarBtn) rechazarBtn.style.display = decidible ? '' : 'none'
    renderDocumentosOrden(o)

    if (!detalle.open) detalle.showModal()
  }

  const decidir = async (estado) => {
    const o = state.detalle
    const pendiente = (o.aprobaciones || [])
      .filter((a) => a.estado === 'pendiente')
      .sort((a, b) => a.nivel - b.nivel)[0]
    if (!pendiente && o.estado !== 'borrador') {
      toast('No hay niveles pendientes', false)
      return
    }
    const nivelDecidir = pendiente?.nivel || 1
    const body = { estado }
    if (estado === 'rechazada') {
      const comentario = prompt('Motivo del rechazo:')
      if (!comentario || !comentario.trim()) return
      body.comentario = comentario.trim()
    }
    try {
      await readJson(
        await window.apiFetch(`/api/ordenes/${o.id}/aprobaciones/${nivelDecidir}/decidir`, {
          method: 'POST',
          body
        })
      )
      toast(estado === 'aprobada' ? 'Nivel aprobado' : 'Orden rechazada')
      await pintarDetalle(o.id)
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  }

  const transicion = async (accion, mensaje, confirmar) => {
    const o = state.detalle
    if (confirmar && !confirm(confirmar)) return
    try {
      await readJson(await window.apiFetch(`/api/ordenes/${o.id}/${accion}`, { method: 'POST' }))
      toast(mensaje)
      await pintarDetalle(o.id)
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  }

  document.getElementById('ord-completar').addEventListener('click', () => {
    transicion('completar', 'Orden completada', '¿Marcar como completada?').catch((e) =>
      toast(e.message, false)
    )
  })
  document.getElementById('ord-enviar-proveedor').addEventListener('click', async () => {
    const o = state.detalle
    if (!o) return
    if (!o.proveedor?.correo) {
      toast(
        'El proveedor no tiene correo registrado: captura su correo antes de enviar la orden',
        false
      )
      return
    }
    if (!confirm(`¿Enviar la orden ${o.folio} al correo del proveedor?`)) return
    const btn = document.getElementById('ord-enviar-proveedor')
    btn.disabled = true
    try {
      await readJson(
        await window.apiFetch(`/api/ordenes/${o.id}/enviar-proveedor`, { method: 'POST' })
      )
      toast('Correo enviado al proveedor')
      await pintarDetalle(o.id)
      await load()
    } catch (error) {
      toast(error.message, false)
    } finally {
      btn.disabled = false
    }
  })
  document.getElementById('ord-descargar-pdf').addEventListener('click', async () => {
    const o = state.detalle
    if (!o) return
    try {
      const r = await window.apiFetch(`/api/ordenes/${o.id}/pdf`)
      if (!r.ok) {
        const err = await r.json().catch(() => ({}))
        throw new Error(err.message || 'No se pudo generar el PDF')
      }
      const blob = await r.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `OrdenCompra-${o.folio}.pdf`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch (error) {
      toast(error.message, false)
    }
  })
  const rcRecepcionBtn = document.getElementById('ord-recepcion')
  if (rcRecepcionBtn) {
    rcRecepcionBtn.addEventListener('click', () => {
      const o = state.detalle
      if (o) window.location.href = `/app/recepciones?orden=${o.id}`
    })
  }
  document.getElementById('ord-cancelar').addEventListener('click', () => {
    transicion('cancelar', 'Orden cancelada', '¿Cancelar esta orden?').catch((e) =>
      toast(e.message, false)
    )
  })
  const aprobarBtn = document.getElementById('ord-aprobar')
  if (aprobarBtn) {
    aprobarBtn.addEventListener('click', () => {
      decidir('aprobada').catch((e) => toast(e.message, false))
    })
  }
  const rechazarBtn = document.getElementById('ord-rechazar')
  if (rechazarBtn) {
    rechazarBtn.addEventListener('click', () => {
      decidir('rechazada').catch((e) => toast(e.message, false))
    })
  }

  document.getElementById('detalle-ord-cerrar').addEventListener('click', () => detalle.close())

  const setupDropzoneOrd = () => {
    const wrap = document.getElementById('ord-subir-wrap')
    const input = document.getElementById('ord-archivo')
    const etiqueta = document.getElementById('ord-seleccionado')
    if (!wrap || !input || !etiqueta) return
    const refrescar = () => {
      etiqueta.textContent = input.files?.[0]?.name || 'Sin archivos seleccionados'
    }
    input.addEventListener('change', refrescar)
    wrap.addEventListener('dragover', (e) => {
      e.preventDefault()
      wrap.classList.add('drag')
    })
    wrap.addEventListener('dragleave', () => wrap.classList.remove('drag'))
    wrap.addEventListener('drop', (e) => {
      e.preventDefault()
      wrap.classList.remove('drag')
      if (e.dataTransfer.files?.length) {
        input.files = e.dataTransfer.files
        refrescar()
      }
    })
  }
  setupDropzoneOrd()

  document.getElementById('ord-subir')?.addEventListener('click', async () => {
    const id = state.detalle?.id
    const input = document.getElementById('ord-archivo')
    const file = input.files?.[0]
    if (!id || !file) {
      toast('Selecciona un archivo PDF o XML', false)
      return
    }
    const formData = new FormData()
    formData.append('archivo', file)
    try {
      await readJson(
        await window.apiFetch(`/api/ordenes/${id}/documentos`, { method: 'POST', body: formData })
      )
      toast('Documento adjunto registrado')
      input.value = ''
      document.getElementById('ord-seleccionado').textContent = 'Sin archivos seleccionados'
      await pintarDetalle(id)
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('detalle-ord-documentos')?.addEventListener('click', async (event) => {
    const btn = event.target.closest('[data-quitar-ord-doc]')
    if (!btn || !state.detalle) return
    try {
      await readJson(
        await window.apiFetch(
          `/api/ordenes/${state.detalle.id}/documentos/${btn.dataset.quitarOrdDoc}`,
          { method: 'DELETE' }
        )
      )
      toast('Documento eliminado')
      await pintarDetalle(state.detalle.id)
    } catch (error) {
      toast(error.message, false)
    }
  })

  // Botón "Cerrar facturación" en detalle de orden
  const facturarCerrarBtn = document.getElementById('ord-facturar-cerrar')
  if (facturarCerrarBtn) {
    facturarCerrarBtn.addEventListener('click', async () => {
      const ordenId = facturarCerrarBtn.dataset.ordenId
      if (!ordenId) return
      if (!confirm(`¿Cerrar facturación de la orden ${ordenId}?`)) return
      try {
        await readJson(
          await window.apiFetch(`/api/facturas/ordenes/${ordenId}/cerrar-facturacion`, {
            method: 'POST'
          })
        )
        toast('Facturación cerrada')
        // Recargar detalle después de cerrar
        await pintarDetalle(Number(facturarCerrarBtn.dataset.ordenId))
      } catch (err) {
        toast(err.message || 'Error al cerrar facturación', false)
      }
    })
  }

  const nuevaBtn = document.getElementById('ordenes-nueva')
  if (nuevaBtn) {
    nuevaBtn.addEventListener('click', () => {
      openCreate().catch((error) => toast(error.message, false))
    })
  }
  document.getElementById('orden-cancelar').addEventListener('click', () => dialog.close())

  tbody.addEventListener('click', (event) => {
    const ver = event.target.closest('[data-ver]')
    if (ver) {
      pintarDetalle(Number(ver.dataset.ver)).catch((error) => toast(error.message, false))
    }
  })

  let searchTimer
  document.getElementById('ordenes-search').addEventListener('input', (event) => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      state.search = event.target.value.trim()
      state.page = 1
      load().catch((error) => toast(error.message, false))
    }, 300)
  })
  document.getElementById('ordenes-estado').addEventListener('change', (event) => {
    state.estado = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  const fillFiltroEmpresas = async () => {
    const opciones = await readJson(await window.apiFetch('/api/empresas/opciones'))
    document.getElementById('ordenes-empresa').innerHTML =
      '<option value="">Todas las empresas</option>' +
      opciones.data.map((e) => `<option value="${e.id}">${escapeHtml(e.nombre)}</option>`).join('')
  }
  document.getElementById('ordenes-empresa').addEventListener('change', (event) => {
    state.empresaId = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('ordenes-prev').addEventListener('click', () => {
    if (state.page > 1) state.page -= 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('ordenes-next').addEventListener('click', () => {
    if (state.page * state.limit < state.total) {
      state.page += 1
      load().catch((error) => toast(error.message, false))
    }
  })

  Promise.all([load(), fillFiltroEmpresas()]).catch((error) => toast(error.message, false))
})()
