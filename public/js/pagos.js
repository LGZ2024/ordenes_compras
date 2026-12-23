;(function () {
  const state = {
    page: 1,
    limit: 10,
    search: '',
    estado: '',
    total: 0,
    empresaId: null,
    detalle: null
  }
  const tbody = document.querySelector('#pagos-table tbody')
  document.getElementById('pagos-size')?.addEventListener('change', (event) => {
    state.limit = Number(event.target.value)
    state.page = 1
    load()
  })
  const empresaSelect = document.getElementById('pagos-empresa')
  const dialog = document.getElementById('pago-dialog')
  const form = document.getElementById('pago-form')
  const detalle = document.getElementById('pago-detalle')

  const ESTADOS = { borrador: 'Borrador', procesado: 'Procesado', cancelado: 'Cancelado' }
  const ESTADO_TONOS = { borrador: 'gris', procesado: 'azul', cancelado: 'rojo' }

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

  let decimalesPorMoneda = new Map()
  const decDe = (moneda) => decimalesPorMoneda.get(String(moneda || 'MXN').toUpperCase()) ?? 4
  const decimalesListos = (async () => {
    try {
      const ops = await readJson(await window.apiFetch('/api/monedas/opciones'))
      decimalesPorMoneda = new Map((ops.data || []).map((m) => [m.codigo, m.decimales ?? 4]))
    } catch {}
  })()

  const money = (value, moneda, decimalesSnapshot) => {
    const dec = decimalesSnapshot ?? decDe(moneda)
    return Number(value || 0).toLocaleString('es-MX', {
      style: 'currency',
      currency: moneda || 'MXN',
      minimumFractionDigits: dec,
      maximumFractionDigits: dec
    })
  }

  let loadSeq = 0
  const load = async () => {
    const seq = (loadSeq += 1)
    await decimalesListos
    const params = new URLSearchParams({
      page: state.page,
      limit: state.limit
    })
    if (state.empresaId) params.set('empresa_id', state.empresaId)
    if (state.search) params.set('search', state.search)
    if (state.estado) params.set('estado', state.estado)
    const data = await readJson(await window.apiFetch(`/api/pagos?${params}`))
    if (seq !== loadSeq) return // respuesta obsoleta: una carga más nueva ya ganó
    state.total = data.total
    const maxPage = Math.max(1, Math.ceil(state.total / state.limit))
    if (state.page > maxPage) {
      state.page = maxPage
      return load()
    }
    window.paginacion.actualizar({
      infoId: 'pagos-page',
      prevId: 'pagos-prev',
      nextId: 'pagos-next',
      page: data.page,
      total: data.total,
      limit: state.limit
    })
    tbody.innerHTML = data.data
      .map(
        (row) => `
      <tr>
        <td>${escapeHtml(row.folio)}</td>
        <td>${escapeHtml(row.proveedor ? row.proveedor.razon_social : '')}</td>
        <td>${escapeHtml(row.fecha_pago ? new Date(row.fecha_pago).toLocaleDateString('es-MX') : '')}</td>
        <td>${money(row.monto, row.moneda, row.decimales_moneda)}</td>
        <td>${escapeHtml(row.metodoPago?.nombre || '—')}</td>
        <td>${escapeHtml(
          row.estado === 'cancelado' || !(row.aplicaciones || []).length
            ? '—'
            : row.aplicaciones
                .map(
                  (a) =>
                    `${a.factura.serie}-${a.factura.folio} (${money(a.monto_aplicado, row.moneda, row.decimales_moneda)})`
                )
                .join(' · ')
        )}</td>
        <td>${window.estadoPill(ESTADOS[row.estado] || row.estado, ESTADO_TONOS[row.estado])}</td>
        <td><button type="button" data-ver="${row.id}">Ver</button></td>
      </tr>`
      )
      .join('')
  }

  const syncTcWrap = () => {
    const select = document.getElementById('pago-moneda')
    const moneda = select.value
    const wrap = document.getElementById('pago-tc-wrap')
    const input = document.getElementById('pago-tc')
    const esMxn = !moneda || moneda === 'MXN'
    wrap.style.display = esMxn ? 'none' : ''
    wrap.classList.toggle('req', !esMxn)
    wrap.classList.toggle('opt', esMxn)
    input.required = false
    input.readOnly = true
    if (esMxn) {
      input.value = '1.0000'
    } else {
      const tasa = select.selectedOptions[0]?.dataset?.tipoCambio
      input.value = tasa ? Number(tasa).toFixed(4) : ''
    }
  }

  const loadProveedoresMonedas = async () => {
    const provPromise = window.apiFetch('/api/proveedores/opciones')
    const monPromise = window.apiFetch('/api/monedas/opciones')
    const metPromise = window.apiFetch('/api/metodos-pago/opciones')
    const [proveedores, monedas, metodos] = await Promise.all([
      provPromise.then(readJson),
      monPromise.then(readJson),
      metPromise.then(readJson)
    ])
    document.getElementById('pago-metodo').innerHTML =
      '<option value="">Seleccionar...</option>' +
      metodos.data.map((m) => `<option value="${m.id}">${escapeHtml(m.nombre)}</option>`).join('')
    document.getElementById('pago-proveedor').innerHTML =
      '<option value="">Seleccionar...</option>' +
      proveedores.data
        .map((p) => `<option value="${p.id}">${escapeHtml(p.razon_social)}</option>`)
        .join('')
    document.getElementById('pago-moneda').innerHTML = monedas.data
      .map(
        (m) =>
          `<option value="${m.codigo}" data-tipo-cambio="${m.tipo_cambio_mxn ?? ''}">${escapeHtml(m.codigo)}</option>`
      )
      .join('')
    decimalesPorMoneda = new Map((monedas.data || []).map((m) => [m.codigo, m.decimales ?? 4]))
    const monedaSelect = document.getElementById('pago-moneda')
    if ([...monedaSelect.options].some((o) => o.value === 'MXN')) monedaSelect.value = 'MXN'
    syncTcWrap()
  }

  const campoDetallePago = (etiqueta, valor) =>
    `<div class="detalle-campo"><span class="etiqueta">${etiqueta}</span><span class="valor">${escapeHtml(valor)}</span></div>`

  const fechaCortaPago = (v) => {
    if (!v) return '—'
    const [y, m, d] = String(v).slice(0, 10).split('-')
    return y && m && d ? `${d}/${m}/${y}` : String(v)
  }

  const pintarPreviewFactura = (contId, f) => {
    const cont = document.getElementById(contId)
    if (!cont) return
    if (!f) {
      cont.innerHTML = ''
      cont.hidden = true
      return
    }
    cont.hidden = false
    const monedaF = f.moneda || f.ordenCompra?.moneda || 'MXN'
    const tcF = Number(f.tipo_cambio_mxn ?? f.ordenCompra?.tipo_cambio_mxn)
    cont.innerHTML =
      `<div class="detalle-grid">` +
      campoDetallePago('Factura', `${f.serie || ''}-${f.folio || ''}`) +
      campoDetallePago('Orden', f.ordenCompra?.folio || '—') +
      campoDetallePago('Método de pago', f.ordenCompra?.metodoPago?.nombre || '—') +
      campoDetallePago('Condición de pago', f.ordenCompra?.condicionPago?.nombre || '—') +
      (f.ordenCompra?.condicionPago?.dias_credito != null
        ? campoDetallePago('Días de crédito', `${f.ordenCompra.condicionPago.dias_credito} días`)
        : '') +
      campoDetallePago(
        'Régimen fiscal proveedor',
        f.regimenFiscalEmisor
          ? `${f.regimenFiscalEmisor.codigo} — ${f.regimenFiscalEmisor.nombre}`
          : '—'
      ) +
      campoDetallePago('Moneda', monedaF) +
      (monedaF !== 'MXN' && tcF > 0 ? campoDetallePago('Tipo de cambio', tcF.toFixed(4)) : '') +
      campoDetallePago('Emisión', fechaCortaPago(f.fecha_emision)) +
      campoDetallePago('Vencimiento', fechaCortaPago(f.fecha_vencimiento)) +
      campoDetallePago('Total', money(f.total, f.moneda, f.decimales_moneda)) +
      campoDetallePago('Saldo', money(f.saldo, f.moneda, f.decimales_moneda)) +
      `</div>`
  }

  const subirArchivoPago = async (pagoId, file) => {
    const formData = new FormData()
    formData.append('archivo', file)
    return readJson(
      await window.apiFetch(`/api/pagos/${pagoId}/documentos`, { method: 'POST', body: formData })
    )
  }

  let fillAltaSeq = 0
  const fillFacturasAlta = async () => {
    const seq = (fillAltaSeq += 1)
    pintarPreviewFactura('pago-factura-preview', null)
    const select = document.getElementById('pago-factura-aplicar')
    select.innerHTML = '<option value="">Cargando…</option>'
    state.facturasAlta = []
    const proveedorId = document.getElementById('pago-proveedor').value
    const moneda = document.getElementById('pago-moneda').value || 'MXN'
    if (!proveedorId || !state.empresaId) {
      select.innerHTML = '<option value="">Selecciona proveedor y moneda primero</option>'
      return
    }
    try {
      const data = await readJson(
        await window.apiFetch(
          `/api/pagos/facturas-disponibles?empresa_id=${state.empresaId}&proveedor_id=${proveedorId}&moneda=${moneda}`
        )
      )
      if (seq !== fillAltaSeq) return
      state.facturasAlta = data.data
      select.innerHTML =
        '<option value="">Sin aplicar todavía</option>' +
        data.data
          .map(
            (f) =>
              `<option value="${f.id}">${escapeHtml(`${f.serie}-${f.folio}${f.ordenCompra?.folio ? ` — ${f.ordenCompra.folio}` : ''} — saldo ${f.saldo}`)}</option>`
          )
          .join('')
    } catch (error) {
      if (seq !== fillAltaSeq) return
      select.innerHTML = '<option value="">Sin aplicar todavía</option>'
      state.facturasAlta = []
      throw error
    }
  }

  // Fecha local del negocio (no UTC): hoy en huso del usuario
  const hoyLocal = () => {
    const f = new Date()
    const pad = (n) => String(n).padStart(2, '0')
    return `${f.getFullYear()}-${pad(f.getMonth() + 1)}-${pad(f.getDate())}`
  }

  const openCreate = async () => {
    form.reset()
    document.getElementById('pago-empresa').value = state.empresaId ? String(state.empresaId) : ''
    document.getElementById('pago-monto').readOnly = false
    document.getElementById('pago-seleccionado-alta').textContent = 'Sin archivos seleccionados'
    pintarPreviewFactura('pago-factura-preview', null)
    document.getElementById('pago-fecha').value = hoyLocal()
    await loadProveedoresMonedas()
    await fillFacturasAlta().catch(() => {})
    dialog.showModal()
  }

  let creandoPago = false
  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (creandoPago) return // doble clic / reenvío: nunca crear un segundo pago
    creandoPago = true
    const submitBtn = form.querySelector('button[type="submit"]')
    if (submitBtn) submitBtn.disabled = true
    const moneda = document.getElementById('pago-moneda').value || 'MXN'
    const tcVal = document.getElementById('pago-tc').value
    const payload = {
      empresa_id: Number(document.getElementById('pago-empresa').value),
      proveedor_id: Number(document.getElementById('pago-proveedor').value),
      fecha_pago: document.getElementById('pago-fecha').value,
      monto: Number(document.getElementById('pago-monto').value),
      moneda,
      tipo_cambio_mxn: moneda === 'MXN' ? null : tcVal ? Number(tcVal) : null,
      metodo_pago_id: Number(document.getElementById('pago-metodo').value),
      referencia_bancaria: document.getElementById('pago-referencia').value.trim() || null
    }
    let pagoCreado = null
    try {
      const creada = await readJson(
        await window.apiFetch('/api/pagos', { method: 'POST', body: payload })
      )
      pagoCreado = creada.data || null
      const pagoId = pagoCreado?.id
      const facturaAplicarId = document.getElementById('pago-factura-aplicar').value
      let aplicoCompleto = false
      if (facturaAplicarId && pagoId) {
        const montoAplicar =
          Number(document.getElementById('pago-monto-aplicar').value) || payload.monto
        await readJson(
          await window.apiFetch(`/api/pagos/${pagoId}/aplicar`, {
            method: 'POST',
            body: { factura_id: facturaAplicarId, monto_aplicado: montoAplicar }
          })
        )
        const escala = 10 ** decDe(moneda)
        aplicoCompleto =
          Math.round(Number(montoAplicar) * escala) >= Math.round(Number(payload.monto) * escala)
      }
      // Comprobantes capturados en el alta: se suben al crear, en un solo paso
      const archivosAlta = [...(document.getElementById('pago-archivo-alta')?.files || [])]
      if (pagoId && archivosAlta.length) {
        const fallidos = []
        for (const archivo of archivosAlta) {
          try {
            await subirArchivoPago(pagoId, archivo)
          } catch {
            fallidos.push(archivo.name)
          }
        }
        if (fallidos.length) {
          throw new Error(`no se adjuntaron: ${fallidos.join(', ')}`)
        }
      }
      // Con la factura aplicada al 100% ya no hay paso de borrador: se procesa directo
      if (aplicoCompleto && pagoId) {
        await readJson(await window.apiFetch(`/api/pagos/${pagoId}/procesar`, { method: 'POST' }))
        toast('Pago procesado')
      } else {
        toast('Pago creado')
      }
      dialog.close()
      await load()
    } catch (error) {
      if (pagoCreado?.id) {
        // El pago ya existe: cerrar, avisar con folio y recargar (no reenviar)
        dialog.close()
        toast(
          `Pago ${pagoCreado.folio || pagoCreado.id} creado, pero ocurrió un error posterior: ${error.message}`,
          false
        )
        await load().catch(() => {})
        await pintarDetalle(pagoCreado.id).catch(() => {})
      } else {
        toast(error.message, false)
      }
    } finally {
      creandoPago = false
      if (submitBtn) submitBtn.disabled = false
    }
  })

  document.getElementById('pago-moneda').addEventListener('change', syncTcWrap)
  document
    .getElementById('pago-moneda')
    ?.addEventListener('change', () => fillFacturasAlta().catch(() => {}))
  document
    .getElementById('pago-proveedor')
    ?.addEventListener('change', () => fillFacturasAlta().catch(() => {}))
  document.getElementById('pago-empresa')?.addEventListener('change', (event) => {
    state.empresaId = event.target.value ? Number(event.target.value) : null
    empresaSelect.value = event.target.value
    state.page = 1
    fillFacturasAlta().catch(() => {})
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('pago-cancelar').addEventListener('click', () => dialog.close())
  document.getElementById('pagos-nuevo').addEventListener('click', () => {
    openCreate().catch((error) => toast(error.message, false))
  })

  const pintarDetalle = async (id) => {
    const pago = await readJson(await window.apiFetch(`/api/pagos/${id}`))
    const r = pago.data
    state.detalle = r
    document.getElementById('pago-detalle-folio').textContent =
      `${r.folio} — ${ESTADOS[r.estado] || r.estado}`
    document.getElementById('pago-detalle-info').innerHTML =
      `<div class="detalle-grid">` +
      campoDetallePago('Proveedor', r.proveedor ? r.proveedor.razon_social : '—') +
      campoDetallePago(
        'Fecha',
        r.fecha_pago ? new Date(r.fecha_pago).toLocaleDateString('es-MX') : '—'
      ) +
      campoDetallePago('Monto', money(r.monto, r.moneda, r.decimales_moneda)) +
      campoDetallePago('Moneda', r.moneda || '—') +
      campoDetallePago(
        'Tipo de cambio',
        Number(r.tipo_cambio_mxn) > 0 ? Number(r.tipo_cambio_mxn).toFixed(4) : '—'
      ) +
      campoDetallePago('Método', r.metodoPago?.nombre || '—') +
      campoDetallePago('Referencia', r.referencia_bancaria || '—') +
      campoDetallePago(
        'Saldo por aplicar',
        money(r.saldo_por_aplicar, r.moneda, r.decimales_moneda)
      ) +
      campoDetallePago('Creado por', r.creadoPor ? r.creadoPor.nombre_completo : '—') +
      (r.procesadoPor ? campoDetallePago('Procesado por', r.procesadoPor.nombre_completo) : '') +
      (r.motivo_cancelacion ? campoDetallePago('Motivo cancelación', r.motivo_cancelacion) : '') +
      `</div>`

    const esBorrador = r.estado === 'borrador'
    document.querySelector('#pago-aplicaciones-tabla tbody').innerHTML = (r.aplicaciones || [])
      .map(
        (a) => `
      <tr>
        <td>${escapeHtml(a.factura ? `${a.factura.serie}-${a.factura.folio}` : '—')}</td>
        <td>${escapeHtml(a.factura?.ordenCompra?.folio || '—')}</td>
        <td>${a.factura ? fechaCortaPago(a.factura.fecha_vencimiento) : '—'}</td>
        <td>${a.factura ? money(a.factura.total, a.factura.moneda, a.factura.decimales_moneda) : '—'}</td>
        <td>${money(a.monto_aplicado, r.moneda, r.decimales_moneda)}</td>
        <td>${esBorrador ? `<button type="button" data-quitar="${a.id}">Quitar</button>` : ''}</td>
      </tr>`
      )
      .join('')

    const puedeSubir = esBorrador || r.estado === 'procesado'
    document.getElementById('pago-subir-wrap').style.display = puedeSubir ? '' : 'none'
    const btnEnviar = document.getElementById('pago-enviar-comprobante')
    if (btnEnviar) btnEnviar.style.display = r.estado === 'procesado' ? '' : 'none'
    const docsPago = r.documentos || []
    document.getElementById('pago-documentos').innerHTML = docsPago.length
      ? docsPago
          .map(
            (d) => `
      <div class="adjunto-item">
        <span class="adjunto-badge adjunto-badge-${d.tipo}">${escapeHtml(d.tipo.toUpperCase())}</span>
        <span class="adjunto-nombre" title="${escapeHtml(d.nombre_original)}">${escapeHtml(d.nombre_original)}</span>
        <span class="adjunto-fecha">${escapeHtml(d.created_at ? new Date(d.created_at).toLocaleDateString('es-MX') : '')}</span>
        <a class="adjunto-btn" href="/api/pagos/${r.id}/documentos/${d.id}/descargar?inline=1" target="_blank" rel="noopener">Ver</a>
        <a class="adjunto-btn" href="/api/pagos/${r.id}/documentos/${d.id}/descargar?inline=0" target="_blank" rel="noopener">Descargar</a>
        ${puedeSubir ? `<button type="button" class="adjunto-btn adjunto-btn-danger" data-quitar-pago-doc="${d.id}">Quitar</button>` : ''}
      </div>`
          )
          .join('')
      : '<div class="adjunto-vacio"><i class="fa fa-paperclip" aria-hidden="true"></i> Sin documentos adjuntos</div>'

    document.getElementById('pago-procesar').style.display = esBorrador ? '' : 'none'
    document.getElementById('pago-cancelar-pago').style.display =
      r.estado === 'borrador' || r.estado === 'procesado' ? '' : 'none'
    const aplicarForm = document.getElementById('aplicar-form')
    aplicarForm.style.display = esBorrador && Number(r.saldo_por_aplicar) > 0 ? '' : 'none'
    if (esBorrador) {
      try {
        await loadDisponibles(r)
      } catch {
        // Sin disponibles el detalle igual abre (aplicaciones/documentos visibles)
      }
    }
    if (!detalle.open) detalle.showModal()
  }

  const loadDisponibles = async (pago) => {
    pintarPreviewFactura('aplicar-factura-preview', null)
    const select = document.getElementById('aplicar-factura')
    // Limpiar opciones del pago anterior antes de cargar: si la carga falla
    // no deben quedar facturas del pago previo seleccionables
    select.innerHTML = '<option value="">Seleccionar...</option>'
    state.disponiblesPago = []
    const data = await readJson(
      await window.apiFetch(
        `/api/pagos/facturas-disponibles?empresa_id=${pago.empresa_id}&proveedor_id=${pago.proveedor_id}&moneda=${pago.moneda}`
      )
    )
    const aplicadasIds = new Set(
      (pago.aplicaciones || []).map((a) => a.factura?.id).filter(Boolean)
    )
    state.disponiblesPago = data.data.filter((f) => !aplicadasIds.has(f.id))
    select.innerHTML =
      '<option value="">Seleccionar...</option>' +
      state.disponiblesPago
        .map(
          (f) =>
            `<option value="${f.id}">${escapeHtml(`${f.serie}-${f.folio}${f.ordenCompra?.folio ? ` — ${f.ordenCompra.folio}` : ''} — saldo ${f.saldo}`)}</option>`
        )
        .join('')
  }

  document.getElementById('pago-factura-aplicar')?.addEventListener('change', (event) => {
    const f = (state.facturasAlta || []).find((x) => String(x.id) === event.target.value)
    pintarPreviewFactura('pago-factura-preview', f || null)
    // Método sugerido: el de la orden (editable: es el instrumento real del pago)
    const metodoOrdenId = f?.ordenCompra?.metodo_pago_id
    const metodoSel = document.getElementById('pago-metodo')
    if (
      metodoOrdenId &&
      metodoSel &&
      [...metodoSel.options].some((o) => o.value === String(metodoOrdenId))
    ) {
      metodoSel.value = String(metodoOrdenId)
    }
    const montoPagoInput = document.getElementById('pago-monto')
    const montoAplicarInput = document.getElementById('pago-monto-aplicar')
    if (f) {
      const saldo = Number(f.saldo) || 0
      const montoPago = Number(montoPagoInput.value)
      const sugerido = montoPago > 0 ? Math.min(montoPago, saldo) : saldo
      montoAplicarInput.value = sugerido ? String(sugerido) : ''
      if (montoAplicarInput.value) montoPagoInput.value = montoAplicarInput.value
      montoPagoInput.readOnly = true
    } else {
      montoPagoInput.readOnly = false
    }
  })
  document.getElementById('pago-monto-aplicar')?.addEventListener('input', (event) => {
    if (document.getElementById('pago-factura-aplicar')?.value) {
      document.getElementById('pago-monto').value = event.target.value
    }
  })
  document.getElementById('pago-monto')?.addEventListener('input', (event) => {
    const facSel = document.getElementById('pago-factura-aplicar')
    const montoAplicarInput = document.getElementById('pago-monto-aplicar')
    if (!facSel?.value || montoAplicarInput.value) return
    const f = (state.facturasAlta || []).find((x) => String(x.id) === facSel.value)
    if (!f) return
    const monto = Number(event.target.value)
    montoAplicarInput.value = String(
      monto > 0 ? Math.min(monto, Number(f.saldo) || 0) : Number(f.saldo) || 0
    )
  })
  document.getElementById('aplicar-factura')?.addEventListener('change', (event) => {
    const f = (state.disponiblesPago || []).find((x) => String(x.id) === event.target.value)
    pintarPreviewFactura('aplicar-factura-preview', f || null)
    if (f) {
      const saldoPago = Number(state.detalle?.saldo_por_aplicar) || Number(f.saldo) || 0
      document.getElementById('aplicar-monto').value = String(
        Math.min(Number(f.saldo) || 0, saldoPago)
      )
    }
  })

  document.getElementById('aplicar-form').addEventListener('submit', async (event) => {
    event.preventDefault()
    const pagoId = state.detalle?.id
    if (!pagoId) return
    try {
      await readJson(
        await window.apiFetch(`/api/pagos/${pagoId}/aplicar`, {
          method: 'POST',
          body: {
            factura_id: document.getElementById('aplicar-factura').value,
            monto_aplicado: Number(document.getElementById('aplicar-monto').value)
          }
        })
      )
      toast('Aplicación registrada')
      document.getElementById('aplicar-monto').value = ''
      await pintarDetalle(pagoId)
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  const setupDropzonePago = (wrapId, inputId, etiquetaId) => {
    const wrap = document.getElementById(wrapId)
    const input = document.getElementById(inputId)
    const etiqueta = document.getElementById(etiquetaId)
    if (!wrap || !input || !etiqueta) return
    const refrescar = () => {
      const archivos = [...(input.files || [])]
      etiqueta.textContent = !archivos.length
        ? 'Sin archivos seleccionados'
        : archivos.length === 1
          ? archivos[0].name
          : `${archivos.length} archivos seleccionados`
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
  setupDropzonePago('pago-subir-wrap', 'pago-archivo', 'pago-seleccionado')
  setupDropzonePago('pago-subir-wrap-alta', 'pago-archivo-alta', 'pago-seleccionado-alta')

  document.getElementById('pago-archivo-alta')?.addEventListener('change', (event) => {
    const archivos = [...(event.target.files || [])]
    document.getElementById('pago-seleccionado-alta').textContent = !archivos.length
      ? 'Sin archivos seleccionados'
      : archivos.length === 1
        ? archivos[0].name
        : `${archivos.length} archivos seleccionados`
  })

  document.getElementById('pago-subir').addEventListener('click', async () => {
    const id = state.detalle?.id
    const input = document.getElementById('pago-archivo')
    const file = input.files?.[0]
    if (!id || !file) {
      toast('Selecciona un archivo PDF o XML', false)
      return
    }
    const formData = new FormData()
    formData.append('archivo', file)
    try {
      await readJson(
        await window.apiFetch(`/api/pagos/${id}/documentos`, { method: 'POST', body: formData })
      )
      toast('Documento adjunto registrado')
      input.value = ''
      document.getElementById('pago-seleccionado').textContent = 'Sin archivos seleccionados'
      await pintarDetalle(id)
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('pago-documentos').addEventListener('click', async (event) => {
    const btn = event.target.closest('[data-quitar-pago-doc]')
    if (!btn || !state.detalle) return
    const pagoId = state.detalle.id
    let motivo
    if (state.detalle.estado === 'procesado') {
      motivo = window.prompt(
        'Motivo de eliminar el comprobante de un pago procesado (queda en el historial):'
      )
      if (!motivo || !motivo.trim()) {
        toast('Sin motivo no se elimina un comprobante procesado', false)
        return
      }
    }
    try {
      await readJson(
        await window.apiFetch(`/api/pagos/${pagoId}/documentos/${btn.dataset.quitarPagoDoc}`, {
          method: 'DELETE',
          body: motivo ? { motivo: motivo.trim() } : undefined
        })
      )
      toast('Documento eliminado')
      await pintarDetalle(pagoId)
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('pago-enviar-comprobante')?.addEventListener('click', async () => {
    const r = state.detalle
    if (!r) return
    const correo = r.proveedor?.correo
    if (!correo) {
      toast(
        'El proveedor no tiene correo registrado: captura su correo antes de enviar el comprobante',
        false
      )
      return
    }
    if (!confirm(`Enviar el comprobante del pago ${r.folio} al correo ${correo}?`)) return
    const btn = document.getElementById('pago-enviar-comprobante')
    btn.disabled = true
    try {
      const resp = await readJson(
        await window.apiFetch(`/api/pagos/${r.id}/enviar-comprobante`, { method: 'POST' })
      )
      toast(resp.data?.advertencia || 'Comprobante enviado al proveedor', !resp.data?.advertencia)
      await pintarDetalle(r.id)
    } catch (error) {
      toast(error.message, false)
    } finally {
      btn.disabled = false
    }
  })

  document
    .querySelector('#pago-aplicaciones-tabla tbody')
    .addEventListener('click', async (event) => {
      const btn = event.target.closest('[data-quitar]')
      if (!btn || !state.detalle) return
      const pagoId = state.detalle.id
      try {
        await readJson(
          await window.apiFetch(`/api/pagos/${pagoId}/aplicaciones/${btn.dataset.quitar}`, {
            method: 'DELETE'
          })
        )
        toast('Aplicación eliminada')
        await pintarDetalle(pagoId)
        await load()
      } catch (error) {
        toast(error.message, false)
      }
    })

  const trasAccion = async (accion, body, mensaje) => {
    const pagoId = state.detalle?.id
    if (!pagoId) return
    try {
      await readJson(
        await window.apiFetch(`/api/pagos/${pagoId}/${accion}`, { method: 'POST', body })
      )
      toast(mensaje)
      await pintarDetalle(pagoId)
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  }

  document.getElementById('pago-procesar').addEventListener('click', () => {
    if (window.confirm('¿Procesar este pago? Debe estar aplicado al 100%.')) {
      trasAccion('procesar', {}, 'Pago procesado')
    }
  })
  document.getElementById('pago-cancelar-pago').addEventListener('click', () => {
    const motivo = prompt('Motivo de cancelación:')
    if (!motivo || !motivo.trim()) return
    trasAccion('cancelar', { motivo_cancelacion: motivo.trim() }, 'Pago cancelado')
  })
  document.getElementById('pago-cerrar').addEventListener('click', () => detalle.close())

  tbody.addEventListener('click', (event) => {
    const ver = event.target.closest('[data-ver]')
    if (ver) pintarDetalle(Number(ver.dataset.ver)).catch((error) => toast(error.message, false))
  })

  let searchTimer
  document.getElementById('pagos-search').addEventListener('input', (event) => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      state.search = event.target.value.trim()
      state.page = 1
      load().catch((error) => toast(error.message, false))
    }, 300)
  })
  document.getElementById('pagos-estado').addEventListener('change', (event) => {
    state.estado = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  empresaSelect.addEventListener('change', (event) => {
    state.empresaId = event.target.value ? Number(event.target.value) : null
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('pagos-prev').addEventListener('click', () => {
    if (state.page > 1) state.page -= 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('pagos-next').addEventListener('click', () => {
    if (state.page * state.limit < state.total) {
      state.page += 1
      load().catch((error) => toast(error.message, false))
    }
  })

  const empresasListas = window
    .apiFetch('/api/empresas/opciones')
    .then(readJson)
    .then(async (data) => {
      empresaSelect.innerHTML =
        '<option value="">Todas las empresas</option>' +
        data.data.map((e) => `<option value="${e.id}">${escapeHtml(e.nombre)}</option>`).join('')
      document.getElementById('pago-empresa').innerHTML =
        '<option value="">Selecciona una empresa</option>' +
        data.data.map((e) => `<option value="${e.id}">${escapeHtml(e.nombre)}</option>`).join('')
      await load()
    })
    .catch((error) => toast(error.message, false))

  // Entrada desde Facturas ("Pagar"): precarga proveedor/moneda/monto-saldo y factura a aplicar
  const pagarFacturaId = new URLSearchParams(window.location.search).get('pagar_factura')
  if (pagarFacturaId) {
    ;(async () => {
      await empresasListas
      const res = await readJson(
        await window.apiFetch(
          `/api/pagos/facturas-disponibles?factura_id=${encodeURIComponent(pagarFacturaId)}`
        )
      )
      const f = (res.data || [])[0]
      if (!f) throw new Error('La factura no está disponible para aplicar un pago')
      if (f.empresa_id) {
        state.empresaId = f.empresa_id
        empresaSelect.value = String(f.empresa_id)
      }
      await openCreate()
      document.getElementById('pago-proveedor').value = String(f.proveedor_id || '')
      const monSel = document.getElementById('pago-moneda')
      if (f.moneda && [...monSel.options].some((o) => o.value === f.moneda)) {
        monSel.value = f.moneda
      }
      syncTcWrap()
      const metodoSelPre = document.getElementById('pago-metodo')
      const metodoOrdenIdPre = f.ordenCompra?.metodo_pago_id
      if (
        metodoOrdenIdPre &&
        metodoSelPre &&
        [...metodoSelPre.options].some((o) => o.value === String(metodoOrdenIdPre))
      ) {
        metodoSelPre.value = String(metodoOrdenIdPre)
      }
      await fillFacturasAlta()
      const selFacturaAlta = document.getElementById('pago-factura-aplicar')
      // La lista general trae máx. 100 por vencimiento: si la factura origen
      // quedó fuera, se agrega su opción para no perder la precarga
      if (![...selFacturaAlta.options].some((o) => o.value === String(f.id))) {
        if (!state.facturasAlta.some((x) => x.id === f.id)) state.facturasAlta.push(f)
        selFacturaAlta.insertAdjacentHTML(
          'beforeend',
          `<option value="${f.id}">${escapeHtml(`${f.serie}-${f.folio}${f.ordenCompra?.folio ? ` — ${f.ordenCompra.folio}` : ''} — saldo ${f.saldo}`)}</option>`
        )
      }
      selFacturaAlta.value = f.id
      pintarPreviewFactura('pago-factura-preview', f)
      document.getElementById('pago-monto').value = f.saldo ?? ''
      document.getElementById('pago-monto-aplicar').value = f.saldo ?? ''
      document.getElementById('pago-monto').readOnly = true
    })().catch((error) => toast(error.message, false))
  }
})()
