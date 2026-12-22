;(function () {
  const state = { page: 1, limit: 10, search: '', activo: '', total: 0 }
  const tbody = document.querySelector('#condiciones-table tbody')
  document.getElementById('condiciones-size')?.addEventListener('change', (event) => {
    state.limit = Number(event.target.value)
    state.page = 1
    load()
  })
  const dialog = document.getElementById('condicion-dialog')
  const form = document.getElementById('condicion-form')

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
    const data = await readJson(await window.apiFetch(`/api/condiciones-pago?${params}`))
    state.total = data.total
    const maxPage = Math.max(1, Math.ceil(state.total / state.limit))
    if (state.page > maxPage) {
      state.page = maxPage
      return load()
    }
    window.paginacion.actualizar({
      infoId: 'condiciones-page',
      prevId: 'condiciones-prev',
      nextId: 'condiciones-next',
      page: data.page,
      total: data.total,
      limit: state.limit
    })
    tbody.innerHTML = data.data
      .map(
        (row) => `
      <tr>
        <td>${escapeHtml(row.nombre)}</td>
        <td>${row.dias_credito ?? '—'}</td>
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
    document.getElementById('condicion-id').value = ''
    dialog.showModal()
  }

  const openEdit = async (id) => {
    const condicion = await readJson(await window.apiFetch(`/api/condiciones-pago/${id}`))
    form.reset()
    document.getElementById('condicion-id').value = condicion.data.id
    document.getElementById('condicion-nombre').value = condicion.data.nombre
    document.getElementById('condicion-dias').value = condicion.data.dias_credito ?? ''
    document.getElementById('condicion-activo').checked = condicion.data.activo
    dialog.showModal()
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const id = document.getElementById('condicion-id').value
    const dias = document.getElementById('condicion-dias').value
    const payload = {
      nombre: document.getElementById('condicion-nombre').value,
      dias_credito: dias === '' ? null : Number(dias),
      activo: document.getElementById('condicion-activo').checked
    }

    try {
      if (id) {
        await readJson(
          await window.apiFetch(`/api/condiciones-pago/${id}`, { method: 'PATCH', body: payload })
        )
        toast('Condición actualizada')
      } else {
        await readJson(
          await window.apiFetch('/api/condiciones-pago', { method: 'POST', body: payload })
        )
        toast('Condición creada')
      }
      dialog.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('condiciones-nueva').addEventListener('click', openCreate)
  document.getElementById('condicion-cancelar').addEventListener('click', () => dialog.close())

  tbody.addEventListener('click', (event) => {
    const edit = event.target.closest('[data-edit]')
    const deactivate = event.target.closest('[data-deactivate]')
    if (edit) {
      openEdit(Number(edit.dataset.edit)).catch((error) => toast(error.message, false))
    }
    if (deactivate) {
      if (!confirm('¿Desactivar esta condición?')) return
      window
        .apiFetch(`/api/condiciones-pago/${deactivate.dataset.deactivate}`, { method: 'DELETE' })
        .then(readJson)
        .then(() => {
          toast('Condición desactivada')
          return load()
        })
        .catch((error) => toast(error.message, false))
    }
  })

  let searchTimer
  document.getElementById('condiciones-search').addEventListener('input', (event) => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      state.search = event.target.value.trim()
      state.page = 1
      load().catch((error) => toast(error.message, false))
    }, 300)
  })
  document.getElementById('condiciones-activo').addEventListener('change', (event) => {
    state.activo = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('condiciones-prev').addEventListener('click', () => {
    if (state.page > 1) state.page -= 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('condiciones-next').addEventListener('click', () => {
    if (state.page * state.limit < state.total) {
      state.page += 1
      load().catch((error) => toast(error.message, false))
    }
  })

  load().catch((error) => toast(error.message, false))
})()
