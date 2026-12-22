;(function () {
  const state = { page: 1, limit: 10, search: '', activo: '', total: 0 }
  const tbody = document.querySelector('#proveedores-table tbody')
  document.getElementById('proveedores-size')?.addEventListener('change', (event) => {
    state.limit = Number(event.target.value)
    state.page = 1
    load()
  })
  const dialog = document.getElementById('proveedor-dialog')
  const form = document.getElementById('proveedor-form')

  const escapeHtml = (value) =>
    String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')

  const toast = (text, ok = true) => {
    if (typeof Toastify !== 'function') return
    Toastify({ text, duration: 2500, backgroundColor: ok ? '#28a745' : '#dc3545' }).showToast()
  }

  const readJson = async (res) => {
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      const detalle = Array.isArray(data.details) ? data.details[0] : null
      throw new Error(
        detalle
          ? `${detalle.field || 'Campo'}: ${detalle.message}`
          : data.message || data.error || 'Error de solicitud'
      )
    }
    return data
  }

  const load = async () => {
    const params = new URLSearchParams({ page: state.page, limit: state.limit })
    if (state.search) params.set('search', state.search)
    if (state.activo) params.set('activo', state.activo)
    const data = await readJson(await window.apiFetch(`/api/proveedores?${params}`))
    state.total = data.total
    const maxPage = Math.max(1, Math.ceil(state.total / state.limit))
    if (state.page > maxPage) {
      state.page = maxPage
      return load()
    }
    window.paginacion.actualizar({
      infoId: 'proveedores-page',
      prevId: 'proveedores-prev',
      nextId: 'proveedores-next',
      page: data.page,
      total: data.total,
      limit: state.limit
    })
    tbody.innerHTML = data.data
      .map(
        (row) => `
      <tr>
        <td>${row.id}</td>
        <td>${escapeHtml(row.razon_social)}</td>
        <td>${escapeHtml(row.rfc || '')}</td>
        <td>${escapeHtml(row.contacto || '')}</td>
        <td>${escapeHtml(row.telefono || '')}</td>
        <td>${escapeHtml(row.ciudad || '')}</td>
        <td>${escapeHtml(
          row.regimenFiscal ? `${row.regimenFiscal.codigo} — ${row.regimenFiscal.nombre}` : ''
        )}</td>
        <td>${
          row.anexo_nombre
            ? `<button type="button" data-anexo-ver="${row.id}" title="Ver anexo">${escapeHtml(row.anexo_nombre)}</button> <button type="button" data-anexo-descargar="${row.id}">Descargar</button> <button type="button" data-anexo-subir="${row.id}">Cambiar</button> <button type="button" data-anexo-quitar="${row.id}">Quitar</button>`
            : `<button type="button" data-anexo-subir="${row.id}">Subir anexo</button>`
        }</td>
        <td>${row.activo ? 'Sí' : 'No'}</td>
        <td>
          <button type="button" data-precios="${row.id}" data-nombre="${escapeHtml(row.razon_social)}">Precios</button>
          <button type="button" data-edit="${row.id}">Editar</button>
          <button type="button" data-deactivate="${row.id}">Desactivar</button>
        </td>
      </tr>`
      )
      .join('')
  }

  const openCreate = async () => {
    form.reset()
    document.getElementById('proveedor-id')?.remove()
    const idInput = document.createElement('input')
    idInput.type = 'hidden'
    idInput.id = 'proveedor-id'
    form.prepend(idInput)
    idInput.value = ''
    const opciones = await readJson(await window.apiFetch('/api/condiciones-pago/opciones'))
    document.getElementById('proveedor-condicion').innerHTML =
      '<option value="">Sin condición</option>' +
      opciones.data.map((c) => `<option value="${c.id}">${escapeHtml(c.nombre)}</option>`).join('')
    const regimenes = await readJson(await window.apiFetch('/api/regimenes-fiscales/opciones'))
    document.getElementById('proveedor-regimen').innerHTML =
      '<option value="">Sin régimen</option>' +
      regimenes.data
        .map(
          (r) =>
            `<option value="${r.id}">${escapeHtml(r.codigo)} — ${escapeHtml(r.nombre)} (${escapeHtml(r.tipo_persona)})</option>`
        )
        .join('')
    dialog.showModal()
  }

  const openEdit = async (id) => {
    const proveedor = await readJson(await window.apiFetch(`/api/proveedores/${id}`))
    await openCreate()
    const data = proveedor.data
    document.getElementById('proveedor-id').value = data.id
    document.getElementById('proveedor-razon').value = data.razon_social
    document.getElementById('proveedor-comercial').value = data.nombre_comercial || ''
    document.getElementById('proveedor-rfc').value = data.rfc || ''
    document.getElementById('proveedor-contacto').value = data.contacto || ''
    document.getElementById('proveedor-telefono').value = data.telefono || ''
    document.getElementById('proveedor-correo').value = data.correo || ''
    document.getElementById('proveedor-direccion').value = data.direccion || ''
    document.getElementById('proveedor-ciudad').value = data.ciudad || ''
    document.getElementById('proveedor-estado').value = data.estado || ''
    document.getElementById('proveedor-cuenta').value = data.cuenta_bancaria || ''
    const ensureOption = (selectId, value, label) => {
      const select = document.getElementById(selectId)
      if (value && ![...select.options].some((o) => o.value === String(value))) {
        const opt = document.createElement('option')
        opt.value = String(value)
        opt.textContent = label
        select.appendChild(opt)
      }
    }
    ensureOption(
      'proveedor-regimen',
      data.regimen_fiscal_id,
      data.regimenFiscal
        ? `${data.regimenFiscal.codigo} — ${data.regimenFiscal.nombre} (inactivo)`
        : 'Régimen inactivo'
    )
    ensureOption(
      'proveedor-condicion',
      data.condicion_pago_id,
      data.condicionPago ? `${data.condicionPago.nombre} (inactiva)` : 'Condición inactiva'
    )
    document.getElementById('proveedor-regimen').value = data.regimen_fiscal_id ?? ''
    document.getElementById('proveedor-activo').checked = data.activo
    document.getElementById('proveedor-condicion').value = data.condicion_pago_id ?? ''
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const id = document.getElementById('proveedor-id').value
    const condicion = document.getElementById('proveedor-condicion').value
    const payload = {
      razon_social: document.getElementById('proveedor-razon').value,
      nombre_comercial: document.getElementById('proveedor-comercial').value || null,
      rfc: document.getElementById('proveedor-rfc').value || null,
      contacto: document.getElementById('proveedor-contacto').value || null,
      telefono: document.getElementById('proveedor-telefono').value || null,
      correo: document.getElementById('proveedor-correo').value || null,
      direccion: document.getElementById('proveedor-direccion').value || null,
      ciudad: document.getElementById('proveedor-ciudad').value || null,
      estado: document.getElementById('proveedor-estado').value || null,
      condicion_pago_id: condicion ? Number(condicion) : null,
      cuenta_bancaria: document.getElementById('proveedor-cuenta').value || null,
      regimen_fiscal_id: document.getElementById('proveedor-regimen').value
        ? Number(document.getElementById('proveedor-regimen').value)
        : null,
      activo: document.getElementById('proveedor-activo').checked
    }

    try {
      if (id) {
        await readJson(
          await window.apiFetch(`/api/proveedores/${id}`, { method: 'PATCH', body: payload })
        )
        toast('Proveedor actualizado')
      } else {
        await readJson(await window.apiFetch('/api/proveedores', { method: 'POST', body: payload }))
        toast('Proveedor creado')
      }
      dialog.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('proveedores-nuevo').addEventListener('click', () => {
    openCreate().catch((error) => toast(error.message, false))
  })
  document.getElementById('proveedor-cancelar').addEventListener('click', () => dialog.close())

  let anexoProveedorId = null
  const anexoFileInput = document.getElementById('proveedor-anexo-file')
  anexoFileInput?.addEventListener('change', async () => {
    const archivo = anexoFileInput.files?.[0]
    const proveedorId = anexoProveedorId
    anexoFileInput.value = ''
    if (!archivo || !proveedorId) return
    const formData = new FormData()
    formData.append('archivo', archivo)
    try {
      await readJson(
        await window.apiFetch(`/api/proveedores/${proveedorId}/anexo`, {
          method: 'POST',
          body: formData
        })
      )
      toast('Anexo cargado')
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  tbody.addEventListener('click', (event) => {
    const anexoVer = event.target.closest('[data-anexo-ver]')
    const anexoDescargar = event.target.closest('[data-anexo-descargar]')
    const anexoSubir = event.target.closest('[data-anexo-subir]')
    const anexoQuitar = event.target.closest('[data-anexo-quitar]')
    if (anexoVer) {
      window.open(`/api/proveedores/${anexoVer.dataset.anexoVer}/anexo/descargar?inline=1`)
    }
    if (anexoDescargar) {
      window.open(
        `/api/proveedores/${anexoDescargar.dataset.anexoDescargar}/anexo/descargar?inline=0`
      )
    }
    if (anexoSubir) {
      anexoProveedorId = Number(anexoSubir.dataset.anexoSubir)
      anexoFileInput?.click()
    }
    if (anexoQuitar) {
      if (!confirm('¿Quitar el anexo de este proveedor?')) return
      window
        .apiFetch(`/api/proveedores/${anexoQuitar.dataset.anexoQuitar}/anexo`, { method: 'DELETE' })
        .then(readJson)
        .then(() => {
          toast('Anexo eliminado')
          return load()
        })
        .catch((error) => toast(error.message, false))
    }
    const edit = event.target.closest('[data-edit]')
    const deactivate = event.target.closest('[data-deactivate]')
    const precios = event.target.closest('[data-precios]')
    if (precios) {
      openPrecios(Number(precios.dataset.precios), precios.dataset.nombre).catch((error) =>
        toast(error.message, false)
      )
    }
    if (edit) {
      openEdit(Number(edit.dataset.edit)).catch((error) => toast(error.message, false))
    }
    if (deactivate) {
      if (!confirm('¿Desactivar este proveedor?')) return
      window
        .apiFetch(`/api/proveedores/${deactivate.dataset.deactivate}`, { method: 'DELETE' })
        .then(readJson)
        .then(() => {
          toast('Proveedor desactivado')
          return load()
        })
        .catch((error) => toast(error.message, false))
    }
  })

  let searchTimer
  document.getElementById('proveedores-search').addEventListener('input', (event) => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      state.search = event.target.value.trim()
      state.page = 1
      load().catch((error) => toast(error.message, false))
    }, 300)
  })
  document.getElementById('proveedores-activo').addEventListener('change', (event) => {
    state.activo = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('proveedores-prev').addEventListener('click', () => {
    if (state.page > 1) state.page -= 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('proveedores-next').addEventListener('click', () => {
    if (state.page * state.limit < state.total) {
      state.page += 1
      load().catch((error) => toast(error.message, false))
    }
  })

  // ---- Precios (diálogo anidado) ----

  const preciosDialog = document.getElementById('precios-dialog')
  const preciosForm = document.getElementById('precios-form')
  const preciosState = { proveedorId: null, tipo: 'producto', editId: null, rows: [] }

  const refEndpoint = () =>
    preciosState.tipo === 'producto' ? '/api/productos/opciones' : '/api/servicios/opciones'
  const rowsPath = () =>
    `/api/proveedores/${preciosState.proveedorId}/${preciosState.tipo === 'producto' ? 'productos' : 'servicios'}`

  const loadPreciosRows = async () => {
    const data = await readJson(await window.apiFetch(rowsPath()))
    preciosState.rows = data.data
    const tbodyEl = document.querySelector('#precios-table tbody')
    const emptyEl = preciosDialog.querySelector('.empty-state')
    tbodyEl.innerHTML = data.data
      .map((row) => {
        const ref = row.producto || row.servicio || {}
        const refLabel = `${ref.sku || ref.codigo || ''} — ${ref.nombre || ''}`.replace(/^ — /, '')
        return `
      <tr>
        <td>${escapeHtml(refLabel)}</td>
        <td>${escapeHtml(row.codigo_producto_proveedor || row.codigo_servicio_proveedor || '')}</td>
        <td>${row.precio_unitario ?? '—'}</td>
        <td>${escapeHtml(row.moneda || '')}</td>
        <td>${row.dias_entrega ?? '—'}</td>
        <td>${row.activo ? 'Activo' : 'Inactivo'}</td>
        <td>
          <button type="button" data-precio-edit="${row.producto_id ?? row.servicio_id}">Editar</button>
          <button type="button" data-precio-baja="${row.producto_id ?? row.servicio_id}">Baja</button>
        </td>
      </tr>`
      })
      .join('')
    if (emptyEl) emptyEl.style.display = data.data.length ? 'none' : 'block'
  }

  const fillRefSelect = async () => {
    const opciones = await readJson(await window.apiFetch(refEndpoint()))
    const idsActivos = new Set(
      preciosState.rows
        .filter((row) => row.activo)
        .map((row) => Number(row.producto_id ?? row.servicio_id))
    )
    const idsBaja = new Set(
      preciosState.rows
        .filter((row) => !row.activo)
        .map((row) => Number(row.producto_id ?? row.servicio_id))
    )
    document.getElementById('precios-producto').innerHTML =
      '<option value="">Seleccionar...</option>' +
      opciones.data
        .map((item) => {
          const id = Number(item.id)
          const code = item.sku || item.codigo || ''
          const base = code ? `${code} — ${item.nombre}` : item.nombre
          const origen = item.empresa ? ` (${item.empresa.nombre})` : ''
          let sufijo = ''
          let disabled = false
          if (idsActivos.has(id)) {
            sufijo = ' — ya tiene precio'
            disabled = true
          } else if (idsBaja.has(id)) {
            sufijo = ' — precio dado de baja'
          }
          return `<option value="${item.id}"${disabled ? ' disabled' : ''}>${escapeHtml(base + origen + sufijo)}</option>`
        })
        .join('')
  }

  const fillMonedaSelect = async () => {
    const monedas = await readJson(await window.apiFetch('/api/monedas/opciones'))
    document.getElementById('precios-moneda').innerHTML = monedas.data
      .map((m) => `<option value="${m.codigo}">${escapeHtml(m.codigo)}</option>`)
      .join('')
  }

  const resetPreciosForm = () => {
    preciosForm.reset()
    document.getElementById('precios-tipo').value = preciosState.tipo
    preciosState.editId = null
    document.getElementById('precios-editando').value = ''
    document.getElementById('precios-guardar').textContent = 'Guardar precio'
    document.getElementById('precios-producto').disabled = false
  }

  const openPrecios = async (proveedorId, nombre) => {
    preciosState.proveedorId = proveedorId
    preciosState.tipo = 'producto'
    resetPreciosForm()
    document.getElementById('precios-proveedor').value = proveedorId
    document.getElementById('precios-title').textContent = `Precios — ${nombre}`
    document.getElementById('precios-tipo').value = 'producto'
    await loadPreciosRows()
    await Promise.all([fillRefSelect(), fillMonedaSelect()])
    preciosDialog.showModal()
  }

  document.getElementById('precios-tipo').addEventListener('change', async (event) => {
    preciosState.tipo = event.target.value
    resetPreciosForm()
    try {
      await loadPreciosRows()
      await fillRefSelect()
    } catch (error) {
      toast(error.message, false)
    }
  })

  preciosForm.addEventListener('submit', async (event) => {
    event.preventDefault()
    const esProducto = preciosState.tipo === 'producto'
    const refId = Number(document.getElementById('precios-producto').value)
    const precio = document.getElementById('precios-precio').value
    const dias = document.getElementById('precios-dias').value
    const minima = document.getElementById('precios-minima').value
    const payload = {
      precio_unitario: precio === '' ? null : Number(precio),
      moneda: document.getElementById('precios-moneda').value,
      dias_entrega: dias === '' ? null : Number(dias),
      codigo_producto_proveedor: document.getElementById('precios-codigo').value || null,
      codigo_servicio_proveedor: document.getElementById('precios-codigo').value || null
    }
    if (esProducto) payload.cantidad_minima = minima === '' ? null : Number(minima)

    try {
      if (preciosState.editId) {
        const { codigo_servicio_proveedor: _serv, ...productoPayload } = payload
        const { codigo_producto_proveedor: _prod, ...servicioPayload } = payload
        await readJson(
          await window.apiFetch(`${rowsPath()}/${preciosState.editId}`, {
            method: 'PATCH',
            body: esProducto ? productoPayload : servicioPayload
          })
        )
        toast('Precio actualizado')
      } else {
        const { codigo_servicio_proveedor: _serv, ...productoPayload } = payload
        const { codigo_producto_proveedor: _prod, ...servicioPayload } = payload
        const existente = preciosState.rows.find(
          (row) => Number(row.producto_id ?? row.servicio_id) === refId
        )
        if (existente) {
          await readJson(
            await window.apiFetch(`${rowsPath()}/${refId}`, {
              method: 'PATCH',
              body: { ...(esProducto ? productoPayload : servicioPayload), activo: true }
            })
          )
          toast(existente.activo ? 'Precio actualizado' : 'Precio reactivado')
        } else {
          payload[esProducto ? 'producto_id' : 'servicio_id'] = refId
          await readJson(await window.apiFetch(rowsPath(), { method: 'POST', body: payload }))
          toast('Precio agregado')
        }
      }
      resetPreciosForm()
      await loadPreciosRows()
      await fillRefSelect()
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.querySelector('#precios-table').addEventListener('click', async (event) => {
    const edit = event.target.closest('[data-precio-edit]')
    const baja = event.target.closest('[data-precio-baja]')
    try {
      if (edit) {
        const rows = await readJson(await window.apiFetch(rowsPath()))
        const row = rows.data.find(
          (r) => Number(r.producto_id ?? r.servicio_id) === Number(edit.dataset.precioEdit)
        )
        if (!row) return
        preciosState.editId = row.producto_id ?? row.servicio_id
        document.getElementById('precios-editando').value = preciosState.editId
        document.getElementById('precios-precio').value = row.precio_unitario ?? ''
        document.getElementById('precios-moneda').value = row.moneda || 'MXN'
        document.getElementById('precios-dias').value = row.dias_entrega ?? ''
        document.getElementById('precios-minima').value = row.cantidad_minima ?? ''
        document.getElementById('precios-codigo').value =
          row.codigo_producto_proveedor || row.codigo_servicio_proveedor || ''
        const selRef = document.getElementById('precios-producto')
        const refId = String(row.producto_id ?? row.servicio_id)
        if (![...selRef.options].some((option) => option.value === refId)) {
          const ref = row.producto || row.servicio || {}
          const code = ref.sku || ref.codigo || ''
          const label = code ? `${code} — ${ref.nombre || ''}` : ref.nombre || `#${refId}`
          selRef.insertAdjacentHTML(
            'afterbegin',
            `<option value="${refId}">${escapeHtml(label)}</option>`
          )
        }
        selRef.value = refId
        selRef.disabled = true
        document.getElementById('precios-guardar').textContent = 'Actualizar precio'
      }
      if (baja) {
        if (!confirm('¿Dar de baja este precio?')) return
        await readJson(
          await window.apiFetch(`${rowsPath()}/${baja.dataset.precioBaja}`, { method: 'DELETE' })
        )
        toast('Precio dado de baja')
        await loadPreciosRows()
        await fillRefSelect()
      }
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('precios-cancelar').addEventListener('click', () => {
    resetPreciosForm()
    preciosDialog.close()
  })

  load().catch((error) => toast(error.message, false))
})()
