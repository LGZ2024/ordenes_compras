;(function () {
  const state = { page: 1, limit: 10, total: 0, empresaId: '', anio: '' }
  const tbody = document.querySelector('#presupuestos-table tbody')
  document.getElementById('presupuestos-size')?.addEventListener('change', (event) => {
    state.limit = Number(event.target.value)
    state.page = 1
    load()
  })
  const dialog = document.getElementById('presupuesto-dialog')
  const form = document.getElementById('presupuesto-form')
  const movimientosDialog = document.getElementById('movimientos-dialog')

  const MESES = [
    'Anual',
    'Enero',
    'Febrero',
    'Marzo',
    'Abril',
    'Mayo',
    'Junio',
    'Julio',
    'Agosto',
    'Septiembre',
    'Octubre',
    'Noviembre',
    'Diciembre'
  ]

  const TIPOS = {
    reservado: 'Reservado',
    liberacion_reserva: 'Liberación de reserva',
    reserva_a_compromiso: 'Reserva a compromiso',
    comprometido: 'Comprometido',
    liberacion_compromiso: 'Liberación de compromiso',
    comprometido_a_real: 'Comprometido a real'
  }

  const escapeHtml = (value) =>
    String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')

  const money = (value) =>
    `$${Number(value ?? 0).toLocaleString('es-MX', { minimumFractionDigits: 4, maximumFractionDigits: 4 })}`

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
    if (state.empresaId) params.set('empresa_id', state.empresaId)
    if (state.anio) params.set('anio', state.anio)
    const data = await readJson(await window.apiFetch(`/api/presupuestos?${params}`))
    state.total = data.total
    const maxPage = Math.max(1, Math.ceil(state.total / state.limit))
    if (state.page > maxPage) {
      state.page = maxPage
      return load()
    }
    window.paginacion.actualizar({
      infoId: 'presupuestos-page',
      prevId: 'presupuestos-prev',
      nextId: 'presupuestos-next',
      page: data.page,
      total: data.total,
      limit: state.limit
    })
    tbody.innerHTML = data.data
      .map(
        (row) => `
      <tr>
        <td>${escapeHtml(row.empresa ? row.empresa.nombre : '')}</td>
        <td>${escapeHtml(row.centroCosto ? `${row.centroCosto.clave} — ${row.centroCosto.nombre}` : '')}</td>
        <td>${escapeHtml(row.grupo || '—')}</td>
        <td>${row.mes === 0 ? `${row.anio} — Anual` : `${row.anio} — ${MESES[row.mes] || row.mes}`}</td>
        <td>${money(row.monto_asignado)}</td>
        <td>${money(row.monto_reservado)}</td>
        <td>${money(row.monto_comprometido)}</td>
        <td>${money(row.monto_real)}</td>
        <td>${money(row.disponible)}</td>
        <td>${row.activo ? 'Activo' : 'Inactivo'}</td>
        <td>
          <button type="button" data-movs="${row.id}">Movimientos</button>
          <button type="button" data-editar="${row.id}">Editar</button>
        </td>
      </tr>`
      )
      .join('')
    state.rows = data.data
  }

  const fillEmpresas = async (selectedId) => {
    const opciones = await readJson(await window.apiFetch('/api/empresas/opciones'))
    const select = document.getElementById('presupuesto-empresa')
    select.innerHTML = opciones.data
      .map((e) => `<option value="${e.id}">${escapeHtml(e.nombre)}</option>`)
      .join('')
    if (selectedId) select.value = String(selectedId)
    return select.value
  }

  const fillCentros = async (empresaId) => {
    const contenedor = document.getElementById('presupuesto-centro')
    if (!empresaId) {
      contenedor.innerHTML = ''
      return
    }
    const opciones = await readJson(
      await window.apiFetch(`/api/centros-costos/opciones?empresa_id=${empresaId}`)
    )
    contenedor.innerHTML = opciones.data.length
      ? opciones.data
          .map(
            (c) =>
              `<label data-centro-row style="display:flex;flex-direction:row;align-items:center;gap:8px;padding:7px 10px;border-bottom:1px solid #f1f3f5;cursor:pointer;font-weight:400;margin:0"><input type="checkbox" data-centro-check value="${c.id}" data-label="${escapeHtml(`${c.clave} — ${c.nombre}`)}" style="width:auto"> <span>${escapeHtml(c.clave)} — ${escapeHtml(c.nombre)}</span></label>`
          )
          .join('')
      : '<span style="color:#6c757d;font-size:0.85rem;padding:8px 10px;display:block">Sin centros de costo en esta empresa</span>'
    syncCentroBtn()
  }

  const centrosSeleccionados = () =>
    [...document.querySelectorAll('#presupuesto-centro input[data-centro-check]:checked')].map(
      (input) => Number(input.value)
    )

  const setCentrosDeshabilitados = (deshabilitado) => {
    document.querySelectorAll('#presupuesto-centro input[data-centro-check]').forEach((input) => {
      input.disabled = deshabilitado
    })
    const btn = document.getElementById('presupuesto-centro-btn')
    if (btn) btn.disabled = deshabilitado
    if (deshabilitado) document.getElementById('presupuesto-centro-panel').hidden = true
  }

  const syncCentroBtn = () => {
    const seleccionados = [
      ...document.querySelectorAll('#presupuesto-centro input[data-centro-check]:checked')
    ]
    const texto = document.getElementById('presupuesto-centro-btn-text')
    if (!texto) return
    if (seleccionados.length === 0) texto.textContent = 'Sin centros seleccionados'
    else if (seleccionados.length === 1) texto.textContent = seleccionados[0].dataset.label
    else texto.textContent = `${seleccionados.length} centros seleccionados`
    syncRepartoPreview(seleccionados.length)
  }

  const syncRepartoPreview = (cantidad) => {
    const preview = document.getElementById('presupuesto-reparto-preview')
    if (!preview) return
    const monto = Number(document.getElementById('presupuesto-monto')?.value || 0)
    const n = cantidad ?? centrosSeleccionados().length
    if (n === 0) {
      preview.textContent = ''
      return
    }
    if (n === 1) {
      preview.textContent = monto > 0 ? `Monto asignado a este centro: ${money(monto)}` : ''
      return
    }
    preview.textContent =
      monto > 0
        ? `${money(monto / n)} por centro (${money(monto)} ÷ ${n} centros)`
        : `${n} centros seleccionados`
  }

  const panelCentros = document.getElementById('presupuesto-centro-panel')
  document.getElementById('presupuesto-centro-btn')?.addEventListener('click', (event) => {
    event.stopPropagation()
    panelCentros.hidden = !panelCentros.hidden
    if (!panelCentros.hidden) document.getElementById('presupuesto-centro-buscar')?.focus()
  })
  document.addEventListener('click', (event) => {
    if (!document.getElementById('presupuesto-centro-wrap')?.contains(event.target)) {
      panelCentros.hidden = true
    }
  })
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') panelCentros.hidden = true
  })
  document.getElementById('presupuesto-centro-buscar')?.addEventListener('input', (event) => {
    const termino = event.target.value.trim().toLowerCase()
    document.querySelectorAll('#presupuesto-centro label[data-centro-row]').forEach((fila) => {
      fila.style.display = fila.textContent.toLowerCase().includes(termino) ? '' : 'none'
    })
  })
  document.getElementById('presupuesto-centro-todos')?.addEventListener('click', () => {
    document.querySelectorAll('#presupuesto-centro label[data-centro-row]').forEach((fila) => {
      if (fila.style.display !== 'none') fila.querySelector('input').checked = true
    })
    syncCentroBtn()
  })
  document.getElementById('presupuesto-centro-ninguno')?.addEventListener('click', () => {
    document.querySelectorAll('#presupuesto-centro input[data-centro-check]').forEach((input) => {
      input.checked = false
    })
    syncCentroBtn()
  })
  document.getElementById('presupuesto-centro')?.addEventListener('change', () => syncCentroBtn())
  document
    .getElementById('presupuesto-monto')
    ?.addEventListener('input', () => syncRepartoPreview())

  const openCreate = async () => {
    form.reset()
    document.getElementById('presupuesto-id').value = ''
    document.querySelector('.presupuesto-activo-field').style.display = 'none'
    for (const id of [
      'presupuesto-empresa',
      'presupuesto-centro',
      'presupuesto-anio',
      'presupuesto-mes'
    ]) {
      document.getElementById(id).disabled = false
    }
    const empresaId = await fillEmpresas()
    await fillCentros(empresaId)
    setCentrosDeshabilitados(false)
    document.getElementById('presupuesto-anio').value = new Date().getFullYear()
    document.getElementById('presupuesto-mes').value = String(new Date().getMonth() + 1)
    dialog.showModal()
  }

  const openEdit = async (row) => {
    form.reset()
    document.getElementById('presupuesto-id').value = String(row.id)
    await fillEmpresas(row.empresa_id)
    await fillCentros(row.empresa_id)
    document.querySelectorAll('#presupuesto-centro input[data-centro-check]').forEach((input) => {
      input.checked = Number(input.value) === Number(row.centro_costo_id)
    })
    syncCentroBtn()
    setCentrosDeshabilitados(true)
    document.getElementById('presupuesto-anio').value = String(row.anio)
    document.getElementById('presupuesto-mes').value = String(row.mes)
    document.getElementById('presupuesto-monto').value = String(row.monto_asignado)
    document.getElementById('presupuesto-grupo').value = row.grupo || ''
    document.getElementById('presupuesto-activo').checked = Boolean(row.activo)
    document.querySelector('.presupuesto-activo-field').style.display = ''
    for (const id of [
      'presupuesto-empresa',
      'presupuesto-centro',
      'presupuesto-anio',
      'presupuesto-mes'
    ]) {
      document.getElementById(id).disabled = true
    }
    dialog.showModal()
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const id = document.getElementById('presupuesto-id').value
    const monto = Number(document.getElementById('presupuesto-monto').value)
    try {
      if (id) {
        await readJson(
          await window.apiFetch(`/api/presupuestos/${id}`, {
            method: 'PATCH',
            body: {
              monto_asignado: monto,
              grupo: document.getElementById('presupuesto-grupo').value || '',
              activo: document.getElementById('presupuesto-activo').checked
            }
          })
        )
        toast('Presupuesto actualizado')
      } else {
        const centroIds = centrosSeleccionados()
        if (!centroIds.length) {
          toast('Selecciona al menos un centro de costo', false)
          return
        }
        const creado = await readJson(
          await window.apiFetch('/api/presupuestos', {
            method: 'POST',
            body: {
              empresa_id: Number(document.getElementById('presupuesto-empresa').value),
              centro_costo_ids: centroIds,
              grupo: document.getElementById('presupuesto-grupo').value || '',
              anio: Number(document.getElementById('presupuesto-anio').value),
              mes: Number(document.getElementById('presupuesto-mes').value),
              monto_asignado: monto
            }
          })
        )
        const creados = Array.isArray(creado.data) ? creado.data.length : 1
        toast(
          creados > 1
            ? `Presupuesto creado para ${creados} centros (dividido en partes iguales)`
            : 'Presupuesto creado'
        )
      }
      dialog.close()
      await load()
    } catch (error) {
      toast(error.message, false)
    }
  })

  const openMovimientos = async (id, etiqueta) => {
    const data = await readJson(
      await window.apiFetch(`/api/presupuestos/${id}/movimientos?page=1&limit=500`)
    )
    document.getElementById('movimientos-titulo').textContent = `Movimientos — ${etiqueta}`
    if ((data.total || 0) > data.data.length) {
      document.getElementById('movimientos-titulo').textContent +=
        ` (mostrando ${data.data.length} de ${data.total})`
    }
    document.querySelector('#movimientos-table tbody').innerHTML = data.data
      .map(
        (m) => `
      <tr>
        <td>${escapeHtml(m.created_at ? new Date(m.created_at).toLocaleString() : '')}</td>
        <td>${escapeHtml(TIPOS[m.tipo] || m.tipo)}</td>
        <td>${escapeHtml(`${m.entidad} #${m.entidad_id}`)}</td>
        <td>${money(m.monto)}</td>
        <td>${escapeHtml(m.usuario ? m.usuario.nombre_completo : '')}</td>
        <td>${escapeHtml(m.comentario || '')}</td>
      </tr>`
      )
      .join('')
    movimientosDialog.showModal()
  }

  document
    .getElementById('movimientos-cerrar')
    .addEventListener('click', () => movimientosDialog.close())

  tbody.addEventListener('click', (event) => {
    const movs = event.target.closest('[data-movs]')
    const editar = event.target.closest('[data-editar]')
    if (movs) {
      const row = (state.rows || []).find((r) => String(r.id) === movs.dataset.movs)
      const etiqueta = row
        ? `${row.empresa ? row.empresa.nombre : ''} / ${row.centroCosto ? row.centroCosto.clave : ''}`
        : `#${movs.dataset.movs}`
      openMovimientos(movs.dataset.movs, etiqueta).catch((error) => toast(error.message, false))
    }
    if (editar) {
      const row = (state.rows || []).find((r) => String(r.id) === editar.dataset.editar)
      if (row) openEdit(row).catch((error) => toast(error.message, false))
    }
  })

  document.getElementById('presupuestos-nueva').addEventListener('click', () => {
    openCreate().catch((error) => toast(error.message, false))
  })
  document.getElementById('presupuesto-cancelar').addEventListener('click', () => dialog.close())
  document.getElementById('presupuesto-empresa').addEventListener('change', async (event) => {
    try {
      await fillCentros(event.target.value)
    } catch (error) {
      toast(error.message, false)
    }
  })

  let filterTimer
  document.getElementById('presupuestos-anio').addEventListener('input', (event) => {
    clearTimeout(filterTimer)
    filterTimer = setTimeout(() => {
      state.anio = event.target.value.trim()
      state.page = 1
      load().catch((error) => toast(error.message, false))
    }, 300)
  })
  document.getElementById('presupuestos-empresa').addEventListener('change', (event) => {
    state.empresaId = event.target.value
    state.page = 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('presupuestos-prev').addEventListener('click', () => {
    if (state.page > 1) state.page -= 1
    load().catch((error) => toast(error.message, false))
  })
  document.getElementById('presupuestos-next').addEventListener('click', () => {
    if (state.page * state.limit < state.total) {
      state.page += 1
      load().catch((error) => toast(error.message, false))
    }
  })

  const fillFiltroEmpresas = async () => {
    const opciones = await readJson(await window.apiFetch('/api/empresas/opciones'))
    document.getElementById('presupuestos-empresa').innerHTML =
      '<option value="">Todas las empresas</option>' +
      opciones.data.map((e) => `<option value="${e.id}">${escapeHtml(e.nombre)}</option>`).join('')
  }

  Promise.all([load(), fillFiltroEmpresas()]).catch((error) => toast(error.message, false))
})()
