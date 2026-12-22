;(function () {
  const state = {
    page: 1,
    limit: 10,
    search: '',
    estado: '',
    tipo: '',
    total: 0,
    empresaId: null,
    productos: [],
    detalle: null
  }
  const main = document.querySelector('[data-view="inventario-solicitudes-view"]')
  const canSolicitar = main?.dataset.canSolicitar === 'true'
  const canGestionar = main?.dataset.canGestionar === 'true'
  const tbody = document.querySelector('#solinv-table tbody')
  document.getElementById('solinv-size')?.addEventListener('change', (event) => {
    state.limit = Number(event.target.value)
    state.page = 1
    load()
  })
  const empresaSelect = document.getElementById('solinv-empresa')
  const dialog = document.getElementById('solinv-dialog')
  const form = document.getElementById('solinv-form')
  const detalle = document.getElementById('solinv-detalle')

  const ESTADOS = {
    pendiente_aprobacion: 'Pendiente',
    aprobada: 'Aprobada',
    rechazada: 'Rechazada',
    en_transito: 'En tránsito',
    completada: 'Completada',
    completada_parcial: 'Completada parcial',
    cancelada: 'Cancelada'
  }
  const ESTADO_TONOS = {
    pendiente_aprobacion: 'ambar',
    aprobada: 'verde',
    rechazada: 'rojo',
    en_transito: 'azul',
    completada: 'verde',
    completada_parcial: 'teal',
    cancelada: 'rojo'
  }
  const TIPOS = {
    consumo_interno: 'Consumo interno',
    traspaso: 'Traspaso',
    ajuste: 'Ajuste',
    merma: 'Merma'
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

  const postAccion = async (accion, body = {}) => {
    const id = state.detalle?.id
    const data = await readJson(
      await window.apiFetch(`/api/inventario/solicitudes/${id}/${accion}`, {
        method: 'POST',
        body
      })
    )
    return data.data
  }

  let solLoadSeq = 0

  const load = async () => {
    const seq = ++solLoadSeq
    const params = new URLSearchParams({
      page: state.page,
      limit: state.limit
    })
    if (state.empresaId) params.set('empresa_id', state.empresaId)
    if (state.search) params.set('search', state.search)
    if (state.estado) params.set('estado', state.estado)
    if (state.tipo) params.set('tipo', state.tipo)
    const data = await readJson(await window.apiFetch(`/api/inventario/solicitudes?${params}`))
    if (seq !== solLoadSeq) return
    state.total = data.total
    const maxPage = Math.max(1, Math.ceil(state.total / state.limit))
    if (state.page > maxPage) {
      state.page = maxPage
      return load()
    }
    window.paginacion.actualizar({
      infoId: 'solinv-page',
      prevId: 'solinv-prev',
      nextId: 'solinv-next',
      page: data.page,
      total: data.total,
      limit: state.limit
    })
    tbody.innerHTML = data.data
      .map(
        (row) => `
      <tr>
        <td>${escapeHtml(row.folio)}</td>
        <td>${escapeHtml(TIPOS[row.tipo] || row.tipo)}</td>
        <td>${escapeHtml(row.almacenOrigen ? row.almacenOrigen.codigo : '')}</td>
        <td>${escapeHtml(
          row.tipo === 'traspaso'
            ? row.almacenDestino
              ? row.almacenDestino.codigo
              : '—'
            : row.centroCosto
              ? row.centroCosto.clave
              : '—'
        )}</td>
        <td>${escapeHtml(row.solicitante ? row.solicitante.nombre_completo : '')}</td>
        <td>${window.estadoPill(ESTADOS[row.estado] || row.estado, ESTADO_TONOS[row.estado])}</td>
        <td><button type="button" data-ver="${row.id}">Ver</button></td>
      </tr>`
      )
      .join('')
  }

  let almacenDefaultId = null
  const almacenesPorId = new Map()
  const loadAlmacenes = async () => {
    const origen = document.getElementById('solinv-origen')
    const destino = document.getElementById('solinv-destino')
    const empresaData = await readJson(
      await window.apiFetch(
        state.empresaId
          ? `/api/almacenes/opciones?empresa_id=${state.empresaId}`
          : '/api/almacenes/opciones'
      )
    )
    const todosData = await readJson(await window.apiFetch('/api/almacenes/opciones'))
    almacenesPorId.clear()
    for (const a of todosData.data) almacenesPorId.set(Number(a.id), a)
    const optsEmpresa = empresaData.data
      .map(
        (a) =>
          `<option value="${a.id}">${escapeHtml(`${a.codigo} — ${a.nombre}${state.empresaId || !a.empresa ? '' : ` (${a.empresa.nombre})`}`)}</option>`
      )
      .join('')
    origen.innerHTML = '<option value="">Seleccionar...</option>' + optsEmpresa
    // Destino de traspaso: almacenes de todas las empresas del usuario (con su empresa en la etiqueta)
    const optsDestino = todosData.data
      .map(
        (a) =>
          `<option value="${a.id}">${escapeHtml(`${a.codigo} — ${a.nombre}${a.empresa ? ` (${a.empresa.nombre})` : ''}`)}</option>`
      )
      .join('')
    destino.innerHTML = '<option value="">Seleccionar...</option>' + optsDestino
    const predeterminado = empresaData.data.find((a) => a.es_default)
    almacenDefaultId = predeterminado ? predeterminado.id : null
    if (predeterminado) origen.value = String(predeterminado.id)
  }

  const loadCentros = async (empresaIdOverride) => {
    const centro = document.getElementById('solinv-centro')
    const empresaId = empresaIdOverride ?? state.empresaId
    const data = await readJson(
      await window.apiFetch(
        empresaId
          ? `/api/centros-costos/opciones?empresa_id=${empresaId}`
          : '/api/centros-costos/opciones'
      )
    )
    centro.innerHTML =
      '<option value="">Seleccionar...</option>' +
      data.data
        .map((c) => `<option value="${c.id}">${escapeHtml(`${c.clave} — ${c.nombre}`)}</option>`)
        .join('')
  }

  const loadProductos = async () => {
    const data = await readJson(
      await window.apiFetch(
        state.empresaId
          ? `/api/productos/opciones?empresa_id=${state.empresaId}`
          : '/api/productos/opciones'
      )
    )
    state.productos = data.data
    document
      .querySelectorAll('#solinv-detalles [data-prod-input]')
      .forEach((input) => enlazarFilaSolinv(input))
  }

  const labelProdSolinv = (p) => {
    const code = p.sku || ''
    return code ? `${code} — ${p.nombre}` : p.nombre
  }

  const itemsSolinv = () =>
    state.productos
      .filter((p) => p.controla_inventario)
      .map((p) => ({
        id: p.id,
        label: labelProdSolinv(p),
        permiteDecimales: p.unidadMedida?.permite_decimales
      }))

  let solRefSeq = 0

  const enlazarFilaSolinv = (input) => {
    const list = input.closest('.accion-fila')?.querySelector('datalist[data-prod-list]')
    const prevId = window.comboCatalogo.idDe(input)
    window.comboCatalogo.fijar(input, list, itemsSolinv(), prevId, (item, inp) => {
      const cantInput = inp.closest('.accion-fila')?.querySelector('[data-cant]')
      if (cantInput && item) {
        const entera = item.permiteDecimales === false
        cantInput.step = entera ? '1' : '0.01'
        cantInput.min = entera ? '1' : '0.01'
      }
    })
  }

  const productoLabel = (p) => {
    const code = p.sku || ''
    const base = code ? `${code} — ${p.nombre}` : p.nombre
    return escapeHtml(p.controla_inventario ? base : `${base} (no inventariable)`)
  }

  const actualizarQuitarSolinv = () => {
    const botones = [...document.querySelectorAll('#solinv-detalles button[data-quitar]')]
    botones.forEach((btn) => {
      btn.disabled = botones.length <= 1
    })
  }

  const addDetalleRow = () => {
    const cont = document.getElementById('solinv-detalles')
    const div = document.createElement('div')
    div.className = 'concepto-card'
    div.innerHTML = `
      <div class="accion-fila">
      <input type="text" data-prod-input list="sol-ref-list-${++solRefSeq}" placeholder="Buscar producto..." autocomplete="off" required aria-label="Producto">
      <datalist data-prod-list id="sol-ref-list-${solRefSeq}"></datalist>
      <input type="number" data-cant min="0.01" step="0.01" placeholder="Cantidad" required>
      <button type="button" data-quitar>Quitar</button>
      </div>`
    cont.appendChild(div)
    enlazarFilaSolinv(div.querySelector('[data-prod-input]'))
    actualizarQuitarSolinv()
  }

  const aplicarTipoCrear = () => {
    const tipo = document.getElementById('solinv-tipo-crear').value
    const esConsumo = tipo === 'consumo_interno'
    const esTraspaso = tipo === 'traspaso'
    document.getElementById('solinv-destino-wrap').style.display = esTraspaso ? '' : 'none'
    document.getElementById('solinv-centro-wrap').style.display = esConsumo ? '' : 'none'
    document.getElementById('solinv-destino-wrap').classList.toggle('req', esTraspaso)
    document.getElementById('solinv-destino-wrap').classList.toggle('opt', !esTraspaso)
    document.getElementById('solinv-centro-wrap').classList.toggle('req', esConsumo)
    document.getElementById('solinv-centro-wrap').classList.toggle('opt', !esConsumo)
    document.getElementById('solinv-destino').required = esTraspaso
    document.getElementById('solinv-centro').required = esConsumo
  }

  const openCreate = () => {
    form.reset()
    if (almacenDefaultId) document.getElementById('solinv-origen').value = String(almacenDefaultId)
    document.getElementById('solinv-tipo-crear').value = 'consumo_interno'
    aplicarTipoCrear()
    const cont = document.getElementById('solinv-detalles')
    cont.innerHTML = ''
    addDetalleRow()
    dialog.showModal()
  }

  let solSubmitEnCurso = false

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (solSubmitEnCurso) return
    const rows = [...document.querySelectorAll('#solinv-detalles .accion-fila')]
    const detalles = rows.map((row) => ({
      producto_id: window.comboCatalogo.idDe(row.querySelector('[data-prod-input]')),
      cantidad_solicitada: Number(row.querySelector('[data-cant]').value)
    }))
    if (!detalles.length || detalles.some((d) => !d.producto_id || !(d.cantidad_solicitada > 0))) {
      toast('Selecciona un producto de la lista y completa la cantidad en cada renglón', false)
      return
    }
    const tipo = document.getElementById('solinv-tipo-crear').value
    const destinoVal = document.getElementById('solinv-destino').value
    const centroVal = document.getElementById('solinv-centro').value
    const origenIdVal = Number(document.getElementById('solinv-origen').value)
    const payload = {
      // Sin empresa en el filtro, la empresa se deriva del almacén origen elegido
      empresa_id: state.empresaId ?? almacenesPorId.get(origenIdVal)?.empresa_id ?? null,
      tipo,
      almacen_origen_id: origenIdVal,
      almacen_destino_id: tipo === 'traspaso' && destinoVal ? Number(destinoVal) : null,
      centro_costo_id: tipo === 'consumo_interno' && centroVal ? Number(centroVal) : null,
      comentario: document.getElementById('solinv-comentario').value.trim() || null,
      detalles
    }
    const submitBtn = event.target.querySelector('button[type="submit"]')
    solSubmitEnCurso = true
    if (submitBtn) submitBtn.disabled = true
    try {
      await readJson(
        await window.apiFetch('/api/inventario/solicitudes', { method: 'POST', body: payload })
      )
      toast('Solicitud creada')
      dialog.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    } finally {
      solSubmitEnCurso = false
      if (submitBtn) submitBtn.disabled = false
    }
  })

  document.getElementById('solinv-tipo-crear').addEventListener('change', aplicarTipoCrear)
  document.getElementById('solinv-origen')?.addEventListener('change', (event) => {
    // Sin empresa en el filtro ("Todas"), los centros se recargan de la empresa del almacén elegido
    if (state.empresaId) return
    const almacen = almacenesPorId.get(Number(event.target.value))
    if (almacen?.empresa_id) {
      loadCentros(almacen.empresa_id).catch((error) => toast(error.message, false))
    }
  })
  document.getElementById('solinv-agregar-prod').addEventListener('click', addDetalleRow)

  document.getElementById('solinv-detalles').addEventListener('click', (event) => {
    if (event.target.matches('[data-quitar]')) {
      const tarjeta = event.target.closest('.concepto-card')
      const fila = event.target.closest('.accion-fila')
      ;(tarjeta || fila)?.remove()
      actualizarQuitarSolinv()
    }
  })
  document.getElementById('solinv-cancelar').addEventListener('click', () => dialog.close())
  const nuevaBtn = document.getElementById('solinv-nueva')
  if (nuevaBtn) {
    if (!canSolicitar) nuevaBtn.style.display = 'none'
    nuevaBtn.addEventListener('click', () => openCreate())
  }

  const sumaEtapa = (det, etapa) =>
    (det.movimientos || [])
      .filter((m) => m.etapa_solicitud === etapa)
      .reduce((acc, m) => acc + Number(m.cantidad), 0)

  const pintarDetalle = async (id) => {
    const sol = await readJson(await window.apiFetch(`/api/inventario/solicitudes/${id}`))
    const r = sol.data
    state.detalle = r
    document.getElementById('solinv-detalle-folio').textContent =
      `${r.folio} — ${ESTADOS[r.estado] || r.estado}`
    const campo = (etiqueta, valor, full = false) =>
      `<div class="detalle-campo${full ? ' full' : ''}"><span class="etiqueta">${etiqueta}</span><span class="valor">${escapeHtml(valor)}</span></div>`
    document.getElementById('solinv-detalle-info').innerHTML =
      `<div class="detalle-grid">` +
      campo('Tipo', TIPOS[r.tipo] || r.tipo) +
      campo(
        'Almacén origen',
        r.almacenOrigen ? `${r.almacenOrigen.codigo} — ${r.almacenOrigen.nombre}` : '—'
      ) +
      (r.tipo === 'traspaso'
        ? campo(
            'Almacén destino',
            r.almacenDestino ? `${r.almacenDestino.codigo} — ${r.almacenDestino.nombre}` : '—'
          )
        : campo(
            'Centro de costo',
            r.centroCosto ? `${r.centroCosto.clave} — ${r.centroCosto.nombre}` : '—'
          )) +
      campo('Solicitante', r.solicitante ? r.solicitante.nombre_completo : '—') +
      campo('Decidió', r.decididoPor ? r.decididoPor.nombre_completo : '—') +
      campo('Despachó', r.despachadoPor ? r.despachadoPor.nombre_completo : '—') +
      campo('Recibió', r.recibidoPor ? r.recibidoPor.nombre_completo : '—') +
      campo('Comentario', r.comentario || '—', true) +
      (r.motivo_rechazo ? campo('Motivo rechazo', r.motivo_rechazo, true) : '') +
      (r.motivo_cancelacion ? campo('Motivo cancelación', r.motivo_cancelacion, true) : '') +
      `</div>`

    document.querySelector('#solinv-detalle-tabla tbody').innerHTML = (r.detalles || [])
      .map(
        (d) => `
      <tr>
        <td>${escapeHtml(d.producto?.sku || '—')}</td>
        <td>${escapeHtml(d.producto?.nombre || '—')}</td>
        <td>${d.cantidad_solicitada}</td>
        <td>${sumaEtapa(d, 'surtido')}</td>
        <td>${sumaEtapa(d, 'recepcion_traspaso')}</td>
      </tr>`
      )
      .join('')

    document.getElementById('solinv-historial').innerHTML = (r.historial || [])
      .map(
        (h) =>
          `<li>${escapeHtml(h.fecha ? new Date(h.fecha).toLocaleString() : '')} — ${escapeHtml(h.estado_anterior || 'inicio')} → <strong>${escapeHtml(h.estado_nuevo)}</strong>${h.comentario ? ` (${escapeHtml(h.comentario)})` : ''}</li>`
      )
      .join('')

    const pendiente = r.estado === 'pendiente_aprobacion'
    const puedeGestionar = canGestionar
    document.getElementById('solinv-aprobar').style.display =
      puedeGestionar && pendiente ? '' : 'none'
    document.getElementById('solinv-rechazar').style.display =
      puedeGestionar && pendiente ? '' : 'none'
    document.getElementById('solinv-despachar').style.display =
      puedeGestionar && r.estado === 'aprobada' ? '' : 'none'
    document.getElementById('solinv-recibir').style.display =
      puedeGestionar && r.estado === 'en_transito' ? '' : 'none'
    document.getElementById('solinv-cancelar-sol').style.display =
      puedeGestionar && (pendiente || r.estado === 'aprobada' || r.estado === 'en_transito')
        ? ''
        : 'none'
    if (!detalle.open) detalle.showModal()
  }

  const trasAccion = async (accion, body, mensaje) => {
    try {
      await postAccion(accion, body)
      toast(mensaje)
      await pintarDetalle(state.detalle.id)
      await load()
      return true
    } catch (error) {
      toast(error.message, false)
      return false
    }
  }

  document.getElementById('solinv-aprobar').addEventListener('click', () => {
    trasAccion('aprobar', {}, 'Solicitud aprobada')
  })
  document.getElementById('solinv-rechazar').addEventListener('click', () => {
    const motivo = prompt('Motivo del rechazo:')
    if (!motivo || !motivo.trim()) return
    trasAccion('rechazar', { motivo_rechazo: motivo.trim() }, 'Solicitud rechazada')
  })
  document.getElementById('solinv-cancelar-sol').addEventListener('click', () => {
    const motivo = prompt('Motivo de cancelación:')
    if (!motivo || !motivo.trim()) return
    trasAccion('cancelar', { motivo_cancelacion: motivo.trim() }, 'Solicitud cancelada')
  })
  document.getElementById('solinv-cerrar').addEventListener('click', () => detalle.close())

  const abrirCantidades = (dialogId, contId, valores) => {
    const cont = document.getElementById(contId)
    cont.innerHTML = (state.detalle.detalles || [])
      .map(
        (d, i) => `
      <div class="concepto-card">
        <div class="accion-fila">
          <span>${productoLabel(d.producto || {})}</span>
          <input type="number" data-det="${d.id}" min="0" step="${d.producto?.unidadMedida?.permite_decimales === false ? '1' : '0.01'}" value="${valores[i]}" required aria-label="Cantidad de ${productoLabel(d.producto || {})}">
        </div>
      </div>`
      )
      .join('')
    document.getElementById(dialogId).showModal()
  }

  const leerCantidades = (contId) =>
    [...document.querySelectorAll(`#${contId} input[data-det]`)].map((input) => ({
      detalle_id: Number(input.dataset.det),
      cantidad: Number(input.value || 0)
    }))

  document.getElementById('solinv-despachar').addEventListener('click', () => {
    abrirCantidades(
      'despacho-dialog',
      'despacho-filas',
      (state.detalle.detalles || []).map((d) => d.cantidad_solicitada)
    )
  })
  document.getElementById('despacho-form').addEventListener('submit', async (event) => {
    event.preventDefault()
    const ok = await trasAccion(
      'despachar',
      { detalles: leerCantidades('despacho-filas') },
      'Despacho registrado'
    )
    if (ok) document.getElementById('despacho-dialog').close()
  })
  document.getElementById('despacho-cancelar').addEventListener('click', () => {
    document.getElementById('despacho-dialog').close()
  })

  document.getElementById('solinv-recibir').addEventListener('click', () => {
    abrirCantidades(
      'recepcion-inv-dialog',
      'recepcion-inv-filas',
      (state.detalle.detalles || []).map((d) => sumaEtapa(d, 'surtido'))
    )
  })
  document.getElementById('recepcion-inv-form').addEventListener('submit', async (event) => {
    event.preventDefault()
    const ok = await trasAccion(
      'recibir',
      { detalles: leerCantidades('recepcion-inv-filas') },
      'Recepción registrada'
    )
    if (ok) document.getElementById('recepcion-inv-dialog').close()
  })
  document.getElementById('recepcion-inv-cancelar').addEventListener('click', () => {
    document.getElementById('recepcion-inv-dialog').close()
  })

  tbody.addEventListener('click', (event) => {
    const ver = event.target.closest('[data-ver]')
    if (ver) pintarDetalle(Number(ver.dataset.ver)).catch((error) => toast(error.message, false))
  })

  let searchTimer
  document.getElementById('solinv-search').addEventListener('input', (event) => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      state.search = event.target.value.trim()
      state.page = 1
      load().catch((error) => toast(error.message, false))
    }, 300)
  })
  document.getElementById('solinv-estado').addEventListener('change', (event) => {
    state.estado = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('solinv-tipo').addEventListener('change', (event) => {
    state.tipo = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  empresaSelect.addEventListener('change', async (event) => {
    state.empresaId = event.target.value ? Number(event.target.value) : null
    state.page = 1
    try {
      await loadAlmacenes()
      await loadCentros()
      await loadProductos()
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })
  document.getElementById('solinv-prev').addEventListener('click', () => {
    if (state.page > 1) state.page -= 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('solinv-next').addEventListener('click', () => {
    if (state.page * state.limit < state.total) {
      state.page += 1
      load().catch((error) => toast(error.message, false))
    }
  })

  window
    .apiFetch('/api/empresas/opciones')
    .then(readJson)
    .then(async (data) => {
      empresaSelect.innerHTML =
        '<option value="">Todas las empresas</option>' +
        data.data.map((e) => `<option value="${e.id}">${escapeHtml(e.nombre)}</option>`).join('')
      state.empresaId = null
      empresaSelect.value = ''
      await loadAlmacenes()
      await loadCentros()
      await loadProductos()
      return load()
    })
    .catch((error) => toast(error.message, false))
})()
