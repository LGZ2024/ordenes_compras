;(function () {
  const state = {
    page: 1,
    limit: 10,
    search: '',
    estado: '',
    total: 0,
    detalleId: null,
    editingId: null,
    quoteCurrency: 'MXN'
  }
  const priceReferences = { producto: new Map(), servicio: new Map() }
  let priceReferencesRequest = 0
  const tbody = document.querySelector('#cotizaciones-table tbody')
  document.getElementById('cotizaciones-size')?.addEventListener('change', (event) => {
    state.limit = Number(event.target.value)
    state.page = 1
    load()
  })
  const dialog = document.getElementById('cotizacion-dialog')
  const form = document.getElementById('cotizacion-form')
  const detalle = document.getElementById('cotizacion-detalle')
  const canManage =
    document.querySelector('[data-view="cotizaciones-view"]')?.dataset.canGestionar === 'true'

  const ESTADOS = {
    borrador: 'Borrador',
    recibida: 'Recibida',
    seleccionada: 'Seleccionada',
    rechazada: 'Rechazada'
  }
  const ESTADO_TONOS = {
    borrador: 'gris',
    recibida: 'ambar',
    seleccionada: 'azul',
    rechazada: 'rojo'
  }

  const escapeHtml = (value) =>
    String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')

  const round4 = (value) => Math.round(value * 10000) / 10000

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

  const money = (value, moneda = 'MXN', decimalesSnapshot) => {
    const currency = typeof moneda === 'string' && moneda.length === 3 ? moneda : 'MXN'
    const dec = decimalesSnapshot ?? decDe(currency)
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency,
      minimumFractionDigits: dec,
      maximumFractionDigits: dec
    }).format(Number(value ?? 0))
  }

  const load = async () => {
    await decimalesListos
    const params = new URLSearchParams({ page: state.page, limit: state.limit })
    if (state.search) params.set('search', state.search)
    if (state.estado) params.set('estado', state.estado)
    const data = await readJson(await window.apiFetch(`/api/cotizaciones?${params}`))
    state.total = data.total
    const maxPage = Math.max(1, Math.ceil(state.total / state.limit))
    if (state.page > maxPage) {
      state.page = maxPage
      return load()
    }
    window.paginacion.actualizar({
      infoId: 'cotizaciones-page',
      prevId: 'cotizaciones-prev',
      nextId: 'cotizaciones-next',
      page: data.page,
      total: data.total,
      limit: state.limit
    })
    tbody.innerHTML = data.data
      .map(
        (row) => `
      <tr>
        <td>${escapeHtml(row.numero_cotizacion || `#${row.id}`)}</td>
        <td>${escapeHtml(row.solicitud ? row.solicitud.folio : '')}</td>
        <td>${escapeHtml(row.proveedor ? row.proveedor.razon_social : '')}</td>
        <td>${money(row.total, row.moneda, row.decimales_moneda)}</td>
        <td>${window.estadoPill(ESTADOS[row.estado] || row.estado, ESTADO_TONOS[row.estado])}</td>
        <td>
          <button type="button" data-ver="${row.id}">Ver</button>
          ${canManage && row.estado === 'borrador' ? `<button type="button" data-editar="${row.id}">Editar</button>` : ''}
          ${canManage && row.estado === 'borrador' ? `<button type="button" data-eliminar="${row.id}">Eliminar</button>` : ''}
        </td>
      </tr>`
      )
      .join('')
  }

  const refCatalogs = { producto: null, servicio: null }
  let proveedorRefs = { producto: [], servicio: [] }

  const ensureRefCatalog = async (tipo) => {
    if (refCatalogs[tipo]) return refCatalogs[tipo]
    const endpoint = tipo === 'producto' ? '/api/productos/opciones' : '/api/servicios/opciones'
    const data = await readJson(await window.apiFetch(endpoint))
    refCatalogs[tipo] = new Map(data.data.map((item) => [Number(item.id), item]))
    return refCatalogs[tipo]
  }

  const refLabel = (id, tipo, entidad = null) => {
    if (entidad) {
      const code = entidad.sku || entidad.codigo || ''
      return code ? `${code} — ${entidad.nombre}` : entidad.nombre
    }
    const item = (refCatalogs[tipo] || new Map()).get(Number(id))
    if (!item) return `#${id}`
    const code = item.sku || item.codigo || ''
    return code ? `${code} — ${item.nombre}` : item.nombre
  }

  let refListSeqCot = 0

  const buildRefOptions = (div, inicial = null) => {
    const row = div.querySelector('.accion-fila')
    const tipo = div.querySelector('[data-con-tipo]').value
    const input = div.querySelector('[data-con-ref-input]')
    const list = div.querySelector('datalist[data-con-ref-list]')
    const catalogo = refCatalogs[tipo] || new Map()
    const actual = inicial ?? window.comboCatalogo.idDe(input)
    const candidatos = new Map()

    for (const ref of proveedorRefs[tipo]) {
      if (!ref.activo) continue
      const id = Number(ref.producto_id ?? ref.servicio_id)
      candidatos.set(id, {
        label: refLabel(id, tipo, ref.producto || ref.servicio),
        unidad: catalogo.get(id)?.unidad_medida_id ?? '',
        permiteDecimales: catalogo.get(id)?.unidadMedida?.permite_decimales
      })
    }
    for (const raw of [row.dataset.solRefId, actual]) {
      if (!raw) continue
      const id = Number(raw)
      if (candidatos.has(id)) continue
      candidatos.set(id, {
        label: refLabel(id, tipo),
        unidad: catalogo.get(id)?.unidad_medida_id ?? '',
        permiteDecimales: catalogo.get(id)?.unidadMedida?.permite_decimales
      })
    }

    const items = [...candidatos.entries()]
      .sort(([a], [b]) => a - b)
      .map(([id, info]) => ({ id, ...info }))
    const deseado = actual || row.dataset.solRefId || ''
    window.comboCatalogo.fijar(input, list, items, deseado || null, (item) => {
      if (item) {
        row.dataset.unidadId = item.unidad || row.dataset.unidadId || ''
        const cantInput = div.querySelector('[data-con-cantidad]')
        if (cantInput) {
          const entera = item.permiteDecimales === false
          cantInput.step = entera ? '1' : '0.01'
          cantInput.min = entera ? '1' : '0.01'
        }
      }
      renderPriceSuggestion(div)
    })
  }

  const refreshRefOptions = () => {
    for (const div of document.querySelectorAll('#cotizacion-conceptos .cotizacion-concepto')) {
      buildRefOptions(div)
    }
  }

  const addConceptoRow = (fila = {}) => {
    const cont = document.getElementById('cotizacion-conceptos')
    const div = document.createElement('div')
    div.className = 'cotizacion-concepto concepto-card'
    div.innerHTML = `
      <div class="accion-fila">
        <label class="req con-tipo"><span>Tipo <span class="help-tip" tabindex="0" aria-label="Ayuda Tipo" data-tip="Viene de la solicitud: producto o servicio. No se cambia aquí.">?</span></span>
          <select data-con-tipo disabled>
            <option value="producto">Producto</option>
            <option value="servicio">Servicio</option>
          </select>
        </label>
        <label class="req con-ref"><span>Producto / Servicio <span class="help-tip" tabindex="0" aria-label="Ayuda Producto o servicio" data-tip="El que cotizas; debe coincidir con el del renglón de la solicitud.">?</span></span>
          <input type="text" data-con-ref-input list="cot-ref-list-${++refListSeqCot}" placeholder="Buscar producto o servicio..." autocomplete="off" required disabled>
          <datalist data-con-ref-list id="cot-ref-list-${refListSeqCot}"></datalist>
        </label>
        <label class="req con-desc"><span>Descripción <span class="help-tip" tabindex="0" aria-label="Ayuda Descripción" data-tip="Texto del renglón solicitado. No se edita.">?</span></span>
          <input type="text" data-con-descripcion placeholder="Descripción" value="${escapeHtml(fila.descripcion || '')}" required readonly>
        </label>
        <label class="req con-cant"><span>Cantidad <span class="help-tip" tabindex="0" aria-label="Ayuda Cantidad" data-tip="Cantidad que cotizas de este renglón. No puede exceder la solicitada.">?</span></span>
          <input type="number" data-con-cantidad placeholder="Cant." min="0.01" step="0.01" value="${fila.cantidad ?? ''}" required>
        </label>
        <label class="req con-precio"><span>Precio unitario <span class="help-tip" tabindex="0" aria-label="Ayuda Precio unitario" data-tip="Precio que cobra el proveedor por unidad, antes de impuestos. Debe ser mayor a 0.">?</span></span>
          <input type="number" data-con-precio placeholder="Precio" min="0.0001" step="0.0001" value="${fila.precio_unitario || ''}" required>
        </label>
        <button type="button" data-con-quitar>Quitar</button>
      </div>
      <div class="cotizacion-precio-referencia" data-precio-referencia aria-live="polite"></div>`
    cont.appendChild(div)

    const tipoSelect = div.querySelector('[data-con-tipo]')
    const filaConcepto = div.querySelector('.accion-fila')
    tipoSelect.disabled = true
    div.querySelector('[data-con-ref-input]').disabled = true
    div.querySelector('[data-con-descripcion]').disabled = true
    filaConcepto.dataset.solId = fila.concepto_solicitud_id ?? ''
    filaConcepto.dataset.unidadId = fila.unidad_medida_id ?? ''
    if (fila.tipo_concepto) tipoSelect.value = fila.tipo_concepto

    const refInicial = fila.tipo_concepto === 'servicio' ? fila.servicio_id : fila.producto_id
    filaConcepto.dataset.solRefId = fila.solRefId ?? refInicial ?? ''

    div.addEventListener('input', recalcTotales)
    const priceInput = div.querySelector('[data-con-precio]')
    priceInput.addEventListener('input', () => {
      delete priceInput.dataset.referenceCurrency
      priceInput.setCustomValidity('')
      renderPriceSuggestion(div)
    })
    ensureRefCatalog(tipoSelect.value)
      .then(() => buildRefOptions(div, refInicial ? String(refInicial) : null))
      .then(() => {
        const itemSel = window.comboCatalogo.resolver(div.querySelector('[data-con-ref-input]'))
        const cantInput = div.querySelector('[data-con-cantidad]')
        if (cantInput && itemSel) {
          const entera = itemSel.permiteDecimales === false
          cantInput.step = entera ? '1' : '0.01'
          cantInput.min = entera ? '1' : '0.01'
        }
        renderPriceSuggestion(div)
      })
      .catch((error) => toast(error.message, false))
  }

  const recalcTotales = () => {
    // La cotización solo captura subtotal (moneda/condición/impuestos van en la orden)
    let subtotal = 0
    for (const row of document.querySelectorAll('#cotizacion-conceptos .accion-fila')) {
      subtotal +=
        Number(row.querySelector('[data-con-cantidad]').value || 0) *
        Number(row.querySelector('[data-con-precio]').value || 0)
    }
    subtotal = round4(subtotal)
    const monedaLive = String(state.quoteCurrency || 'MXN').toUpperCase()
    document.getElementById('live-subtotal').textContent = money(subtotal, monedaLive)
    document.getElementById('live-total').textContent = money(subtotal, monedaLive)
  }

  const renderPriceSuggestion = (row) => {
    const container = row.querySelector('[data-precio-referencia]')
    if (!container) return
    container.replaceChildren()

    // Moneda real de la cotización en edición (en creación, MXN por defecto del servidor)
    const quoteCurrency = String(state.quoteCurrency || 'MXN').toUpperCase()
    const priceInput = row.querySelector('[data-con-precio]')
    const appliedCurrency = priceInput.dataset.referenceCurrency
    if (appliedCurrency && appliedCurrency !== quoteCurrency) {
      const warning = document.createElement('span')
      warning.textContent = `El precio aplicado está en ${appliedCurrency}; edita el precio para confirmar ${quoteCurrency}.`
      container.appendChild(warning)
    }

    const tipo = row.querySelector('[data-con-tipo]').value
    const refId = window.comboCatalogo.idDe(row.querySelector('[data-con-ref-input]'))
    if (!refId) return

    const reference = priceReferences[tipo].get(refId)
    if (!reference) {
      container.append('Sin precio de referencia disponible para este concepto')
      return
    }

    const currency = String(reference.moneda || 'MXN').toUpperCase()
    const details = []
    if (reference.cantidad_minima != null) details.push(`mínimo ${reference.cantidad_minima}`)
    if (reference.dias_entrega != null) details.push(`entrega ${reference.dias_entrega} días`)
    const info = document.createElement('span')
    info.textContent = `Referencia: ${Number(reference.precio_unitario).toLocaleString('es-MX', {
      minimumFractionDigits: decDe(currency),
      maximumFractionDigits: decDe(currency)
    })} ${currency}${details.length ? ` (${details.join(', ')})` : ''}`
    container.appendChild(info)

    const applyButton = document.createElement('button')
    applyButton.type = 'button'
    applyButton.textContent = 'Aplicar precio de referencia'
    applyButton.disabled = quoteCurrency !== currency
    applyButton.addEventListener('click', () => {
      priceInput.value = String(reference.precio_unitario)
      priceInput.dataset.referenceCurrency = currency
      priceInput.setCustomValidity('')
      recalcTotales()
    })
    container.appendChild(applyButton)

    if (applyButton.disabled) {
      const hint = document.createElement('span')
      hint.textContent = `Solo se pueden aplicar referencias en ${quoteCurrency}; esta está en ${currency}.`
      container.appendChild(hint)
    }
  }

  const refreshPriceSuggestions = () => {
    document
      .querySelectorAll('#cotizacion-conceptos .cotizacion-concepto')
      .forEach(renderPriceSuggestion)
  }

  const loadPriceReferences = async () => {
    const requestId = ++priceReferencesRequest
    priceReferences.producto.clear()
    priceReferences.servicio.clear()
    proveedorRefs = { producto: [], servicio: [] }
    refreshPriceSuggestions()
    refreshRefOptions()
    const proveedorId = window.comboCatalogo.idDe(document.getElementById('cotizacion-proveedor'))
    if (!proveedorId) {
      refreshPriceSuggestions()
      return
    }

    try {
      const [productos, servicios] = await Promise.all([
        window.apiFetch(`/api/proveedores/${proveedorId}/productos`).then(readJson),
        window.apiFetch(`/api/proveedores/${proveedorId}/servicios`).then(readJson)
      ])
      if (requestId !== priceReferencesRequest) return
      proveedorRefs = { producto: productos.data, servicio: servicios.data }
      for (const reference of productos.data) {
        if (reference.activo && reference.precio_unitario != null) {
          priceReferences.producto.set(Number(reference.producto_id), reference)
        }
      }
      for (const reference of servicios.data) {
        if (reference.activo && reference.precio_unitario != null) {
          priceReferences.servicio.set(Number(reference.servicio_id), reference)
        }
      }
    } finally {
      if (requestId === priceReferencesRequest) {
        refreshPriceSuggestions()
        refreshRefOptions()
      }
    }
  }

  const renderRenglones = (solicitud) => {
    const cont = document.getElementById('cotizacion-renglones')
    if (!solicitud?.conceptos?.length) {
      cont.innerHTML = ''
      return
    }
    const items = solicitud.conceptos
      .map((c) => {
        const precio = Number(c.precio_estimado || 0)
        const total = round4(Number(c.cantidad) * precio)
        return `<div class="renglones-item" data-sol-concepto="${c.id}">
          <span class="renglones-desc">${escapeHtml(c.descripcion)}</span>
          <span class="renglones-cant">${c.cantidad} × ${money(precio, c.moneda_estimacion)}</span>
          <span class="renglones-total">${money(total, c.moneda_estimacion)}</span>
        </div>`
      })
      .join('')
    cont.innerHTML = `
      <div class="renglones-head">
        <span>Renglones de la solicitud</span>
        <span class="renglones-count">${solicitud.conceptos.length}</span>
      </div>
      <div class="renglones-list">${items}</div>`
    document.getElementById('cotizacion-conceptos').innerHTML = ''
    for (const c of solicitud.conceptos) {
      addConceptoRow({
        concepto_solicitud_id: c.id,
        unidad_medida_id: c.unidad_medida_id,
        descripcion: c.descripcion,
        cantidad: c.cantidad,
        precio_unitario: c.precio_estimado ?? '',
        tipo_concepto: c.tipo_concepto,
        producto_id: c.producto_id,
        servicio_id: c.servicio_id
      })
    }
    recalcTotales()
  }

  const ensureOption = (select, id, label) => {
    if (id == null || id === '') return
    if ([...select.options].some((option) => option.value === String(id))) return
    const option = document.createElement('option')
    option.value = String(id)
    option.textContent = label
    select.appendChild(option)
  }

  // Fecha local del negocio (no UTC): hoy en huso del usuario
  const hoyLocal = () => {
    const f = new Date()
    const pad = (n) => String(n).padStart(2, '0')
    return `${f.getFullYear()}-${pad(f.getMonth() + 1)}-${pad(f.getDate())}`
  }

  const openForm = async (cot = null) => {
    form.reset()
    proveedorRefs = { producto: [], servicio: [] }
    state.editingId = cot?.id ?? null
    state.quoteCurrency = String(cot?.moneda || 'MXN').toUpperCase()
    const editando = Boolean(cot)
    document.getElementById('cotizacion-dialog-title').textContent = editando
      ? 'Editar cotización'
      : 'Nueva cotización'
    document.getElementById('cotizacion-fecha').value = editando
      ? cot.fecha_cotizacion || ''
      : hoyLocal()
    document.getElementById('cotizacion-renglones').innerHTML = ''
    document.getElementById('cotizacion-conceptos').innerHTML = ''

    // Moneda/condición ya no se capturan en la cotización (van en la orden)
    const respuestas = await Promise.all([
      window.apiFetch('/api/solicitudes/opciones'),
      window.apiFetch('/api/proveedores/opciones')
    ])
    const [solicitudes, proveedores] = await Promise.all(respuestas.map(readJson))
    const solSelect = document.getElementById('cotizacion-solicitud')
    solSelect.innerHTML =
      '<option value="">Seleccionar solicitud...</option>' +
      solicitudes.data
        .map(
          (s) =>
            `<option value="${s.id}">${escapeHtml(s.folio)} — ${escapeHtml(s.empresa ? s.empresa.nombre : '')}</option>`
        )
        .join('')
    const provInput = document.getElementById('cotizacion-proveedor')
    const provList = document.getElementById('cotizacion-proveedor-list')
    const provItems = proveedores.data.map((p) => ({ id: p.id, label: p.razon_social }))
    window.comboCatalogo.enlazar(provInput, provList, provItems)
    solSelect._opciones = solicitudes.data

    if (editando) {
      ensureOption(
        solSelect,
        cot.solicitud?.id,
        cot.solicitud?.folio || `Solicitud #${cot.solicitud?.id}`
      )
      solSelect.value = String(cot.solicitud?.id ?? '')
      solSelect.disabled = true
      if (cot.proveedor?.id && !provItems.some((p) => String(p.id) === String(cot.proveedor.id))) {
        provItems.push({
          id: cot.proveedor.id,
          label: cot.proveedor.razon_social || `Proveedor #${cot.proveedor.id}`
        })
      }
      window.comboCatalogo.fijar(provInput, provList, provItems, cot.proveedor?.id ?? null)
      provInput.disabled = true
      document.getElementById('cotizacion-renglones').style.display = 'none'
      document.getElementById('cotizacion-numero').value = cot.numero_cotizacion || ''
      document.getElementById('cotizacion-vigencia').value = cot.fecha_vigencia || ''
      document.getElementById('cotizacion-dias').value = cot.dias_entrega ?? ''
    } else {
      solSelect.disabled = false
      provInput.disabled = false
      provInput.value = ''
      window.comboCatalogo.resolver(provInput)
      document.getElementById('cotizacion-renglones').style.display = ''
    }

    const solOpcion = solicitudes.data.find((s) => Number(s.id) === Number(cot?.solicitud?.id))
    const conceptosSol = new Map((solOpcion?.conceptos || []).map((c) => [Number(c.id), c]))
    for (const concepto of cot?.conceptos || []) {
      const cs = concepto.concepto_solicitud_id
        ? conceptosSol.get(Number(concepto.concepto_solicitud_id))
        : null
      addConceptoRow({
        tipo_concepto: concepto.tipo_concepto,
        descripcion: concepto.descripcion,
        cantidad: concepto.cantidad,
        precio_unitario: concepto.precio_unitario,
        producto_id: concepto.producto_id,
        servicio_id: concepto.servicio_id,
        unidad_medida_id: concepto.unidad_medida_id,
        concepto_solicitud_id: concepto.concepto_solicitud_id,
        solRefId: cs
          ? cs.tipo_concepto === 'servicio'
            ? cs.servicio_id
            : cs.producto_id
          : undefined
      })
    }
    recalcTotales()
    dialog.showModal()
    loadPriceReferences().catch((error) =>
      toast(`No se cargaron los precios de referencia: ${error.message}`, false)
    )
  }

  const openEdit = async (id) => {
    const res = await readJson(await window.apiFetch(`/api/cotizaciones/${id}`))
    await openForm(res.data)
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const conceptos = [...document.querySelectorAll('#cotizacion-conceptos .accion-fila')].map(
      (row) => {
        const tipo = row.querySelector('[data-con-tipo]').value
        const refId = window.comboCatalogo.idDe(row.querySelector('[data-con-ref-input]'))
        return {
          concepto_solicitud_id: row.dataset.solId ? Number(row.dataset.solId) : null,
          unidad_medida_id: row.dataset.unidadId ? Number(row.dataset.unidadId) : null,
          tipo_concepto: tipo,
          producto_id: tipo === 'producto' ? refId : null,
          servicio_id: tipo === 'servicio' ? refId : null,
          descripcion: row.querySelector('[data-con-descripcion]').value,
          cantidad: Number(row.querySelector('[data-con-cantidad]').value),
          precio_unitario: Number(row.querySelector('[data-con-precio]').value),
          impuestos: []
        }
      }
    )
    if (conceptos.some((c) => !c.producto_id && !c.servicio_id)) {
      toast('Selecciona un producto o servicio de la lista en cada renglón', false)
      return
    }
    const proveedorIdCombo = window.comboCatalogo.idDe(
      document.getElementById('cotizacion-proveedor')
    )
    if (!proveedorIdCombo) {
      toast('Selecciona un proveedor de la lista', false)
      return
    }
    const payload = {
      solicitud_id: Number(document.getElementById('cotizacion-solicitud').value),
      proveedor_id: proveedorIdCombo,
      numero_cotizacion: document.getElementById('cotizacion-numero').value || null,
      fecha_cotizacion: document.getElementById('cotizacion-fecha').value,
      fecha_vigencia: document.getElementById('cotizacion-vigencia').value || null,
      dias_entrega: document.getElementById('cotizacion-dias').value
        ? Number(document.getElementById('cotizacion-dias').value)
        : null,
      conceptos
    }

    try {
      const editando = state.editingId
      if (editando) {
        delete payload.solicitud_id
        delete payload.proveedor_id
      }
      await readJson(
        await window.apiFetch(editando ? `/api/cotizaciones/${editando}` : '/api/cotizaciones', {
          method: editando ? 'PATCH' : 'POST',
          body: payload
        })
      )
      toast(editando ? 'Cotización actualizada' : 'Cotización creada')
      dialog.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  const openDetalle = async (id) => {
    const res = await readJson(await window.apiFetch(`/api/cotizaciones/${id}`))
    const cot = res.data
    state.detalleId = cot.id
    document.getElementById('detalle-cot-numero').textContent =
      `${cot.numero_cotizacion || `#${cot.id}`} — ${ESTADOS[cot.estado] || cot.estado}`
    const campo = (etiqueta, valor) =>
      `<div class="detalle-campo"><span class="etiqueta">${etiqueta}</span><span class="valor">${valor}</span></div>`
    document.getElementById('detalle-cot-info').innerHTML = `
      <div class="detalle-grid">
        ${campo('Solicitud', escapeHtml(cot.solicitud ? cot.solicitud.folio : '—'))}
        ${campo('Proveedor', escapeHtml(cot.proveedor ? cot.proveedor.razon_social : '—'))}
        ${campo('Fecha', escapeHtml(cot.fecha_cotizacion || '—'))}
        ${campo('Vigencia', escapeHtml(cot.fecha_vigencia || '—'))}
        ${campo('Entrega', cot.dias_entrega != null ? `${cot.dias_entrega} días` : '—')}
        ${campo('Condición de pago', escapeHtml(cot.condicionPago ? cot.condicionPago.nombre : '—'))}
        ${campo('Moneda', escapeHtml(cot.moneda))}
        ${campo('Versión', `${cot.numero_version ?? 1}${cot.cotizacion_anterior_id ? ` (de v${(cot.numero_version ?? 1) - 1})` : ''}`)}
        ${campo('Tipo de cambio', cot.moneda === 'MXN' ? '—' : escapeHtml(String(cot.tipo_cambio_mxn ?? '—')))}
      </div>`
    document.getElementById('detalle-cot-totales').innerHTML = `
      <div class="campo-total"><span>Subtotal</span><strong>${money(cot.subtotal, cot.moneda, cot.decimales_moneda)}</strong></div>
      <div class="campo-total"><span>Impuestos</span><strong>${money(cot.impuestos, cot.moneda, cot.decimales_moneda)}</strong></div>
      <div class="campo-total"><span>Retenciones</span><strong>${money(cot.retenciones, cot.moneda, cot.decimales_moneda)}</strong></div>
      <div class="campo-total destacado"><span>Total</span><strong>${money(cot.total, cot.moneda, cot.decimales_moneda)}</strong></div>`

    document.querySelector('#detalle-cot-conceptos tbody').innerHTML = (cot.conceptos || [])
      .map((c) => {
        const unidad = c.unidadMedida ? c.unidadMedida.codigo || c.unidadMedida.nombre : '—'
        const imps = (c.impuestosDetalle || [])
          .map(
            (i) =>
              `${escapeHtml(i.codigo_impuesto)} (${escapeHtml(i.tipo_factor)} ${i.tasa_cuota ?? ''}): ${money(i.importe, cot.moneda, cot.decimales_moneda)}`
          )
          .join('<br>')
        return `
      <tr>
        <td>${escapeHtml(c.descripcion)}</td>
        <td>${c.cantidad}</td>
        <td>${escapeHtml(unidad)}</td>
        <td>${money(c.precio_unitario, cot.moneda, cot.decimales_moneda)}</td>
        <td>${imps || '—'}</td>
        <td>${money(c.total, cot.moneda, cot.decimales_moneda)}</td>
      </tr>`
      })
      .join('')

    document.getElementById('detalle-cot-historial').innerHTML = (cot.historial || [])
      .map(
        (h) =>
          `<li>${escapeHtml(h.fecha ? new Date(h.fecha).toLocaleString() : '')} — ${escapeHtml(h.estado_anterior || 'inicio')} → <strong>${escapeHtml(h.estado_nuevo)}</strong>${h.comentario ? ` (${escapeHtml(h.comentario)})` : ''}</li>`
      )
      .join('')

    const botonSeleccionar = document.getElementById('detalle-cot-seleccionar')
    if (botonSeleccionar) {
      botonSeleccionar.style.display = cot.estado === 'recibida' ? '' : 'none'
    }
    const botonRechazar = document.getElementById('detalle-cot-rechazar')
    if (botonRechazar) {
      botonRechazar.style.display = ['borrador', 'recibida'].includes(cot.estado) ? '' : 'none'
    }
    const botonRecibir = document.getElementById('detalle-cot-recibir')
    if (botonRecibir) botonRecibir.style.display = cot.estado === 'borrador' ? '' : 'none'
    const botonNuevaVersion = document.getElementById('detalle-cot-nueva-version')
    if (botonNuevaVersion) {
      botonNuevaVersion.style.display = ['recibida', 'rechazada'].includes(cot.estado) ? '' : 'none'
    }
    detalle.showModal()
  }

  document.getElementById('detalle-cot-cerrar').addEventListener('click', () => detalle.close())

  const decidir = async (accion, mensaje) => {
    try {
      await readJson(
        await window.apiFetch(`/api/cotizaciones/${state.detalleId}/${accion}`, { method: 'POST' })
      )
      toast(mensaje)
      detalle.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  }

  const botonSeleccionar = document.getElementById('detalle-cot-seleccionar')
  if (botonSeleccionar) {
    botonSeleccionar.addEventListener('click', () => {
      if (!confirm('¿Seleccionar esta cotización? Las demás pasarán a rechazadas.')) return
      decidir('seleccionar', 'Cotización seleccionada')
    })
  }
  const botonRechazar = document.getElementById('detalle-cot-rechazar')
  if (botonRechazar) {
    botonRechazar.addEventListener('click', () => {
      if (!confirm('¿Rechazar esta cotización?')) return
      decidir('rechazar', 'Cotización rechazada')
    })
  }
  const botonRecibir = document.getElementById('detalle-cot-recibir')
  if (botonRecibir) {
    botonRecibir.addEventListener('click', () => {
      if (!confirm('¿Marcar esta cotización como recibida?')) return
      decidir('recibir', 'Cotización recibida')
    })
  }

  const botonNuevaVersion = document.getElementById('detalle-cot-nueva-version')
  if (botonNuevaVersion) {
    botonNuevaVersion.addEventListener('click', async () => {
      if (!confirm('¿Crear una nueva versión de esta cotización?')) return
      try {
        const res = await readJson(
          await window.apiFetch(`/api/cotizaciones/${state.detalleId}/nueva-version`, {
            method: 'POST'
          })
        )
        toast('Nueva versión creada')
        detalle.close()
        await load()
        await openEdit(res.data.id)
      } catch (error) {
        toast(error.message, false)
      }
    })
  }

  const nuevaBtn = document.getElementById('cotizaciones-nueva')
  if (nuevaBtn) {
    nuevaBtn.addEventListener('click', () => {
      openForm(null).catch((error) => toast(error.message, false))
    })
  }
  document.getElementById('cotizacion-cancelar').addEventListener('click', () => dialog.close())
  document.getElementById('cotizacion-cerrar-x').addEventListener('click', () => dialog.close())

  document.getElementById('cotizacion-solicitud').addEventListener('change', (event) => {
    const select = event.target
    const solicitud = (select._opciones || []).find((s) => String(s.id) === select.value)
    try {
      renderRenglones(solicitud)
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('cotizacion-proveedor').addEventListener('change', () => {
    loadPriceReferences().catch((error) =>
      toast(`No se cargaron los precios de referencia: ${error.message}`, false)
    )
  })
  document.getElementById('cotizacion-conceptos').addEventListener('click', (event) => {
    if (event.target.matches('[data-con-quitar]')) {
      event.target.closest('.cotizacion-concepto')?.remove()
      recalcTotales()
    }
  })

  tbody.addEventListener('click', (event) => {
    const ver = event.target.closest('[data-ver]')
    const editar = event.target.closest('[data-editar]')
    const eliminar = event.target.closest('[data-eliminar]')
    if (ver) {
      openDetalle(Number(ver.dataset.ver)).catch((error) => toast(error.message, false))
    }
    if (editar) {
      openEdit(Number(editar.dataset.editar)).catch((error) => toast(error.message, false))
    }
    if (eliminar) {
      if (!confirm('¿Eliminar esta cotización? Solo borradores.')) return
      window
        .apiFetch(`/api/cotizaciones/${eliminar.dataset.eliminar}`, { method: 'DELETE' })
        .then(readJson)
        .then(() => {
          toast('Cotización eliminada')
          return load()
        })
        .catch((error) => toast(error.message, false))
    }
  })

  let searchTimer
  document.getElementById('cotizaciones-search').addEventListener('input', (event) => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      state.search = event.target.value.trim()
      state.page = 1
      load().catch((error) => toast(error.message, false))
    }, 300)
  })
  document.getElementById('cotizaciones-estado').addEventListener('change', (event) => {
    state.estado = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('cotizaciones-prev').addEventListener('click', () => {
    if (state.page > 1) state.page -= 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('cotizaciones-next').addEventListener('click', () => {
    if (state.page * state.limit < state.total) {
      state.page += 1
      load().catch((error) => toast(error.message, false))
    }
  })

  load().catch((error) => toast(error.message, false))
})()
