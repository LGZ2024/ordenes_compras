;(function () {
  const state = { page: 1, limit: 10, search: '', activo: '', total: 0 }
  const tbody = document.querySelector('#usuarios-table tbody')
  document.getElementById('usuarios-size')?.addEventListener('change', (event) => {
    state.limit = Number(event.target.value)
    state.page = 1
    load()
  })
  const dialog = document.getElementById('usuario-dialog')
  const form = document.getElementById('usuario-form')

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
    const data = await readJson(await window.apiFetch(`/api/usuarios?${params}`))
    state.total = data.total
    const maxPage = Math.max(1, Math.ceil(state.total / state.limit))
    if (state.page > maxPage) {
      state.page = maxPage
      return load()
    }
    window.paginacion.actualizar({
      infoId: 'usuarios-page',
      prevId: 'usuarios-prev',
      nextId: 'usuarios-next',
      page: data.page,
      total: data.total,
      limit: state.limit
    })
    tbody.innerHTML = data.data
      .map(
        (row) => `
      <tr>
        <td>${row.id}</td>
        <td>${escapeHtml(row.usuario)}</td>
        <td>${escapeHtml(row.nombre_completo)}</td>
        <td>${escapeHtml(row.correo || '')}</td>
        <td>${escapeHtml(row.rol ? row.rol.nombre : '')}</td>
        <td>${row.activo ? 'Sí' : 'No'}</td>
        <td>
        <button type="button" data-edit="${row.id}">Editar</button>
        <button type="button" data-reset-password="${row.id}">Restablecer contraseña</button>
        <button type="button" data-deactivate="${row.id}">Desactivar</button>
        </td>
      </tr>`
      )
      .join('')
  }

  const fillSelects = async (rolActualId) => {
    const [roles, empresas] = await Promise.all([
      window.apiFetch('/api/roles/opciones').then(readJson),
      window.apiFetch('/api/empresas').then(readJson)
    ])
    document.getElementById('usuario-rol').innerHTML = roles.data
      .map((rol) => {
        const inactivo = rol.activo ? '' : ' (inactivo)'
        const disabled = !rol.activo && rol.id !== rolActualId ? ' disabled' : ''
        return `<option value="${rol.id}"${disabled}>${escapeHtml(rol.nombre)}${inactivo}</option>`
      })
      .join('')
    document.getElementById('usuario-empresas').innerHTML = empresas.data
      .map(
        (empresa) =>
          `<label class="checkbox"><input type="checkbox" value="${empresa.id}" data-empresa> ${escapeHtml(empresa.nombre)}</label>`
      )
      .join('')
  }

  const openCreate = async () => {
    form.reset()
    document.getElementById('usuario-id').value = ''
    document.getElementById('usuario-password').required = true
    document.getElementById('usuario-password-field').classList.toggle('req', true)
    document.getElementById('usuario-password-field').classList.toggle('opt', false)
    await fillSelects()
    dialog.showModal()
  }

  const openEdit = async (id) => {
    const usuario = await readJson(await window.apiFetch(`/api/usuarios/${id}`))
    await fillSelects(usuario.data.rol_id)
    document.getElementById('usuario-id').value = usuario.data.id
    document.getElementById('usuario-nombre').value = usuario.data.nombre_completo
    document.getElementById('usuario-login').value = usuario.data.usuario
    document.getElementById('usuario-correo').value = usuario.data.correo || ''
    document.getElementById('usuario-departamento').value = usuario.data.departamento || ''
    document.getElementById('usuario-rol').value = usuario.data.rol_id
    document.getElementById('usuario-password').value = ''
    document.getElementById('usuario-password').required = false
    document.getElementById('usuario-password-field').classList.toggle('req', false)
    document.getElementById('usuario-password-field').classList.toggle('opt', true)
    document.getElementById('usuario-activo').checked = usuario.data.activo
    const asignadas = new Set((usuario.data.empresas || []).map((empresa) => empresa.id))
    document.querySelectorAll('[data-empresa]').forEach((checkbox) => {
      checkbox.checked = asignadas.has(Number(checkbox.value))
    })
    dialog.showModal()
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const id = document.getElementById('usuario-id').value
    const payload = {
      nombre_completo: document.getElementById('usuario-nombre').value,
      usuario: document.getElementById('usuario-login').value,
      correo: document.getElementById('usuario-correo').value,
      departamento: document.getElementById('usuario-departamento').value,
      rol_id: Number(document.getElementById('usuario-rol').value),
      activo: document.getElementById('usuario-activo').checked,
      empresa_ids: [...document.querySelectorAll('[data-empresa]:checked')].map((checkbox) =>
        Number(checkbox.value)
      )
    }
    const password = document.getElementById('usuario-password').value
    if (password) payload.password = password

    try {
      if (id) {
        await readJson(
          await window.apiFetch(`/api/usuarios/${id}`, { method: 'PATCH', body: payload })
        )
        toast('Usuario actualizado')
      } else {
        await readJson(await window.apiFetch('/api/usuarios', { method: 'POST', body: payload }))
        toast('Usuario creado')
      }
      dialog.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('usuarios-nuevo').addEventListener('click', () => {
    openCreate().catch((error) => toast(error.message, false))
  })
  document.getElementById('usuario-cancelar').addEventListener('click', () => dialog.close())

  tbody.addEventListener('click', (event) => {
    const edit = event.target.closest('[data-edit]')
    const reset = event.target.closest('[data-reset-password]')
    const deactivate = event.target.closest('[data-deactivate]')
    if (edit) {
      openEdit(Number(edit.dataset.edit)).catch((error) => toast(error.message, false))
    }
    if (reset) {
      const password = prompt('Nueva contraseña (mínimo 8 caracteres):')
      if (!password) return
      if (password.length < 8) {
        toast('La contraseña debe tener al menos 8 caracteres', false)
        return
      }
      window
        .apiFetch(`/api/usuarios/${reset.dataset.resetPassword}/password`, {
          method: 'PUT',
          body: { password }
        })
        .then(readJson)
        .then(() => toast('Contraseña restablecida'))
        .catch((error) => toast(error.message, false))
    }
    if (deactivate) {
      if (!confirm('¿Desactivar este usuario?')) return
      window
        .apiFetch(`/api/usuarios/${deactivate.dataset.deactivate}`, { method: 'DELETE' })
        .then(readJson)
        .then(() => {
          toast('Usuario desactivado')
          return load()
        })
        .catch((error) => toast(error.message, false))
    }
  })

  let searchTimer
  document.getElementById('usuarios-search').addEventListener('input', (event) => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      state.search = event.target.value.trim()
      state.page = 1
      load().catch((error) => toast(error.message, false))
    }, 300)
  })
  document.getElementById('usuarios-activo').addEventListener('change', (event) => {
    state.activo = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('usuarios-prev').addEventListener('click', () => {
    if (state.page > 1) state.page -= 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('usuarios-next').addEventListener('click', () => {
    if (state.page * state.limit < state.total) {
      state.page += 1
      load().catch((error) => toast(error.message, false))
    }
  })

  load().catch((error) => toast(error.message, false))
})()
