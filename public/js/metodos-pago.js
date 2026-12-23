;(function () {
  const state = { page: 1, limit: 10, search: '', activo: '', total: 0 }
  const tbody = document.querySelector('#metodos-table tbody')
  const dialog = document.getElementById('metodo-dialog')
  const form = document.getElementById('metodo-form')
  document.getElementById('metodos-size')?.addEventListener('change', (event) => {
    state.limit = Number(event.target.value)
    state.page = 1
    load()
  })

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

  const FORMAS_SAT = {
    '01': 'Efectivo',
    '02': 'Cheque nominativo',
    '03': 'Transferencia electrónica de fondos',
    '04': 'Tarjeta de crédito',
    '05': 'Monedero electrónico',
    '06': 'Dinero electrónico',
    '08': 'Vales de despensa',
    '10': 'Vales de gasolina',
    '12': 'Dación en pago',
    '13': 'Pago por subrogación',
    '14': 'Pago por consignación',
    '15': 'Condonación',
    '17': 'Compensación',
    '23': 'Novación',
    '24': 'Confusión',
    '25': 'Remisión de deuda',
    '26': 'Prescripción o caducidad',
    '27': 'A satisfacción del acreedor',
    '28': 'Tarjeta de débito',
    '29': 'Tarjeta de servicios',
    '30': 'Aplicación de anticipos',
    '99': 'Por definir'
  }

  const fillClavesSat = () => {
    document.getElementById('metodo-claves-sat').innerHTML = Object.entries(FORMAS_SAT)
      .map(
        ([cod, nom]) =>
          `<label class="checkbox opt"><input type="checkbox" value="${cod}"> ${cod} — ${escapeHtml(nom)}</label>`
      )
      .join('')
  }

  const clavesSatSeleccionadas = () =>
    [...document.querySelectorAll('#metodo-claves-sat input:checked')].map((cb) => cb.value)

  const load = async () => {
    const params = new URLSearchParams({ page: state.page, limit: state.limit })
    if (state.search) params.set('search', state.search)
    if (state.activo) params.set('activo', state.activo)
    const data = await readJson(await window.apiFetch(`/api/metodos-pago?${params}`))
    state.total = data.total
    const maxPage = Math.max(1, Math.ceil(state.total / state.limit))
    if (state.page > maxPage) {
      state.page = maxPage
      return load()
    }
    window.paginacion.actualizar({
      infoId: 'metodos-page',
      prevId: 'metodos-prev',
      nextId: 'metodos-next',
      page: data.page,
      total: data.total,
      limit: state.limit
    })
    tbody.innerHTML = data.data
      .map(
        (row) => `
      <tr>
        <td>${escapeHtml(row.nombre)}</td>
        <td>${escapeHtml((row.claves_sat || []).join(', '))}</td>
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
    document.getElementById('metodo-id').value = ''
    dialog.showModal()
  }

  const openEdit = async (id) => {
    const metodo = await readJson(await window.apiFetch(`/api/metodos-pago/${id}`))
    form.reset()
    document.getElementById('metodo-id').value = metodo.data.id
    document.getElementById('metodo-nombre').value = metodo.data.nombre
    document.getElementById('metodo-activo').checked = metodo.data.activo
    document.querySelectorAll('#metodo-claves-sat input').forEach((cb) => {
      cb.checked = (metodo.data.claves_sat || []).includes(cb.value)
    })
    dialog.showModal()
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const id = document.getElementById('metodo-id').value
    const payload = {
      nombre: document.getElementById('metodo-nombre').value,
      activo: document.getElementById('metodo-activo').checked,
      claves_sat: clavesSatSeleccionadas()
    }

    try {
      if (id) {
        await readJson(
          await window.apiFetch(`/api/metodos-pago/${id}`, { method: 'PATCH', body: payload })
        )
        toast('Método de pago actualizado')
      } else {
        await readJson(
          await window.apiFetch('/api/metodos-pago', { method: 'POST', body: payload })
        )
        toast('Método de pago creado')
      }
      dialog.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  document.getElementById('metodos-nueva').addEventListener('click', openCreate)
  document.getElementById('metodo-cancelar').addEventListener('click', () => dialog.close())

  tbody.addEventListener('click', (event) => {
    const edit = event.target.closest('[data-edit]')
    const deactivate = event.target.closest('[data-deactivate]')
    if (edit) {
      openEdit(Number(edit.dataset.edit)).catch((error) => toast(error.message, false))
    }
    if (deactivate) {
      if (!confirm('¿Desactivar este método de pago?')) return
      window
        .apiFetch(`/api/metodos-pago/${deactivate.dataset.deactivate}`, { method: 'DELETE' })
        .then(readJson)
        .then(() => {
          toast('Método de pago desactivado')
          return load()
        })
        .catch((error) => toast(error.message, false))
    }
  })

  let searchTimer
  document.getElementById('metodos-search').addEventListener('input', (event) => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      state.search = event.target.value.trim()
      state.page = 1
      load().catch((error) => toast(error.message, false))
    }, 300)
  })
  document.getElementById('metodos-activo').addEventListener('change', (event) => {
    state.activo = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('metodos-prev').addEventListener('click', () => {
    if (state.page > 1) state.page -= 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('metodos-next').addEventListener('click', () => {
    if (state.page * state.limit < state.total) {
      state.page += 1
      load().catch((error) => toast(error.message, false))
    }
  })

  fillClavesSat()
  load().catch((error) => toast(error.message, false))
})()
