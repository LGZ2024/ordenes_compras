;(function () {
  const state = {
    page: 1,
    limit: 10,
    search: '',
    estado: '',
    total: 0,
    detalleId: null,
    editingId: null
  }
  const priceReferences = { producto: new Map(), servicio: new Map() }
  let priceReferencesRequest = 0
  const tbody = document.querySelector('#cotizaciones-table tbody')
  const pageLabel = document.getElementById('cotizaciones-page')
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
    pageLabel.textContent = data.page
    tbody.innerHTML = data.data
      .map(
        (row) => `
      <tr>
        <td>${escapeHtml(row.numero_cotizacion || `#${row.id}`)}</td>
        <td>${escapeHtml(row.solicitud ? row.solicitud.folio : '')}</td>
        <td>${escapeHtml(row.proveedor ? row.proveedor.razon_social : '')}</td>
        <td>${money(row.total, row.moneda, row.decimales_moneda)}</td>
        <td>${escapeHtml(ESTADOS[row.estado] || row.estado)}</td>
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

  const updateSustitutoBadge = (div) => {
    const badge = div.querySelector('[data-sustituto]')
    if (!badge) return
    const solRef = div.querySelector('.accion-fila').dataset.solRefId
    const actual = div.querySelector('[data-con-ref]').value
    badge.hidden = !solRef || !actual || actual === String(solRef)
  }

  const buildRefOptions = (div, inicial = null) => {
    const row = div.querySelector('.accion-fila')
    const tipo = div.querySelector('[data-con-tipo]').value
    const select = div.querySelector('[data-con-ref]')
    const catalogo = refCatalogs[tipo] || new Map()
    const actual = inicial ?? select.value
    const candidatos = new Map()

    for (const ref of proveedorRefs[tipo]) {
      if (!ref.activo) continue
      const id = Number(ref.producto_id ?? ref.servicio_id)
      candidatos.set(id, {
        label: refLabel(id, tipo, ref.producto || ref.servicio),
        unidad: catalogo.get(id)?.unidad_medida_id ?? ''
      })
    }
    for (const raw of [row.dataset.solRefId, actual]) {
      if (!raw) continue
      const id = Number(raw)
      if (candidatos.has(id)) continue
      candidatos.set(id, {
        label: refLabel(id, tipo),
        unidad: catalogo.get(id)?.unidad_medida_id ?? ''
      })
    }

    select.innerHTML =
      '<option value="">Seleccionar...</option>' +
      [...candidatos.entries()]
        .sort(([a], [b]) => a - b)
        .map(
          ([id, info]) =>
            `<option value="${id}" data-unidad="${info.unidad ?? ''}">${escapeHtml(info.label)}</option>`
        )
        .join('')

    const deseado = actual || row.dataset.solRefId || ''
    if (deseado && [...select.options].some((option) => option.value === String(deseado))) {
      select.value = String(deseado)
    }
    updateSustitutoBadge(div)
  }

  const refreshRefOptions = () => {
    for (const div of document.querySelectorAll('#cotizacion-conceptos .cotizacion-concepto')) {
      buildRefOptions(div)
    }
  }

  const impuestoRow = (imp = {}) => `
    <div class="impuesto-fila">
      <label class="req"><span>Código <span class="help-tip" tabindex="0" aria-label="Ayuda Código de impuesto" data-tip="Clave del impuesto, ej. IVA16 (IVA 16%), IEPS o ISR. Sale en la cotización/factura del proveedor.">?</span></span>
        <input type="text" data-imp-codigo placeholder="IVA16" value="${escapeHtml(imp.codigo_impuesto || '')}" required>
      </label>
      <label class="req"><span>Tipo <span class="help-tip" tabindex="0" aria-label="Ayuda Tipo de impuesto" data-tip="Traslado: se suma al precio (ej. IVA). Retención: se resta de lo que se paga (ej. ISR retenido).">?</span></span>
        <select data-imp-tipo required>
          <option value="traslado"${imp.tipo_impuesto === 'traslado' ? ' selected' : ''}>Traslado</option>
          <option value="retencion"${imp.tipo_impuesto === 'retencion' ? ' selected' : ''}>Retención</option>
        </select>
      </label>
      <label class="req"><span>Factor <span class="help-tip" tabindex="0" aria-label="Ayuda Factor" data-tip="Tasa: porcentaje sobre el importe. Cuota: monto fijo por unidad. Exento: sin impuesto.">?</span></span>
        <select data-imp-factor required>
          <option value="tasa"${imp.tipo_factor === 'tasa' ? ' selected' : ''}>Tasa</option>
          <option value="cuota"${imp.tipo_factor === 'cuota' ? ' selected' : ''}>Cuota</option>
          <option value="exento"${imp.tipo_factor === 'exento' ? ' selected' : ''}>Exento</option>
        </select>
      </label>
      <label class="${imp.tipo_factor === 'exento' ? 'opt' : 'req'}"><span>Tasa/Cuota <span class="help-tip" tabindex="0" aria-label="Ayuda Tasa o cuota" data-tip="Tasa: porcentaje (16 = 16%). Cuota: monto fijo por unidad. Exento: déjalo vacío.">?</span></span>
        <input type="number" data-imp-tasa placeholder="16" min="0" step="0.0001" value="${imp.tasa_cuota ?? ''}" ${imp.tipo_factor === 'exento' ? '' : 'required'}>
      </label>
      <label><span>Base <span class="help-tip" tabindex="0" aria-label="Ayuda Base" data-tip="Se calcula sola: cantidad × precio unitario. No se captura.">?</span></span>
        <input type="number" data-imp-base placeholder="Base" min="0" step="0.0001" value="${imp.base ?? ''}" readonly>
      </label>
      <button type="button" data-imp-quitar>Quitar</button>
    </div>`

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
          <select data-con-ref required disabled></select>
        </label>
        <label class="req con-desc"><span>Descripción <span class="help-tip" tabindex="0" aria-label="Ayuda Descripción" data-tip="Texto del renglón solicitado. No se edita.">?</span></span>
          <input type="text" data-con-descripcion placeholder="Descripción" value="${escapeHtml(fila.descripcion || '')}" required readonly>
        </label>
        <label class="req con-cant"><span>Cantidad <span class="help-tip" tabindex="0" aria-label="Ayuda Cantidad" data-tip="Cantidad que cotizas de este renglón. No puede exceder la solicitada.">?</span></span>
          <input type="number" data-con-cantidad placeholder="Cant." min="0.01" step="0.01" value="${fila.cantidad ?? ''}" required>
        </label>
        <label class="req con-precio"><span>Precio unitario <span class="help-tip" tabindex="0" aria-label="Ayuda Precio unitario" data-tip="Precio que cobra el proveedor por unidad, antes de impuestos.">?</span></span>
          <input type="number" data-con-precio placeholder="Precio" min="0" step="0.0001" value="${fila.precio_unitario || 0}" required>
        </label>
        <button type="button" data-con-impuesto>+ Impuesto</button>
        <button type="button" data-con-quitar>Quitar</button>
        <div class="impuestos-caja" data-impuestos></div>
      </div>
      <span class="sustituto-badge" data-sustituto hidden>Sustituto</span>
      <div class="cotizacion-precio-referencia" data-precio-referencia aria-live="polite"></div>`
    cont.appendChild(div)

    const tipoSelect = div.querySelector('[data-con-tipo]')
    const filaConcepto = div.querySelector('.accion-fila')
    tipoSelect.disabled = true
    div.querySelector('[data-con-ref]').disabled = true
    div.querySelector('[data-con-descripcion]').disabled = true
    filaConcepto.dataset.solId = fila.concepto_solicitud_id ?? ''
    filaConcepto.dataset.unidadId = fila.unidad_medida_id ?? ''
    if (fila.tipo_concepto) tipoSelect.value = fila.tipo_concepto

    const refInicial = fila.tipo_concepto === 'servicio' ? fila.servicio_id : fila.producto_id
    filaConcepto.dataset.solRefId = fila.solRefId ?? refInicial ?? ''

    div.querySelector('[data-con-ref]').addEventListener('change', (event) => {
      const opt = event.target.selectedOptions[0]
      if (opt) {
        filaConcepto.dataset.unidadId = opt.dataset.unidad || filaConcepto.dataset.unidadId || ''
      }
      updateSustitutoBadge(div)
      renderPriceSuggestion(div)
    })
    div.addEventListener('input', recalcTotales)
    const priceInput = div.querySelector('[data-con-precio]')
    priceInput.addEventListener('input', () => {
      delete priceInput.dataset.referenceCurrency
      priceInput.setCustomValidity('')
      renderPriceSuggestion(div)
    })
    div.querySelector('[data-con-impuesto]').addEventListener('click', () => {
      const base =
        Number(div.querySelector('[data-con-cantidad]').value || 0) *
        Number(div.querySelector('[data-con-precio]').value || 0)
      div
        .querySelector('[data-impuestos]')
        .insertAdjacentHTML('beforeend', impuestoRow({ base: round4(base) }))
      recalcTotales()
    })

    ensureRefCatalog(tipoSelect.value)
      .then(() => buildRefOptions(div, refInicial ? String(refInicial) : null))
      .then(() => renderPriceSuggestion(div))
      .catch((error) => toast(error.message, false))
    if (fila.impuestos?.length) {
      div.querySelector('[data-impuestos]').innerHTML = fila.impuestos.map(impuestoRow).join('')
    }
  }

  const recalcTotales = () => {
    // Paridad con el servidor: base = cant×precio; tasa/cuota sobre esa base;
    // impuestos solo traslado, retenciones aparte, total = sub + imp − ret
    const monedaForm = document.getElementById('cotizacion-moneda').value || 'MXN'
    let subtotal = 0
    let impuestos = 0
    let retenciones = 0
    for (const row of document.querySelectorAll('#cotizacion-conceptos .accion-fila')) {
      const base =
        Number(row.querySelector('[data-con-cantidad]').value || 0) *
        Number(row.querySelector('[data-con-precio]').value || 0)
      subtotal += base
      for (const imp of row.querySelectorAll('.impuesto-fila')) {
        const factor = imp.querySelector('[data-imp-factor]').value
        const valor = Number(imp.querySelector('[data-imp-tasa]').value || 0)
        const baseInput = imp.querySelector('[data-imp-base]')
        if (baseInput) baseInput.value = round4(base)
        const importe =
          factor === 'tasa' ? (base * valor) / 100 : factor === 'cuota' ? base * valor : 0
        if (imp.querySelector('[data-imp-tipo]').value === 'retencion') {
          retenciones += importe
        } else {
          impuestos += importe
        }
      }
    }
    subtotal = round4(subtotal)
    impuestos = round4(impuestos)
    retenciones = round4(retenciones)
    document.getElementById('live-subtotal').textContent = money(subtotal, monedaForm)
    document.getElementById('live-impuestos').textContent = money(impuestos, monedaForm)
    const retEl = document.getElementById('live-retenciones')
    if (retEl) retEl.textContent = money(retenciones, monedaForm)
    document.getElementById('live-total').textContent = money(
      round4(subtotal + impuestos - retenciones),
      monedaForm
    )
  }

  const renderPriceSuggestion = (row) => {
    const container = row.querySelector('[data-precio-referencia]')
    if (!container) return
    container.replaceChildren()

    const quoteCurrency = String(
      document.getElementById('cotizacion-moneda').value || ''
    ).toUpperCase()
    const priceInput = row.querySelector('[data-con-precio]')
    const appliedCurrency = priceInput.dataset.referenceCurrency
    if (appliedCurrency && appliedCurrency !== quoteCurrency) {
      const warning = document.createElement('span')
      warning.textContent = `El precio aplicado está en ${appliedCurrency}; edita el precio para confirmar ${quoteCurrency}.`
      container.appendChild(warning)
    }

    const tipo = row.querySelector('[data-con-tipo]').value
    const refId = Number(row.querySelector('[data-con-ref]').value)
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
      hint.textContent = `La cotización está en ${quoteCurrency}; cambia a ${currency} para aplicar esta referencia.`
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
    const proveedorId = document.getElementById('cotizacion-proveedor').value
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

  const syncTipoCambio = () => {
    const monedaSelect = document.getElementById('cotizacion-moneda')
    const moneda = monedaSelect.value
    const tcField = document.getElementById('cotizacion-tc-field')
    const tcInput = document.getElementById('cotizacion-tc')
    const esMxn = moneda === 'MXN'
    tcField.hidden = esMxn
    tcField.classList.toggle('req', !esMxn)
    tcField.classList.toggle('opt', esMxn)
    tcInput.required = false
    tcInput.readOnly = true
    if (esMxn) {
      tcInput.value = '1.0000'
    } else {
      const tasa = monedaSelect.selectedOptions[0]?.dataset?.tipoCambio
      tcInput.value = tasa ? Number(tasa).toFixed(4) : ''
    }
  }

  const validateAppliedReferenceCurrency = () => {
    const quoteCurrency = String(
      document.getElementById('cotizacion-moneda').value || ''
    ).toUpperCase()
    for (const row of document.querySelectorAll('#cotizacion-conceptos .accion-fila')) {
      const priceInput = row.querySelector('[data-con-precio]')
      const referenceCurrency = priceInput.dataset.referenceCurrency
      priceInput.setCustomValidity(
        referenceCurrency && referenceCurrency !== quoteCurrency
          ? `Este precio de referencia está en ${referenceCurrency}. Edita el precio para confirmarlo en ${quoteCurrency}.`
          : ''
      )
    }
    refreshPriceSuggestions()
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

  const openForm = async (cot = null) => {
    form.reset()
    proveedorRefs = { producto: [], servicio: [] }
    state.editingId = cot?.id ?? null
    const editando = Boolean(cot)
    document.getElementById('cotizacion-dialog-title').textContent = editando
      ? 'Editar cotización'
      : 'Nueva cotización'
    document.getElementById('cotizacion-fecha').value = editando
      ? cot.fecha_cotizacion || ''
      : new Date().toISOString().slice(0, 10)
    document.getElementById('cotizacion-renglones').innerHTML = ''
    document.getElementById('cotizacion-conceptos').innerHTML = ''

    const respuestas = await Promise.all([
      window.apiFetch('/api/solicitudes/opciones'),
      window.apiFetch('/api/proveedores/opciones'),
      window.apiFetch('/api/condiciones-pago/opciones'),
      window.apiFetch('/api/monedas/opciones')
    ])
    const [solicitudes, proveedores, condiciones, monedas] = await Promise.all(
      respuestas.map(readJson)
    )
    const solSelect = document.getElementById('cotizacion-solicitud')
    solSelect.innerHTML =
      '<option value="">Seleccionar solicitud...</option>' +
      solicitudes.data
        .map(
          (s) =>
            `<option value="${s.id}">${escapeHtml(s.folio)} — ${escapeHtml(s.empresa ? s.empresa.nombre : '')}</option>`
        )
        .join('')
    const provSelect = document.getElementById('cotizacion-proveedor')
    provSelect.innerHTML = proveedores.data
      .map((p) => `<option value="${p.id}">${escapeHtml(p.razon_social)}</option>`)
      .join('')
    document.getElementById('cotizacion-condicion').innerHTML =
      '<option value="">Sin condición</option>' +
      condiciones.data
        .map((c) => `<option value="${c.id}">${escapeHtml(c.nombre)}</option>`)
        .join('')
    const monedaSelect = document.getElementById('cotizacion-moneda')
    monedaSelect.innerHTML = monedas.data
      .map(
        (m) =>
          `<option value="${escapeHtml(m.codigo)}" data-tipo-cambio="${m.tipo_cambio_mxn ?? ''}">${escapeHtml(m.codigo)} — ${escapeHtml(m.nombre)}</option>`
      )
      .join('')
    monedaSelect.value = editando ? cot.moneda || 'MXN' : 'MXN'
    solSelect._opciones = solicitudes.data

    if (editando) {
      ensureOption(
        solSelect,
        cot.solicitud?.id,
        cot.solicitud?.folio || `Solicitud #${cot.solicitud?.id}`
      )
      solSelect.value = String(cot.solicitud?.id ?? '')
      solSelect.disabled = true
      ensureOption(
        provSelect,
        cot.proveedor?.id,
        cot.proveedor?.razon_social || `Proveedor #${cot.proveedor?.id}`
      )
      provSelect.value = String(cot.proveedor?.id ?? '')
      provSelect.disabled = true
      document.getElementById('cotizacion-renglones').style.display = 'none'
      document.getElementById('cotizacion-numero').value = cot.numero_cotizacion || ''
      document.getElementById('cotizacion-vigencia').value = cot.fecha_vigencia || ''
      document.getElementById('cotizacion-dias').value = cot.dias_entrega ?? ''
      document.getElementById('cotizacion-condicion').value = cot.condicion_pago_id
        ? String(cot.condicion_pago_id)
        : ''
      document.getElementById('cotizacion-tc').value =
        cot.moneda !== 'MXN' && cot.tipo_cambio_mxn != null ? cot.tipo_cambio_mxn : ''
    } else {
      solSelect.disabled = false
      provSelect.disabled = false
      document.getElementById('cotizacion-renglones').style.display = ''
    }

    syncTipoCambio()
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
          : undefined,
        impuestos: (concepto.impuestosDetalle || []).map((imp) => ({
          codigo_impuesto: imp.codigo_impuesto,
          tipo_impuesto: imp.tipo_impuesto,
          tipo_factor: imp.tipo_factor,
          tasa_cuota: imp.tasa_cuota,
          base: imp.base
        }))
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
        const refId = Number(row.querySelector('[data-con-ref]').value)
        const impuestos = [...row.querySelectorAll('.impuesto-fila')].map((imp) => {
          const factor = imp.querySelector('[data-imp-factor]').value
          return {
            codigo_impuesto: imp.querySelector('[data-imp-codigo]').value,
            tipo_impuesto: imp.querySelector('[data-imp-tipo]').value,
            tipo_factor: factor,
            tasa_cuota:
              factor === 'exento' ? null : Number(imp.querySelector('[data-imp-tasa]').value || 0),
            base: Number(imp.querySelector('[data-imp-base]').value || 0)
          }
        })
        return {
          concepto_solicitud_id: row.dataset.solId ? Number(row.dataset.solId) : null,
          unidad_medida_id: row.dataset.unidadId ? Number(row.dataset.unidadId) : null,
          tipo_concepto: tipo,
          producto_id: tipo === 'producto' ? refId : null,
          servicio_id: tipo === 'servicio' ? refId : null,
          descripcion: row.querySelector('[data-con-descripcion]').value,
          cantidad: Number(row.querySelector('[data-con-cantidad]').value),
          precio_unitario: Number(row.querySelector('[data-con-precio]').value),
          impuestos
        }
      }
    )
    const payload = {
      solicitud_id: Number(document.getElementById('cotizacion-solicitud').value),
      proveedor_id: Number(document.getElementById('cotizacion-proveedor').value),
      numero_cotizacion: document.getElementById('cotizacion-numero').value || null,
      fecha_cotizacion: document.getElementById('cotizacion-fecha').value,
      fecha_vigencia: document.getElementById('cotizacion-vigencia').value || null,
      dias_entrega: document.getElementById('cotizacion-dias').value
        ? Number(document.getElementById('cotizacion-dias').value)
        : null,
      condicion_pago_id: document.getElementById('cotizacion-condicion').value
        ? Number(document.getElementById('cotizacion-condicion').value)
        : null,
      moneda: document.getElementById('cotizacion-moneda').value,
      tipo_cambio_mxn: document.getElementById('cotizacion-tc').value
        ? Number(document.getElementById('cotizacion-tc').value)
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
  document.getElementById('cotizacion-moneda').addEventListener('change', () => {
    syncTipoCambio()
    validateAppliedReferenceCurrency()
  })

  document.getElementById('cotizacion-conceptos').addEventListener('click', (event) => {
    if (event.target.matches('[data-con-quitar]')) {
      event.target.closest('.cotizacion-concepto')?.remove()
      recalcTotales()
    }
    if (event.target.matches('[data-imp-quitar]')) {
      event.target.closest('.impuesto-fila')?.remove()
      recalcTotales()
    }
  })

  document.getElementById('cotizacion-conceptos').addEventListener('change', (event) => {
    const factorSelect = event.target.closest('[data-imp-factor]')
    if (!factorSelect) return
    const fila = factorSelect.closest('.impuesto-fila')
    const tasaInput = fila?.querySelector('[data-imp-tasa]')
    if (!tasaInput) return
    const esExento = factorSelect.value === 'exento'
    tasaInput.required = !esExento
    const tasaLabel = tasaInput.closest('label')
    if (tasaLabel) {
      tasaLabel.classList.toggle('req', !esExento)
      tasaLabel.classList.toggle('opt', esExento)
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
