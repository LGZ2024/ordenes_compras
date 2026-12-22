;(function () {
  const state = {
    page: 1,
    limit: 10,
    total: 0,
    estado: '',
    search: '',
    ordenId: null,
    opcionesOrdenes: [],
    opcionOrden: null,
    detalle: null
  }
  const tbody = document.querySelector('#recepciones-table tbody')
  document.getElementById('recepciones-size')?.addEventListener('change', (event) => {
    state.limit = Number(event.target.value)
    state.page = 1
    load()
  })
  const dialog = document.getElementById('recepcion-dialog')
  const form = document.getElementById('recepcion-form')
  const detalle = document.getElementById('recepcion-detalle')

  const ESTADOS = {
    parcial: 'Parcial',
    completa: 'Completa',
    rechazada: 'Rechazada'
  }
  const ESTADO_TONOS = { parcial: 'teal', completa: 'verde', rechazada: 'rojo' }

  const escapeHtml = (value) =>
    String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')

  const formatDateOnly = (value) => {
    const raw = String(value ?? '').slice(0, 10)
    const [year, month, day] = raw.split('-').map(Number)
    if (!year || !month || !day) return ''
    return new Date(year, month - 1, day).toLocaleDateString()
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

  const load = async () => {
    const params = new URLSearchParams({ page: state.page, limit: state.limit })
    if (state.estado) params.set('estado', state.estado)
    if (state.search) params.set('search', state.search)
    const data = await readJson(await window.apiFetch(`/api/recepciones?${params}`))
    state.total = data.total
    const maxPage = Math.max(1, Math.ceil(state.total / state.limit))
    if (state.page > maxPage) {
      state.page = maxPage
      return load()
    }
    window.paginacion.actualizar({
      infoId: 'recepciones-page',
      prevId: 'recepciones-prev',
      nextId: 'recepciones-next',
      page: data.page,
      total: data.total,
      limit: state.limit
    })
    tbody.innerHTML = data.data
      .map(
        (row) => `
      <tr>
        <td>${escapeHtml(row.folio)}</td>
        <td>${escapeHtml(row.orden ? row.orden.folio : '')}</td>
        <td>${escapeHtml(formatDateOnly(row.fecha_recepcion))}</td>
        <td>${escapeHtml(row.recibidoPor ? row.recibidoPor.nombre_completo : `#${row.recibido_por}`)}</td>
        <td>${window.estadoPill(ESTADOS[row.estado] || row.estado, ESTADO_TONOS[row.estado])}</td>
        <td><button type="button" data-ver="${row.id}">Ver</button></td>
      </tr>`
      )
      .join('')
  }

  const loadAlmacenes = async (empresaId) => {
    const select = document.getElementById('recepcion-almacen')
    const vacio = '<option value="">Sin almacén (servicios / no inventariable)</option>'
    if (!empresaId) {
      select.innerHTML = vacio
      return
    }
    const data = await readJson(
      await window.apiFetch(`/api/almacenes/opciones?empresa_id=${empresaId}`)
    )
    select.innerHTML =
      vacio +
      data.data
        .map((a) => `<option value="${a.id}">${escapeHtml(`${a.codigo} — ${a.nombre}`)}</option>`)
        .join('')
    const predeterminado = data.data.find((a) => a.es_default)
    if (predeterminado) select.value = String(predeterminado.id)
  }

  const syncAlmacenRequerido = () => {
    const select = document.getElementById('recepcion-almacen')
    const wrap = document.getElementById('recepcion-almacen-wrap')
    const req = document.getElementById('recepcion-almacen-req')
    const llevaInventariable = [
      ...document.querySelectorAll('#recepcion-conceptos .accion-fila')
    ].some(
      (fila) =>
        fila.dataset.inventariable === '1' &&
        Number(fila.querySelector('[data-rc-cantidad]')?.value || 0) > 0
    )
    select.required = llevaInventariable
    wrap?.classList.toggle('req', llevaInventariable)
    if (req)
      req.textContent = llevaInventariable
        ? '* (hay productos inventariables)'
        : '(solo servicios / no inventariables)'
  }

  const renderConceptos = (opcion) => {
    state.opcionOrden = opcion || null
    state.ordenId = opcion ? Number(opcion.id) : null
    if (!opcion) loadAlmacenes(null).catch(() => {})
    document.getElementById('recepcion-orden-info').innerHTML = opcion
      ? `<p><strong>Orden:</strong> ${escapeHtml(opcion.folio)} — enviada</p>
         <p><strong>Proveedor:</strong> ${escapeHtml(opcion.proveedor.razon_social)}</p>`
      : ''
    document.getElementById('recepcion-conceptos').innerHTML = (opcion?.conceptos || [])
      .map(
        (c) => `
      <div class="accion-fila" data-rc="${c.id}" data-pendiente="${c.pendiente}" data-inventariable="${c.controla_inventario ? '1' : '0'}">
        <input type="text" value="${escapeHtml(c.descripcion)}" disabled>
        <input type="text" value="${c.cantidad}" disabled>
        <input type="text" value="${c.pendiente}" disabled title="Pendiente">
        <input type="number" data-rc-cantidad min="0" step="${c.unidadMedida?.permite_decimales === false ? '1' : '0.01'}" max="${c.pendiente}" placeholder="Recibida">
        <input type="number" data-rc-rechazada min="0" step="${c.unidadMedida?.permite_decimales === false ? '1' : '0.01'}" max="${c.pendiente}" value="0" placeholder="Rechazada">
      </div>`
      )
      .join('')
    syncAlmacenRequerido()
  }

  document
    .getElementById('recepcion-conceptos')
    ?.addEventListener('input', () => syncAlmacenRequerido())

  const openCreate = async (ordenId = null) => {
    form.reset()
    state.ordenId = null
    state.opcionOrden = null
    document.getElementById('recepcion-fecha').value = new Date().toISOString().slice(0, 10)
    const opciones = await readJson(await window.apiFetch('/api/recepciones/opciones-ordenes'))
    state.opcionesOrdenes = opciones.data
    const select = document.getElementById('recepcion-orden')
    select.innerHTML =
      '<option value="">Selecciona una orden enviada...</option>' +
      state.opcionesOrdenes
        .map(
          (o) =>
            `<option value="${o.id}">${escapeHtml(o.folio)} — ${escapeHtml(o.proveedor.razon_social)}</option>`
        )
        .join('')
    if (!state.opcionesOrdenes.length) {
      toast('No hay órdenes enviadas con cantidades pendientes', false)
      return
    }
    if (ordenId) {
      const opcion = state.opcionesOrdenes.find((o) => Number(o.id) === Number(ordenId))
      if (!opcion) {
        toast('Orden no disponible o sin cantidades pendientes', false)
        return
      }
      select.value = String(opcion.id)
      renderConceptos(opcion)
      await loadAlmacenes(opcion.solicitud.empresa_id)
    } else {
      renderConceptos(null)
    }
    dialog.showModal()
  }

  document.getElementById('recepcion-orden').addEventListener('change', (event) => {
    const opcion = state.opcionesOrdenes.find((o) => String(o.id) === event.target.value)
    renderConceptos(opcion)
    if (opcion) {
      loadAlmacenes(opcion.solicitud.empresa_id).catch((error) => toast(error.message, false))
    }
  })

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (!state.ordenId || !state.opcionOrden) {
      toast('Selecciona una orden enviada', false)
      return
    }
    const conceptos = [...document.querySelectorAll('#recepcion-conceptos .accion-fila')]
      .map((row) => ({
        concepto_orden_id: Number(row.dataset.rc),
        cantidad_recibida: Number(row.querySelector('[data-rc-cantidad]').value || 0),
        cantidad_rechazada: Number(row.querySelector('[data-rc-rechazada]').value || 0)
      }))
      .filter((linea) => linea.cantidad_recibida > 0 || linea.cantidad_rechazada > 0)
    if (!conceptos.length) {
      toast('Captura al menos una cantidad', false)
      return
    }
    const filasPorConcepto = new Map(
      [...document.querySelectorAll('#recepcion-conceptos .accion-fila')].map((row) => [
        Number(row.dataset.rc),
        row
      ])
    )
    const excedePendiente = conceptos.some((linea) => {
      const pendiente = Number(filasPorConcepto.get(linea.concepto_orden_id)?.dataset.pendiente)
      return (
        Number.isFinite(pendiente) &&
        Math.round((linea.cantidad_recibida + linea.cantidad_rechazada) * 10000) >
          Math.round(pendiente * 10000)
      )
    })
    if (excedePendiente) {
      toast('La cantidad recibida más la rechazada excede la pendiente', false)
      return
    }
    try {
      await readJson(
        await window.apiFetch('/api/recepciones', {
          method: 'POST',
          body: {
            orden_compra_id: state.ordenId,
            almacen_id: document.getElementById('recepcion-almacen').value
              ? Number(document.getElementById('recepcion-almacen').value)
              : null,
            fecha_recepcion: document.getElementById('recepcion-fecha').value,
            observaciones: document.getElementById('recepcion-observaciones').value || null,
            conceptos
          }
        })
      )
      toast('Recepcion creada')
      dialog.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('recepcion-cancelar').addEventListener('click', () => dialog.close())
  document.getElementById('recepcion-cerrar-x')?.addEventListener('click', () => dialog.close())
  document.getElementById('recepcion-nueva').addEventListener('click', () => {
    openCreate().catch((error) => toast(error.message, false))
  })
  document.getElementById('detalle-rc-cerrar').addEventListener('click', () => detalle.close())
  document.getElementById('detalle-rc-cerrar-x')?.addEventListener('click', () => detalle.close())

  const pintarDetalle = async (id) => {
    const rc = await readJson(await window.apiFetch(`/api/recepciones/${id}`))
    state.detalle = rc.data
    const r = state.detalle
    document.getElementById('detalle-rc-folio').textContent =
      `${r.folio} — ${ESTADOS[r.estado] || r.estado}`
    const campo = (etiqueta, valor) =>
      `<div class="detalle-campo"><span class="etiqueta">${etiqueta}</span><span class="valor">${escapeHtml(
        valor
      )}</span></div>`
    document.getElementById('detalle-rc-info').innerHTML = `<div class="detalle-grid">${campo(
      'Orden',
      r.orden ? r.orden.folio : ''
    )}${campo('Estado de la orden', r.orden ? r.orden.estado : '—')}${campo(
      'Almacén',
      r.almacen ? `${r.almacen.codigo} — ${r.almacen.nombre}` : '—'
    )}${campo('Fecha', formatDateOnly(r.fecha_recepcion))}${campo(
      'Recibido por',
      r.recibidoPor ? r.recibidoPor.nombre_completo : `#${r.recibido_por}`
    )}${campo('Observaciones', r.observaciones || '—')}</div>`
    document.querySelector('#detalle-rc-conceptos tbody').innerHTML = (r.conceptos || [])
      .map((c) => {
        const enteras = c.conceptoOrden?.unidadMedida?.permite_decimales === false
        const step = enteras ? '1' : '0.01'
        const min = '0'
        return `
      <tr>
        <td>${escapeHtml(c.conceptoOrden ? c.conceptoOrden.descripcion : '')}</td>
        <td>${c.conceptoOrden ? c.conceptoOrden.cantidad : ''}</td>
        <td><input type="number" data-rc-edit-rec data-linea="${c.concepto_orden_id}" min="${min}" step="${step}" value="${c.cantidad_recibida}" disabled></td>
        <td><input type="number" data-rc-edit-rech data-linea="${c.concepto_orden_id}" min="${min}" step="${step}" value="${c.cantidad_rechazada}" disabled></td>
        <td>${escapeHtml(c.observaciones || '')}</td>
      </tr>`
      })
      .join('')
    document.getElementById('detalle-rc-historial').innerHTML = (r.historial || [])
      .map(
        (h) =>
          `<li>${escapeHtml(h.fecha ? new Date(h.fecha).toLocaleString() : '')} — ${escapeHtml(
            h.estado_anterior || 'inicio'
          )} → <strong>${escapeHtml(h.estado_nuevo)}</strong>${
            h.comentario ? ` (${escapeHtml(h.comentario)})` : ''
          }</li>`
      )
      .join('')
    const editable = Boolean(r.orden && r.orden.estado === 'enviada') && !r.tiene_movimientos
    document.getElementById('rc-eliminar').style.display = editable ? '' : 'none'
    const editarBtn = document.getElementById('rc-editar')
    const guardarBtn = document.getElementById('rc-guardar')
    editarBtn.style.display = editable ? '' : 'none'
    editarBtn.disabled = Boolean(r.tiene_movimientos)
    document.getElementById('rc-eliminar').disabled = Boolean(r.tiene_movimientos)
    guardarBtn.style.display = 'none'
    // botón ausente si el usuario no tiene ordenes:gestionar (gate en EJS)
    const completarBtn = document.getElementById('rc-completar')
    if (completarBtn) {
      const puedeCompletar =
        Boolean(r.orden && r.orden.estado === 'enviada') && r.estado === 'completa'
      completarBtn.style.display = puedeCompletar ? '' : 'none'
    }
    if (!detalle.open) detalle.showModal()
  }

  const completarBtn = document.getElementById('rc-completar')
  if (completarBtn) {
    completarBtn.addEventListener('click', async () => {
      const r = state.detalle
      if (!r || !r.orden) return
      if (!window.confirm(`¿Completar la orden ${r.orden.folio}?`)) return
      completarBtn.disabled = true
      let completada = false
      try {
        await readJson(
          await window.apiFetch(`/api/ordenes/${r.orden.id}/completar`, { method: 'POST' })
        )
        completada = true
      } catch (error) {
        toast(error.message, false)
      }
      completarBtn.disabled = false
      if (!completada) return
      toast('Orden completada')
      try {
        await pintarDetalle(r.id)
        await load()
      } catch {
        // La orden ya quedó completada; el detalle puede quedar stale hasta reabrir
      }
    })
  }

  document.getElementById('rc-editar').addEventListener('click', () => {
    document
      .querySelectorAll(
        '#detalle-rc-conceptos input[data-rc-edit-rec], #detalle-rc-conceptos input[data-rc-edit-rech]'
      )
      .forEach((input) => {
        input.disabled = false
      })
    document.getElementById('rc-editar').style.display = 'none'
    document.getElementById('rc-guardar').style.display = ''
    // Completar usa cantidades guardadas en BD: con edición sin guardar, se oculta
    if (completarBtn) completarBtn.style.display = 'none'
  })

  document.getElementById('rc-guardar').addEventListener('click', async () => {
    const r = state.detalle
    if (!r) return
    const conceptos = [...document.querySelectorAll('#detalle-rc-conceptos tbody tr')].map(
      (row) => ({
        concepto_orden_id: Number(row.querySelector('[data-rc-edit-rec]').dataset.linea),
        cantidad_recibida: Number(row.querySelector('[data-rc-edit-rec]').value || 0),
        cantidad_rechazada: Number(row.querySelector('[data-rc-edit-rech]').value || 0)
      })
    )
    try {
      await readJson(
        await window.apiFetch(`/api/recepciones/${r.id}`, {
          method: 'PATCH',
          body: { conceptos }
        })
      )
      toast('Recepcion actualizada')
      await pintarDetalle(r.id)
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('rc-eliminar').addEventListener('click', async () => {
    const r = state.detalle
    if (!r) return
    if (!window.confirm(`Eliminar recepción ${r.folio}?`)) return
    try {
      await readJson(await window.apiFetch(`/api/recepciones/${r.id}`, { method: 'DELETE' }))
      toast('Recepcion eliminada')
      detalle.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  tbody.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-ver]')
    if (btn) pintarDetalle(btn.dataset.ver).catch((error) => toast(error.message, false))
  })

  let searchTimer
  document.getElementById('recepciones-search').addEventListener('input', (event) => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      state.search = event.target.value.trim()
      state.page = 1
      load().catch((error) => toast(error.message, false))
    }, 300)
  })
  document.getElementById('recepciones-estado').addEventListener('change', (event) => {
    state.estado = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('recepciones-prev').addEventListener('click', () => {
    if (state.page > 1) state.page -= 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('recepciones-next').addEventListener('click', () => {
    if (state.page * state.limit < state.total) {
      state.page += 1
      load().catch((error) => toast(error.message, false))
    }
  })

  const init = async () => {
    try {
      await load()
      const ordenParam = new URLSearchParams(window.location.search).get('orden')
      if (ordenParam) await openCreate(ordenParam)
    } catch (error) {
      toast(error.message, false)
    }
  }
  init()
})()
