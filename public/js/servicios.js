;(function () {
  const state = { page: 1, limit: 10, search: '', activo: '', total: 0, empresaId: null }
  const tbody = document.querySelector('#servicios-table tbody')
  const pageLabel = document.getElementById('servicios-page')
  const empresaSelect = document.getElementById('servicios-empresa')
  const dialog = document.getElementById('servicio-dialog')
  const form = document.getElementById('servicio-form')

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
    const data = await readJson(await window.apiFetch(`/api/servicios?${params}`))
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
        <td>${escapeHtml(row.codigo || '')}</td>
        <td>${escapeHtml(row.nombre)}</td>
        <td>${escapeHtml(row.moneda || '')}</td>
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
    document.getElementById('servicio-unidad').innerHTML =
      '<option value="">Sin unidad</option>' +
      unidades.data.map((u) => `<option value="${u.id}">${escapeHtml(u.nombre)}</option>`).join('')
    document.getElementById('servicio-moneda').innerHTML = monedas.data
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
    document.getElementById('servicio-id').value = ''
    await fillDialogSelects()
    dialog.showModal()
  }

  const openEdit = async (id) => {
    const servicio = await readJson(await window.apiFetch(`/api/servicios/${id}`))
    await fillDialogSelects()
    const data = servicio.data
    document.getElementById('servicio-id').value = data.id
    document.getElementById('servicio-codigo').value = data.codigo || ''
    document.getElementById('servicio-nombre').value = data.nombre
    document.getElementById('servicio-descripcion').value = data.descripcion || ''
    ensureOption('servicio-unidad', data.unidad_medida_id, `${data.unidad_medida_id} (inactiva)`)
    ensureOption('servicio-moneda', data.moneda, `${data.moneda} (inactiva)`)
    document.getElementById('servicio-unidad').value = data.unidad_medida_id ?? ''
    document.getElementById('servicio-moneda').value = data.moneda
    document.getElementById('servicio-activo').checked = data.activo
    dialog.showModal()
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const id = document.getElementById('servicio-id').value
    const unidad = document.getElementById('servicio-unidad').value
    const payload = {
      codigo: document.getElementById('servicio-codigo').value || null,
      nombre: document.getElementById('servicio-nombre').value,
      descripcion: document.getElementById('servicio-descripcion').value || null,
      unidad_medida_id: unidad ? Number(unidad) : null,
      moneda: document.getElementById('servicio-moneda').value,
      activo: document.getElementById('servicio-activo').checked
    }

    try {
      if (id) {
        await readJson(
          await window.apiFetch(`/api/servicios/${id}`, { method: 'PATCH', body: payload })
        )
        toast('Servicio actualizado')
      } else {
        payload.empresa_id = state.empresaId
        await readJson(await window.apiFetch('/api/servicios', { method: 'POST', body: payload }))
        toast('Servicio creado')
      }
      dialog.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('servicios-nuevo').addEventListener('click', () => {
    if (!state.empresaId) {
      toast('Selecciona una empresa primero', false)
      return
    }
    openCreate().catch((error) => toast(error.message, false))
  })
  document.getElementById('servicio-cancelar').addEventListener('click', () => dialog.close())

  tbody.addEventListener('click', (event) => {
    const edit = event.target.closest('[data-edit]')
    const deactivate = event.target.closest('[data-deactivate]')
    if (edit) {
      openEdit(Number(edit.dataset.edit)).catch((error) => toast(error.message, false))
    }
    if (deactivate) {
      if (!confirm('¿Desactivar este servicio?')) return
      window
        .apiFetch(`/api/servicios/${deactivate.dataset.deactivate}`, { method: 'DELETE' })
        .then(readJson)
        .then(() => {
          toast('Servicio desactivado')
          return load()
        })
        .catch((error) => toast(error.message, false))
    }
  })

  let searchTimer
  document.getElementById('servicios-search').addEventListener('input', (event) => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      state.search = event.target.value.trim()
      state.page = 1
      load().catch((error) => toast(error.message, false))
    }, 300)
  })
  document.getElementById('servicios-activo').addEventListener('change', (event) => {
    state.activo = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  empresaSelect.addEventListener('change', () => {
    state.empresaId = empresaSelect.value ? Number(empresaSelect.value) : null
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('servicios-prev').addEventListener('click', () => {
    if (state.page > 1) state.page -= 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('servicios-next').addEventListener('click', () => {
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
