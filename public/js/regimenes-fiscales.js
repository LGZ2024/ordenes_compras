;(function () {
  const state = { page: 1, limit: 10, search: '', activo: '', tipo: '', total: 0 }
  const tbody = document.querySelector('#regimenes-table tbody')
  document.getElementById('regimenes-size')?.addEventListener('change', (event) => {
    state.limit = Number(event.target.value)
    state.page = 1
    load()
  })
  const dialog = document.getElementById('regimen-dialog')
  const form = document.getElementById('regimen-form')

  const TIPOS = { fisica: 'Persona física', moral: 'Persona moral', extranjero: 'Extranjero' }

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
    const params = new URLSearchParams({ page: state.page, limit: state.limit })
    if (state.search) params.set('search', state.search)
    if (state.activo) params.set('activo', state.activo)
    if (state.tipo) params.set('tipo_persona', state.tipo)
    const data = await readJson(await window.apiFetch(`/api/regimenes-fiscales?${params}`))
    state.total = data.total
    const maxPage = Math.max(1, Math.ceil(state.total / state.limit))
    if (state.page > maxPage) {
      state.page = maxPage
      return load()
    }
    window.paginacion.actualizar({
      infoId: 'regimenes-page',
      prevId: 'regimenes-prev',
      nextId: 'regimenes-next',
      page: data.page,
      total: data.total,
      limit: state.limit
    })
    tbody.innerHTML = data.data
      .map(
        (row) => `
      <tr>
        <td>${escapeHtml(row.codigo)}</td>
        <td>${escapeHtml(row.nombre)}</td>
        <td>${escapeHtml(TIPOS[row.tipo_persona] || row.tipo_persona)}</td>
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
    document.getElementById('regimen-id').value = ''
    document.getElementById('regimen-activo').checked = true
    dialog.showModal()
  }

  const openEdit = async (id) => {
    const regimen = await readJson(await window.apiFetch(`/api/regimenes-fiscales/${id}`))
    form.reset()
    document.getElementById('regimen-id').value = regimen.data.id
    document.getElementById('regimen-codigo').value = regimen.data.codigo
    document.getElementById('regimen-nombre').value = regimen.data.nombre
    document.getElementById('regimen-tipo').value = regimen.data.tipo_persona
    document.getElementById('regimen-activo').checked = regimen.data.activo
    dialog.showModal()
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const id = document.getElementById('regimen-id').value
    const payload = {
      codigo: document.getElementById('regimen-codigo').value.trim(),
      nombre: document.getElementById('regimen-nombre').value,
      tipo_persona: document.getElementById('regimen-tipo').value,
      activo: document.getElementById('regimen-activo').checked
    }

    try {
      if (id) {
        await readJson(
          await window.apiFetch(`/api/regimenes-fiscales/${id}`, { method: 'PATCH', body: payload })
        )
        toast('Régimen fiscal actualizado')
      } else {
        await readJson(
          await window.apiFetch('/api/regimenes-fiscales', { method: 'POST', body: payload })
        )
        toast('Régimen fiscal creado')
      }
      dialog.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('regimenes-nuevo').addEventListener('click', openCreate)
  document.getElementById('regimen-cancelar').addEventListener('click', () => dialog.close())

  tbody.addEventListener('click', (event) => {
    const edit = event.target.closest('[data-edit]')
    const deactivate = event.target.closest('[data-deactivate]')
    if (edit) {
      openEdit(Number(edit.dataset.edit)).catch((error) => toast(error.message, false))
    }
    if (deactivate) {
      if (!confirm('¿Desactivar este régimen fiscal?')) return
      window
        .apiFetch(`/api/regimenes-fiscales/${deactivate.dataset.deactivate}`, { method: 'DELETE' })
        .then(readJson)
        .then(() => {
          toast('Régimen fiscal desactivado')
          return load()
        })
        .catch((error) => toast(error.message, false))
    }
  })

  let searchTimer
  document.getElementById('regimenes-search').addEventListener('input', (event) => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      state.search = event.target.value.trim()
      state.page = 1
      load().catch((error) => toast(error.message, false))
    }, 300)
  })
  document.getElementById('regimenes-activo').addEventListener('change', (event) => {
    state.activo = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('regimenes-tipo').addEventListener('change', (event) => {
    state.tipo = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('regimenes-prev').addEventListener('click', () => {
    if (state.page > 1) state.page -= 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('regimenes-next').addEventListener('click', () => {
    if (state.page * state.limit < state.total) state.page += 1
    load().catch((error) => toast(error.message, false))
  })

  load().catch((error) => toast(error.message, false))
})()
