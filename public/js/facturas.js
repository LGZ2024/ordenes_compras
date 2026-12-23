;(function () {
  // data-can-gestionar
  // data-can-aprobar
  // opciones-ordenes
  // /enviar /aprobar /rechazar /cancelar
  // prompt(
  const state = {
    page: 1,
    limit: 10,
    total: 0,
    estado: '',
    empresaId: '',
    search: '',
    opciones: [],
    regimenes: [],
    opcion: null,
    detalle: null
  }
  const tbody = document.querySelector('#facturas-table tbody')
  document.getElementById('facturas-size')?.addEventListener('change', (event) => {
    state.limit = Number(event.target.value)
    state.page = 1
    load()
  })
  const dialog = document.getElementById('factura-dialog')
  const form = document.getElementById('factura-form')
  const facturasViewEl = document.querySelector('[data-view="facturas-view"]')
  const canManage = facturasViewEl?.dataset.canGestionar === 'true'
  const canApprove = facturasViewEl?.dataset.canAprobar === 'true'
  const currentUserId = Number(facturasViewEl?.dataset.userId) || null
  const ESTADOS = {
    borrador: 'Borrador',
    pendiente_revision: 'Pendiente revisión',
    aprobada: 'Aprobada',
    rechazada: 'Rechazada',
    cancelada: 'Cancelada'
  }
  const ESTADO_TONOS = {
    borrador: 'gris',
    pendiente_revision: 'ambar',
    aprobada: 'verde',
    rechazada: 'rojo',
    cancelada: 'rojo'
  }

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
  const toast = (text, ok = true) => {
    if (typeof Toastify !== 'function') return
    Toastify({ text, duration: 2500, backgroundColor: ok ? '#28a745' : '#dc3545' }).showToast()
  }
  const readJson = async (res) => {
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.message || data.error || 'Error de solicitud')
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

  const fillRegimenSelect = (select) => {
    const actual = select.value
    select.innerHTML =
      '<option value="">Sin régimen</option>' +
      state.regimenes
        .map((r) => `<option value="${r.id}">${escapeHtml(`${r.codigo} — ${r.nombre}`)}</option>`)
        .join('')
    if ([...select.options].some((o) => o.value === actual)) select.value = actual
  }
  const regimenesListos = (async () => {
    try {
      const ops = await readJson(await window.apiFetch('/api/regimenes-fiscales/opciones'))
      state.regimenes = ops.data || []
      fillRegimenSelect(document.getElementById('factura-regimen-emisor'))
      fillRegimenSelect(document.getElementById('factura-regimen-receptor'))
    } catch {}
  })()

  const ensureRegimenSeleccionado = (selectId, regimenObj) => {
    const select = document.getElementById(selectId)
    if (!select) return
    const regimenId = regimenObj?.id ?? null
    if (regimenId != null && ![...select.options].some((o) => o.value === String(regimenId))) {
      const opt = document.createElement('option')
      opt.value = String(regimenId)
      opt.textContent = `${regimenObj.codigo} — ${regimenObj.nombre} (inactivo)`
      select.appendChild(opt)
    }
    select.value = regimenId != null ? String(regimenId) : ''
  }

  const aplicarRegimenesDesdeOrden = (opcion) => {
    ensureRegimenSeleccionado(
      'factura-regimen-emisor',
      opcion?.proveedor?.regimenFiscal ||
        (opcion?.proveedor?.regimen_fiscal_id ? { id: opcion.proveedor.regimen_fiscal_id } : null)
    )
    ensureRegimenSeleccionado(
      'factura-regimen-receptor',
      opcion?.solicitud?.empresa?.regimenFiscal ||
        (opcion?.solicitud?.empresa?.regimen_fiscal_id
          ? { id: opcion.solicitud.empresa.regimen_fiscal_id }
          : null)
    )
  }

  const setEditable = (editable) => {
    const ids = [
      'factura-serie',
      'factura-folio',
      'factura-uuid',
      'factura-fecha-emision',
      'factura-fecha-vencimiento',
      'factura-emision-tipo'
      // Régimen emisor/receptor: snapshot de proveedor/empresa vía la orden.
      // Siempre deshabilitados (HTML): se muestran, no se editan en la factura.
    ]
    ids.forEach((id) => {
      document.getElementById(id).disabled = !editable
    })
    document.getElementById('factura-orden').disabled = true
    document
      .querySelectorAll('#factura-conceptos [data-cantidad], #factura-conceptos [data-precio]')
      .forEach((input) => {
        input.disabled = !editable
      })
  }

  const load = async () => {
    await decimalesListos
    const params = new URLSearchParams({ page: state.page, limit: state.limit })
    if (state.estado) params.set('estado', state.estado)
    if (state.empresaId) params.set('empresa_id', state.empresaId)
    if (state.search) params.set('search', state.search)
    const response = await readJson(await window.apiFetch(`/api/facturas?${params}`))
    const data = response
    const rows = Array.isArray(data.data) ? data.data : []
    state.total = data.total

    const maxPage = Math.max(1, Math.ceil(state.total / state.limit))
    if (state.page > maxPage) {
      state.page = maxPage
      return load()
    }
    window.paginacion.actualizar({
      infoId: 'facturas-page',
      prevId: 'facturas-prev',
      nextId: 'facturas-next',
      page: response.page || state.page,
      total: response.total,
      limit: state.limit
    })
    tbody.innerHTML = rows
      .map(
        (f) => `
      <tr>
        <td><code>${escapeHtml(`${f.serie || ''}-${f.folio || ''}`)}</code></td>
        <td>${escapeHtml(f.proveedor?.razon_social || '—')}</td>
        <td>${escapeHtml(f.empresa?.nombre || '—')}</td>
        <td>${escapeHtml(f.ordenCompra?.folio || '—')}</td>
        <td>${money(f.total, f.moneda, f.decimales_moneda)}</td>
        <td>${money(f.aplicado, f.moneda, f.decimales_moneda)}</td>
        <td>${money(f.saldo, f.moneda, f.decimales_moneda)}</td>
        <td>${window.estadoPill(ESTADOS[f.estado] || f.estado, ESTADO_TONOS[f.estado])}</td>
        <td><button type="button" data-ver="${escapeHtml(f.id)}">Ver</button>${canManage && f.estado === 'aprobada' && Number(f.saldo) > 0 ? ` <button type="button" data-pagar="${escapeHtml(f.id)}">Pagar</button>` : ''}</td>
      </tr>`
      )
      .join('')
    document
      .querySelector('.empty-state')
      .setAttribute('aria-hidden', rows.length ? 'true' : 'false')
  }

  let impuestosPorConcepto = new Map()
  const round4 = (v) => Math.round((Number(v || 0) + Number.EPSILON) * 10000) / 10000

  // Espejo de facturas.calc.js (servidor): base, traslado, retencion y total de linea
  const calcularLineaCliente = (cantidad, precio, impuestos = []) => {
    const base = round4(cantidad * precio)
    let traslado = 0
    let retencion = 0
    for (const imp of impuestos) {
      const exento = imp.exento === true || String(imp.tipo_factor || '').toLowerCase() === 'exento'
      const tasa = Number(imp.tasa_o_cuota ?? imp.tasa_cuota ?? 0) || 0
      const importe = exento
        ? 0
        : String(imp.tipo_factor || '').toLowerCase() === 'cuota'
          ? round4(cantidad * tasa)
          : round4((base * tasa) / 100)
      const naturaleza = imp.naturaleza ?? imp.tipo_impuesto
      if (naturaleza === 'retencion') retencion = round4(retencion + importe)
      else traslado = round4(traslado + importe)
    }
    return { base, traslado, retencion, totalLinea: round4(base + traslado - retencion) }
  }

  // Los impuestos de la orden se muestran como resumen de solo lectura:
  // en la factura no se capturan ni se modifican (mandan los de la orden).
  const chipImpuestoTxt = (imp) => {
    const codigo = imp.codigo_impuesto || imp.tipo_impuesto || 'IVA'
    const exento = imp.exento === true || imp.tipo_factor === 'exento'
    if (exento) return `${codigo}: exento`
    const tasa = imp.tasa_cuota ?? imp.tasa_o_cuota ?? ''
    const factorTxt =
      imp.tipo_factor === 'cuota' ? 'Cuota' : imp.tipo_factor === 'tasa' ? 'Tasa' : ''
    const naturalezaTxt =
      imp.naturaleza === 'retencion' || imp.tipo_impuesto === 'retencion' ? 'Retención' : 'Traslado'
    return `${codigo}: ${naturalezaTxt}${factorTxt ? ` · ${factorTxt}` : ''} ${tasa}${imp.tipo_factor === 'cuota' ? '' : '%'}`
  }

  const recalcularTotales = () => {
    const monedaForm = state.opcion?.moneda || state.detalle?.moneda || 'MXN'
    const decForm = state.opcion?.decimales_moneda ?? state.detalle?.decimales_moneda
    let subtotal = 0
    let iva = 0
    let retenciones = 0
    const porCentro = new Map()
    const filasReparto = []
    document.querySelectorAll('#factura-conceptos .accion-fila').forEach((fila) => {
      const cantidad = Number(fila.querySelector('[data-cantidad]').value) || 0
      const precio = Number(fila.querySelector('[data-precio]').value) || 0
      const calc = calcularLineaCliente(
        cantidad,
        precio,
        impuestosPorConcepto.get(Number(fila.dataset.concepto)) || []
      )
      fila.querySelector('[data-linea-importe]').textContent = money(calc.base, monedaForm, decForm)
      fila.querySelector('[data-linea-iva]').textContent = money(calc.traslado, monedaForm, decForm)
      fila.querySelector('[data-linea-total]').textContent = money(
        calc.totalLinea,
        monedaForm,
        decForm
      )
      const opcionConcepto = (state.opcion?.conceptos || []).find(
        (x) => Number(x.id) === Number(fila.dataset.concepto)
      )
      const descripcion = fila.querySelector('input[type="text"]')?.value || ''
      for (const d of opcionConcepto?.distribuciones || []) {
        const monto = round4((calc.totalLinea * Number(d.porcentaje || 0)) / 100)
        filasReparto.push({ descripcion, ...d, monto })
        const previo = porCentro.get(d.centro_costo_id) || { clave: d.clave || '', monto: 0 }
        previo.monto = round4(previo.monto + monto)
        porCentro.set(d.centro_costo_id, previo)
      }
      subtotal = round4(subtotal + calc.base)
      iva = round4(iva + calc.traslado)
      retenciones = round4(retenciones + calc.retencion)
    })
    const repartoTabla = document.getElementById('factura-reparto-tabla')
    if (repartoTabla) {
      repartoTabla.innerHTML = filasReparto.length
        ? `<table class="data-table"><thead><tr><th>Concepto</th><th>Centro de costo</th><th>%</th><th>Monto</th></tr></thead><tbody>${filasReparto
            .map(
              (r) =>
                `<tr><td>${escapeHtml(r.descripcion)}</td><td>${escapeHtml(r.clave || '')} — ${escapeHtml(r.nombre || '')}</td><td>${r.porcentaje}%</td><td>${money(r.monto, monedaForm, decForm)}</td></tr>`
            )
            .join('')}</tbody></table>`
        : '<p class="adjuntos-ayuda">Sin reparto por centro de costo</p>'
    }
    const repartoTotal = document.getElementById('factura-reparto-total')
    if (repartoTotal) {
      repartoTotal.innerHTML = porCentro.size
        ? `Reparto por centro de costo: ${[...porCentro.values()]
            .map((c) => `${escapeHtml(c.clave)} ${money(c.monto, monedaForm, decForm)}`)
            .join(' · ')}`
        : ''
    }
    document.getElementById('factura-subtotal').textContent = money(subtotal, monedaForm, decForm)
    document.getElementById('factura-iva').textContent = money(iva, monedaForm, decForm)
    document.getElementById('factura-retenciones').textContent = money(
      retenciones,
      monedaForm,
      decForm
    )
    document.getElementById('factura-retenciones-wrap').style.display =
      retenciones > 0 ? '' : 'none'
    document.getElementById('factura-total-neto').textContent = money(
      round4(subtotal + iva - retenciones),
      monedaForm,
      decForm
    )
  }

  const renderLineas = (opcion, existentes = []) => {
    const existentesPorConcepto = new Map(
      existentes.map((linea) => [Number(linea.concepto_orden_id || linea.id), linea])
    )
    impuestosPorConcepto = new Map()
    const cont = document.getElementById('factura-conceptos')
    cont.innerHTML = (opcion?.conceptos || [])
      .map((c) => {
        const existente = existentesPorConcepto.get(Number(c.id))
        const impuestosOrigen = existente?.impuestosDetalle?.length
          ? existente.impuestosDetalle
          : c.impuestosDetalle || []
        const impuestos = impuestosOrigen
        impuestosPorConcepto.set(Number(c.id), impuestos)
        const impuestoTxt = impuestos
          .map((i) => {
            if (i.tipo_factor === 'Exento' || i.tipo_factor === 'exento' || i.exento) {
              return `${i.codigo_impuesto || i.tipo_impuesto}: exento`
            }
            return `${i.codigo_impuesto || i.tipo_impuesto}: ${i.tasa_cuota ?? i.tasa_o_cuota ?? ''}`
          })
          .join(', ')
        const pendiente =
          c.cantidad_pendiente != null ? Number(c.cantidad_pendiente) : Number(c.cantidad)
        const sinPendiente = pendiente <= 0
        const soloLectura = !existente || sinPendiente
        const recibido = c.cantidad_recibida != null ? Number(c.cantidad_recibida) : null
        const avisoExceso =
          existente && Number(existente.cantidad) > pendiente
            ? `La cantidad facturada (${existente.cantidad}) excede la recibida pendiente (${pendiente}). Ajusta la cantidad o registra la recepción faltante.`
            : ''
        const avisoRecibido =
          recibido != null && recibido < Number(c.cantidad || 0)
            ? `Se recibió menos de lo ordenado: ${recibido} de ${c.cantidad}.`
            : ''
        return `<div class="factura-linea" ${sinPendiente ? 'data-sin-pendiente="1"' : ''} ${soloLectura ? 'data-solo-lectura="1"' : ''} ${existente ? 'data-detalle="1"' : ''}>
          <div class="accion-fila" data-factura-linea data-concepto="${c.id}" data-max="${c.cantidad}">
            <input type="text" value="${escapeHtml(c.descripcion)}" disabled>
            <input type="number" data-cantidad min="0" step="${c.permite_decimales === false ? '1' : '0.01'}" max="${pendiente}" value="${existente ? existente.cantidad : pendiente}" ${soloLectura ? 'disabled' : ''}>
            <input type="number" data-precio min="0.0001" step="0.0001" value="${existente ? existente.precio_unitario : c.precio_unitario || 0}" ${soloLectura ? 'disabled' : ''}>
            <span data-linea-importe>—</span>
            <span data-linea-iva title="${escapeHtml(impuestoTxt || 'Sin impuesto')}">—</span>
            <span data-linea-total>—</span>
          </div>
              <div class="factura-impuestos-resumen" aria-label="Impuestos de la orden">
                ${
                  impuestos.length
                    ? impuestos
                        .map(
                          (imp) =>
                            `<span class="factura-impuesto-chip">${escapeHtml(chipImpuestoTxt(imp))}</span>`
                        )
                        .join('')
                    : '<span class="factura-impuesto-chip">Sin impuesto</span>'
                }
                <span class="factura-impuestos-nota">Impuestos definidos en la orden</span>
              </div>
          ${avisoExceso || avisoRecibido ? `<p class="factura-aviso-recibido">${escapeHtml(avisoExceso || avisoRecibido)}</p>` : ''}
        </div>`
      })
      .join('')
    recalcularTotales()
  }

  document.getElementById('factura-conceptos').addEventListener('input', (event) => {
    if (event.target.matches('[data-cantidad], [data-precio]')) recalcularTotales()
  })

  const collectLineas = () =>
    [...document.querySelectorAll('#factura-conceptos .accion-fila')]
      .map((fila) => ({
        concepto_orden_id: Number(fila.dataset.concepto),
        cantidad: Number(fila.querySelector('[data-cantidad]').value) || 0,
        precio_unitario: Number(fila.querySelector('[data-precio]').value) || 0,
        // Sin impuestos del payload: el backend deriva los de la orden
        impuestosDetalle: []
      }))
      .filter((fila) => fila.cantidad > 0)

  const openCreate = async () => {
    await regimenesListos
    form.reset()
    document.getElementById('factura-id').value = ''
    document.getElementById('factura-uuid').value = ''
    state.opcion = null
    state.detalle = null

    const response = await readJson(await window.apiFetch('/api/facturas/opciones-ordenes'))
    state.opciones = Array.isArray(response.data) ? response.data : []
    const select = document.getElementById('factura-orden')
    select.disabled = false
    select.innerHTML =
      '<option value="">Selecciona una orden...</option>' +
      state.opciones
        .map(
          (o) =>
            `<option value="${o.id}">${escapeHtml(o.folio)} — ${escapeHtml(o.proveedor?.razon_social || '')}</option>`
        )
        .join('')
    renderLineas(null)
    document.getElementById('factura-detalle').textContent = 'Nueva factura'
    document.getElementById('factura-documentos').innerHTML = ''
    // En alta se adjuntan archivos desde aquí; se suben al guardar la factura
    document.getElementById('factura-subir-wrap').style.display = ''
    document.getElementById('factura-subir').style.display = 'none'
    document.getElementById('factura-seleccionado').textContent = 'Sin archivos seleccionados'

    setEditable(true)
    document.getElementById('factura-orden').disabled = false
    // La zona de XML se activa hasta elegir la orden
    document.getElementById('factura-archivo').disabled = true
    document.getElementById('factura-subir-wrap').style.opacity = '0.6'
    document.getElementById('factura-guardar').hidden = false
    document.getElementById('factura-editar').hidden = true
    document.getElementById('factura-acciones').innerHTML = ''
    if (!state.opciones.length) {
      toast('No hay órdenes abiertas para facturar', false)
      return
    }
    dialog.showModal()
  }

  const renderDocumentos = (r) => {
    const cont = document.getElementById('factura-documentos')
    const puedeSubir =
      canManage && ['borrador', 'pendiente_revision', 'aprobada'].includes(r.estado)
    document.getElementById('factura-subir-wrap').style.display = puedeSubir ? '' : 'none'
    document.getElementById('factura-subir').style.display = puedeSubir ? '' : 'none'
    const archivoInput = document.getElementById('factura-archivo')
    if (archivoInput) archivoInput.disabled = !puedeSubir
    document.getElementById('factura-subir-wrap').style.opacity = puedeSubir ? '' : '0.6'
    const docs = r.documentos || []
    if (!docs.length) {
      cont.innerHTML =
        '<div class="adjunto-vacio"><i class="fa fa-paperclip" aria-hidden="true"></i> Sin documentos adjuntos</div>'
      return
    }
    const puedeQuitar = canManage && r.estado === 'borrador'
    cont.innerHTML = docs
      .map(
        (d) => `
      <div class="adjunto-item">
        <span class="adjunto-badge adjunto-badge-${d.tipo}">${escapeHtml(d.tipo.toUpperCase())}</span>
        <span class="adjunto-nombre" title="${escapeHtml(d.nombre_original)}">${escapeHtml(d.nombre_original)}</span>
        <span class="adjunto-fecha">${escapeHtml(d.created_at ? new Date(d.created_at).toLocaleDateString('es-MX') : '')}</span>
        <a class="adjunto-btn" href="/api/facturas/${r.id}/documentos/${d.id}/descargar?inline=1" target="_blank" rel="noopener">Ver</a>
        <a class="adjunto-btn" href="/api/facturas/${r.id}/documentos/${d.id}/descargar?inline=0" target="_blank" rel="noopener">Descargar</a>
        ${puedeQuitar ? `<button type="button" class="adjunto-btn adjunto-btn-danger" data-quitar-doc="${d.id}">Quitar</button>` : ''}
      </div>`
      )
      .join('')
  }

  const openEdit = async (id) => {
    await regimenesListos
    const response = await readJson(await window.apiFetch(`/api/facturas/${id}`))
    const r = response.data || response
    state.detalle = r

    document.getElementById('factura-id').value = r.id
    document.getElementById('factura-serie').value = r.serie || ''
    document.getElementById('factura-folio').value = r.folio || ''
    document.getElementById('factura-uuid').value = r.uuid_cfdi || ''
    document.getElementById('factura-fecha-emision').value = String(r.fecha_emision || '').slice(
      0,
      10
    )
    document.getElementById('factura-fecha-vencimiento').value = String(
      r.fecha_vencimiento || ''
    ).slice(0, 10)
    document.getElementById('factura-emision-tipo').value = r.emision_tipo || 'normal'
    ensureRegimenSeleccionado('factura-regimen-emisor', r.regimenFiscalEmisor)
    ensureRegimenSeleccionado('factura-regimen-receptor', r.regimenFiscalReceptor)
    document.getElementById('factura-moneda').value = r.moneda || ''
    document.getElementById('factura-tc').value =
      Number(r.tipo_cambio_mxn) > 0 ? Number(r.tipo_cambio_mxn).toFixed(4) : ''
    document.getElementById('factura-metodo').value = r.ordenCompra?.metodoPago?.nombre || ''
    document.getElementById('factura-condicion').value =
      (r.ordenCompra?.condicionPago?.nombre || '') +
      (r.ordenCompra?.condicionPago?.dias_credito != null
        ? ` · ${r.ordenCompra.condicionPago.dias_credito} días`
        : '')

    const select = document.getElementById('factura-orden')
    select.disabled = true
    select.innerHTML = r.ordenCompra
      ? `<option value="${r.ordenCompra.id}">${escapeHtml(r.ordenCompra.folio)}</option>`
      : '<option value="">Sin orden</option>'

    const existentes = (r.conceptos || []).map((c) => ({
      id: c.concepto_orden_id,
      concepto_orden_id: c.concepto_orden_id,
      cantidad: c.cantidad,
      precio_unitario: c.precio_unitario
    }))
    state.opcion = {
      id: r.ordenCompra?.id,
      metodo_claves_sat: r.ordenCompra?.metodoPago?.clavesSat?.map((c) => c.clave_sat) || [],
      metodo_pago_nombre: r.ordenCompra?.metodoPago?.nombre || '',
      conceptos: (r.conceptos || []).map((c) => ({
        id: c.concepto_orden_id,
        descripcion:
          c.conceptoOrden?.descripcion || c.descripcion || `Concepto ${c.concepto_orden_id}`,
        cantidad: c.conceptoOrden?.cantidad || c.cantidad,
        cantidad_pendiente: c.cantidad_pendiente,
        cantidad_recibida: c.cantidad_recibida,
        distribuciones: c.distribuciones || [],
        permite_decimales: c.conceptoOrden?.unidadMedida?.permite_decimales ?? true,
        precio_unitario: c.precio_unitario,
        impuestosDetalle: c.impuestosDetalle || []
      }))
    }
    renderLineas(state.opcion, existentes)

    const puedeEditar =
      canManage &&
      ['borrador', 'rechazada'].includes(r.estado) &&
      !r.ordenCompra?.facturacion_cerrada_en
    setEditable(false)
    document.getElementById('factura-editar').hidden = !puedeEditar
    document.getElementById('factura-guardar').hidden = true
    document.getElementById('factura-detalle').textContent =
      `Detalle: ${r.serie || ''}-${r.folio || ''} · ${ESTADOS[r.estado] || r.estado} · ${money(r.total, r.moneda, r.decimales_moneda)}` +
      (r.estado === 'aprobada'
        ? ` · Pagado ${money(r.aplicado, r.moneda, r.decimales_moneda)} · Saldo ${money(r.saldo, r.moneda, r.decimales_moneda)}`
        : '')

    const acciones = []
    // Sin botón Enviar: al subir la factura aparece directo Aprobar.
    // El creador de la factura también puede aprobarla/rechazarla.
    const puedeDecidir =
      canApprove ||
      (r.created_by != null && currentUserId != null && Number(r.created_by) === currentUserId)
    if (puedeDecidir && r.estado === 'pendiente_revision') {
      acciones.push(
        '<button type="button" class="btn-primario" data-factura-action="/aprobar">Aprobar</button>'
      )
      acciones.push(
        '<button type="button" class="btn-peligro-outline" data-factura-action="/rechazar">Rechazar</button>'
      )
    } else if (puedeDecidir && canManage && r.estado === 'borrador') {
      acciones.push(
        '<button type="button" class="btn-primario" data-factura-action="/aprobar">Aprobar</button>'
      )
    }
    if (canManage && ['borrador', 'pendiente_revision', 'rechazada'].includes(r.estado)) {
      acciones.push(
        '<button type="button" class="btn-peligro" data-factura-action="/cancelar">Cancelar</button>'
      )
    }
    document.getElementById('factura-acciones').innerHTML = acciones.join('')
    renderDocumentos(r)
    dialog.showModal()
  }

  const subirArchivoFactura = async (facturaId, file) => {
    const formData = new FormData()
    formData.append('archivo', file)
    return readJson(
      await window.apiFetch(`/api/facturas/${facturaId}/documentos`, {
        method: 'POST',
        body: formData
      })
    )
  }

  const saveFactura = async () => {
    const id = document.getElementById('factura-id').value
    const archivosAlta = id ? [] : [...(document.getElementById('factura-archivo')?.files || [])]
    const cabecera = {
      serie: document.getElementById('factura-serie').value,
      folio: document.getElementById('factura-folio').value,
      uuid_cfdi: document.getElementById('factura-uuid').value || null,
      fecha_emision: document.getElementById('factura-fecha-emision').value,
      fecha_vencimiento: document.getElementById('factura-fecha-vencimiento').value,
      regimen_fiscal_emisor_id: document.getElementById('factura-regimen-emisor').value
        ? Number(document.getElementById('factura-regimen-emisor').value)
        : null,
      regimen_fiscal_receptor_id: document.getElementById('factura-regimen-receptor').value
        ? Number(document.getElementById('factura-regimen-receptor').value)
        : null,
      emision_tipo: document.getElementById('factura-emision-tipo').value || 'normal'
    }
    const conceptos = collectLineas()
    if (!conceptos.length) {
      toast('Agrega al menos un renglón', false)
      return
    }
    try {
      const body = id
        ? { ...cabecera, conceptos }
        : {
            empresa_id: state.opcion?.solicitud?.empresa_id,
            proveedor_id: state.opcion?.proveedor?.id,
            orden_compra_id: state.opcion?.id,
            ...cabecera,
            conceptos
          }
      const response = await readJson(
        await window.apiFetch(`/api/facturas${id ? `/${id}` : ''}`, {
          method: id ? 'PATCH' : 'POST',
          body
        })
      )
      toast(response.message || (id ? 'Factura actualizada' : 'Factura creada'))
      await load()
      if (!id && archivosAlta.length) {
        const nuevaId = response.data?.id
        const fallidos = []
        for (const archivo of archivosAlta) {
          try {
            await subirArchivoFactura(nuevaId, archivo)
          } catch {
            fallidos.push(archivo.name)
          }
        }
        if (fallidos.length) {
          toast(`Factura creada, pero no se adjuntaron: ${fallidos.join(', ')}`, false)
          if (nuevaId) await openEdit(nuevaId)
          return
        }
      }
      if (id) {
        dialog.close()
        await openEdit(id)
      } else {
        // Recién creada (y con archivos ya arriba): directo al detalle para aprobar
        dialog.close()
        if (response.data?.id) await openEdit(response.data.id)
      }
    } catch (error) {
      toast(error.message || 'Error', false)
    }
  }

  const aplicarMonedaFactura = (opcion) => {
    document.getElementById('factura-moneda').value = opcion?.moneda || ''
    const tc = Number(opcion?.tipo_cambio_mxn)
    document.getElementById('factura-tc').value = tc > 0 ? tc.toFixed(4) : ''
    document.getElementById('factura-metodo').value = opcion?.metodo_pago_nombre || ''
    document.getElementById('factura-condicion').value =
      (opcion?.condicion_pago || '') +
      (opcion?.condicion_dias_credito != null ? ` · ${opcion.condicion_dias_credito} días` : '')
  }

  document.getElementById('factura-orden').addEventListener('change', (event) => {
    state.opcion = state.opciones.find((o) => String(o.id) === event.target.value) || null
    // Cambiar de orden limpia archivos y precarga de un XML anterior
    document.getElementById('factura-archivo').value = ''
    document.getElementById('factura-seleccionado').textContent = 'Sin archivos seleccionados'
    document.getElementById('factura-serie').value = ''
    document.getElementById('factura-folio').value = ''
    document.getElementById('factura-uuid').value = ''
    document.getElementById('factura-fecha-emision').value = ''
    renderLineas(state.opcion)
    aplicarMonedaFactura(state.opcion)
    // Régimen por defecto: emisor = proveedor, receptor = empresa (snapshot, no editable)
    aplicarRegimenesDesdeOrden(state.opcion)
    const archivoInput = document.getElementById('factura-archivo')
    archivoInput.disabled = !state.opcion
    document.getElementById('factura-subir-wrap').style.opacity = state.opcion ? '' : '0.6'
  })
  tbody.addEventListener('click', (event) => {
    const pagarBtn = event.target.closest('[data-pagar]')
    if (pagarBtn) {
      window.location.href = `/app/pagos?pagar_factura=${encodeURIComponent(pagarBtn.dataset.pagar)}`
      return
    }
    const button = event.target.closest('[data-ver]')
    if (button) {
      openEdit(button.dataset.ver).catch((error) => toast(error.message, false))
    }
  })
  // Al elegir/soltar el XML se precargan serie/folio/UUID si están vacíos
  const rellenarDesdeXml = async (file) => {
    if (!file || !/\.xml$/i.test(file.name)) return
    const ordenAlIniciar = document.getElementById('factura-orden').value
    try {
      const doc = new DOMParser().parseFromString(await file.text(), 'text/xml')
      if (document.getElementById('factura-orden').value !== ordenAlIniciar) return
      const todos = [...doc.getElementsByTagName('*')]
      const comp = todos.find((n) => n.localName === 'Comprobante')
      const timbre = todos.find((n) => n.localName === 'TimbreFiscalDigital')
      const serieEl = document.getElementById('factura-serie')
      const folioEl = document.getElementById('factura-folio')
      const uuidEl = document.getElementById('factura-uuid')
      let llenados = 0
      if (comp?.getAttribute('Serie') && !serieEl.value.trim()) {
        serieEl.value = comp.getAttribute('Serie')
        llenados += 1
      }
      if (comp?.getAttribute('Folio') && !folioEl.value.trim()) {
        folioEl.value = comp.getAttribute('Folio')
        llenados += 1
      }
      if (timbre?.getAttribute('UUID') && !uuidEl.value.trim()) {
        uuidEl.value = timbre.getAttribute('UUID')
        llenados += 1
      }
      const fechaEl = document.getElementById('factura-fecha-emision')
      const fechaXml = comp?.getAttribute('Fecha')
      if (fechaXml && !fechaEl.value) {
        fechaEl.value = fechaXml.slice(0, 10)
        llenados += 1
      }
      if (llenados) toast('Serie, folio, UUID y fecha cargados del XML')
      // Aviso informativo: valor unitario del XML vs precio de la orden (puede diferir)
      const ordenConceptos = state.opcion?.conceptos || []
      let difieren = 0
      todos
        .filter((n) => n.localName === 'Concepto')
        .forEach((n, idx) => {
          const vuRaw = n.getAttribute('ValorUnitario')
          if (vuRaw == null || vuRaw.trim() === '') return
          const vu = Number(vuRaw)
          const ref = Number(ordenConceptos[idx]?.precio_unitario)
          if (Number.isFinite(vu) && Number.isFinite(ref) && Math.abs(vu - ref) > 0.01) {
            difieren += 1
          }
        })
      if (difieren) {
        toast(`El valor unitario del XML difiere de la orden en ${difieren} concepto(s)`, false)
      }
      const formaPago = comp?.getAttribute('FormaPago')?.padStart(2, '0')
      const metodoPagoXml = comp?.getAttribute('MetodoPago')?.toUpperCase()
      if (formaPago === '99' && metodoPagoXml === 'PUE') {
        toast('La forma de pago 99 (Por definir) no es válida con método PUE', false)
      } else if (formaPago && metodoPagoXml === 'PUE') {
        const aceptadas = state.opcion?.metodo_claves_sat
        if (aceptadas?.length && !aceptadas.includes(formaPago)) {
          toast(
            `La forma de pago ${formaPago} no coincide con el método de la orden (${state.opcion.metodo_pago_nombre})`,
            false
          )
        }
      }
    } catch {
      // XML no legible en el navegador: el backend valida al subir
    }
  }

  const setupDropzoneFactura = () => {
    const wrap = document.getElementById('factura-subir-wrap')
    const input = document.getElementById('factura-archivo')
    const etiqueta = document.getElementById('factura-seleccionado')
    if (!wrap || !input || !etiqueta) return
    const refrescar = () => {
      const archivos = [...(input.files || [])]
      etiqueta.textContent = !archivos.length
        ? 'Sin archivos seleccionados'
        : archivos.length === 1
          ? archivos[0].name
          : `${archivos.length} archivos seleccionados`
    }
    input.addEventListener('change', async () => {
      refrescar()
      for (const f of input.files || []) await rellenarDesdeXml(f)
    })
    wrap.addEventListener('dragover', (e) => {
      e.preventDefault()
      if (input.disabled) return
      wrap.classList.add('drag')
    })
    wrap.addEventListener('dragleave', () => wrap.classList.remove('drag'))
    wrap.addEventListener('drop', (e) => {
      e.preventDefault()
      wrap.classList.remove('drag')
      if (input.disabled) return
      if (e.dataTransfer.files?.length) {
        input.files = e.dataTransfer.files
        refrescar()
        ;(async () => {
          for (const f of input.files || []) await rellenarDesdeXml(f)
        })()
      }
    })
  }
  setupDropzoneFactura()

  document.getElementById('factura-subir').addEventListener('click', async () => {
    const id = document.getElementById('factura-id').value
    const input = document.getElementById('factura-archivo')
    const archivos = [...(input.files || [])]
    if (!id || !archivos.length) {
      toast('Selecciona un archivo PDF o XML', false)
      return
    }
    try {
      for (const archivo of archivos) {
        await subirArchivoFactura(id, archivo)
      }
      toast(
        archivos.length === 1 ? 'Documento adjunto registrado' : 'Documentos adjuntos registrados'
      )
      input.value = ''
      document.getElementById('factura-seleccionado').textContent = 'Sin archivos seleccionados'
      await openEdit(id)
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('factura-documentos').addEventListener('click', async (event) => {
    const btn = event.target.closest('[data-quitar-doc]')
    if (!btn || !state.detalle) return
    try {
      await readJson(
        await window.apiFetch(
          `/api/facturas/${state.detalle.id}/documentos/${btn.dataset.quitarDoc}`,
          { method: 'DELETE' }
        )
      )
      toast('Documento eliminado')
      await openEdit(state.detalle.id)
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('factura-acciones').addEventListener('click', async (event) => {
    const button = event.target.closest('[data-factura-action]')
    if (!button || !state.detalle) return
    const action = button.dataset.facturaAction
    let motivo
    if (action === '/rechazar' || action === '/cancelar') {
      motivo = prompt(action === '/rechazar' ? 'Motivo de rechazo:' : 'Motivo de cancelación:')
      if (!motivo || motivo.trim().length < 3) {
        toast('Ingresa un motivo de al menos 3 caracteres', false)
        return
      }
    }
    try {
      const body = motivo ? { motivo: motivo.trim() } : undefined
      // Aprobar desde borrador: primero se envía (a revisión) y luego se aprueba, en cadena
      if (action === '/aprobar' && state.detalle.estado === 'borrador') {
        await readJson(
          await window.apiFetch(`/api/facturas/${state.detalle.id}/enviar`, { method: 'POST' })
        )
      }
      await readJson(
        await window.apiFetch(`/api/facturas/${state.detalle.id}${action}`, {
          method: 'POST',
          ...(body ? { body } : {})
        })
      )
      await load()
      dialog.close()
      toast('Acción completada')
    } catch (error) {
      toast(error.message || 'Error', false)
    }
  })
  document.getElementById('factura-cancelar').addEventListener('click', () => dialog.close())
  document.getElementById('factura-cerrar-x')?.addEventListener('click', () => dialog.close())
  document.getElementById('factura-editar')?.addEventListener('click', () => {
    setEditable(true)
    document.getElementById('factura-editar').hidden = true
    document.getElementById('factura-guardar').hidden = false
  })
  document.getElementById('factura-guardar').addEventListener('click', () => {
    saveFactura().catch((error) => toast(error.message, false))
  })
  const nuevaFacturaButton = document.getElementById('facturas-nueva')
  if (nuevaFacturaButton) {
    nuevaFacturaButton.addEventListener('click', () => {
      openCreate().catch((error) => toast(error.message, false))
    })
  }
  let searchTimer
  document.getElementById('facturas-search').addEventListener('input', (event) => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      state.search = event.target.value.trim()
      state.page = 1
      load().catch((error) => toast(error.message, false))
    }, 300)
  })
  document.getElementById('facturas-estado').addEventListener('change', (event) => {
    state.estado = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  const fillFiltroEmpresas = async () => {
    const opciones = await readJson(await window.apiFetch('/api/empresas/opciones'))
    document.getElementById('facturas-empresa').innerHTML =
      '<option value="">Todas las empresas</option>' +
      opciones.data.map((e) => `<option value="${e.id}">${escapeHtml(e.nombre)}</option>`).join('')
  }
  document.getElementById('facturas-empresa').addEventListener('change', (event) => {
    state.empresaId = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  // Sin toast: si el usuario no puede ver opciones, el filtro queda solo con "Todas"
  fillFiltroEmpresas().catch(() => {})
  document.getElementById('facturas-prev').addEventListener('click', () => {
    if (state.page > 1) {
      state.page -= 1
      load().catch((error) => toast(error.message, false))
    }
  })
  document.getElementById('facturas-next').addEventListener('click', () => {
    if (state.page * state.limit < state.total) {
      state.page += 1
      load().catch((error) => toast(error.message, false))
    }
  })
  form.addEventListener('submit', (event) => event.preventDefault())
  load().catch((error) => toast(error.message, false))
})()
