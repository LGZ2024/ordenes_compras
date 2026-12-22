;(function () {
  const state = { page: 1, limit: 10, search: '', activo: '', total: 0 }
  const tbody = document.querySelector('#temporadas-table tbody')
  document.getElementById('temporadas-size')?.addEventListener('change', (event) => {
    state.limit = Number(event.target.value)
    state.page = 1
    load()
  })
  const dialog = document.getElementById('temporada-dialog')
  const form = document.getElementById('temporada-form')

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
    const data = await readJson(await window.apiFetch(`/api/temporadas?${params}`))
    state.total = data.total
    const maxPage = Math.max(1, Math.ceil(state.total / state.limit))
    if (state.page > maxPage) {
      state.page = maxPage
      return load()
    }
    window.paginacion.actualizar({
      infoId: 'temporadas-page',
      prevId: 'temporadas-prev',
      nextId: 'temporadas-next',
      page: data.page,
      total: data.total,
      limit: state.limit
    })
    tbody.innerHTML = data.data
      .map(
        (row) => `
      <tr>
        <td>${escapeHtml(row.temporada)}</td>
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
    document.getElementById('temporada-id').value = ''
    document.getElementById('temporada-nombre').readOnly = false
    dialog.showModal()
  }

  const openEdit = async (id) => {
    const temporada = await readJson(await window.apiFetch(`/api/temporadas/${id}`))
    form.reset()
    document.getElementById('temporada-id').value = temporada.data.id
    document.getElementById('temporada-nombre').value = temporada.data.temporada
    document.getElementById('temporada-nombre').readOnly = true
    document.getElementById('temporada-activo').checked = temporada.data.activo
    dialog.showModal()
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const id = document.getElementById('temporada-id').value
    const payload = {
      temporada: document.getElementById('temporada-nombre').value,
      activo: document.getElementById('temporada-activo').checked
    }

    try {
      if (id) {
        await readJson(
          await window.apiFetch(`/api/temporadas/${id}`, { method: 'PATCH', body: payload })
        )
        toast('Temporada actualizada')
      } else {
        await readJson(await window.apiFetch('/api/temporadas', { method: 'POST', body: payload }))
        toast('Temporada creada')
      }
      dialog.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('temporadas-nueva').addEventListener('click', openCreate)
  document.getElementById('temporada-cancelar').addEventListener('click', () => dialog.close())

  tbody.addEventListener('click', (event) => {
    const edit = event.target.closest('[data-edit]')
    const deactivate = event.target.closest('[data-deactivate]')
    if (edit) {
      openEdit(Number(edit.dataset.edit)).catch((error) => toast(error.message, false))
    }
    if (deactivate) {
      if (!confirm('¿Desactivar esta temporada?')) return
      window
        .apiFetch(`/api/temporadas/${deactivate.dataset.deactivate}`, { method: 'DELETE' })
        .then(readJson)
        .then(() => {
          toast('Temporada desactivada')
          return load()
        })
        .catch((error) => toast(error.message, false))
    }
  })

  let searchTimer
  document.getElementById('temporadas-search').addEventListener('input', (event) => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      state.search = event.target.value.trim()
      state.page = 1
      load().catch((error) => toast(error.message, false))
    }, 300)
  })
  document.getElementById('temporadas-activo').addEventListener('change', (event) => {
    state.activo = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('temporadas-prev').addEventListener('click', () => {
    if (state.page > 1) state.page -= 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('temporadas-next').addEventListener('click', () => {
    if (state.page * state.limit < state.total) state.page += 1
    load().catch((error) => toast(error.message, false))
  })

  load().catch((error) => toast(error.message, false))
})()
