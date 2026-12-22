;(function () {
  const state = { page: 1, limit: 10, search: '', activo: '', total: 0 }
  const tbody = document.querySelector('#monedas-table tbody')
  document.getElementById('monedas-size')?.addEventListener('change', (event) => {
    state.limit = Number(event.target.value)
    state.page = 1
    load()
  })
  const dialog = document.getElementById('moneda-dialog')
  const form = document.getElementById('moneda-form')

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
    const data = await readJson(await window.apiFetch(`/api/monedas?${params}`))
    state.total = data.total
    const maxPage = Math.max(1, Math.ceil(state.total / state.limit))
    if (state.page > maxPage) {
      state.page = maxPage
      return load()
    }
    window.paginacion.actualizar({
      infoId: 'monedas-page',
      prevId: 'monedas-prev',
      nextId: 'monedas-next',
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
        <td>${escapeHtml(row.simbolo || '')}</td>
        <td>${row.tipo_cambio_mxn != null ? Number(row.tipo_cambio_mxn).toFixed(4) : '—'}</td>
        <td>${row.decimales}</td>
        <td>${row.activo ? 'Sí' : 'No'}</td>
        <td>
          <button type="button" data-edit="${escapeHtml(row.codigo)}">Editar</button>
          <button type="button" data-deactivate="${escapeHtml(row.codigo)}">Desactivar</button>
        </td>
      </tr>`
      )
      .join('')
  }

  const openCreate = () => {
    form.reset()
    document.getElementById('moneda-codigo').readOnly = false
    document.getElementById('moneda-decimales').value = '2'
    dialog.showModal()
  }

  const openEdit = async (codigo) => {
    const moneda = await readJson(await window.apiFetch(`/api/monedas/${codigo}`))
    form.reset()
    document.getElementById('moneda-codigo').value = moneda.data.codigo
    document.getElementById('moneda-codigo').readOnly = true
    document.getElementById('moneda-nombre').value = moneda.data.nombre
    document.getElementById('moneda-simbolo').value = moneda.data.simbolo || ''
    document.getElementById('moneda-decimales').value = moneda.data.decimales
    document.getElementById('moneda-tipo-cambio').value =
      moneda.data.tipo_cambio_mxn != null ? Number(moneda.data.tipo_cambio_mxn).toFixed(4) : ''
    document.getElementById('moneda-activo').checked = moneda.data.activo
    dialog.dataset.editing = codigo
    dialog.showModal()
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const codigoOriginal = dialog.dataset.editing || ''
    const decimalesRaw = document.getElementById('moneda-decimales').value.trim()
    if (decimalesRaw === '') {
      toast('Decimales es obligatorio', false)
      return
    }
    const payload = {
      codigo: document.getElementById('moneda-codigo').value.toUpperCase(),
      nombre: document.getElementById('moneda-nombre').value,
      simbolo: document.getElementById('moneda-simbolo').value || null,
      tipo_cambio_mxn: (() => {
        const v = document.getElementById('moneda-tipo-cambio').value
        return v === '' ? null : Number(Number(v).toFixed(4))
      })(),
      decimales: Number(decimalesRaw),
      activo: document.getElementById('moneda-activo').checked
    }

    try {
      if (codigoOriginal) {
        delete payload.codigo
        await readJson(
          await window.apiFetch(`/api/monedas/${codigoOriginal}`, {
            method: 'PATCH',
            body: payload
          })
        )
        toast('Moneda actualizada')
      } else {
        await readJson(await window.apiFetch('/api/monedas', { method: 'POST', body: payload }))
        toast('Moneda creada')
      }
      dialog.close()
      delete dialog.dataset.editing
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('monedas-nueva').addEventListener('click', () => {
    delete dialog.dataset.editing
    openCreate()
  })
  document.getElementById('moneda-cancelar').addEventListener('click', () => {
    delete dialog.dataset.editing
    dialog.close()
  })

  tbody.addEventListener('click', (event) => {
    const edit = event.target.closest('[data-edit]')
    const deactivate = event.target.closest('[data-deactivate]')
    if (edit) {
      openEdit(edit.dataset.edit).catch((error) => toast(error.message, false))
    }
    if (deactivate) {
      if (!confirm('¿Desactivar esta moneda?')) return
      window
        .apiFetch(`/api/monedas/${deactivate.dataset.deactivate}`, { method: 'DELETE' })
        .then(readJson)
        .then(() => {
          toast('Moneda desactivada')
          return load()
        })
        .catch((error) => toast(error.message, false))
    }
  })

  let searchTimer
  document.getElementById('monedas-search').addEventListener('input', (event) => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      state.search = event.target.value.trim()
      state.page = 1
      load().catch((error) => toast(error.message, false))
    }, 300)
  })
  document.getElementById('monedas-activo').addEventListener('change', (event) => {
    state.activo = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('monedas-prev').addEventListener('click', () => {
    if (state.page > 1) state.page -= 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('monedas-next').addEventListener('click', () => {
    if (state.page * state.limit < state.total) {
      state.page += 1
      load().catch((error) => toast(error.message, false))
    }
  })

  load().catch((error) => toast(error.message, false))
})()
