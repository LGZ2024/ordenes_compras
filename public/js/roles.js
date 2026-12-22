;(function () {
  const state = { page: 1, limit: 10, search: '', total: 0 }
  const tbody = document.querySelector('#roles-table tbody')
  document.getElementById('roles-size')?.addEventListener('change', (event) => {
    state.limit = Number(event.target.value)
    state.page = 1
    load()
  })
  const dialog = document.getElementById('rol-dialog')
  const form = document.getElementById('rol-form')
  let opcionesPermisos = []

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
    const data = await readJson(await window.apiFetch(`/api/roles?${params}`))
    state.total = data.total
    const maxPage = Math.max(1, Math.ceil(state.total / state.limit))
    if (state.page > maxPage) {
      state.page = maxPage
      return load()
    }
    window.paginacion.actualizar({
      infoId: 'roles-page',
      prevId: 'roles-prev',
      nextId: 'roles-next',
      page: data.page,
      total: data.total,
      limit: state.limit
    })
    tbody.innerHTML = data.data
      .map(
        (row) => `
      <tr>
        <td>${row.id}</td>
        <td>${escapeHtml(row.nombre)}</td>
        <td>${escapeHtml(row.descripcion || '')}</td>
        <td>${row.activo ? 'Sí' : 'No'}</td>
        <td>
          <button type="button" data-edit="${row.id}">Editar</button>
          <button type="button" data-deactivate="${row.id}">Desactivar</button>
        </td>
      </tr>`
      )
      .join('')
  }

  const fillPermisos = (seleccionados = []) => {
    const set = new Set(seleccionados)
    document.getElementById('rol-permisos').innerHTML = opcionesPermisos
      .map(
        (permiso) => `
      <label class="checkbox">
        <input type="checkbox" value="${permiso.id}" data-permiso ${set.has(permiso.id) ? 'checked' : ''}>
        ${escapeHtml(permiso.nombre)}
      </label>`
      )
      .join('')
  }

  const openCreate = async () => {
    form.reset()
    document.getElementById('rol-id').value = ''
    if (!opcionesPermisos.length) {
      opcionesPermisos = (await readJson(await window.apiFetch('/api/permisos/opciones'))).data
    }
    fillPermisos([])
    dialog.showModal()
  }

  const openEdit = async (id) => {
    const rol = await readJson(await window.apiFetch(`/api/roles/${id}`))
    if (!opcionesPermisos.length) {
      opcionesPermisos = (await readJson(await window.apiFetch('/api/permisos/opciones'))).data
    }
    document.getElementById('rol-id').value = rol.data.id
    document.getElementById('rol-nombre').value = rol.data.nombre
    document.getElementById('rol-descripcion').value = rol.data.descripcion || ''
    document.getElementById('rol-activo').checked = rol.data.activo
    fillPermisos((rol.data.permisos || []).map((permiso) => permiso.id))
    dialog.showModal()
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const id = document.getElementById('rol-id').value
    const payload = {
      nombre: document.getElementById('rol-nombre').value,
      descripcion: document.getElementById('rol-descripcion').value,
      activo: document.getElementById('rol-activo').checked
    }
    const permiso_ids = [...document.querySelectorAll('[data-permiso]:checked')].map((checkbox) =>
      Number(checkbox.value)
    )

    try {
      let rolId = id
      if (id) {
        await readJson(
          await window.apiFetch(`/api/roles/${id}`, { method: 'PATCH', body: payload })
        )
        toast('Rol actualizado')
      } else {
        const created = await readJson(
          await window.apiFetch('/api/roles', { method: 'POST', body: payload })
        )
        rolId = created.data.id
        toast('Rol creado')
      }
      await readJson(
        await window.apiFetch(`/api/roles/${rolId}/permisos`, {
          method: 'PUT',
          body: { permiso_ids }
        })
      )
      dialog.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('roles-nuevo').addEventListener('click', () => {
    openCreate().catch((error) => toast(error.message, false))
  })
  document.getElementById('rol-cancelar').addEventListener('click', () => dialog.close())

  tbody.addEventListener('click', (event) => {
    const edit = event.target.closest('[data-edit]')
    const deactivate = event.target.closest('[data-deactivate]')
    if (edit) {
      openEdit(Number(edit.dataset.edit)).catch((error) => toast(error.message, false))
    }
    if (deactivate) {
      if (!confirm('¿Desactivar este rol?')) return
      window
        .apiFetch(`/api/roles/${deactivate.dataset.deactivate}`, { method: 'DELETE' })
        .then(readJson)
        .then(() => {
          toast('Rol desactivado')
          return load()
        })
        .catch((error) => toast(error.message, false))
    }
  })

  let searchTimer
  document.getElementById('roles-search').addEventListener('input', (event) => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      state.search = event.target.value.trim()
      state.page = 1
      load().catch((error) => toast(error.message, false))
    }, 300)
  })
  document.getElementById('roles-prev').addEventListener('click', () => {
    if (state.page > 1) state.page -= 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('roles-next').addEventListener('click', () => {
    if (state.page * state.limit < state.total) {
      state.page += 1
      load().catch((error) => toast(error.message, false))
    }
  })

  load().catch((error) => toast(error.message, false))
})()
