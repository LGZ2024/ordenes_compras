;(function () {
  const state = { page: 1, limit: 10, search: '', activo: '', total: 0, empresaId: null }
  const tbody = document.querySelector('#almacenes-table tbody')
  document.getElementById('almacenes-size')?.addEventListener('change', (event) => {
    state.limit = Number(event.target.value)
    state.page = 1
    load()
  })
  const empresaSelect = document.getElementById('almacenes-empresa')
  const dialog = document.getElementById('almacen-dialog')
  const form = document.getElementById('almacen-form')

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
    const params = new URLSearchParams({
      page: state.page,
      limit: state.limit
    })
    if (state.empresaId) params.set('empresa_id', state.empresaId)
    if (state.search) params.set('search', state.search)
    if (state.activo) params.set('activo', state.activo)
    const data = await readJson(await window.apiFetch(`/api/almacenes?${params}`))
    state.total = data.total
    const maxPage = Math.max(1, Math.ceil(state.total / state.limit))
    if (state.page > maxPage) {
      state.page = maxPage
      return load()
    }
    window.paginacion.actualizar({
      infoId: 'almacenes-page',
      prevId: 'almacenes-prev',
      nextId: 'almacenes-next',
      page: data.page,
      total: data.total,
      limit: state.limit
    })
    tbody.innerHTML = data.data
      .map(
        (row) => `
      <tr>
        <td>${row.id}</td>
        <td>${escapeHtml(row.codigo)}</td>
        <td>${escapeHtml(row.nombre)}${row.es_default ? ' · Predeterminado' : ''}</td>
        <td>${row.activo ? 'Sí' : 'No'}</td>
        <td>
          <button type="button" data-edit="${row.id}">Editar</button>
          <button type="button" data-deactivate="${row.id}">Desactivar</button>
        </td>
      </tr>`
      )
      .join('')
  }

  const openCreate = () => {
    form.reset()
    document.getElementById('almacen-id').value = ''
    const selEmpresa = document.getElementById('almacen-empresa')
    document.getElementById('almacen-empresa-wrap').style.display = ''
    selEmpresa.required = true
    selEmpresa.value = state.empresaId ? String(state.empresaId) : ''
    dialog.showModal()
  }

  const openEdit = async (id) => {
    const almacen = await readJson(await window.apiFetch(`/api/almacenes/${id}`))
    form.reset()
    document.getElementById('almacen-id').value = almacen.data.id
    document.getElementById('almacen-codigo').value = almacen.data.codigo
    document.getElementById('almacen-nombre').value = almacen.data.nombre
    document.getElementById('almacen-activo').checked = almacen.data.activo
    document.getElementById('almacen-default').checked = Boolean(almacen.data.es_default)
    document.getElementById('almacen-empresa-wrap').style.display = 'none'
    document.getElementById('almacen-empresa').required = false
    dialog.showModal()
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const id = document.getElementById('almacen-id').value
    const payload = {
      codigo: document.getElementById('almacen-codigo').value,
      nombre: document.getElementById('almacen-nombre').value,
      activo: document.getElementById('almacen-activo').checked,
      es_default: document.getElementById('almacen-default').checked
    }

    try {
      if (id) {
        await readJson(
          await window.apiFetch(`/api/almacenes/${id}`, { method: 'PATCH', body: payload })
        )
        toast('Almacén actualizado')
      } else {
        payload.empresa_id = Number(document.getElementById('almacen-empresa').value)
        await readJson(await window.apiFetch('/api/almacenes', { method: 'POST', body: payload }))
        toast('Almacén creado')
      }
      dialog.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('almacenes-nuevo').addEventListener('click', () => {
    openCreate()
  })
  document.getElementById('almacen-cancelar').addEventListener('click', () => dialog.close())

  tbody.addEventListener('click', (event) => {
    const edit = event.target.closest('[data-edit]')
    const deactivate = event.target.closest('[data-deactivate]')
    if (edit) {
      openEdit(Number(edit.dataset.edit)).catch((error) => toast(error.message, false))
    }
    if (deactivate) {
      if (!confirm('¿Desactivar este almacén?')) return
      window
        .apiFetch(`/api/almacenes/${deactivate.dataset.deactivate}`, { method: 'DELETE' })
        .then(readJson)
        .then(() => {
          toast('Almacén desactivado')
          return load()
        })
        .catch((error) => toast(error.message, false))
    }
  })

  let searchTimer
  document.getElementById('almacenes-search').addEventListener('input', (event) => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      state.search = event.target.value.trim()
      state.page = 1
      load().catch((error) => toast(error.message, false))
    }, 300)
  })
  document.getElementById('almacenes-activo').addEventListener('change', (event) => {
    state.activo = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  empresaSelect.addEventListener('change', () => {
    state.empresaId = empresaSelect.value ? Number(empresaSelect.value) : null
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('almacenes-prev').addEventListener('click', () => {
    if (state.page > 1) state.page -= 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('almacenes-next').addEventListener('click', () => {
    if (state.page * state.limit < state.total) {
      state.page += 1
      load().catch((error) => toast(error.message, false))
    }
  })

  window
    .apiFetch('/api/empresas/opciones')
    .then(readJson)
    .then((data) => {
      empresaSelect.innerHTML =
        '<option value="">Todas las empresas</option>' +
        data.data.map((e) => `<option value="${e.id}">${escapeHtml(e.nombre)}</option>`).join('')
      document.getElementById('almacen-empresa').innerHTML =
        '<option value="">Selecciona una empresa</option>' +
        data.data.map((e) => `<option value="${e.id}">${escapeHtml(e.nombre)}</option>`).join('')
      if (data.data.length) {
        state.empresaId = data.data[0].id
        empresaSelect.value = String(data.data[0].id)
      }
      return load()
    })
    .catch((error) => toast(error.message, false))
})()
