;(function () {
  const state = {
    page: 1,
    limit: 10,
    search: '',
    total: 0,
    empresaId: null,
    almacenId: '',
    tab: 'existencias'
  }
  const main = document.querySelector('[data-view="inventario-view"]')
  const canGestionar = main?.dataset.canGestionar === 'true'
  const tbody = document.querySelector('#inventario-table tbody')
  const movTbody = document.querySelector('#inventario-movimientos-table tbody')
  const pageLabel = document.getElementById('inventario-page')
  const empresaSelect = document.getElementById('inventario-empresa')
  const almacenSelect = document.getElementById('inventario-almacen')
  const dialog = document.getElementById('ajuste-dialog')
  const form = document.getElementById('ajuste-form')
  const salidaDialog = document.getElementById('salida-dialog')
  const salidaForm = document.getElementById('salida-form')

  const escapeHtml = (value) =>
    String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')

  const moneyMx = (value) =>
    Number(value || 0).toLocaleString('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 4,
      maximumFractionDigits: 4
    })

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

  const prodLabel = (p) => {
    if (!p) return '—'
    const code = p.sku || ''
    return escapeHtml(code ? `${code} — ${p.nombre}` : p.nombre)
  }

  const loadMovimientos = async () => {
    if (!state.empresaId) {
      movTbody.innerHTML = ''
      return
    }
    const params = new URLSearchParams({ page: 1, limit: 20, empresa_id: state.empresaId })
    if (state.almacenId) params.set('almacen_id', state.almacenId)
    const data = await readJson(await window.apiFetch(`/api/inventario/movimientos?${params}`))
    movTbody.innerHTML = data.data
      .map(
        (row) => `
      <tr>
        <td>${escapeHtml(row.created_at ? new Date(row.created_at).toLocaleString() : '')}</td>
        <td>${escapeHtml(row.tipo)}</td>
        <td>${prodLabel(row.producto)}</td>
        <td>${escapeHtml(row.almacen ? `${row.almacen.codigo} — ${row.almacen.nombre}` : '')}</td>
        <td>${escapeHtml(row.centroCosto ? row.centroCosto.clave : '—')}</td>
        <td>${row.cantidad}</td>
        <td>${row.costo_unitario_mxn ?? '—'}</td>
        <td>${escapeHtml(row.usuario ? row.usuario.nombre_completo : '')}</td>
        <td>${escapeHtml(row.comentario || '')}</td>
      </tr>`
      )
      .join('')
  }

  const load = async () => {
    if (!state.empresaId) {
      tbody.innerHTML = ''
      pageLabel.textContent = '1'
      state.total = 0
      return
    }
    const params = new URLSearchParams({
      page: state.page,
      limit: state.limit,
      empresa_id: state.empresaId
    })
    if (state.almacenId) params.set('almacen_id', state.almacenId)
    if (state.search) params.set('search', state.search)
    const data = await readJson(await window.apiFetch(`/api/inventario/existencias?${params}`))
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
        <td>${prodLabel(row.producto)}</td>
        <td>${escapeHtml(row.almacen ? `${row.almacen.codigo} — ${row.almacen.nombre}` : '')}</td>
        <td>${row.cantidad_existente}</td>
        <td>${moneyMx(row.costo_promedio_mxn)}</td>
        <td>${moneyMx(row.valor_total)}</td>
        <td>${escapeHtml(row.producto?.unidadMedida ? row.producto.unidadMedida.nombre : '—')}</td>
        <td>
          ${
            canGestionar
              ? `<button type="button" data-ajuste="${row.almacen_id}:${row.producto_id}">Ajuste</button>
          <button type="button" data-salida="${row.almacen_id}:${row.producto_id}">Salida</button>`
              : ''
          }
        </td>
      </tr>`
      )
      .join('')
    if (state.tab === 'movimientos') await loadMovimientos()
  }

  const setTab = async (tab) => {
    state.tab = tab
    const esMovimientos = tab === 'movimientos'
    document.getElementById('inv-panel-existencias').hidden = esMovimientos
    document.getElementById('inv-panel-movimientos').hidden = !esMovimientos
    const btnExistencias = document.getElementById('inv-tab-existencias')
    const btnMovimientos = document.getElementById('inv-tab-movimientos')
    btnExistencias.classList.toggle('activo', !esMovimientos)
    btnMovimientos.classList.toggle('activo', esMovimientos)
    btnExistencias.setAttribute('aria-selected', String(!esMovimientos))
    btnMovimientos.setAttribute('aria-selected', String(esMovimientos))
    if (esMovimientos) await loadMovimientos()
  }

  document.getElementById('inv-tab-existencias')?.addEventListener('click', () => {
    setTab('existencias').catch((error) => toast(error.message, false))
  })
  document.getElementById('inv-tab-movimientos')?.addEventListener('click', () => {
    setTab('movimientos').catch((error) => toast(error.message, false))
  })

  const loadAlmacenes = async () => {
    almacenSelect.innerHTML = '<option value="">Todos los almacenes</option>'
    state.almacenId = ''
    if (!state.empresaId) return
    const data = await readJson(
      await window.apiFetch(`/api/almacenes/opciones?empresa_id=${state.empresaId}`)
    )
    almacenSelect.innerHTML =
      '<option value="">Todos los almacenes</option>' +
      data.data
        .map((a) => `<option value="${a.id}">${escapeHtml(`${a.codigo} — ${a.nombre}`)}</option>`)
        .join('')
  }

  const openAjuste = (almacenId, productoId) => {
    form.reset()
    document.getElementById('ajuste-almacen').value = almacenId
    document.getElementById('ajuste-producto').value = productoId
    const fila = tbody.querySelector(`[data-ajuste="${almacenId}:${productoId}"]`)
    const etiqueta = fila ? fila.closest('tr').querySelector('td').textContent : ''
    document.getElementById('ajuste-titulo').textContent = `Ajuste — ${etiqueta}`
    dialog.showModal()
  }

  const etiquetaFila = (almacenId, productoId) => {
    const fila = tbody.querySelector(`[data-ajuste="${almacenId}:${productoId}"]`)
    return fila ? fila.closest('tr').querySelector('td').textContent : ''
  }

  const openSalida = async (almacenId, productoId) => {
    salidaForm.reset()
    document.getElementById('salida-almacen').value = almacenId
    document.getElementById('salida-producto').value = productoId
    document.getElementById('salida-titulo').textContent =
      `Salida — ${etiquetaFila(almacenId, productoId)}`
    const centroSelect = document.getElementById('salida-centro')
    const data = await readJson(
      await window.apiFetch(`/api/centros-costos/opciones?empresa_id=${state.empresaId}`)
    )
    centroSelect.innerHTML =
      '<option value="">Seleccionar...</option>' +
      data.data
        .map((c) => `<option value="${c.id}">${escapeHtml(`${c.clave} — ${c.nombre}`)}</option>`)
        .join('')
    salidaDialog.showModal()
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const payload = {
      almacen_id: Number(document.getElementById('ajuste-almacen').value),
      producto_id: Number(document.getElementById('ajuste-producto').value),
      tipo: document.getElementById('ajuste-tipo').value,
      cantidad: Number(document.getElementById('ajuste-cantidad').value),
      costo_unitario_mxn: document.getElementById('ajuste-costo').value
        ? Number(document.getElementById('ajuste-costo').value)
        : null,
      comentario: document.getElementById('ajuste-comentario').value.trim() || null
    }
    try {
      await readJson(
        await window.apiFetch('/api/inventario/ajustes', { method: 'POST', body: payload })
      )
      toast('Ajuste registrado')
      dialog.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('ajuste-cancelar').addEventListener('click', () => dialog.close())

  salidaForm.addEventListener('submit', async (event) => {
    event.preventDefault()
    const payload = {
      almacen_id: Number(document.getElementById('salida-almacen').value),
      producto_id: Number(document.getElementById('salida-producto').value),
      centro_costo_id: Number(document.getElementById('salida-centro').value),
      cantidad: Number(document.getElementById('salida-cantidad').value),
      comentario: document.getElementById('salida-comentario').value.trim() || null
    }
    try {
      await readJson(
        await window.apiFetch('/api/inventario/salidas', { method: 'POST', body: payload })
      )
      toast('Salida registrada')
      salidaDialog.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('salida-cancelar').addEventListener('click', () => salidaDialog.close())

  // --- Movimiento directo sin solicitud (entrada/merma/traspaso/salida/ajuste libres) ---
  const movDialog = document.getElementById('movimiento-dialog')
  const movForm = document.getElementById('movimiento-form')

  const loadMovimientoOpciones = async () => {
    if (!state.empresaId) return
    const fetchJson = async (url) => readJson(await window.apiFetch(url))
    const [almsEmp, almsAll, prods, centros] = await Promise.all([
      fetchJson(`/api/almacenes/opciones?empresa_id=${state.empresaId}`),
      fetchJson('/api/almacenes/opciones'),
      fetchJson(`/api/productos/opciones?empresa_id=${state.empresaId}`),
      fetchJson(`/api/centros-costos/opciones?empresa_id=${state.empresaId}`)
    ])
    document.getElementById('mov-origen').innerHTML =
      '<option value="">Seleccionar...</option>' +
      almsEmp.data
        .map((a) => `<option value="${a.id}">${escapeHtml(`${a.codigo} — ${a.nombre}`)}</option>`)
        .join('')
    document.getElementById('mov-destino').innerHTML =
      '<option value="">Seleccionar...</option>' +
      almsAll.data
        .map(
          (a) =>
            `<option value="${a.id}">${escapeHtml(`${a.codigo} — ${a.nombre}${a.empresa ? ` (${a.empresa.nombre})` : ''}`)}</option>`
        )
        .join('')
    document.getElementById('mov-producto').innerHTML =
      '<option value="">Seleccionar...</option>' +
      prods.data
        .map(
          (p) =>
            `<option value="${p.id}"${p.controla_inventario ? '' : ' disabled'}>${prodLabel(p)}${p.controla_inventario ? '' : ' (no inventariable)'}</option>`
        )
        .join('')
    document.getElementById('mov-centro').innerHTML =
      '<option value="">Seleccionar...</option>' +
      centros.data
        .map((c) => `<option value="${c.id}">${escapeHtml(`${c.clave} — ${c.nombre}`)}</option>`)
        .join('')
  }

  const aplicarTipoMov = () => {
    const tipo = document.getElementById('mov-tipo').value
    const esTraspaso = tipo === 'traspaso'
    const esSalida = tipo === 'salida'
    const conCosto = tipo === 'entrada' || tipo === 'ajuste_positivo'
    document.getElementById('mov-destino-wrap').style.display = esTraspaso ? '' : 'none'
    document.getElementById('mov-destino').required = esTraspaso
    document.getElementById('mov-centro-wrap').style.display = esSalida ? '' : 'none'
    document.getElementById('mov-centro').required = esSalida
    document.getElementById('mov-costo-wrap').style.display = conCosto ? '' : 'none'
  }

  const openMovimiento = () => {
    movForm.reset()
    document.getElementById('mov-tipo').value = 'entrada'
    aplicarTipoMov()
    movDialog.showModal()
  }

  document.getElementById('mov-tipo')?.addEventListener('change', aplicarTipoMov)
  document.getElementById('mov-cancelar')?.addEventListener('click', () => movDialog.close())
  document.getElementById('inventario-nuevo-mov')?.addEventListener('click', openMovimiento)

  movForm?.addEventListener('submit', async (event) => {
    event.preventDefault()
    const tipo = document.getElementById('mov-tipo').value
    const productoId = Number(document.getElementById('mov-producto').value)
    const origenId = Number(document.getElementById('mov-origen').value)
    const cantidad = Number(document.getElementById('mov-cantidad').value)
    const costoVal = document.getElementById('mov-costo').value
    const costo = costoVal ? Number(costoVal) : null
    const comentario = document.getElementById('mov-comentario').value.trim() || null
    let url
    let body
    if (tipo === 'entrada') {
      url = '/api/inventario/entradas'
      body = {
        almacen_id: origenId,
        producto_id: productoId,
        cantidad,
        costo_unitario_mxn: costo,
        comentario
      }
    } else if (tipo === 'salida') {
      url = '/api/inventario/salidas'
      body = {
        almacen_id: origenId,
        producto_id: productoId,
        centro_costo_id: Number(document.getElementById('mov-centro').value),
        cantidad,
        comentario
      }
    } else if (tipo === 'merma') {
      url = '/api/inventario/mermas'
      body = { almacen_id: origenId, producto_id: productoId, cantidad, comentario }
    } else if (tipo === 'traspaso') {
      url = '/api/inventario/traspasos-directos'
      body = {
        almacen_origen_id: origenId,
        almacen_destino_id: Number(document.getElementById('mov-destino').value),
        producto_id: productoId,
        cantidad,
        comentario
      }
    } else {
      url = '/api/inventario/ajustes'
      body = {
        almacen_id: origenId,
        producto_id: productoId,
        tipo,
        cantidad,
        costo_unitario_mxn: costo,
        comentario
      }
    }
    try {
      await readJson(await window.apiFetch(url, { method: 'POST', body }))
      toast('Movimiento registrado')
      movDialog.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  tbody.addEventListener('click', (event) => {
    const salidaBtn = event.target.closest('[data-salida]')
    if (salidaBtn) {
      const [almacenId, productoId] = salidaBtn.dataset.salida.split(':')
      openSalida(almacenId, productoId).catch((error) => toast(error.message, false))
      return
    }
    const btn = event.target.closest('[data-ajuste]')
    if (!btn) return
    const [almacenId, productoId] = btn.dataset.ajuste.split(':')
    openAjuste(almacenId, productoId)
  })

  let searchTimer
  document.getElementById('inventario-search').addEventListener('input', (event) => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      state.search = event.target.value.trim()
      state.page = 1
      load().catch((error) => toast(error.message, false))
    }, 300)
  })
  almacenSelect.addEventListener('change', (event) => {
    state.almacenId = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  empresaSelect.addEventListener('change', async (event) => {
    state.empresaId = event.target.value ? Number(event.target.value) : null
    state.page = 1
    try {
      await loadAlmacenes()
      loadMovimientoOpciones().catch((error) => toast(error.message, false))
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })
  document.getElementById('inventario-prev').addEventListener('click', () => {
    if (state.page > 1) state.page -= 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('inventario-next').addEventListener('click', () => {
    if (state.page * state.limit < state.total) {
      state.page += 1
      load().catch((error) => toast(error.message, false))
    }
  })

  window
    .apiFetch('/api/empresas/opciones')
    .then(readJson)
    .then(async (data) => {
      empresaSelect.innerHTML = data.data
        .map((e) => `<option value="${e.id}">${escapeHtml(e.nombre)}</option>`)
        .join('')
      if (data.data.length) {
        state.empresaId = data.data[0].id
        empresaSelect.value = String(data.data[0].id)
      }
      await loadAlmacenes()
      loadMovimientoOpciones().catch(() => {})
      return load()
    })
    .catch((error) => toast(error.message, false))
})()
