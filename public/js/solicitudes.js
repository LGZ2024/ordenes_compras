;(function () {
  const state = { page: 1, limit: 10, search: '', estado: '', total: 0, detalleId: null }
  const tbody = document.querySelector('#solicitudes-table tbody')
  document.getElementById('solicitudes-size')?.addEventListener('change', (event) => {
    state.limit = Number(event.target.value)
    state.page = 1
    load()
  })
  const dialog = document.getElementById('solicitud-dialog')
  const form = document.getElementById('solicitud-form')
  const detalle = document.getElementById('solicitud-detalle')
  const canManage =
    document.querySelector('[data-view="solicitudes-view"]')?.dataset.canGestionar === 'true'

  const ESTADOS = {
    pendiente_revision: 'Pendiente',
    aprobada: 'Aprobada',
    rechazada: 'Rechazada',
    en_cotizacion: 'En cotización',
    proveedor_seleccionado: 'Proveedor seleccionado',
    orden_generada: 'Orden generada',
    enviada_proveedor: 'Enviada a proveedor',
    completada: 'Completada'
  }
  const ESTADO_TONOS = {
    pendiente_revision: 'ambar',
    aprobada: 'verde',
    rechazada: 'rojo',
    en_cotizacion: 'ambar',
    proveedor_seleccionado: 'azul',
    orden_generada: 'azul',
    enviada_proveedor: 'azul',
    completada: 'verde'
  }

  const escapeHtml = (value) =>
    String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')

  const toast = (text, ok = true) => {
    if (typeof Toastify !== 'function') return
    Toastify({
      text,
      duration: 2500,
      style: { background: ok ? '#28a745' : '#dc3545' }
    }).showToast()
  }

  const readJson = async (res) => {
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(data.message || data.error || 'Error de solicitud')
    }
    return data
  }

  const load = async () => {
    const params = new URLSearchParams({ page: state.page, limit: state.limit })
    if (state.search) params.set('search', state.search)
    if (state.estado) params.set('estado', state.estado)
    const data = await readJson(await window.apiFetch(`/api/solicitudes?${params}`))
    state.total = data.total
    const maxPage = Math.max(1, Math.ceil(state.total / state.limit))
    if (state.page > maxPage) {
      state.page = maxPage
      return load()
    }
    window.paginacion.actualizar({
      infoId: 'solicitudes-page',
      prevId: 'solicitudes-prev',
      nextId: 'solicitudes-next',
      page: data.page,
      total: data.total,
      limit: state.limit
    })
    tbody.innerHTML = data.data
      .map(
        (row) => `
      <tr>
        <td>${escapeHtml(row.folio)}</td>
        <td>${escapeHtml(row.fecha_solicitud)}</td>
        <td>${escapeHtml(row.solicitante ? row.solicitante.nombre_completo : '')}</td>
        <td>${escapeHtml(row.empresa ? row.empresa.nombre : '')}</td>
        <td title="${escapeHtml(row.centros_resumen || '')}">${escapeHtml(row.centros_resumen || (row.centroCosto ? row.centroCosto.clave : ''))}</td>
        <td>${window.estadoPill(ESTADOS[row.estado] || row.estado, ESTADO_TONOS[row.estado])}</td>
        <td>
          <button type="button" data-ver="${row.id}">Ver</button>
          ${
            canManage && row.estado === 'pendiente_revision'
              ? `<button type="button" data-editar="${row.id}">Editar</button>
                 <button type="button" data-eliminar="${row.id}">Eliminar</button>`
              : ''
          }
        </td>
      </tr>`
      )
      .join('')
  }

  let refListSeq = 0

  const fillRefOptions = async (row, tipo) => {
    const card = row.closest('.concepto-card') || row
    const input = row.querySelector('[data-con-ref-input]')
    const list = row.querySelector('datalist[data-con-ref-list]')
    const empresaId = document.getElementById('solicitud-empresa')?.value
    if (!empresaId) {
      window.comboCatalogo.enlazar(input, list, [])
      input.value = ''
      input.placeholder = 'Selecciona una empresa primero'
      return
    }
    const endpoint =
      tipo === 'producto'
        ? `/api/productos/opciones?empresa_id=${empresaId}`
        : `/api/servicios/opciones?empresa_id=${empresaId}`
    const opciones = await readJson(await window.apiFetch(endpoint))
    const prevId = window.comboCatalogo.idDe(input)
    const items = opciones.data.map((item) => {
      const code = item.sku || item.codigo || ''
      return {
        id: item.id,
        label: code ? `${code} — ${item.nombre}` : item.nombre,
        descripcion: item.descripcion || '',
        nombre: item.nombre || '',
        unidad: item.unidad_medida_id || '',
        permiteDecimales: item.unidadMedida?.permite_decimales
      }
    })
    window.comboCatalogo.fijar(input, list, items, prevId, (item) => {
      if (!item) return
      const desc = (item.descripcion || '').trim() || (item.nombre || '').trim()
      if (desc) card.querySelector('[data-con-descripcion]').value = desc
      sincronizarUnidadDesdeProducto(card)
    })
  }

  const getTipoGeneral = () => document.getElementById('solicitud-tipo').value

  const aplicarStepPorUnidadConcepto = (div) => {
    const unidadOpt = div.querySelector('[data-con-unidad]')?.selectedOptions[0]
    const cantInput = div.querySelector('[data-con-cantidad]')
    if (cantInput) {
      const entera = unidadOpt?.dataset.permiteDecimales === 'false'
      cantInput.step = entera ? '1' : '0.01'
      cantInput.min = entera ? '1' : '0.01'
    }
  }

  // Si el producto tiene unidad configurada y el renglón aún no tiene, se auto-selecciona;
  // si no tiene, el usuario la configura ahí mismo en el select de unidad del renglón.
  const sincronizarUnidadDesdeProducto = (div) => {
    const unidadSel = div.querySelector('[data-con-unidad]')
    if (unidadSel && !unidadSel.value) {
      const itemRef = window.comboCatalogo.resolver(div.querySelector('[data-con-ref-input]'))
      const unidadId = itemRef?.unidad || ''
      if (unidadId && [...unidadSel.options].some((o) => o.value === String(unidadId))) {
        unidadSel.value = String(unidadId)
      }
    }
    aplicarStepPorUnidadConcepto(div)
  }

  const tipoConceptoOptions = () => {
    const tipo = getTipoGeneral()
    if (tipo === 'material') {
      return '<option value="producto">Producto</option>'
    }
    return '<option value="servicio">Servicio</option>'
  }

  const impuestoRowSolicitud = (imp = {}) => `
    <div class="concepto-impuesto-fila">
      <input type="text" data-simp-codigo placeholder="IVA16" value="${escapeHtml(imp.codigo_impuesto || 'IVA16')}">
      <select data-simp-tipo>
        <option value="traslado"${imp.tipo_impuesto === 'traslado' ? ' selected' : ''}>Traslado</option>
        <option value="retencion"${imp.tipo_impuesto === 'retencion' ? ' selected' : ''}>Retención</option>
      </select>
      <select data-simp-factor>
        <option value="tasa"${imp.tipo_factor === 'tasa' ? ' selected' : ''}>Tasa</option>
        <option value="cuota"${imp.tipo_factor === 'cuota' ? ' selected' : ''}>Cuota</option>
        <option value="exento"${imp.tipo_factor === 'exento' ? ' selected' : ''}>Exento</option>
      </select>
      <input type="number" data-simp-tasa placeholder="Tasa/Cuota" min="0" step="0.0001" value="${imp.tasa_cuota ?? 16}">
      <button type="button" data-simp-quitar>Quitar</button>
    </div>`

  const addConceptoRow = (fila = {}) => {
    const cont = document.getElementById('solicitud-conceptos')
    const div = document.createElement('div')
    div.className = 'concepto-card'
    const esDirecta = document.getElementById('solicitud-flujo')?.value === 'directa'
    div.innerHTML = `
      <div class="accion-fila">
        <select data-con-tipo>
          ${tipoConceptoOptions()}
        </select>
        <input type="text" data-con-ref-input list="sol-ref-list-${++refListSeq}" placeholder="Buscar producto o servicio..." autocomplete="off" required>
        <datalist data-con-ref-list id="sol-ref-list-${refListSeq}"></datalist>
        <input type="text" data-con-descripcion placeholder="Descripción" value="${escapeHtml(fila.descripcion || '')}" required>
        <input type="number" data-con-cantidad placeholder="Cant." min="0.01" step="0.01" value="${fila.cantidad ?? ''}" required>
        <input type="number" data-con-precio placeholder="${esDirecta ? 'Precio *' : 'Precio est.'}" min="0" step="0.0001" value="${fila.precio_estimado ?? ''}" ${esDirecta ? 'required' : ''}>
        <select data-con-unidad></select>
        <button type="button" data-con-quitar>Quitar</button>
      </div>
        <div class="concepto-impuestos" data-con-impuestos style="display:none">
        <div data-simp-rows></div>
        <button type="button" data-con-add-impuesto>+ Impuesto</button>
      </div>
      <div class="concepto-reparto" data-con-reparto>
        <div class="reparto-rows"></div>
        <div class="reparto-total"><strong>Total: <span data-rep-total>0</span>%</strong><span class="reparto-aviso" data-rep-aviso></span></div>
        <button type="button" data-con-add-centro>+ Centro de costo</button>
      </div>`
    cont.appendChild(div)
    const impuestosBox = div.querySelector('[data-simp-rows]')
    const impuestosInit = fila.impuestosDetalle?.length
      ? fila.impuestosDetalle
      : fila.impuestos?.length
        ? fila.impuestos
        : [
            {
              codigo_impuesto: 'IVA16',
              tipo_impuesto: 'traslado',
              tipo_factor: 'tasa',
              tasa_cuota: 16
            }
          ]
    impuestosBox.innerHTML = impuestosInit.map((imp) => impuestoRowSolicitud(imp)).join('')
    const repartoBox = div.querySelector('[data-con-reparto] .reparto-rows')
    const dists = fila.distribuciones?.length
      ? fila.distribuciones
      : centrosDisponibles.length
        ? [{ centro_costo_id: centrosDisponibles[0].id, porcentaje: 100 }]
        : []
    for (const dist of dists) {
      addRepartoRowTo(repartoBox, {
        centro_costo_id: dist.centro_costo_id,
        porcentaje: Number(dist.porcentaje)
      })
    }

    const tipoSelect = div.querySelector('[data-con-tipo]')
    if (fila.tipo_concepto) tipoSelect.value = fila.tipo_concepto

    tipoSelect.addEventListener('change', () => {
      fillRefOptions(div, tipoSelect.value).catch((error) => toast(error.message, false))
    })

    div.querySelector('[data-con-unidad]').addEventListener('change', () => {
      aplicarStepPorUnidadConcepto(div)
    })

    Promise.all([
      fillRefOptions(div, tipoSelect.value).then(() => {
        const refId = fila.tipo_concepto === 'servicio' ? fila.servicio_id : fila.producto_id
        const refInput = div.querySelector('[data-con-ref-input]')
        const refList = div.querySelector('datalist[data-con-ref-list]')
        if (refId) window.comboCatalogo.fijar(refInput, refList, refInput._comboItems || [], refId)
        sincronizarUnidadDesdeProducto(div)
      }),
      window
        .apiFetch('/api/unidades-medida/opciones')
        .then(readJson)
        .then((opciones) => {
          div.querySelector('[data-con-unidad]').innerHTML =
            '<option value="">Sin unidad</option>' +
            opciones.data
              .map(
                (u) =>
                  `<option value="${u.id}" data-permite-decimales="${u.permite_decimales === false ? 'false' : 'true'}">${escapeHtml(u.nombre)}</option>`
              )
              .join('')
          if (fila.unidad_medida_id) {
            div.querySelector('[data-con-unidad]').value = String(fila.unidad_medida_id)
          }
          sincronizarUnidadDesdeProducto(div)
        })
    ]).catch((error) => toast(error.message, false))
  }

  const updateConceptoTipos = () => {
    const opcionesHtml = tipoConceptoOptions()
    document.querySelectorAll('#solicitud-conceptos [data-con-tipo]').forEach((select) => {
      select.innerHTML = opcionesHtml
      const row = select.closest('.accion-fila')
      const refInput = row?.querySelector('[data-con-ref-input]')
      if (refInput) {
        refInput.value = ''
        refInput.dataset.comboId = ''
        refInput._comboItem = null
      }
      fillRefOptions(row, select.value).catch(() => {})
    })
  }

  // Al cambiar empresa, los conceptos deben recargar productos/servicios de ESA empresa
  // (el servidor rechaza refs de otra empresa aunque el usuario tenga acceso a ambas).
  const refreshConceptoRefs = async () => {
    const filas = [...document.querySelectorAll('#solicitud-conceptos .accion-fila')]
    let primerError = null
    await Promise.all(
      filas.map((row) =>
        fillRefOptions(row, row.querySelector('[data-con-tipo]').value).catch((error) => {
          if (!primerError) primerError = error
        })
      )
    )
    if (primerError) throw primerError
  }

  // Distribución por centro de costo
  let centrosDisponibles = []

  const repartoRowHtml = (centros, dist = {}) => `
    <div class="reparto-fila">
      <select data-rep-centro>
        <option value="">Selecciona centro...</option>
        ${centros
          .map(
            (c) =>
              `<option value="${c.id}"${String(dist.centro_costo_id) === String(c.id) ? ' selected' : ''}>${escapeHtml(c.clave)} — ${escapeHtml(c.nombre)}</option>`
          )
          .join('')}
      </select>
      <input type="number" data-rep-pct min="0" max="100" step="0.01" placeholder="%" value="${dist.porcentaje ?? ''}">
      <button type="button" data-rep-quitar>Quitar</button>
    </div>`

  const loadCentrosDistribucion = async (empresaId) => {
    const cards = [...document.querySelectorAll('.concepto-card')]
    const tieneRepartoCustom = cards.some((card) => {
      const filas = [...card.querySelectorAll('[data-con-reparto] .reparto-fila')]
      if (!filas.length) return false
      if (filas.length !== 1) return true
      const centro = filas[0].querySelector('[data-rep-centro]')?.value
      const pct = Number(filas[0].querySelector('[data-rep-pct]')?.value)
      return pct !== 100 || String(centro) !== String(centrosDisponibles[0]?.id || '')
    })
    if (tieneRepartoCustom) {
      const confirmado = confirm(
        'Cambiar la empresa reemplazará la distribución de centros de costo de los conceptos. ¿Continuar?'
      )
      if (!confirmado) return false
    }
    if (!empresaId) {
      centrosDisponibles = []
      document.querySelectorAll('[data-con-reparto] .reparto-rows').forEach((box) => {
        box.innerHTML = ''
      })
      return
    }
    try {
      const opciones = await readJson(
        await window.apiFetch(`/api/centros-costos/opciones?empresa_id=${empresaId}`)
      )
      centrosDisponibles = opciones.data || []
      document.querySelectorAll('.concepto-card').forEach((card) => {
        const box = card.querySelector('[data-con-reparto] .reparto-rows')
        if (!box) return
        box.innerHTML = ''
        addRepartoRowTo(box, {
          centro_costo_id: centrosDisponibles[0]?.id,
          porcentaje: 100
        })
      })
    } catch (error) {
      toast(error.message, false)
      return false
    }
  }

  const updateCardRepartoTotal = (box) => {
    const cont = box.closest('[data-con-reparto]')
    const total = [...box.querySelectorAll('[data-rep-pct]')].reduce(
      (sum, input) => sum + (Number(input.value) || 0),
      0
    )
    const totalEl = cont?.querySelector('[data-rep-total]')
    const avisoEl = cont?.querySelector('[data-rep-aviso]')
    if (totalEl) totalEl.textContent = total.toFixed(2).replace(/\.00$/, '')
    if (avisoEl) {
      if (total > 100) {
        avisoEl.textContent = '⚠️ Excede 100%'
        avisoEl.className = 'reparto-aviso error'
      } else if (total === 100) {
        avisoEl.textContent = '✓ Completo'
        avisoEl.className = 'reparto-aviso ok'
      } else {
        avisoEl.textContent = `Falta ${(100 - total).toFixed(2).replace(/\.00$/, '')}%`
        avisoEl.className = 'reparto-aviso'
      }
    }
  }

  const updateCardRepartoSelects = (box) => {
    const selects = [...box.querySelectorAll('[data-rep-centro]')]
    const seleccionados = new Set(selects.map((s) => s.value).filter((v) => v !== ''))
    selects.forEach((select) => {
      const valorActual = select.value
      ;[...select.options].forEach((opt) => {
        if (opt.value === '') return
        if (opt.value === valorActual) {
          opt.disabled = false
        } else {
          opt.disabled = seleccionados.has(opt.value)
        }
      })
    })
  }

  const addRepartoRowTo = (box, dist = {}) => {
    if (!centrosDisponibles.length) {
      toast('Selecciona primero una empresa con centros de costo', false)
      return
    }
    const div = document.createElement('div')
    div.innerHTML = repartoRowHtml(centrosDisponibles, dist)
    const row = div.firstElementChild
    box.appendChild(row)
    row.querySelector('[data-rep-pct]').addEventListener('input', () => updateCardRepartoTotal(box))
    row
      .querySelector('[data-rep-centro]')
      .addEventListener('change', () => updateCardRepartoSelects(box))
    updateCardRepartoSelects(box)
    updateCardRepartoTotal(box)
  }

  const getRepartoDeCard = (card) => {
    if (!card) return []
    return [...card.querySelectorAll('[data-con-reparto] .reparto-fila')]
      .map((fila) => ({
        centro_costo_id: Number(fila.querySelector('[data-rep-centro]').value),
        porcentaje: Number(fila.querySelector('[data-rep-pct]').value)
      }))
      .filter((r) => r.centro_costo_id && r.porcentaje > 0)
  }

  const validateRepartoConceptos = () => {
    const cards = [...document.querySelectorAll('.concepto-card')]
    if (!cards.length) return { ok: false, message: 'Agrega al menos un concepto' }
    for (let i = 0; i < cards.length; i += 1) {
      const datos = getRepartoDeCard(cards[i])
      if (!datos.length) {
        return { ok: false, message: `Agrega un centro de costo en el concepto ${i + 1}` }
      }
      const ids = datos.map((r) => r.centro_costo_id)
      const duplicados = ids.filter((id, j) => ids.indexOf(id) !== j)
      if (duplicados.length > 0) {
        return {
          ok: false,
          message: `Concepto ${i + 1}: no puedes seleccionar el mismo centro de costo dos veces`
        }
      }
      const total = datos.reduce((sum, r) => sum + r.porcentaje, 0)
      if (Math.abs(total - 100) > 0.01) {
        return {
          ok: false,
          message: `Concepto ${i + 1}: la distribución debe sumar exactamente 100% (actual: ${total.toFixed(2)}%)`
        }
      }
    }
    return { ok: true, message: '' }
  }

  const fillProveedores = async (selectedId) => {
    const [opciones, metodosRes] = await Promise.all([
      window.apiFetch('/api/proveedores/opciones').then(readJson),
      window
        .apiFetch('/api/metodos-pago/opciones')
        .then(readJson)
        .catch(() => ({ data: [] }))
    ])
    const metodoSelect = document.getElementById('solicitud-metodo')
    if (metodoSelect) {
      metodoSelect.innerHTML =
        '<option value="">Seleccionar método...</option>' +
        metodosRes.data
          .map((m) => `<option value="${m.id}">${escapeHtml(m.nombre)}</option>`)
          .join('')
    }
    const input = document.getElementById('solicitud-proveedor')
    const list = document.getElementById('solicitud-proveedor-list')
    const items = opciones.data.map((p) => ({ id: p.id, label: p.razon_social }))
    window.comboCatalogo.fijar(input, list, items, selectedId || null)
    return window.comboCatalogo.idDe(input)
  }

  const syncFlujoSolicitud = () => {
    const directa = document.getElementById('solicitud-flujo')?.value === 'directa'
    const field = document.getElementById('solicitud-proveedor-field')
    if (field) {
      field.style.display = directa ? '' : 'none'
      field.classList.toggle('req', directa)
      field.classList.toggle('opt', !directa)
    }
    const proveedorSelect = document.getElementById('solicitud-proveedor')
    if (proveedorSelect) proveedorSelect.required = directa
    document.querySelectorAll('#solicitud-conceptos [data-con-precio]').forEach((input) => {
      input.required = directa
      input.min = directa ? '0.0001' : '0'
      input.placeholder = directa ? 'Precio *' : 'Precio est.'
    })
    // Flujo directo simplificado: método/condición/moneda/impuestos se capturan en la orden de compra
    document.querySelectorAll('[data-con-impuestos]').forEach((box) => {
      box.style.display = 'none'
    })
    for (const fieldId of [
      'solicitud-metodo-field',
      'solicitud-condicion-field',
      'solicitud-moneda-field',
      'solicitud-tc-field'
    ]) {
      const field = document.getElementById(fieldId)
      if (field) field.style.display = 'none'
    }
    for (const selectId of ['solicitud-metodo', 'solicitud-condicion', 'solicitud-moneda']) {
      const select = document.getElementById(selectId)
      if (select) select.required = false
    }
    const tcField = document.getElementById('solicitud-tc-field')
    if (tcField) {
      tcField.style.display = 'none'
      tcField.classList.toggle('req', directa)
      tcField.classList.toggle('opt', !directa)
    }
    syncTipoCambioSolicitud()
  }

  const syncTipoCambioSolicitud = () => {
    const select = document.getElementById('solicitud-moneda')
    const tcInput = document.getElementById('solicitud-tc')
    if (!select || !tcInput) return
    if (select.value === 'MXN') {
      tcInput.value = '1.0000'
      return
    }
    const tasa = select.selectedOptions[0]?.dataset?.tipoCambio
    tcInput.value = tasa ? Number(tasa).toFixed(4) : ''
  }

  const fillTemporadas = async (selectedId) => {
    const opciones = await readJson(await window.apiFetch('/api/temporadas/opciones'))
    const select = document.getElementById('solicitud-temporada')
    select.innerHTML =
      '<option value="">Seleccionar temporada...</option>' +
      opciones.data
        .map((t) => `<option value="${t.id}">${escapeHtml(t.temporada)}</option>`)
        .join('')
    if (selectedId) select.value = String(selectedId)
    return select.value
  }

  const fillCondiciones = async (selectedId) => {
    const opciones = await readJson(await window.apiFetch('/api/condiciones-pago/opciones'))
    const select = document.getElementById('solicitud-condicion')
    select.innerHTML =
      '<option value="">Seleccionar condición...</option>' +
      opciones.data.map((c) => `<option value="${c.id}">${escapeHtml(c.nombre)}</option>`).join('')
    if (selectedId) select.value = String(selectedId)
    return select.value
  }

  const fillMonedas = async (selectedCodigo) => {
    const opciones = await readJson(await window.apiFetch('/api/monedas/opciones'))
    const select = document.getElementById('solicitud-moneda')
    select.innerHTML = opciones.data
      .map(
        (m) =>
          `<option value="${escapeHtml(m.codigo)}" data-tipo-cambio="${m.tipo_cambio_mxn ?? ''}">${escapeHtml(m.codigo)} — ${escapeHtml(m.nombre)}</option>`
      )
      .join('')
    if (selectedCodigo) select.value = selectedCodigo
    syncTipoCambioSolicitud()
    return select.value
  }

  // Fecha local del negocio (no UTC): hoy en huso del usuario
  const hoyLocal = () => {
    const f = new Date()
    const pad = (n) => String(n).padStart(2, '0')
    return `${f.getFullYear()}-${pad(f.getMonth() + 1)}-${pad(f.getDate())}`
  }

  let empresaPreviaId = ''
  const fillEmpresas = async (selectedId) => {
    const opciones = await readJson(await window.apiFetch('/api/empresas/opciones'))
    const select = document.getElementById('solicitud-empresa')
    select.innerHTML = opciones.data
      .map((e) => `<option value="${e.id}">${escapeHtml(e.nombre)}</option>`)
      .join('')
    if (selectedId) select.value = String(selectedId)
    empresaPreviaId = select.value
    return select.value
  }

  const openCreate = async () => {
    form.reset()
    document.getElementById('solicitud-id').value = ''
    document.getElementById('solicitud-fecha').value = hoyLocal()
    const titulo = document.querySelector('#solicitud-dialog .dlg-header h3')
    if (titulo) titulo.textContent = 'Nueva solicitud de compra'
    const conceptosCont = document.getElementById('solicitud-conceptos')
    if (conceptosCont) conceptosCont.innerHTML = ''
    document.getElementById('solicitud-flujo').value = 'con_cotizacion'
    const empresaId = await fillEmpresas()
    await fillTemporadas()
    await fillCondiciones()
    await fillMonedas('MXN')
    await fillProveedores()
    syncFlujoSolicitud()
    await loadCentrosDistribucion(empresaId)
    addConceptoRow()
    dialog.showModal()
  }

  const openEdit = async (id) => {
    const sol = await readJson(await window.apiFetch(`/api/solicitudes/${id}`))
    const datos = sol.data
    form.reset()
    document.getElementById('solicitud-id').value = String(datos.id)
    document.getElementById('solicitud-fecha').value = datos.fecha_solicitud
    document.getElementById('solicitud-requerida').value = datos.fecha_requerida || ''
    document.getElementById('solicitud-descripcion').value = datos.descripcion
    document.getElementById('solicitud-tipo').value = datos.tipo
    const titulo = document.querySelector('#solicitud-dialog .dlg-header h3')
    if (titulo) titulo.textContent = 'Editar solicitud de compra'

    const conceptosCont = document.getElementById('solicitud-conceptos')
    if (conceptosCont) conceptosCont.innerHTML = ''

    document.getElementById('solicitud-flujo').value =
      datos.requiere_cotizacion === false ? 'directa' : 'con_cotizacion'
    const empresaId = await fillEmpresas(datos.empresa_id)
    await fillTemporadas(datos.temporada_id || undefined)
    await fillCondiciones(datos.condicion_pago_id || undefined)
    await fillMonedas(datos.moneda || undefined)
    document.getElementById('solicitud-metodo').value = datos.metodo_pago_id || ''
    await fillProveedores(datos.proveedor_id || undefined)
    await loadCentrosDistribucion(empresaId)
    for (const concepto of datos.conceptos || []) addConceptoRow(concepto)
    syncFlujoSolicitud()
    dialog.showModal()
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const id = document.getElementById('solicitud-id').value
    const conceptos = [...document.querySelectorAll('#solicitud-conceptos .accion-fila')].map(
      (row) => {
        const tipo = row.querySelector('[data-con-tipo]').value
        const refId = window.comboCatalogo.idDe(row.querySelector('[data-con-ref-input]'))
        const unidad = row.querySelector('[data-con-unidad]').value
        const precio = row.querySelector('[data-con-precio]').value
        return {
          descripcion: row.querySelector('[data-con-descripcion]').value,
          tipo_concepto: tipo,
          producto_id: tipo === 'producto' ? refId : null,
          servicio_id: tipo === 'servicio' ? refId : null,
          cantidad: Number(row.querySelector('[data-con-cantidad]').value),
          unidad_medida_id: unidad ? Number(unidad) : null,
          precio_estimado: precio === '' ? null : Number(precio),
          impuestos: [],
          distribuciones: getRepartoDeCard(row.closest('.concepto-card'))
        }
      }
    )
    if (conceptos.some((c) => !c.producto_id && !c.servicio_id)) {
      toast('Selecciona un producto o servicio de la lista en cada renglón', false)
      return
    }
    const esDirecta = document.getElementById('solicitud-flujo').value === 'directa'
    const proveedorInput = document.getElementById('solicitud-proveedor')
    const proveedorValor = window.comboCatalogo.idDe(proveedorInput)
    if (esDirecta && proveedorInput.value.trim() && !proveedorValor) {
      toast('Selecciona un proveedor de la lista', false)
      return
    }
    const payload = {
      empresa_id: Number(document.getElementById('solicitud-empresa').value),
      temporada_id: Number(document.getElementById('solicitud-temporada').value),
      centro_costo_id: conceptos[0]?.distribuciones?.[0]?.centro_costo_id ?? null,
      requiere_cotizacion: !esDirecta,
      tipo: document.getElementById('solicitud-tipo').value,
      fecha_solicitud: document.getElementById('solicitud-fecha').value,
      fecha_requerida: document.getElementById('solicitud-requerida').value || null,
      descripcion: document.getElementById('solicitud-descripcion').value,
      conceptos
    }
    // Omitir vacíos: null en PATCH limpia en backend; undefined conserva lo guardado.
    if (esDirecta && proveedorValor) payload.proveedor_id = Number(proveedorValor)

    // Validar distribución por concepto
    const repartoValidacion = validateRepartoConceptos()
    if (!repartoValidacion.ok) {
      toast(repartoValidacion.message, false)
      return
    }

    // Validar que centro_costo_id esté presente
    if (!payload.centro_costo_id) {
      toast('Agrega al menos un centro de costo en la distribución', false)
      return
    }

    try {
      if (id) {
        await readJson(
          await window.apiFetch(`/api/solicitudes/${id}`, { method: 'PATCH', body: payload })
        )
        toast('Solicitud actualizada')
      } else {
        await readJson(await window.apiFetch('/api/solicitudes', { method: 'POST', body: payload }))
        toast('Solicitud creada')
      }
      dialog.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  const openDetalle = async (id) => {
    const sol = await readJson(await window.apiFetch(`/api/solicitudes/${id}`))
    state.detalleId = sol.data.id
    document.getElementById('detalle-folio').textContent =
      `${sol.data.folio} — ${ESTADOS[sol.data.estado] || sol.data.estado}`
    document.getElementById('detalle-info').innerHTML = `
      <p><strong>Solicitante:</strong> ${escapeHtml(sol.data.solicitante ? sol.data.solicitante.nombre_completo : '')}</p>
      <p><strong>Empresa:</strong> ${escapeHtml(sol.data.empresa ? sol.data.empresa.nombre : '')}</p>
      <p><strong>Tipo:</strong> ${escapeHtml(sol.data.tipo)}</p>
      <p><strong>Flujo:</strong> ${sol.data.requiere_cotizacion === false ? 'Directa sin cotización' : 'Con cotización'}</p>
      ${sol.data.proveedor ? `<p><strong>Proveedor:</strong> ${escapeHtml(sol.data.proveedor.razon_social || '')}</p>` : ''}
      <p><strong>Temporada:</strong> ${escapeHtml(sol.data.temporada ? sol.data.temporada.temporada : '—')}</p>
      ${sol.data.metodoPago ? `<p><strong>Método de pago:</strong> ${escapeHtml(sol.data.metodoPago.nombre || '')}</p>` : ''}
      ${sol.data.condicionPago ? `<p><strong>Condición de pago:</strong> ${escapeHtml(sol.data.condicionPago.nombre || '')}</p>` : ''}
      <p><strong>Fecha:</strong> ${escapeHtml(sol.data.fecha_solicitud)}</p>
      <p><strong>Fecha requerida:</strong> ${escapeHtml(sol.data.fecha_requerida || '—')}</p>
      <p class="full"><strong>Descripción:</strong> ${escapeHtml(sol.data.descripcion)}</p>
      ${sol.data.motivo_rechazo ? `<p class="full"><strong>Motivo de rechazo:</strong> ${escapeHtml(sol.data.motivo_rechazo)}</p>` : ''}`

    document.querySelector('#detalle-conceptos tbody').innerHTML = (sol.data.conceptos || [])
      .map(
        (c) => `
      <tr>
        <td>${escapeHtml(c.descripcion)}</td>
        <td>${c.cantidad}</td>
        <td>${escapeHtml(c.unidadMedida ? c.unidadMedida.nombre : '—')}</td>
        <td>${c.precio_estimado ?? '—'}</td>
      </tr>`
      )
      .join('')

    document.getElementById('detalle-historial').innerHTML = (sol.data.historial || [])
      .map(
        (h) =>
          `<li>${escapeHtml(h.fecha ? new Date(h.fecha).toLocaleString() : '')} — ${escapeHtml(h.estado_anterior || 'inicio')} → <strong>${escapeHtml(h.estado_nuevo)}</strong>${h.comentario ? ` (${escapeHtml(h.comentario)})` : ''}</li>`
      )
      .join('')

    const decidible = sol.data.estado === 'pendiente_revision'
    const aprobarBtn = document.getElementById('detalle-aprobar')
    if (aprobarBtn) aprobarBtn.style.display = decidible ? '' : 'none'
    const rechazarBtn = document.getElementById('detalle-rechazar')
    if (rechazarBtn) rechazarBtn.style.display = decidible ? '' : 'none'
    if (decidible && canManage) {
      await renderReparto(sol.data)
    } else {
      renderRepartoLectura(sol.data)
    }
    if (!detalle.open) detalle.showModal()
  }

  const repartoCentros = []

  const repartoRow = (centros, dist = {}) => `
    <div class="reparto-fila">
      <select data-rep-centro>
        ${centros
          .map(
            (c) =>
              `<option value="${c.id}"${String(dist.centro_costo_id) === String(c.id) ? ' selected' : ''}>${escapeHtml(c.clave)} — ${escapeHtml(c.nombre)}</option>`
          )
          .join('')}
      </select>
      <input type="number" data-rep-pct min="0.01" max="100" step="0.01" placeholder="%" value="${dist.porcentaje ?? ''}" required>
      <button type="button" data-rep-quitar>Quitar</button>
    </div>`

  const syncRepartoConceptoSelects = (conceptoEl) => {
    const selects = [...conceptoEl.querySelectorAll('[data-rep-centro]')]
    const seleccionados = new Set(
      selects.map((select) => select.value).filter((valor) => valor !== '')
    )
    selects.forEach((select) => {
      const valorActual = select.value
      ;[...select.options].forEach((opt) => {
        if (opt.value === '') return
        opt.disabled = opt.value !== valorActual && seleccionados.has(opt.value)
      })
    })
  }

  const updateRepartoConceptoTotal = (conceptoEl) => {
    const filas = [...conceptoEl.querySelectorAll('.reparto-fila')]
    const destino = conceptoEl.querySelector('.reparto-total-line')
    if (!destino) return
    if (!filas.length) {
      destino.textContent = 'Sin centros de costo'
      destino.className = 'reparto-total-line error'
      return
    }
    const total = filas.reduce(
      (suma, fila) => suma + Number(fila.querySelector('[data-rep-pct]').value || 0),
      0
    )
    if (Math.abs(total - 100) <= 0.001) {
      destino.textContent = `Total: ${total.toFixed(2)}% — completo`
      destino.className = 'reparto-total-line ok'
    } else if (total < 100) {
      destino.textContent = `Total: ${total.toFixed(2)}% — faltan ${(100 - total).toFixed(2)}%`
      destino.className = 'reparto-total-line error'
    } else {
      destino.textContent = `Total: ${total.toFixed(2)}% — excede ${(total - 100).toFixed(2)}%`
      destino.className = 'reparto-total-line error'
    }
  }

  // Solo lectura (aprobada/decidida o sin permiso de gestión): la distribución
  // se sigue viendo por renglón, sin controles de edición.
  const renderRepartoLectura = (sol) => {
    const seccion = document.getElementById('detalle-reparto-seccion')
    const cont = document.getElementById('detalle-reparto')
    if (!seccion || !cont) return
    seccion.style.display = ''
    const aplicarBtn = document.getElementById('detalle-aplicar-todos')
    const guardarBtn = document.getElementById('detalle-guardar-reparto')
    if (aplicarBtn) aplicarBtn.style.display = 'none'
    if (guardarBtn) guardarBtn.style.display = 'none'
    cont.innerHTML =
      (sol.conceptos || [])
        .map((c) => {
          const dists = (c.distribuciones || []).length
            ? c.distribuciones
                .map(
                  (d) =>
                    `${escapeHtml(d.centroCosto ? d.centroCosto.clave : d.centro_costo_id)} ${Number(d.porcentaje)}%`
                )
                .join(' · ')
            : escapeHtml(sol.centroCosto ? sol.centroCosto.clave : '—')
          return `<div class="reparto-concepto"><p><strong>${escapeHtml(c.descripcion)}</strong></p><p>${dists}</p></div>`
        })
        .join('') || '<p>Sin distribución</p>'
  }

  const renderReparto = async (sol) => {
    const seccion = document.getElementById('detalle-reparto-seccion')
    const cont = document.getElementById('detalle-reparto')
    const opciones = await readJson(
      await window.apiFetch(`/api/centros-costos/opciones?empresa_id=${sol.empresa.id}`)
    )
    repartoCentros.splice(0, repartoCentros.length, ...opciones.data)
    seccion.style.display = ''
    const aplicarBtn = document.getElementById('detalle-aplicar-todos')
    const guardarBtn = document.getElementById('detalle-guardar-reparto')
    if (aplicarBtn) aplicarBtn.style.display = ''
    if (guardarBtn) guardarBtn.style.display = ''
    cont.innerHTML = (sol.conceptos || [])
      .map((c) => {
        const dists = c.distribuciones || []
        return `
      <div class="reparto-concepto" data-concepto="${c.id}">
        <p><strong>${escapeHtml(c.descripcion)}</strong></p>
        <div class="reparto-filas">
          ${dists.map((d) => repartoRow(repartoCentros, d)).join('')}
        </div>
        <p class="reparto-total-line"></p>
        <button type="button" data-rep-agregar>+ Agregar centro</button>
      </div>`
      })
      .join('')
    cont.querySelectorAll('.reparto-concepto').forEach((conceptoEl) => {
      syncRepartoConceptoSelects(conceptoEl)
      updateRepartoConceptoTotal(conceptoEl)
    })
  }

  document.getElementById('detalle-reparto').addEventListener('click', (event) => {
    const concepto = event.target.closest('.reparto-concepto')
    if (!concepto) return
    if (event.target.matches('[data-rep-agregar]')) {
      concepto
        .querySelector('.reparto-filas')
        .insertAdjacentHTML('beforeend', repartoRow(repartoCentros))
      syncRepartoConceptoSelects(concepto)
      updateRepartoConceptoTotal(concepto)
    }
    if (event.target.matches('[data-rep-quitar]')) {
      event.target.closest('.reparto-fila')?.remove()
      syncRepartoConceptoSelects(concepto)
      updateRepartoConceptoTotal(concepto)
    }
  })

  document.getElementById('detalle-reparto').addEventListener('change', (event) => {
    if (event.target.matches('[data-rep-centro]')) {
      syncRepartoConceptoSelects(event.target.closest('.reparto-concepto'))
    }
  })

  document.getElementById('detalle-reparto').addEventListener('input', (event) => {
    if (event.target.matches('[data-rep-pct]')) {
      updateRepartoConceptoTotal(event.target.closest('.reparto-concepto'))
    }
  })

  document.getElementById('detalle-aplicar-todos').addEventListener('click', () => {
    const conceptos = [...document.querySelectorAll('#detalle-reparto .reparto-concepto')]
    if (conceptos.length < 2) {
      toast('Solo hay un renglón, no hay que replicar')
      return
    }
    // Estado VIVO del primer renglón: clonar innerHTML pierde select/input (.value)
    const filasOrigen = [...conceptos[0].querySelectorAll('.reparto-fila')].map((fila) => ({
      centro_costo_id: Number(fila.querySelector('[data-rep-centro]').value),
      porcentaje: Number(fila.querySelector('[data-rep-pct]').value)
    }))
    if (
      !filasOrigen.length ||
      filasOrigen.some((fila) => !fila.centro_costo_id || !fila.porcentaje)
    ) {
      toast('Define primero el reparto completo del primer renglón', false)
      return
    }
    const sumaOrigen = filasOrigen.reduce((suma, fila) => suma + fila.porcentaje, 0)
    if (Math.abs(sumaOrigen - 100) > 0.001) {
      toast('El reparto del primer renglón debe sumar 100% antes de replicar', false)
      return
    }
    for (let i = 1; i < conceptos.length; i++) {
      conceptos[i].querySelector('.reparto-filas').innerHTML = filasOrigen
        .map((dist) => repartoRow(repartoCentros, dist))
        .join('')
      syncRepartoConceptoSelects(conceptos[i])
      updateRepartoConceptoTotal(conceptos[i])
    }
    toast('Replicado a todos los renglones — revisa y guarda')
  })

  document.getElementById('detalle-guardar-reparto').addEventListener('click', async () => {
    const distribuciones = []
    const sumas = new Map()
    for (const concepto of document.querySelectorAll('#detalle-reparto .reparto-concepto')) {
      const conceptoId = Number(concepto.dataset.concepto)
      const centrosVistos = new Set()
      for (const fila of concepto.querySelectorAll('.reparto-fila')) {
        const porcentaje = Number(fila.querySelector('[data-rep-pct]').value)
        const centroId = Number(fila.querySelector('[data-rep-centro]').value)
        if (!centroId) {
          toast('Selecciona un centro de costo en todos los renglones', false)
          return
        }
        if (!(porcentaje > 0)) {
          toast('Los porcentajes deben ser mayores a 0', false)
          return
        }
        if (centrosVistos.has(centroId)) {
          const texto =
            fila.querySelector('[data-rep-centro]').selectedOptions[0]?.textContent || ''
          toast(`Centro repetido en el mismo concepto: ${texto}`, false)
          return
        }
        centrosVistos.add(centroId)
        distribuciones.push({
          concepto_solicitud_id: conceptoId,
          centro_costo_id: centroId,
          porcentaje
        })
        sumas.set(conceptoId, (sumas.get(conceptoId) || 0) + porcentaje)
      }
    }
    for (const suma of sumas.values()) {
      if (Math.abs(suma - 100) > 0.001) {
        toast('Cada renglón debe repartir exactamente 100%', false)
        return
      }
    }
    if (!distribuciones.length) {
      toast('Agrega al menos un centro por renglón', false)
      return
    }
    try {
      await readJson(
        await window.apiFetch(`/api/solicitudes/${state.detalleId}/distribuciones`, {
          method: 'PUT',
          body: { distribuciones }
        })
      )
      toast('Reparto guardado')
      if (detalle.open) detalle.close()
      await openDetalle(state.detalleId)
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('detalle-cerrar').addEventListener('click', () => detalle.close())
  document.getElementById('detalle-cerrar-x').addEventListener('click', () => detalle.close())

  const aprobarBtnDetalle = document.getElementById('detalle-aprobar')
  if (aprobarBtnDetalle) {
    aprobarBtnDetalle.addEventListener('click', async () => {
      if (!confirm('¿Aprobar esta solicitud?')) return
      try {
        await readJson(
          await window.apiFetch(`/api/solicitudes/${state.detalleId}/aprobar`, { method: 'POST' })
        )
        toast('Solicitud aprobada')
        detalle.close()
        await load()
      } catch (error) {
        toast(error.message, false)
      }
    })
  }

  const rechazarBtnDetalle = document.getElementById('detalle-rechazar')
  if (rechazarBtnDetalle) {
    rechazarBtnDetalle.addEventListener('click', async () => {
      const motivo = prompt('Motivo del rechazo:')
      if (!motivo || !motivo.trim()) return
      try {
        await readJson(
          await window.apiFetch(`/api/solicitudes/${state.detalleId}/rechazar`, {
            method: 'POST',
            body: { motivo_rechazo: motivo.trim() }
          })
        )
        toast('Solicitud rechazada')
        detalle.close()
        await load()
      } catch (error) {
        toast(error.message, false)
      }
    })
  }

  const nuevaBtn = document.getElementById('solicitudes-nueva')
  if (nuevaBtn) {
    nuevaBtn.addEventListener('click', () => {
      openCreate().catch((error) => toast(error.message, false))
    })
  }
  document.getElementById('solicitud-cancelar').addEventListener('click', () => dialog.close())
  document
    .getElementById('solicitud-cancelar-footer')
    .addEventListener('click', () => dialog.close())
  document
    .getElementById('solicitud-add-concepto')
    .addEventListener('click', () => addConceptoRow())

  document.getElementById('solicitud-empresa').addEventListener('change', async (event) => {
    const previa = empresaPreviaId
    const snapshotCentros = centrosDisponibles
    const snapshotReparto = [...document.querySelectorAll('.concepto-card')].map((card) =>
      getRepartoDeCard(card)
    )
    const snapshotRefs = [...document.querySelectorAll('#solicitud-conceptos .accion-fila')].map(
      (row) => {
        const input = row.querySelector('[data-con-ref-input]')
        const list = row.querySelector('datalist[data-con-ref-list]')
        return input
          ? {
              value: input.value,
              html: list?.innerHTML || '',
              comboId: input.dataset.comboId || '',
              comboItem: input._comboItem || null,
              comboItems: input._comboItems || []
            }
          : null
      }
    )
    try {
      const confirmado = await loadCentrosDistribucion(event.target.value)
      if (confirmado === false) {
        event.target.value = previa
        return
      }
      await refreshConceptoRefs()
      empresaPreviaId = event.target.value
    } catch (error) {
      event.target.value = previa
      centrosDisponibles = snapshotCentros
      document.querySelectorAll('.concepto-card').forEach((card, i) => {
        const box = card.querySelector('[data-con-reparto] .reparto-rows')
        if (!box) return
        box.innerHTML = ''
        for (const dist of snapshotReparto[i] || []) addRepartoRowTo(box, dist)
      })
      document.querySelectorAll('#solicitud-conceptos .accion-fila').forEach((row, i) => {
        const snap = snapshotRefs[i]
        if (!snap) return
        const input = row.querySelector('[data-con-ref-input]')
        const list = row.querySelector('datalist[data-con-ref-list]')
        if (input) {
          input.value = snap.value
          input.dataset.comboId = snap.comboId
          input._comboItem = snap.comboItem
          input._comboItems = snap.comboItems
        }
        if (list) list.innerHTML = snap.html
      })
      toast(error.message, false)
    }
  })

  document.getElementById('solicitud-tipo').addEventListener('change', () => {
    updateConceptoTipos()
  })

  document.getElementById('solicitud-conceptos').addEventListener('click', (event) => {
    if (event.target.matches('[data-con-quitar]')) {
      event.target.closest('.concepto-card')?.remove()
      return
    }
    const addImpBtn = event.target.closest('[data-con-add-impuesto]')
    if (addImpBtn) {
      addImpBtn
        .closest('[data-con-impuestos]')
        ?.querySelector('[data-simp-rows]')
        ?.insertAdjacentHTML(
          'beforeend',
          impuestoRowSolicitud({
            codigo_impuesto: 'IVA16',
            tipo_impuesto: 'traslado',
            tipo_factor: 'tasa',
            tasa_cuota: 16
          })
        )
      return
    }
    if (event.target.matches('[data-simp-quitar]')) {
      event.target.closest('.concepto-impuesto-fila')?.remove()
      return
    }
    const addCentroBtn = event.target.closest('[data-con-add-centro]')
    if (addCentroBtn) {
      const box = addCentroBtn.closest('[data-con-reparto]')?.querySelector('.reparto-rows')
      if (box) addRepartoRowTo(box, {})
      return
    }
    if (event.target.matches('[data-rep-quitar]')) {
      const fila = event.target.closest('.reparto-fila')
      const box = fila?.parentElement
      fila?.remove()
      if (box) {
        updateCardRepartoSelects(box)
        updateCardRepartoTotal(box)
      }
    }
  })

  document.getElementById('solicitud-flujo')?.addEventListener('change', syncFlujoSolicitud)
  document.getElementById('solicitud-moneda')?.addEventListener('change', syncTipoCambioSolicitud)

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
      if (!confirm('¿Eliminar esta solicitud? Solo pendientes de revisión.')) return
      window
        .apiFetch(`/api/solicitudes/${eliminar.dataset.eliminar}`, { method: 'DELETE' })
        .then(readJson)
        .then(() => {
          toast('Solicitud eliminada')
          return load()
        })
        .catch((error) => toast(error.message, false))
    }
  })

  let searchTimer
  document.getElementById('solicitudes-search').addEventListener('input', (event) => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      state.search = event.target.value.trim()
      state.page = 1
      load().catch((error) => toast(error.message, false))
    }, 300)
  })
  document.getElementById('solicitudes-estado').addEventListener('change', (event) => {
    state.estado = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('solicitudes-prev').addEventListener('click', () => {
    if (state.page > 1) state.page -= 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('solicitudes-next').addEventListener('click', () => {
    if (state.page * state.limit < state.total) {
      state.page += 1
      load().catch((error) => toast(error.message, false))
    }
  })

  load().catch((error) => toast(error.message, false))
})()
