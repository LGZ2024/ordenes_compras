;(function () {
  const state = { page: 1, limit: 10, search: '', activo: '', total: 0 }
  const tbody = document.querySelector('#empresas-table tbody')
  document.getElementById('empresas-size')?.addEventListener('change', (event) => {
    state.limit = Number(event.target.value)
    state.page = 1
    load()
  })
  const dialog = document.getElementById('empresa-dialog')
  const form = document.getElementById('empresa-form')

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
      const detalle = Array.isArray(data.details) ? data.details[0] : null
      throw new Error(
        detalle
          ? `${detalle.field || 'Campo'}: ${detalle.message}`
          : data.message || data.error || 'Error de solicitud'
      )
    }
    return data
  }

  const load = async () => {
    const params = new URLSearchParams({ page: state.page, limit: state.limit })
    if (state.search) params.set('search', state.search)
    if (state.activo) params.set('activo', state.activo)
    const data = await readJson(await window.apiFetch(`/api/empresas/todas?${params}`))
    state.total = data.total
    const maxPage = Math.max(1, Math.ceil(state.total / state.limit))
    if (state.page > maxPage) {
      state.page = maxPage
      return load()
    }
    window.paginacion.actualizar({
      infoId: 'empresas-page',
      prevId: 'empresas-prev',
      nextId: 'empresas-next',
      page: data.page,
      total: data.total,
      limit: state.limit
    })
    tbody.innerHTML = data.data
      .map(
        (row) => `
      <tr>
        <td>${escapeHtml(row.nombre)}</td>
        <td>${escapeHtml(row.razon_social || '')}</td>
        <td>${escapeHtml(row.rfc || '')}</td>
        <td>${escapeHtml(
          row.regimenFiscal ? `${row.regimenFiscal.codigo} — ${row.regimenFiscal.nombre}` : ''
        )}</td>
        <td>${row.activo ? 'Sí' : 'No'}</td>
        <td>
          <button type="button" data-edit="${row.id}">Editar</button>
          <button type="button" data-deactivate="${row.id}">Desactivar</button>
        </td>
      </tr>`
      )
      .join('')
  }

  const fillRegimenes = async (selectedId) => {
    const opciones = await readJson(await window.apiFetch('/api/regimenes-fiscales/opciones'))
    const select = document.getElementById('empresa-regimen')
    select.innerHTML =
      '<option value="">Sin régimen</option>' +
      opciones.data
        .map(
          (r) =>
            `<option value="${r.id}">${escapeHtml(r.codigo)} — ${escapeHtml(r.nombre)} (${escapeHtml(r.tipo_persona)})</option>`
        )
        .join('')
    if (selectedId) select.value = String(selectedId)
    return select.value
  }

  const openCreate = async () => {
    form.reset()
    document.getElementById('empresa-id').value = ''
    document.getElementById('empresa-activo').checked = true
    await fillRegimenes()
    dialog.showModal()
  }

  const openEdit = async (id) => {
    const empresa = await readJson(await window.apiFetch(`/api/empresas/${id}`))
    form.reset()
    const data = empresa.data
    document.getElementById('empresa-id').value = data.id
    document.getElementById('empresa-nombre').value = data.nombre
    document.getElementById('empresa-razon').value = data.razon_social || ''
    document.getElementById('empresa-rfc').value = data.rfc || ''
    await fillRegimenes(data.regimen_fiscal_id || undefined)
    const regimenSelect = document.getElementById('empresa-regimen')
    if (
      data.regimen_fiscal_id &&
      regimenSelect.value !== String(data.regimen_fiscal_id) &&
      data.regimenFiscal
    ) {
      const opt = document.createElement('option')
      opt.value = String(data.regimen_fiscal_id)
      opt.textContent = `${data.regimenFiscal.codigo} — ${data.regimenFiscal.nombre} (inactivo)`
      regimenSelect.appendChild(opt)
      regimenSelect.value = String(data.regimen_fiscal_id)
    }
    document.getElementById('empresa-activo').checked = data.activo
    dialog.showModal()
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const id = document.getElementById('empresa-id').value
    const regimen = document.getElementById('empresa-regimen').value
    const payload = {
      nombre: document.getElementById('empresa-nombre').value,
      razon_social: document.getElementById('empresa-razon').value || null,
      rfc: document.getElementById('empresa-rfc').value || null,
      regimen_fiscal_id: regimen ? Number(regimen) : null,
      activo: document.getElementById('empresa-activo').checked
    }

    try {
      if (id) {
        await readJson(
          await window.apiFetch(`/api/empresas/${id}`, { method: 'PATCH', body: payload })
        )
        toast('Empresa actualizada')
      } else {
        await readJson(await window.apiFetch('/api/empresas', { method: 'POST', body: payload }))
        toast('Empresa creada')
      }
      dialog.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  document
    .getElementById('empresas-nueva')
    .addEventListener('click', () => openCreate().catch((error) => toast(error.message, false)))
  document.getElementById('empresa-cancelar').addEventListener('click', () => dialog.close())

  tbody.addEventListener('click', (event) => {
    const edit = event.target.closest('[data-edit]')
    const deactivate = event.target.closest('[data-deactivate]')
    if (edit) {
      openEdit(Number(edit.dataset.edit)).catch((error) => toast(error.message, false))
    }
    if (deactivate) {
      if (!confirm('¿Desactivar esta empresa?')) return
      window
        .apiFetch(`/api/empresas/${deactivate.dataset.deactivate}`, { method: 'DELETE' })
        .then(readJson)
        .then(() => {
          toast('Empresa desactivada')
          return load()
        })
        .catch((error) => toast(error.message, false))
    }
  })

  let searchTimer
  document.getElementById('empresas-search').addEventListener('input', (event) => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      state.search = event.target.value.trim()
      state.page = 1
      load().catch((error) => toast(error.message, false))
    }, 300)
  })
  document.getElementById('empresas-activo').addEventListener('change', (event) => {
    state.activo = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('empresas-prev').addEventListener('click', () => {
    if (state.page > 1) state.page -= 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('empresas-next').addEventListener('click', () => {
    if (state.page * state.limit < state.total) state.page += 1
    load().catch((error) => toast(error.message, false))
  })

  load().catch((error) => toast(error.message, false))
})()
