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
    search: '',
    opciones: [],
    opcion: null,
    detalle: null,
    enviarHabilitado: false
  }
  const tbody = document.querySelector('#facturas-table tbody')
  const pageLabel = document.getElementById('facturas-page')
  const dialog = document.getElementById('factura-dialog')
  const form = document.getElementById('factura-form')
  const canManage =
    document.querySelector('[data-view="facturas-view"]')?.dataset.canGestionar === 'true'
  const canApprove =
    document.querySelector('[data-view="facturas-view"]')?.dataset.canAprobar === 'true'
  const ESTADOS = {
    borrador: 'Borrador',
    pendiente_revision: 'Pendiente revisión',
    aprobada: 'Aprobada',
    rechazada: 'Rechazada',
    cancelada: 'Cancelada'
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

  const setEditable = (editable) => {
    const ids = [
      'factura-serie',
      'factura-folio',
      'factura-uuid',
      'factura-fecha-emision',
      'factura-fecha-vencimiento',
      'factura-emision-tipo'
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
    document
      .querySelectorAll(
        '#factura-conceptos [data-fimp-codigo], #factura-conceptos [data-fimp-naturaleza], #factura-conceptos [data-fimp-tasa], #factura-conceptos [data-fimp-exento], #factura-conceptos [data-fimp-quitar], #factura-conceptos [data-factura-add-impuesto]'
      )
      .forEach((input) => {
        const linea = input.closest('.factura-linea')
        input.disabled =
          !editable || linea?.dataset.sinPendiente === '1' || linea?.dataset.detalle === '1'
      })
  }

  // Enviar solo opera sobre datos ya guardados: al editar, se oculta hasta Guardar.
  const marcarSinGuardar = (event) => {
    if (event?.target?.id === 'factura-archivo') return
    state.enviarHabilitado = false
    const enviarBtn = document.getElementById('factura-enviar')
    if (enviarBtn) enviarBtn.hidden = true
  }
  form.addEventListener('input', marcarSinGuardar)
  form.addEventListener('change', marcarSinGuardar)

  const load = async () => {
    await decimalesListos
    const params = new URLSearchParams({ page: state.page, limit: state.limit })
    if (state.estado) params.set('estado', state.estado)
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
    pageLabel.textContent = String(response.page || state.page)
    tbody.innerHTML = rows
      .map(
        (f) => `
      <tr>
        <td><code>${escapeHtml(`${f.serie || ''}-${f.folio || ''}`)}</code></td>
        <td>${escapeHtml(f.proveedor?.razon_social || '—')}</td>
        <td>${escapeHtml(f.ordenCompra?.folio || '—')}</td>
        <td>${money(f.total, f.moneda, f.decimales_moneda)}</td>
        <td>${money(f.aplicado, f.moneda, f.decimales_moneda)}</td>
        <td>${money(f.saldo, f.moneda, f.decimales_moneda)}</td>
        <td>${escapeHtml(ESTADOS[f.estado] || f.estado)}</td>
        <td><button type="button" data-ver="${escapeHtml(f.id)}">Ver</button></td>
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
        : imp.tipo_factor === 'cuota'
          ? round4(cantidad * tasa)
          : round4((base * tasa) / 100)
      const naturaleza = imp.naturaleza ?? imp.tipo_impuesto
      if (naturaleza === 'retencion') retencion = round4(retencion + importe)
      else traslado = round4(traslado + importe)
    }
    return { base, traslado, retencion, totalLinea: round4(base + traslado - retencion) }
  }

  const impuestoRowFactura = (imp = {}, soloLecturaImp = false, mostrarControles = true) => {
    const ocId = imp.concepto_orden_impuesto_id ?? imp.id ?? null
    const codigo =
      imp.codigo_impuesto ||
      (imp.tipo_impuesto && !['traslado', 'retencion'].includes(imp.tipo_impuesto)
        ? imp.tipo_impuesto
        : '') ||
      'IVA'
    const naturaleza =
      imp.naturaleza || (imp.tipo_impuesto === 'retencion' ? 'retencion' : 'traslado')
    const tasa = imp.tasa_o_cuota ?? imp.tasa_cuota ?? 16
    const exento = imp.exento === true || imp.tipo_factor === 'exento'
    const dis = soloLecturaImp ? 'disabled' : ''
    return `<div class="factura-impuesto-fila" data-ocid="${ocId ?? ''}">
      <input type="text" data-fimp-codigo placeholder="IVA" value="${escapeHtml(codigo)}" ${dis}>
      <select data-fimp-naturaleza ${dis}>
        <option value="traslado"${naturaleza === 'traslado' ? ' selected' : ''}>Traslado</option>
        <option value="retencion"${naturaleza === 'retencion' ? ' selected' : ''}>Retención</option>
      </select>
      <input type="number" data-fimp-tasa placeholder="Tasa %" min="0" step="0.0001" value="${exento ? 0 : tasa}" ${dis}>
      ${mostrarControles ? `<label><input type="checkbox" data-fimp-exento${exento ? ' checked' : ''} ${dis}> Exento</label>` : exento ? '<span>Exento</span>' : ''}
      ${mostrarControles ? `<button type="button" data-fimp-quitar ${dis}>Quitar</button>` : ''}
    </div>`
  }

  const leerImpuestosLinea = (fila) => {
    const linea = fila.closest('.factura-linea')
    if (!linea) return []
    return [...linea.querySelectorAll('.factura-impuesto-fila')]
      .map((row) => {
        const exento = row.querySelector('[data-fimp-exento]')?.checked || false
        return {
          concepto_orden_impuesto_id: row.dataset.ocid ? Number(row.dataset.ocid) : null,
          tipo_impuesto: row.querySelector('[data-fimp-codigo]').value.trim() || 'IVA',
          naturaleza: row.querySelector('[data-fimp-naturaleza]').value,
          tasa_o_cuota: exento ? 0 : Number(row.querySelector('[data-fimp-tasa]').value || 0),
          exento
        }
      })
      .filter((imp) => imp.tipo_impuesto)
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
      const calc = calcularLineaCliente(cantidad, precio, leerImpuestosLinea(fila))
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
        const impuestos = impuestosOrigen.length
          ? impuestosOrigen
          : [{ tipo_impuesto: 'IVA', naturaleza: 'traslado', tasa_o_cuota: 16, exento: false }]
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
            ? `La cantidad facturada (${existente.cantidad}) excede la recibida pendiente (${pendiente}). Pulsa Editar y ajusta la cantidad.`
            : ''
        const avisoRecibido =
          recibido != null && recibido < Number(c.cantidad || 0)
            ? `Se recibió menos de lo ordenado: ${recibido} de ${c.cantidad}.`
            : ''
        return `<div class="factura-linea" ${sinPendiente ? 'data-sin-pendiente="1"' : ''} ${soloLectura ? 'data-solo-lectura="1"' : ''} ${existente ? 'data-detalle="1"' : ''}>
          <div class="accion-fila" data-factura-linea data-concepto="${c.id}" data-max="${c.cantidad}">
            <input type="text" value="${escapeHtml(c.descripcion)}" disabled>
            <input type="number" data-cantidad min="0" step="0.0001" max="${existente ? c.cantidad : pendiente}" value="${existente ? existente.cantidad : pendiente}" ${soloLectura ? 'disabled' : ''}>
            <input type="number" data-precio min="0.0001" step="0.0001" value="${existente ? existente.precio_unitario : c.precio_unitario || 0}" ${soloLectura ? 'disabled' : ''}>
            <span data-linea-importe>—</span>
            <span data-linea-iva title="${escapeHtml(impuestoTxt || 'Sin impuesto')}">—</span>
            <span data-linea-total>—</span>
          </div>
              <div class="factura-impuestos"${existente ? ' style="display:none"' : ''}>
                <div data-fimp-rows>${impuestos.map((imp) => impuestoRowFactura(imp, sinPendiente || !!existente, !existente)).join('')}</div>
            ${existente ? '' : `<button type="button" data-factura-add-impuesto ${sinPendiente ? 'disabled' : ''}>+ Impuesto</button>`}
          </div>
          ${avisoExceso || avisoRecibido ? `<p class="factura-aviso-recibido">${escapeHtml(avisoExceso || avisoRecibido)}</p>` : ''}
        </div>`
      })
      .join('')
    recalcularTotales()
  }

  document.getElementById('factura-conceptos').addEventListener('input', (event) => {
    if (
      event.target.matches(
        '[data-cantidad], [data-precio], [data-fimp-tasa], [data-fimp-naturaleza], [data-fimp-exento], [data-fimp-codigo]'
      )
    )
      recalcularTotales()
  })
  document.getElementById('factura-conceptos').addEventListener('click', (event) => {
    const addBtn = event.target.closest('[data-factura-add-impuesto]')
    if (addBtn) {
      addBtn
        .closest('.factura-impuestos')
        ?.querySelector('[data-fimp-rows]')
        ?.insertAdjacentHTML(
          'beforeend',
          impuestoRowFactura({
            tipo_impuesto: 'IVA',
            naturaleza: 'traslado',
            tasa_o_cuota: 16,
            exento: false
          })
        )
      recalcularTotales()
      return
    }
    const quitarBtn = event.target.closest('[data-fimp-quitar]')
    if (quitarBtn) {
      quitarBtn.closest('.factura-impuesto-fila')?.remove()
      recalcularTotales()
    }
  })

  const collectLineas = () =>
    [...document.querySelectorAll('#factura-conceptos .accion-fila')]
      .map((fila) => ({
        concepto_orden_id: Number(fila.dataset.concepto),
        cantidad: Number(fila.querySelector('[data-cantidad]').value) || 0,
        precio_unitario: Number(fila.querySelector('[data-precio]').value) || 0,
        impuestosDetalle: leerImpuestosLinea(fila)
      }))
      .filter((fila) => fila.cantidad > 0)

  const openCreate = async () => {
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
    document.getElementById('factura-subir-wrap').style.display = 'none'

    setEditable(true)
    document.getElementById('factura-orden').disabled = false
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
        <a class="adjunto-btn" href="/api/facturas/${r.id}/documentos/${d.id}/descargar" target="_blank" rel="noopener">Descargar</a>
        ${puedeQuitar ? `<button type="button" class="adjunto-btn adjunto-btn-danger" data-quitar-doc="${d.id}">Quitar</button>` : ''}
      </div>`
      )
      .join('')
  }

  const openEdit = async (id) => {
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
    document.getElementById('factura-regimen-emisor').value = r.regimenFiscalEmisor
      ? `${r.regimenFiscalEmisor.codigo} — ${r.regimenFiscalEmisor.nombre}`
      : ''
    document.getElementById('factura-regimen-receptor').value = r.regimenFiscalReceptor
      ? `${r.regimenFiscalReceptor.codigo} — ${r.regimenFiscalReceptor.nombre}`
      : ''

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
      conceptos: (r.conceptos || []).map((c) => ({
        id: c.concepto_orden_id,
        descripcion:
          c.conceptoOrden?.descripcion || c.descripcion || `Concepto ${c.concepto_orden_id}`,
        cantidad: c.conceptoOrden?.cantidad || c.cantidad,
        cantidad_pendiente: c.cantidad_pendiente,
        cantidad_recibida: c.cantidad_recibida,
        distribuciones: c.distribuciones || [],
        precio_unitario: c.precio_unitario,
        impuestosDetalle: c.impuestosDetalle || []
      }))
    }
    renderLineas(state.opcion, existentes)

    const puedeEditar = canManage && ['borrador', 'rechazada'].includes(r.estado)
    setEditable(false)
    document.getElementById('factura-editar').hidden = !puedeEditar
    document.getElementById('factura-guardar').hidden = true
    document.getElementById('factura-detalle').textContent =
      `Detalle: ${r.serie || ''}-${r.folio || ''} · ${ESTADOS[r.estado] || r.estado} · ${money(r.total, r.moneda, r.decimales_moneda)}` +
      (r.estado === 'aprobada'
        ? ` · Pagado ${money(r.aplicado, r.moneda, r.decimales_moneda)} · Saldo ${money(r.saldo, r.moneda, r.decimales_moneda)}`
        : '')

    const acciones = []
    if (canManage && r.estado === 'borrador') {
      acciones.push(
        `<button type="button" id="factura-enviar" data-factura-action="/enviar" ${state.enviarHabilitado ? '' : 'hidden'}>Enviar</button>`
      )
    }
    if (canApprove && r.estado === 'pendiente_revision') {
      acciones.push('<button type="button" data-factura-action="/aprobar">Aprobar</button>')
      acciones.push('<button type="button" data-factura-action="/rechazar">Rechazar</button>')
    }
    if (canManage && ['borrador', 'pendiente_revision', 'rechazada'].includes(r.estado)) {
      acciones.push('<button type="button" data-factura-action="/cancelar">Cancelar</button>')
    }
    document.getElementById('factura-acciones').innerHTML = acciones.join('')
    renderDocumentos(r)
    dialog.showModal()
  }

  const saveFactura = async () => {
    const id = document.getElementById('factura-id').value
    const cabecera = {
      serie: document.getElementById('factura-serie').value,
      folio: document.getElementById('factura-folio').value,
      uuid_cfdi: document.getElementById('factura-uuid').value || null,
      fecha_emision: document.getElementById('factura-fecha-emision').value,
      fecha_vencimiento: document.getElementById('factura-fecha-vencimiento').value,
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
      if (id) {
        state.enviarHabilitado = true
        dialog.close()
        await openEdit(id)
      } else {
        dialog.close()
      }
    } catch (error) {
      toast(error.message || 'Error', false)
    }
  }

  document.getElementById('factura-orden').addEventListener('change', (event) => {
    state.opcion = state.opciones.find((o) => String(o.id) === event.target.value) || null
    renderLineas(state.opcion)
  })
  tbody.addEventListener('click', (event) => {
    const button = event.target.closest('[data-ver]')
    if (button) {
      state.enviarHabilitado = false
      openEdit(button.dataset.ver).catch((error) => toast(error.message, false))
    }
  })
  const setupDropzoneFactura = () => {
    const wrap = document.getElementById('factura-subir-wrap')
    const input = document.getElementById('factura-archivo')
    const etiqueta = document.getElementById('factura-seleccionado')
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
  setupDropzoneFactura()

  document.getElementById('factura-subir').addEventListener('click', async () => {
    const id = document.getElementById('factura-id').value
    const input = document.getElementById('factura-archivo')
    const file = input.files?.[0]
    if (!id || !file) {
      toast('Selecciona un archivo PDF o XML', false)
      return
    }
    const formData = new FormData()
    formData.append('archivo', file)
    try {
      await readJson(
        await window.apiFetch(`/api/facturas/${id}/documentos`, {
          method: 'POST',
          body: formData
        })
      )
      toast('Documento adjunto registrado')
      input.value = ''
      document.getElementById('factura-seleccionado').textContent = 'Sin archivos seleccionados'
      state.enviarHabilitado = true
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
    state.enviarHabilitado = false
    const enviarBtn = document.getElementById('factura-enviar')
    if (enviarBtn) enviarBtn.hidden = true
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
  document.getElementById('facturas-search').addEventListener('input', (event) => {
    state.search = event.target.value.trim()
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('facturas-estado').addEventListener('change', (event) => {
    state.estado = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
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
