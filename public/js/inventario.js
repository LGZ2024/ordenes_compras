;(function () {
  const state = {
    page: 1,
    limit: 10,
    search: '',
    total: 0,
    empresaId: null,
    almacenId: '',
    tab: 'existencias',
    movPage: 1,
    movLimit: 10,
    movTotal: 0,
    filas: []
  }
  let existLoadSeq = 0
  let movLoadSeq = 0
  const main = document.querySelector('[data-view="inventario-view"]')
  const canGestionar = main?.dataset.canGestionar === 'true'
  const tbody = document.querySelector('#inventario-table tbody')
  const movTbody = document.querySelector('#inventario-movimientos-table tbody')
  document.getElementById('inventario-size')?.addEventListener('change', (event) => {
    state.limit = Number(event.target.value)
    state.movLimit = Number(event.target.value)
    state.page = 1
    state.movPage = 1
    load()
  })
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

  // Sin escapeHtml: el combo inserta la etiqueta con textContent/value.
  const prodLabel = (p) => {
    if (!p) return '—'
    const code = p.sku || ''
    return code ? `${code} — ${p.nombre}` : p.nombre
  }

  const loadMovimientos = async () => {
    const seq = ++movLoadSeq
    const params = new URLSearchParams({ page: state.movPage, limit: state.movLimit })
    if (state.empresaId) params.set('empresa_id', state.empresaId)
    if (state.almacenId) params.set('almacen_id', state.almacenId)
    if (state.search) params.set('search', state.search)
    const data = await readJson(await window.apiFetch(`/api/inventario/movimientos?${params}`))
    if (seq !== movLoadSeq) return
    state.movTotal = data.total
    const maxPageMov = Math.max(1, Math.ceil(state.movTotal / state.movLimit))
    if (state.movPage > maxPageMov) {
      state.movPage = maxPageMov
      return loadMovimientos()
    }
    movTbody.innerHTML = data.data
      .map(
        (row) => `
      <tr>
        <td>${escapeHtml(row.created_at ? new Date(row.created_at).toLocaleString() : '')}</td>
        <td>${escapeHtml(row.tipo)}</td>
        <td>${escapeHtml(row.producto?.sku || '—')}</td>
        <td>${escapeHtml(row.producto?.nombre || '—')}</td>
        <td>${escapeHtml(row.almacen ? `${row.almacen.codigo} — ${row.almacen.nombre}` : '')}</td>
        <td>${escapeHtml(row.centroCosto ? row.centroCosto.clave : '—')}</td>
        <td>${row.cantidad}</td>
        <td>${row.costo_unitario_mxn ?? '—'}</td>
        <td>${escapeHtml(row.usuario ? row.usuario.nombre_completo : '')}</td>
        <td>${escapeHtml(row.comentario || '')}</td>
      </tr>`
      )
      .join('')
    window.paginacion.actualizar({
      infoId: 'invmov-page',
      prevId: 'invmov-prev',
      nextId: 'invmov-next',
      page: data.page,
      total: data.total,
      limit: state.movLimit
    })
  }

  document.getElementById('invmov-prev')?.addEventListener('click', () => {
    if (state.movPage > 1) {
      state.movPage -= 1
      loadMovimientos().catch((error) => toast(error.message, false))
    }
  })
  document.getElementById('invmov-next')?.addEventListener('click', () => {
    if (state.movPage * state.movLimit < state.movTotal) {
      state.movPage += 1
      loadMovimientos().catch((error) => toast(error.message, false))
    }
  })
  const load = async () => {
    const seq = ++existLoadSeq
    const params = new URLSearchParams({
      page: state.page,
      limit: state.limit
    })
    if (state.empresaId) params.set('empresa_id', state.empresaId)
    if (state.almacenId) params.set('almacen_id', state.almacenId)
    if (state.search) params.set('search', state.search)
    const data = await readJson(await window.apiFetch(`/api/inventario/existencias?${params}`))
    if (seq !== existLoadSeq) return
    state.total = data.total
    const maxPage = Math.max(1, Math.ceil(state.total / state.limit))
    if (state.page > maxPage) {
      state.page = maxPage
      return load()
    }
    window.paginacion.actualizar({
      infoId: 'inventario-page',
      prevId: 'inventario-prev',
      nextId: 'inventario-next',
      page: data.page,
      total: data.total,
      limit: state.limit
    })
    state.filas = data.data || []
    tbody.innerHTML = data.data
      .map(
        (row) => `
      <tr>
        <td>${escapeHtml(row.producto?.sku || '—')}</td>
        <td>${escapeHtml(row.producto?.nombre || '—')}</td>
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
    const url = state.empresaId
      ? `/api/almacenes/opciones?empresa_id=${state.empresaId}`
      : '/api/almacenes/opciones'
    const data = await readJson(await window.apiFetch(url))
    almacenSelect.innerHTML =
      '<option value="">Todos los almacenes</option>' +
      data.data
        .map(
          (a) =>
            `<option value="${a.id}">${escapeHtml(`${a.codigo} — ${a.nombre}${state.empresaId || !a.empresa ? '' : ` (${a.empresa.nombre})`}`)}</option>`
        )
        .join('')
  }

  const stepPorUnidadFila = (almacenId, productoId, inputId) => {
    const fila = (state.filas || []).find(
      (f) =>
        String(f.almacen_id) === String(almacenId) && String(f.producto_id) === String(productoId)
    )
    const input = document.getElementById(inputId)
    if (input) {
      const entera = fila?.producto?.unidadMedida?.permite_decimales === false
      input.step = entera ? '1' : '0.01'
      input.min = entera ? '1' : '0.01'
    }
  }

  const aplicarTipoAjuste = () => {
    const tipo = document.getElementById('ajuste-tipo')?.value
    const wrap =
      document.getElementById('ajuste-costo-wrap') ||
      document.getElementById('ajuste-costo')?.closest('label')
    if (wrap) wrap.style.display = tipo === 'ajuste_positivo' ? '' : 'none'
  }

  const openAjuste = (almacenId, productoId) => {
    form.reset()
    aplicarTipoAjuste()
    stepPorUnidadFila(almacenId, productoId, 'ajuste-cantidad')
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
    stepPorUnidadFila(almacenId, productoId, 'salida-cantidad')
    document.getElementById('salida-almacen').value = almacenId
    document.getElementById('salida-producto').value = productoId
    document.getElementById('salida-titulo').textContent =
      `Salida — ${etiquetaFila(almacenId, productoId)}`
    const centroSelect = document.getElementById('salida-centro')
    const filaExistencia = (state.filas || []).find(
      (f) =>
        String(f.almacen_id) === String(almacenId) && String(f.producto_id) === String(productoId)
    )
    const empresaAlmacen = filaExistencia?.almacen?.empresa_id || state.empresaId
    const data = await readJson(
      await window.apiFetch(
        empresaAlmacen
          ? `/api/centros-costos/opciones?empresa_id=${empresaAlmacen}`
          : '/api/centros-costos/opciones'
      )
    )
    centroSelect.innerHTML =
      '<option value="">Seleccionar...</option>' +
      data.data
        .map((c) => `<option value="${c.id}">${escapeHtml(`${c.clave} — ${c.nombre}`)}</option>`)
        .join('')
    salidaDialog.showModal()
  }

  document.getElementById('ajuste-tipo')?.addEventListener('change', aplicarTipoAjuste)

  let ajusteEnviando = false
  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (ajusteEnviando) return
    ajusteEnviando = true
    const submitBtn = form.querySelector('button[type="submit"]')
    if (submitBtn) submitBtn.disabled = true
    const ajusteTipo = document.getElementById('ajuste-tipo').value
    const payload = {
      almacen_id: Number(document.getElementById('ajuste-almacen').value),
      producto_id: Number(document.getElementById('ajuste-producto').value),
      tipo: ajusteTipo,
      cantidad: Number(document.getElementById('ajuste-cantidad').value),
      costo_unitario_mxn:
        ajusteTipo === 'ajuste_positivo' && document.getElementById('ajuste-costo').value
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
    } finally {
      ajusteEnviando = false
      const submitBtn = form.querySelector('button[type="submit"]')
      if (submitBtn) submitBtn.disabled = false
    }
  })

  document.getElementById('ajuste-cancelar').addEventListener('click', () => dialog.close())

  let salidaEnviando = false
  salidaForm.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (salidaEnviando) return
    salidaEnviando = true
    const submitBtnSalida = salidaForm.querySelector('button[type="submit"]')
    if (submitBtnSalida) submitBtnSalida.disabled = true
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
    } finally {
      salidaEnviando = false
      const submitBtnSalida = salidaForm.querySelector('button[type="submit"]')
      if (submitBtnSalida) submitBtnSalida.disabled = false
    }
  })

  document.getElementById('salida-cancelar').addEventListener('click', () => salidaDialog.close())

  // --- Movimiento directo sin solicitud (entrada/merma/traspaso/salida/ajuste libres) ---
  const movDialog = document.getElementById('movimiento-dialog')
  const movForm = document.getElementById('movimiento-form')

  // Descuento: solo productos con existencia > 0 en el almacén origen.
  // Entrada/ajuste positivo: productos inventariables aunque la existencia sea 0 o no haya fila.
  let productosMovCache = []
  let movProdSeq = 0

  let movRefSeq = 0

  const itemsProductoMov = () =>
    productosMovCache.map((p) => ({
      id: p.id,
      label: prodLabel(p),
      permiteDecimales: p.unidadMedida?.permite_decimales
    }))

  const enlazarFilaMov = (input) => {
    const list = input.closest('.accion-fila')?.querySelector('datalist[data-mov-prod-list]')
    const prevId = window.comboCatalogo.idDe(input)
    window.comboCatalogo.fijar(input, list, itemsProductoMov(), prevId, (item, inp) => {
      const cantInput = inp.closest('.accion-fila')?.querySelector('[data-mov-cant]')
      if (cantInput && item) {
        const entera = item.permiteDecimales === false
        cantInput.step = entera ? '1' : '0.01'
        cantInput.min = entera ? '1' : '0.01'
      }
    })
    const origenId = document.getElementById('mov-origen')?.value || ''
    const tipoMovActual = document.getElementById('mov-tipo')?.value || ''
    const esEntradaMov = tipoMovActual === 'entrada' || tipoMovActual === 'ajuste_positivo'
    input.disabled = !origenId
    input.placeholder = !origenId
      ? 'Selecciona almacén origen primero'
      : productosMovCache.length
        ? 'Buscar producto...'
        : esEntradaMov
          ? 'Sin productos inventariables disponibles'
          : 'Sin productos en existencia en este almacén'
  }

  const loadMovimientoProductos = async () => {
    const seq = ++movProdSeq
    const origenId = document.getElementById('mov-origen')?.value || ''
    if (!origenId) {
      productosMovCache = []
      document.querySelectorAll('#mov-detalles [data-mov-prod-input]').forEach((input) => {
        input.value = ''
        enlazarFilaMov(input)
      })
      return
    }
    const tipoMov = document.getElementById('mov-tipo')?.value || ''
    const esEntradaMov = tipoMov === 'entrada' || tipoMov === 'ajuste_positivo'
    if (esEntradaMov) {
      // Sin exigir fila de existencia: el backend crea la fila al sumar.
      const url = state.empresaId
        ? `/api/productos/opciones?empresa_id=${state.empresaId}`
        : '/api/productos/opciones'
      const data = await readJson(await window.apiFetch(url))
      if (seq !== movProdSeq) return
      productosMovCache = (data.data || []).filter(
        (p) => p && p.activo !== false && p.controla_inventario !== false
      )
    } else {
      const porProducto = new Map()
      let page = 1
      let total = Infinity
      while ((page - 1) * 500 < total) {
        const paramsExist = new URLSearchParams({ almacen_id: origenId, page, limit: 500 })
        if (state.empresaId) paramsExist.set('empresa_id', state.empresaId)
        const data = await readJson(
          await window.apiFetch(`/api/inventario/existencias?${paramsExist}`)
        )
        if (seq !== movProdSeq) return
        total = data.total || 0
        for (const row of data.data || []) {
          if (
            Number(row.cantidad_existente) > 0 &&
            row.producto &&
            row.producto.activo !== false &&
            row.producto.controla_inventario !== false &&
            !porProducto.has(Number(row.producto_id))
          ) {
            porProducto.set(Number(row.producto_id), row.producto)
          }
        }
        if (!data.data?.length) break
        page += 1
      }
      if (seq !== movProdSeq) return
      productosMovCache = [...porProducto.values()]
    }
    // Re-consultar al final: incluye filas agregadas mientras la carga estaba en curso
    document
      .querySelectorAll('#mov-detalles [data-mov-prod-input]')
      .forEach((input) => enlazarFilaMov(input))
  }

  const actualizarQuitarMov = () => {
    const botones = [...document.querySelectorAll('#mov-detalles button[data-quitar-mov]')]
    botones.forEach((btn) => {
      btn.disabled = botones.length <= 1
    })
  }

  const addMovimientoRow = () => {
    const cont = document.getElementById('mov-detalles')
    const div = document.createElement('div')
    div.className = 'concepto-card'
    div.innerHTML = `
      <div class="accion-fila">
        <input type="text" data-mov-prod-input list="mov-ref-list-${++movRefSeq}" placeholder="Buscar producto..." autocomplete="off" required aria-label="Producto">
        <datalist data-mov-prod-list id="mov-ref-list-${movRefSeq}"></datalist>
        <input type="number" data-mov-cant min="0.01" step="0.01" placeholder="Cantidad" required aria-label="Cantidad">
        <span class="mov-costo-cell"><input type="number" data-mov-costo min="0" step="0.0001" placeholder="Costo" aria-label="Costo unitario (MXN)"></span>
        <button type="button" data-quitar-mov>Quitar</button>
      </div>`
    cont.appendChild(div)
    enlazarFilaMov(div.querySelector('[data-mov-prod-input]'))
    aplicarTipoMov()
    actualizarQuitarMov()
    // Si el caché aún no cargó (p. ej. se agrega antes de elegir almacén), cargarlo ahora
    if (!productosMovCache.length && document.getElementById('mov-origen')?.value) {
      loadMovimientoProductos().catch((error) => toast(error.message, false))
    }
  }

  const almacenesMovPorId = new Map()

  const loadCentrosMov = async (empresaId) => {
    const centroSelect = document.getElementById('mov-centro')
    if (!empresaId) {
      centroSelect.innerHTML = '<option value="">Selecciona almacén origen primero</option>'
      centroSelect.disabled = true
      return
    }
    const data = await readJson(
      await window.apiFetch(`/api/centros-costos/opciones?empresa_id=${empresaId}`)
    )
    const actual = centroSelect.value
    centroSelect.innerHTML =
      '<option value="">Seleccionar...</option>' +
      data.data
        .map((c) => `<option value="${c.id}">${escapeHtml(`${c.clave} — ${c.nombre}`)}</option>`)
        .join('')
    if ([...centroSelect.options].some((o) => o.value === actual)) centroSelect.value = actual
    centroSelect.disabled = false
  }

  const loadMovimientoOpciones = async () => {
    const fetchJson = async (url) => readJson(await window.apiFetch(url))
    const [almsEmp, almsAll] = await Promise.all([
      fetchJson(
        state.empresaId
          ? `/api/almacenes/opciones?empresa_id=${state.empresaId}`
          : '/api/almacenes/opciones'
      ),
      fetchJson('/api/almacenes/opciones')
    ])
    almacenesMovPorId.clear()
    for (const a of almsAll.data) almacenesMovPorId.set(Number(a.id), a)
    document.getElementById('mov-origen').innerHTML =
      '<option value="">Seleccionar...</option>' +
      almsEmp.data
        .map(
          (a) =>
            `<option value="${a.id}">${escapeHtml(`${a.codigo} — ${a.nombre}${state.empresaId || !a.empresa ? '' : ` (${a.empresa.nombre})`}`)}</option>`
        )
        .join('')
    document.getElementById('mov-destino').innerHTML =
      '<option value="">Seleccionar...</option>' +
      almsAll.data
        .map(
          (a) =>
            `<option value="${a.id}">${escapeHtml(`${a.codigo} — ${a.nombre}${a.empresa ? ` (${a.empresa.nombre})` : ''}`)}</option>`
        )
        .join('')
    await loadMovimientoProductos()
    await loadCentrosMov(state.empresaId)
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
    document.querySelectorAll('#mov-detalles .mov-costo-cell').forEach((cell) => {
      cell.style.display = conCosto ? '' : 'none'
    })
    document.getElementById('mov-costo-head').style.display = conCosto ? '' : 'none'
    document.querySelectorAll('#mov-detalles .accion-fila').forEach((fila) => {
      fila.style.gridTemplateColumns = conCosto ? '1fr 130px 130px 70px' : '1fr 130px 70px'
    })
  }

  const openMovimiento = async () => {
    movForm.reset()
    document.getElementById('mov-detalles').innerHTML = ''
    addMovimientoRow()
    document.getElementById('mov-tipo').value = 'entrada'
    aplicarTipoMov()
    await loadMovimientoOpciones().catch(() => {})
    if (state.almacenId) {
      document.getElementById('mov-origen').value = String(state.almacenId)
    }
    await loadCentrosMov(
      almacenesMovPorId.get(Number(document.getElementById('mov-origen').value))?.empresa_id ||
        state.empresaId
    ).catch(() => {})
    await loadMovimientoProductos().catch(() => {})
    movDialog.showModal()
  }

  document.getElementById('mov-tipo')?.addEventListener('change', () => {
    aplicarTipoMov()
    loadMovimientoProductos().catch((error) => toast(error.message, false))
  })
  document.getElementById('mov-origen')?.addEventListener('change', (event) => {
    loadMovimientoProductos().catch((error) => toast(error.message, false))
    const almacen = almacenesMovPorId.get(Number(event.target.value))
    loadCentrosMov(almacen?.empresa_id || state.empresaId).catch((error) =>
      toast(error.message, false)
    )
  })
  document.getElementById('mov-agregar-prod')?.addEventListener('click', addMovimientoRow)
  document.getElementById('mov-detalles')?.addEventListener('click', (event) => {
    if (!event.target.matches('[data-quitar-mov]')) return
    event.target.closest('.concepto-card')?.remove()
    actualizarQuitarMov()
  })
  document.getElementById('mov-cancelar')?.addEventListener('click', () => movDialog.close())
  document.getElementById('inventario-nuevo-mov')?.addEventListener('click', openMovimiento)

  let movSubmitEnCurso = false

  movForm?.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (movSubmitEnCurso) return
    const tipo = document.getElementById('mov-tipo').value
    const conCostoMov = tipo === 'entrada' || tipo === 'ajuste_positivo'
    const detalles = [...document.querySelectorAll('#mov-detalles .accion-fila')].map((fila) => {
      const detalle = {
        producto_id: window.comboCatalogo.idDe(fila.querySelector('[data-mov-prod-input]')),
        cantidad: Number(fila.querySelector('[data-mov-cant]').value)
      }
      if (conCostoMov) {
        detalle.costo_unitario_mxn = fila.querySelector('[data-mov-costo]').value
          ? Number(fila.querySelector('[data-mov-costo]').value)
          : null
      }
      return detalle
    })
    if (!detalles.length || detalles.some((d) => !d.producto_id || !(d.cantidad > 0))) {
      toast('Selecciona un producto de la lista y completa la cantidad en cada renglón', false)
      return
    }
    if (new Set(detalles.map((d) => d.producto_id)).size !== detalles.length) {
      toast('No repitas el mismo producto en el movimiento', false)
      return
    }
    const body = {
      tipo,
      almacen_origen_id: Number(document.getElementById('mov-origen').value),
      almacen_destino_id:
        tipo === 'traspaso' ? Number(document.getElementById('mov-destino').value) : null,
      centro_costo_id:
        tipo === 'salida' ? Number(document.getElementById('mov-centro').value) : null,
      comentario: document.getElementById('mov-comentario').value.trim() || null,
      detalles
    }
    const submitBtn = event.target.querySelector('button[type="submit"]')
    movSubmitEnCurso = true
    if (submitBtn) submitBtn.disabled = true
    try {
      await readJson(
        await window.apiFetch('/api/inventario/movimientos-directos', { method: 'POST', body })
      )
      toast(`Movimiento registrado (${detalles.length} producto(s))`)
      movDialog.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    } finally {
      movSubmitEnCurso = false
      if (submitBtn) submitBtn.disabled = false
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
      state.movPage = 1
      load().catch((error) => toast(error.message, false))
    }, 300)
  })
  almacenSelect.addEventListener('change', (event) => {
    state.almacenId = event.target.value
    state.page = 1
    state.movPage = 1
    load().catch((error) => toast(error.message, false))
  })
  empresaSelect.addEventListener('change', async (event) => {
    state.empresaId = event.target.value ? Number(event.target.value) : null
    state.page = 1
    state.movPage = 1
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
      empresaSelect.innerHTML =
        '<option value="">Todas las empresas</option>' +
        data.data.map((e) => `<option value="${e.id}">${escapeHtml(e.nombre)}</option>`).join('')
      state.empresaId = null
      empresaSelect.value = ''
      await loadAlmacenes()
      loadMovimientoOpciones().catch(() => {})
      return load()
    })
    .catch((error) => toast(error.message, false))
})()
