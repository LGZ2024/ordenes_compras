;(function () {
  const state = { page: 1, limit: 10, search: '', activo: '', total: 0, empresaId: null }
  const tbody = document.querySelector('#centros-table tbody')
  document.getElementById('centros-size')?.addEventListener('change', (event) => {
    state.limit = Number(event.target.value)
    state.page = 1
    load()
  })
  const empresaSelect = document.getElementById('centros-empresa')
  const dialog = document.getElementById('centro-dialog')
  const form = document.getElementById('centro-form')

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
    const data = await readJson(await window.apiFetch(`/api/centros-costos?${params}`))
    state.total = data.total
    const maxPage = Math.max(1, Math.ceil(state.total / state.limit))
    if (state.page > maxPage) {
      state.page = maxPage
      return load()
    }
    window.paginacion.actualizar({
      infoId: 'centros-page',
      prevId: 'centros-prev',
      nextId: 'centros-next',
      page: data.page,
      total: data.total,
      limit: state.limit
    })
    tbody.innerHTML = data.data
      .map(
        (row) => `
      <tr>
        <td>${row.id}</td>
        <td>${escapeHtml(row.clave)}</td>
        <td>${escapeHtml(row.nombre)}</td>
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
    document.getElementById('centro-id').value = ''
    const selEmpresa = document.getElementById('centro-empresa')
    document.getElementById('centro-empresa-wrap').style.display = ''
    selEmpresa.required = true
    selEmpresa.value = state.empresaId ? String(state.empresaId) : ''
    dialog.showModal()
  }

  const openEdit = async (id) => {
    const centro = await readJson(await window.apiFetch(`/api/centros-costos/${id}`))
    form.reset()
    document.getElementById('centro-id').value = centro.data.id
    document.getElementById('centro-clave').value = centro.data.clave
    document.getElementById('centro-nombre').value = centro.data.nombre
    document.getElementById('centro-activo').checked = centro.data.activo
    document.getElementById('centro-empresa-wrap').style.display = 'none'
    document.getElementById('centro-empresa').required = false
    dialog.showModal()
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const id = document.getElementById('centro-id').value
    const payload = {
      clave: document.getElementById('centro-clave').value,
      nombre: document.getElementById('centro-nombre').value,
      activo: document.getElementById('centro-activo').checked
    }

    try {
      if (id) {
        await readJson(
          await window.apiFetch(`/api/centros-costos/${id}`, { method: 'PATCH', body: payload })
        )
        toast('Centro actualizado')
      } else {
        payload.empresa_id = Number(document.getElementById('centro-empresa').value)
        await readJson(
          await window.apiFetch('/api/centros-costos', { method: 'POST', body: payload })
        )
        toast('Centro creado')
      }
      dialog.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('centros-nuevo').addEventListener('click', () => {
    openCreate()
  })
  document.getElementById('centro-cancelar').addEventListener('click', () => dialog.close())

  tbody.addEventListener('click', (event) => {
    const edit = event.target.closest('[data-edit]')
    const deactivate = event.target.closest('[data-deactivate]')
    if (edit) {
      openEdit(Number(edit.dataset.edit)).catch((error) => toast(error.message, false))
    }
    if (deactivate) {
      if (!confirm('¿Desactivar este centro de costo?')) return
      window
        .apiFetch(`/api/centros-costos/${deactivate.dataset.deactivate}`, { method: 'DELETE' })
        .then(readJson)
        .then(() => {
          toast('Centro desactivado')
          return load()
        })
        .catch((error) => toast(error.message, false))
    }
  })

  let searchTimer
  document.getElementById('centros-search').addEventListener('input', (event) => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      state.search = event.target.value.trim()
      state.page = 1
      load().catch((error) => toast(error.message, false))
    }, 300)
  })
  document.getElementById('centros-activo').addEventListener('change', (event) => {
    state.activo = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  empresaSelect.addEventListener('change', () => {
    state.empresaId = empresaSelect.value ? Number(empresaSelect.value) : null
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('centros-prev').addEventListener('click', () => {
    if (state.page > 1) state.page -= 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('centros-next').addEventListener('click', () => {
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
      document.getElementById('centro-empresa').innerHTML =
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
