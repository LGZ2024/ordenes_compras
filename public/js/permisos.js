;(function () {
  const state = { page: 1, limit: 10, search: '', total: 0 }
  const tbody = document.querySelector('#permisos-table tbody')
  document.getElementById('permisos-size')?.addEventListener('change', (event) => {
    state.limit = Number(event.target.value)
    state.page = 1
    load()
  })
  const dialog = document.getElementById('permiso-dialog')
  const form = document.getElementById('permiso-form')
  let catalogo = { modulos: [], acciones: [] }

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
    const data = await readJson(await window.apiFetch(`/api/permisos?${params}`))
    state.total = data.total
    const maxPage = Math.max(1, Math.ceil(state.total / state.limit))
    if (state.page > maxPage) {
      state.page = maxPage
      return load()
    }
    window.paginacion.actualizar({
      infoId: 'permisos-page',
      prevId: 'permisos-prev',
      nextId: 'permisos-next',
      page: data.page,
      total: data.total,
      limit: state.limit
    })
    tbody.innerHTML = data.data
      .map((row) => {
        const acciones = (row.permisoAcciones || [])
          .map(
            (item) =>
              `${escapeHtml(item.modulo ? item.modulo.nombre : '?')}/${escapeHtml(item.accion ? item.accion.nombre : '?')}`
          )
          .join(', ')
        return `
      <tr>
        <td>${row.id}</td>
        <td>${escapeHtml(row.nombre)}</td>
        <td>${escapeHtml(row.descripcion || '')}</td>
        <td>${acciones}</td>
        <td>
          <button type="button" data-edit="${row.id}">Editar</button>
          <button type="button" data-delete="${row.id}">Eliminar</button>
        </td>
      </tr>`
      })
      .join('')
  }

  const contenedorAcciones = document.getElementById('permiso-acciones')

  const opcionesHtml = (items) =>
    items.map((item) => `<option value="${item.id}">${escapeHtml(item.nombre)}</option>`).join('')

  const agregarFilaAccion = (fila = {}) => {
    const div = document.createElement('div')
    div.className = 'accion-fila'
    div.innerHTML = `
        <select data-modulo required>${opcionesHtml(catalogo.modulos)}</select>
        <select data-accion required>${opcionesHtml(catalogo.acciones)}</select>
        <button type="button" data-quitar>Quitar</button>`
    div.querySelector('[data-modulo]').value = fila.modulo_id ?? ''
    div.querySelector('[data-accion]').value = fila.accion_id ?? ''
    contenedorAcciones.appendChild(div)
  }

  contenedorAcciones.addEventListener('click', (event) => {
    if (event.target.matches('[data-quitar]')) {
      event.target.closest('.accion-fila')?.remove()
    } else if (event.target.matches('[data-agregar]')) {
      agregarFilaAccion()
    }
  })

  const fillCatalogo = (filas = []) => {
    contenedorAcciones.innerHTML = ''
    const filasIniciales = filas.length ? filas : [{}]
    filasIniciales.forEach(agregarFilaAccion)
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.setAttribute('data-agregar', '')
    btn.textContent = '+ Agregar acción'
    contenedorAcciones.appendChild(btn)
  }

  const openCreate = async () => {
    form.reset()
    document.getElementById('permiso-id').value = ''
    if (!catalogo.modulos.length) {
      catalogo = (await readJson(await window.apiFetch('/api/permisos/catalogo'))).data
    }
    fillCatalogo([])
    dialog.showModal()
  }

  const openEdit = async (id) => {
    const permiso = await readJson(await window.apiFetch(`/api/permisos/${id}`))
    if (!catalogo.modulos.length) {
      catalogo = (await readJson(await window.apiFetch('/api/permisos/catalogo'))).data
    }
    document.getElementById('permiso-id').value = permiso.data.id
    document.getElementById('permiso-nombre').value = permiso.data.nombre
    document.getElementById('permiso-descripcion').value = permiso.data.descripcion || ''
    fillCatalogo(
      (permiso.data.permisoAcciones || []).map((item) => ({
        modulo_id: item.modulo_id,
        accion_id: item.accion_id
      }))
    )
    dialog.showModal()
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const id = document.getElementById('permiso-id').value
    const payload = {
      nombre: document.getElementById('permiso-nombre').value,
      descripcion: document.getElementById('permiso-descripcion').value
    }
    const acciones = [...document.querySelectorAll('.accion-fila')].map((fila) => ({
      modulo_id: Number(fila.querySelector('[data-modulo]').value),
      accion_id: Number(fila.querySelector('[data-accion]').value)
    }))

    try {
      let permisoId = id
      if (id) {
        await readJson(
          await window.apiFetch(`/api/permisos/${id}`, { method: 'PATCH', body: payload })
        )
        toast('Permiso actualizado')
      } else {
        const created = await readJson(
          await window.apiFetch('/api/permisos', { method: 'POST', body: payload })
        )
        permisoId = created.data.id
        toast('Permiso creado')
      }
      await readJson(
        await window.apiFetch(`/api/permisos/${permisoId}/acciones`, {
          method: 'PUT',
          body: { acciones }
        })
      )
      dialog.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('permisos-nuevo').addEventListener('click', () => {
    openCreate().catch((error) => toast(error.message, false))
  })
  document.getElementById('permiso-cancelar').addEventListener('click', () => dialog.close())

  tbody.addEventListener('click', (event) => {
    const edit = event.target.closest('[data-edit]')
    const remove = event.target.closest('[data-delete]')
    if (edit) {
      openEdit(Number(edit.dataset.edit)).catch((error) => toast(error.message, false))
    }
    if (remove) {
      if (!confirm('¿Eliminar este permiso?')) return
      window
        .apiFetch(`/api/permisos/${remove.dataset.delete}`, { method: 'DELETE' })
        .then(readJson)
        .then(() => {
          toast('Permiso eliminado')
          return load()
        })
        .catch((error) => toast(error.message, false))
    }
  })

  let searchTimer
  document.getElementById('permisos-search').addEventListener('input', (event) => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      state.search = event.target.value.trim()
      state.page = 1
      load().catch((error) => toast(error.message, false))
    }, 300)
  })
  document.getElementById('permisos-prev').addEventListener('click', () => {
    if (state.page > 1) state.page -= 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('permisos-next').addEventListener('click', () => {
    if (state.page * state.limit < state.total) {
      state.page += 1
      load().catch((error) => toast(error.message, false))
    }
  })

  load().catch((error) => toast(error.message, false))
})()
