;(function () {
  const state = {
    page: 1,
    limit: 10,
    total: 0,
    estado: '',
    search: '',
    detalle: null,
    opciones: []
  }
  const tbody = document.querySelector('#ordenes-table tbody')
  const pageLabel = document.getElementById('ordenes-page')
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

  const filaImpuestoOrdenHtml = () => `
    <div class="concepto-impuesto-fila" style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:4px">
      <input type="text" data-ord-codigo placeholder="IVA16" value="IVA16" style="width:90px">
      <select data-ord-tipo>
        <option value="traslado">Traslado</option>
        <option value="retencion">Retención</option>
      </select>
      <select data-ord-factor>
        <option value="tasa">Tasa</option>
        <option value="cuota">Cuota</option>
        <option value="exento">Exento</option>
      </select>
      <input type="number" data-ord-tasa placeholder="Tasa/Cuota" min="0" step="0.0001" value="16" style="width:90px">
      <button type="button" data-ord-quitar-imp>Quitar</button>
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

  const fillDirectaCampos = async () => {
    const conds = await readJson(await window.apiFetch('/api/condiciones-pago/opciones'))
    const mons = await readJson(await window.apiFetch('/api/monedas/opciones'))
    const condSelect = document.getElementById('orden-directa-condicion')
    if (condSelect) {
      condSelect.innerHTML =
        '<option value="">Seleccionar condición...</option>' +
        conds.data.map((c) => `<option value="${c.id}">${escapeHtml(c.nombre)}</option>`).join('')
    }
    const monSelect = document.getElementById('orden-directa-moneda')
    if (monSelect) {
      monSelect.innerHTML = mons.data
        .map(
          (m) =>
            `<option value="${m.codigo}" data-tipo-cambio="${m.tipo_cambio_mxn ?? ''}">${escapeHtml(m.codigo)} — ${escapeHtml(m.nombre)}</option>`
        )
        .join('')
      if ([...monSelect.options].some((o) => o.value === 'MXN')) monSelect.value = 'MXN'
      monSelect.onchange = syncTcDirecta
      syncTcDirecta()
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
    if (state.search) params.set('search', state.search)
    const data = await readJson(await window.apiFetch(`/api/ordenes?${params}`))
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
        <td>${escapeHtml(row.folio)}</td>
        <td>${escapeHtml(row.solicitud ? row.solicitud.folio : '')}</td>
        <td>${escapeHtml(row.proveedor ? row.proveedor.razon_social : '')}</td>
        <td>${money(row.total, row.moneda, row.decimales_moneda)}</td>
        <td>${escapeHtml(ESTADOS[row.estado] || row.estado)}</td>
        <td>${escapeHtml(ESTADOS_FACTURA[row.factura_estatus] || 'Pendiente de factura')}</td>
        <td><button type="button" data-ver="${row.id}">Ver</button></td>
      </tr>`
      )
      .join('')
    state.rows = data.data
  }

  const openCreate = async () => {
    form.reset()
    document.getElementById('orden-quote-info').innerHTML = ''
    document.getElementById('orden-conceptos').innerHTML = ''
    document.getElementById('orden-fecha').value = new Date().toISOString().slice(0, 10)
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
      info.innerHTML = ''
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
      : `Cotización ${escapeHtml(opcion.cotizacion.numero_cotizacion || `#${opcion.cotizacion.id}`)} · Tipo de cambio ${escapeHtml(String(opcion.cotizacion.tipo_cambio_mxn ?? '—'))} · vigencia ${escapeHtml(opcion.cotizacion.fecha_vigencia || 'sin límite')} · Condición de pago: ${escapeHtml(opcion.cotizacion.condicion_pago || '—')}`
    info.innerHTML = `
      <div class="orden-info-grid">
        <div><span>Solicitud</span><strong>${escapeHtml(opcion.folio)}</strong></div>
        <div><span>Proveedor</span><strong>${escapeHtml(opcion.proveedor?.razon_social || '')}</strong></div>
        <div><span>Fecha</span><strong id="orden-info-fecha">${escapeHtml(document.getElementById('orden-fecha').value || '—')}</strong></div>
        <div><span>Entrega</span><strong id="orden-info-entrega">${escapeHtml(document.getElementById('orden-entrega').value || '—')}</strong></div>
        <div><span>Moneda</span><strong>${escapeHtml(monedaPreview)}</strong></div>
        <div><span>Temporada</span><strong>${escapeHtml(opcion.temporada || '—')}</strong></div>
        <div><span>Método de pago</span><strong>${escapeHtml(
          opcion.es_directa
            ? opcion.metodo_pago === 'transferencia'
              ? 'Transferencia'
              : opcion.metodo_pago === 'deposito'
                ? 'Depósito'
                : opcion.metodo_pago === 'contado'
                  ? 'Contado'
                  : '—'
            : '—'
        )}</strong></div>
        <div><span>Condición de pago</span><strong>${escapeHtml(
          opcion.es_directa
            ? opcion.condicion_pago || '—'
            : opcion.cotizacion?.condicion_pago || '—'
        )}</strong></div>
      </div>
      <div class="orden-totales-bar">
        <div><span>Subtotal</span><strong>${money(totSub, monedaPreview, decPreview)}</strong></div>
        <div><span>Impuestos</span><strong>${money(totImp, monedaPreview, decPreview)}</strong></div>
        <div><span>Retenciones</span><strong>${money(totRet, monedaPreview, decPreview)}</strong></div>
        <div><span>Total</span><strong class="tot-neto">${money(totSub + totImp - totRet, monedaPreview, decPreview)}</strong></div>
      </div>
      ${
        opcion.es_directa
          ? `
      <div class="form-grid" style="margin-top:10px">
        <label class="req">Método de pago
          <select id="orden-directa-metodo" required>
            <option value="">Seleccionar método...</option>
            <option value="transferencia">Transferencia</option>
            <option value="deposito">Depósito</option>
            <option value="contado">Contado</option>
          </select>
        </label>
        <label class="req">Condición de pago
          <select id="orden-directa-condicion" required></select>
        </label>
        <label class="req">Moneda
          <select id="orden-directa-moneda" required></select>
        </label>
        <label class="opt">Tipo de cambio (MXN)
          <input type="number" id="orden-directa-tc" min="0.0001" step="0.0001" readonly placeholder="Se configura en Monedas">
        </label>
      </div>`
          : ''
      }
      <p class="adjuntos-ayuda">${detalleCotizacion}</p>`
    cont.innerHTML = `<table class="data-table"><thead><tr><th>Descripción</th><th>Cantidad</th><th>Precio</th><th>Impuestos</th><th>Total</th></tr></thead><tbody>${lineasPreview
      .map(
        (l) => `
      <tr>
        <td>${escapeHtml(l.c.descripcion)}</td>
        <td>${l.c.cantidad}</td>
        <td>${money(l.c.precio_unitario, monedaPreview, decPreview)}</td>
        <td>${money(l.traslado, monedaPreview, decPreview)}</td>
        <td>${money(l.total, monedaPreview, decPreview)}</td>
      </tr>`
      )
      .join('')}</tbody></table>
      <p class="adjuntos-ayuda">Conceptos de solo lectura: se toman tal cual de la ${opcion.es_directa ? 'solicitud directa' : 'cotización seleccionada'}.</p>`
    if (opcion.es_directa) {
      cont.innerHTML += `<div>${lineasPreview
        .map(
          (l) => `
        <div class="concepto-impuestos" data-imp-concepto="${l.c.id}" style="margin-top:6px">
          <strong>Impuestos — ${escapeHtml(l.c.descripcion)}</strong>
          <div data-imp-rows>${filaImpuestoOrdenHtml()}</div>
          <button type="button" data-ord-add-imp="${l.c.id}">+ Impuesto</button>
        </div>`
        )
        .join('')}</div>`
      fillDirectaCampos().catch((error) => toast(error.message, false))
    }
  })

  document.getElementById('orden-conceptos')?.addEventListener('click', (event) => {
    const quitar = event.target.closest('[data-ord-quitar-imp]')
    if (quitar) {
      quitar.closest('.concepto-impuesto-fila')?.remove()
      return
    }
    const agregar = event.target.closest('[data-ord-add-imp]')
    if (agregar) {
      const bloque = agregar.closest('[data-imp-concepto]')
      bloque
        ?.querySelector('[data-imp-rows]')
        ?.insertAdjacentHTML('beforeend', filaImpuestoOrdenHtml())
    }
  })

  document.getElementById('orden-fecha')?.addEventListener('change', (event) => {
    const el = document.getElementById('orden-info-fecha')
    if (el) el.textContent = event.target.value || '—'
  })
  document.getElementById('orden-entrega')?.addEventListener('change', (event) => {
    const el = document.getElementById('orden-info-entrega')
    if (el) el.textContent = event.target.value || '—'
  })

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
        : { concepto_cotizacion_id: Number(c.id), cantidad: Number(c.cantidad) }
    )
    let camposDirecta = {}
    if (opcion.es_directa) {
      const metodo = document.getElementById('orden-directa-metodo')?.value || ''
      const condicion = document.getElementById('orden-directa-condicion')?.value || ''
      const moneda = document.getElementById('orden-directa-moneda')?.value || ''
      if (!metodo || !condicion || !moneda) {
        toast('Completa método de pago, condición de pago y moneda de la orden directa', false)
        return
      }
      camposDirecta = {
        metodo_pago: metodo,
        condicion_pago_id: Number(condicion),
        moneda
      }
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
        <a class="adjunto-btn" href="/api/ordenes/${o.id}/documentos/${d.id}/descargar" target="_blank" rel="noopener">Descargar</a>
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
    const metodoPagoLabel =
      o.metodo_pago || o.solicitud?.metodo_pago
        ? { transferencia: 'Transferencia', deposito: 'Depósito', contado: 'Contado' }[
            o.metodo_pago || o.solicitud.metodo_pago
          ] ||
          o.metodo_pago ||
          o.solicitud.metodo_pago
        : '—'
    const condicionPagoLabel =
      o.condicionPago?.nombre ||
      o.solicitud?.condicionPago?.nombre ||
      o.cotizacion?.condicionPago?.nombre ||
      '—'
    document.getElementById('detalle-ord-info').innerHTML = `
      <div class="detalle-grid">
        ${campo('Solicitud', escapeHtml(o.solicitud ? o.solicitud.folio : '—'))}
        ${campo('Proveedor', escapeHtml(o.proveedor ? o.proveedor.razon_social : '—'))}
        ${campo('Fecha', escapeHtml(o.fecha_orden || '—'))}
        ${campo('Entrega', escapeHtml(o.fecha_entrega || '—'))}
        ${campo('Moneda', escapeHtml(o.moneda))}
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
                  `<li>${escapeHtml(rc.folio)} — <strong>${escapeHtml(
                    ESTADOS_RECEPCION[rc.estado] || rc.estado
                  )}</strong> (${escapeHtml(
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

    detalle.showModal()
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
        const r = await window.apiFetch(`/api/facturas/ordenes/${ordenId}/cerrar-facturacion`, {
          method: 'POST'
        })
        toast(r.mensaje || 'Facturación cerrada')
        // Recargar detalle después de cerrar
        await pintarDetalle(Number(facturarCerrarBtn.dataset.ordenId))
      } catch (err) {
        toast(err.mensaje || 'Error al cerrar facturación', false)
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

  load().catch((error) => toast(error.message, false))
})()
