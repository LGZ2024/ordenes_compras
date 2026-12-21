;(function () {
  const state = { page: 1, limit: 10, search: '', activo: '', total: 0, empresaId: null }
  const tbody = document.querySelector('#productos-table tbody')
  const pageLabel = document.getElementById('productos-page')
  const empresaSelect = document.getElementById('productos-empresa')
  const dialog = document.getElementById('producto-dialog')
  const form = document.getElementById('producto-form')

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
      throw new Error(data.message || data.error || 'Error de solicitud')
    }
    return data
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
    if (state.search) params.set('search', state.search)
    if (state.activo) params.set('activo', state.activo)
    const data = await readJson(await window.apiFetch(`/api/productos?${params}`))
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
        <td>${row.id}</td>
        <td>${escapeHtml(row.sku || '')}</td>
        <td>${escapeHtml(row.nombre)}</td>
        <td>${escapeHtml(row.unidadMedida ? row.unidadMedida.nombre : '')}</td>
        <td>${escapeHtml(row.clasificacion)}</td>
        <td>${row.activo ? 'Sí' : 'No'}</td>
        <td>
          <button type="button" data-edit="${row.id}">Editar</button>
          <button type="button" data-deactivate="${row.id}">Desactivar</button>
        </td>
      </tr>`
      )
      .join('')
  }

  const fillDialogSelects = async () => {
    const [unidades, monedas] = await Promise.all([
      window.apiFetch('/api/unidades-medida/opciones').then(readJson),
      window.apiFetch('/api/monedas/opciones').then(readJson)
    ])
    document.getElementById('producto-unidad').innerHTML = unidades.data
      .map((u) => `<option value="${u.id}">${escapeHtml(u.nombre)}</option>`)
      .join('')
    document.getElementById('producto-moneda').innerHTML = monedas.data
      .map((m) => `<option value="${m.codigo}">${escapeHtml(m.codigo)}</option>`)
      .join('')
  }

  const ensureOption = (selectId, value, label) => {
    const select = document.getElementById(selectId)
    if (value && ![...select.options].some((o) => o.value === String(value))) {
      const opt = document.createElement('option')
      opt.value = String(value)
      opt.textContent = label
      select.appendChild(opt)
    }
  }

  const openCreate = async () => {
    form.reset()
    document.getElementById('producto-id').value = ''
    await fillDialogSelects()
    dialog.showModal()
  }

  const openEdit = async (id) => {
    const producto = await readJson(await window.apiFetch(`/api/productos/${id}`))
    await fillDialogSelects()
    const data = producto.data
    document.getElementById('producto-id').value = data.id
    document.getElementById('producto-sku').value = data.sku || ''
    document.getElementById('producto-nombre').value = data.nombre
    document.getElementById('producto-descripcion').value = data.descripcion || ''
    ensureOption(
      'producto-unidad',
      data.unidad_medida_id,
      `${data.unidadMedida?.nombre || data.unidad_medida_id} (inactiva)`
    )
    ensureOption('producto-moneda', data.moneda, `${data.moneda} (inactiva)`)
    document.getElementById('producto-unidad').value = data.unidad_medida_id
    document.getElementById('producto-moneda').value = data.moneda
    document.getElementById('producto-clasificacion').value = data.clasificacion
    document.getElementById('producto-inventario').checked = data.controla_inventario
    document.getElementById('producto-activo').checked = data.activo
    dialog.showModal()
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const id = document.getElementById('producto-id').value
    const payload = {
      sku: document.getElementById('producto-sku').value || null,
      nombre: document.getElementById('producto-nombre').value,
      descripcion: document.getElementById('producto-descripcion').value || null,
      unidad_medida_id: Number(document.getElementById('producto-unidad').value),
      moneda: document.getElementById('producto-moneda').value,
      clasificacion: document.getElementById('producto-clasificacion').value,
      controla_inventario: document.getElementById('producto-inventario').checked,
      activo: document.getElementById('producto-activo').checked
    }

    try {
      if (id) {
        await readJson(
          await window.apiFetch(`/api/productos/${id}`, { method: 'PATCH', body: payload })
        )
        toast('Producto actualizado')
      } else {
        payload.empresa_id = state.empresaId
        await readJson(await window.apiFetch('/api/productos', { method: 'POST', body: payload }))
        toast('Producto creado')
      }
      dialog.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('productos-nuevo').addEventListener('click', () => {
    if (!state.empresaId) {
      toast('Selecciona una empresa primero', false)
      return
    }
    openCreate().catch((error) => toast(error.message, false))
  })
  document.getElementById('producto-cancelar').addEventListener('click', () => dialog.close())

  tbody.addEventListener('click', (event) => {
    const edit = event.target.closest('[data-edit]')
    const deactivate = event.target.closest('[data-deactivate]')
    if (edit) {
      openEdit(Number(edit.dataset.edit)).catch((error) => toast(error.message, false))
    }
    if (deactivate) {
      if (!confirm('¿Desactivar este producto?')) return
      window
        .apiFetch(`/api/productos/${deactivate.dataset.deactivate}`, { method: 'DELETE' })
        .then(readJson)
        .then(() => {
          toast('Producto desactivado')
          return load()
        })
        .catch((error) => toast(error.message, false))
    }
  })

  let searchTimer
  document.getElementById('productos-search').addEventListener('input', (event) => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      state.search = event.target.value.trim()
      state.page = 1
      load().catch((error) => toast(error.message, false))
    }, 300)
  })
  document.getElementById('productos-activo').addEventListener('change', (event) => {
    state.activo = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  empresaSelect.addEventListener('change', () => {
    state.empresaId = empresaSelect.value ? Number(empresaSelect.value) : null
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('productos-prev').addEventListener('click', () => {
    if (state.page > 1) state.page -= 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('productos-next').addEventListener('click', () => {
    if (state.page * state.limit < state.total) {
      state.page += 1
      load().catch((error) => toast(error.message, false))
    }
  })

  window
    .apiFetch('/api/empresas/opciones')
    .then(readJson)
    .then((data) => {
      empresaSelect.innerHTML = data.data
        .map((e) => `<option value="${e.id}">${escapeHtml(e.nombre)}</option>`)
        .join('')
      if (data.data.length) {
        state.empresaId = data.data[0].id
        empresaSelect.value = String(data.data[0].id)
      }
      return load()
    })
    .catch((error) => toast(error.message, false))
})()
