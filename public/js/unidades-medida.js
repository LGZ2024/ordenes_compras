;(function () {
  const state = { page: 1, limit: 10, search: '', activo: '', total: 0 }
  const tbody = document.querySelector('#unidades-table tbody')
  document.getElementById('unidades-size')?.addEventListener('change', (event) => {
    state.limit = Number(event.target.value)
    state.page = 1
    load()
  })
  const dialog = document.getElementById('unidad-dialog')
  const form = document.getElementById('unidad-form')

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
    const data = await readJson(await window.apiFetch(`/api/unidades-medida?${params}`))
    state.total = data.total
    const maxPage = Math.max(1, Math.ceil(state.total / state.limit))
    if (state.page > maxPage) {
      state.page = maxPage
      return load()
    }
    window.paginacion.actualizar({
      infoId: 'unidades-page',
      prevId: 'unidades-prev',
      nextId: 'unidades-next',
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
        <td>${row.permite_decimales === false ? 'Entera' : 'Decimal'}</td>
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
    document.getElementById('unidad-id').value = ''
    document.getElementById('unidad-codigo').readOnly = false
    dialog.showModal()
  }

  const openEdit = async (id) => {
    const unidad = await readJson(await window.apiFetch(`/api/unidades-medida/${id}`))
    form.reset()
    document.getElementById('unidad-id').value = unidad.data.id
    document.getElementById('unidad-codigo').value = unidad.data.codigo
    document.getElementById('unidad-codigo').readOnly = true
    document.getElementById('unidad-nombre').value = unidad.data.nombre
    document.getElementById('unidad-activo').checked = unidad.data.activo
    document.getElementById('unidad-permite-decimales').checked =
      unidad.data.permite_decimales !== false
    dialog.showModal()
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const id = document.getElementById('unidad-id').value
    const payload = {
      codigo: document.getElementById('unidad-codigo').value,
      nombre: document.getElementById('unidad-nombre').value,
      permite_decimales: document.getElementById('unidad-permite-decimales').checked,
      activo: document.getElementById('unidad-activo').checked
    }

    try {
      if (id) {
        await readJson(
          await window.apiFetch(`/api/unidades-medida/${id}`, { method: 'PATCH', body: payload })
        )
        toast('Unidad actualizada')
      } else {
        await readJson(
          await window.apiFetch('/api/unidades-medida', { method: 'POST', body: payload })
        )
        toast('Unidad creada')
      }
      dialog.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('unidades-nueva').addEventListener('click', openCreate)
  document.getElementById('unidad-cancelar').addEventListener('click', () => dialog.close())

  tbody.addEventListener('click', (event) => {
    const edit = event.target.closest('[data-edit]')
    const deactivate = event.target.closest('[data-deactivate]')
    if (edit) {
      openEdit(Number(edit.dataset.edit)).catch((error) => toast(error.message, false))
    }
    if (deactivate) {
      if (!confirm('¿Desactivar esta unidad?')) return
      window
        .apiFetch(`/api/unidades-medida/${deactivate.dataset.deactivate}`, { method: 'DELETE' })
        .then(readJson)
        .then(() => {
          toast('Unidad desactivada')
          return load()
        })
        .catch((error) => toast(error.message, false))
    }
  })

  let searchTimer
  document.getElementById('unidades-search').addEventListener('input', (event) => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      state.search = event.target.value.trim()
      state.page = 1
      load().catch((error) => toast(error.message, false))
    }, 300)
  })
  document.getElementById('unidades-activo').addEventListener('change', (event) => {
    state.activo = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('unidades-prev').addEventListener('click', () => {
    if (state.page > 1) state.page -= 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('unidades-next').addEventListener('click', () => {
    if (state.page * state.limit < state.total) {
      state.page += 1
      load().catch((error) => toast(error.message, false))
    }
  })

  load().catch((error) => toast(error.message, false))
})()
