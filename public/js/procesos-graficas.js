const BASE_URL = '/api/procesos'
let chartInstances = {}
let chartModalInstance = null
let tablaProduccion = null

function getCookie(name) {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'))
  return match ? match[2] : ''
}
function csrfHeaders(extra) {
  return { ...extra, 'x-csrf-token': getCookie('csrf_token') }
}
function fmt(n) {
  return n == null || isNaN(n)
    ? '-'
    : Number(n).toLocaleString('es-MX', { maximumFractionDigits: 2 })
}
function showSpinner() {
  const el = document.getElementById('spinner')
  if (el) el.style.display = 'flex'
}
function hideSpinner() {
  const el = document.getElementById('spinner')
  if (el) el.style.display = 'none'
}
function showToast(message, type = 'info') {
  if (typeof Toastify === 'function') {
    const isError = type === 'error'
    Toastify({
      text: message,
      duration: 3000,
      style: { background: isError ? '#dc3545' : '#0d6efd' }
    }).showToast()
  } else {
    alert(message)
  }
}

const COLOR_KG = { bg: 'rgba(40, 167, 69, 0.8)', border: 'rgba(40, 167, 69, 1)' }
const COLOR_HA = { bg: 'rgba(0, 123, 255, 0.8)', border: 'rgba(0, 123, 255, 1)' }
const COLOR_REND = { bg: 'rgba(255, 193, 7, 0.8)', border: 'rgba(255, 193, 7, 1)' }

const COLOR_FRUTA = {
  fresa: { bg: 'rgba(244, 67, 54, 0.85)', border: 'rgb(225, 69, 58)' },
  zarzamora: { bg: 'rgba(156, 39, 176, 0.85)', border: 'rgba(156, 39, 176, 1)' },
  frambuesa: { bg: 'rgba(250, 128, 114, 0.85)', border: 'rgba(250, 128, 114, 1)' },
  arandano: { bg: 'rgba(3, 169, 244, 0.85)', border: 'rgba(3, 169, 244, 1)' }
}

document.addEventListener('DOMContentLoaded', initGraficas)

function initGraficas() {
  cargarCatalogos()
  configurarEventos()
  cargarGraficas()
  cargarTablaProduccion()
}

function populateSelect(id, items, valueKey, labelFn) {
  const sel = document.getElementById(id)
  const firstOption = sel.querySelector('option[value=""]')
  sel.innerHTML = ''
  if (firstOption) sel.appendChild(firstOption)
  items.forEach((item) => {
    const o = document.createElement('option')
    if (typeof item === 'string' || typeof item === 'number') {
      o.value = item
      o.textContent = typeof labelFn === 'function' ? labelFn(item) : item
    } else {
      o.value = item[valueKey]
      o.textContent = typeof labelFn === 'function' ? labelFn(item) : item[valueKey]
    }
    sel.appendChild(o)
  })
}

function initSelect2() {
  if (typeof $ === 'undefined' || !$.fn.select2) return
  $('.js-example-basic-multiple').each(function () {
    const $el = $(this)
    $el.select2('destroy').select2({
      placeholder: $el.attr('placeholder') || 'Seleccionar...',
      allowClear: true,
      width: 'resolve'
    })
  })
}

async function cargarCatalogos() {
  try {
    const res = await fetch(`${BASE_URL}/catalogos`)
    if (!res.ok) return
    const data = await res.json()
    const c = data.data || data
    if (c.empresas?.length)
      populateSelect('filtroEmpresa', c.empresas, 'id_empresa', (e) => e.razon_social)
    if (c.ranchos?.length) populateSelect('filtroRancho', c.ranchos, 'id_rancho', (r) => r.rancho)
    if (c.ranchos_dsa?.length)
      populateSelect(
        'filtroRanchoDsa',
        c.ranchos_dsa,
        'id',
        (rd) => `${rd.numero_rancho_dsa} — ${rd.nombre_rancho_dsa}`
      )
    if (c.temporadas?.length)
      populateSelect('filtroTemporada', c.temporadas, 'id_temporada', (t) => t.temporada)
    if (c.frutas?.length)
      populateSelect(
        'filtroFruta',
        c.frutas,
        'fruta',
        (f) => f.fruta.charAt(0).toUpperCase() + f.fruta.slice(1)
      )
    if (c.variedades?.length)
      populateSelect(
        'filtroVariedad',
        c.variedades,
        'id_variedad',
        (v) => `${v.variedad} (${v.fruta})`
      )
    initSelect2()
  } catch (e) {
    console.error('Error cargando catálogos', e)
  }
}

function configurarEventos() {
  const filterCard = document.querySelector('.card-filters')

  document.getElementById('formFiltros').addEventListener('submit', async (e) => {
    e.preventDefault()
    if (filterCard) filterCard.classList.add('loading')
    try {
      await cargarGraficas()
    } finally {
      if (filterCard) filterCard.classList.remove('loading')
    }
  })

  document.getElementById('btnLimpiar').addEventListener('click', async () => {
    document.getElementById('formFiltros').reset()
    document.querySelectorAll('.js-example-basic-multiple').forEach((el) => {
      if (typeof $ !== 'undefined' && $.fn.select2) $(el).val(null).trigger('change')
    })
    await cargarGraficas()
  })

  document.getElementById('toggleFilters').addEventListener('click', () => {
    const body = document.getElementById('filterBody')
    const icon = document.getElementById('filterToggleIcon')
    body.classList.toggle('d-none')
    icon.classList.toggle('mdi-chevron-up')
    icon.classList.toggle('mdi-chevron-down')
  })

  document.querySelectorAll('.chart-card-header').forEach((header) => {
    header.addEventListener('click', () => {
      const key = header.dataset.chartKey
      const title = header.dataset.chartTitle
      abrirModalGrafica(key, title)
    })
  })

  $('#modalGrafica').on('hidden.bs.modal', () => {
    if (chartModalInstance) {
      chartModalInstance.destroy()
      chartModalInstance = null
    }
  })
}

let _initTableRetries = 0
let _tablaInicializada = false

function initTablaProduccion() {
  if (_tablaInicializada && tablaProduccion) return true
  const tableEl = document.getElementById('tablaProduccion')
  if (!tableEl) {
    if (_initTableRetries++ < 10) {
      setTimeout(initTablaProduccion, 200)
    }
    return false
  }
  const $table = $(tableEl)

  if (tablaProduccion) {
    tablaProduccion.destroy()
    tablaProduccion = null
  }
  if ($.fn.DataTable.isDataTable($table)) {
    $table.DataTable().destroy()
  }

  if (!tableEl.offsetParent || tableEl.clientWidth === 0) {
    if (_initTableRetries++ < 10) {
      setTimeout(initTablaProduccion, 200)
    }
    return false
  }

  if ($.fn.DataTable.isDataTable($table)) {
    _tablaInicializada = true
    tablaProduccion = $table.DataTable()
    return true
  }

  try {
    if (typeof $.fn.DataTable !== 'function') {
      throw new Error('DataTable no disponible')
    }
    tablaProduccion = $table.DataTable({
      dom: 'Brt',
      language: {
        lengthMenu: 'Mostrar _MENU_ registros',
        zeroRecords: 'No hay datos',
        info: 'Mostrando _START_ a _END_ de _TOTAL_ registros',
        infoEmpty: 'Mostrando 0 registros',
        search: 'Buscar:',
        paginate: { first: 'Primero', last: 'Último', next: 'Siguiente', previous: 'Anterior' }
      },
      pageLength: 25,
      order: [[4, 'desc']],
      columns: [
        { data: 'razon_social' },
        { data: 'rancho' },
        { data: 'fruta', render: (d) => (d ? d.charAt(0).toUpperCase() + d.slice(1) : '-') },
        { data: 'hectareas', className: 'text-right', render: (d) => (d ? fmt(d) : '-') },
        { data: 'kg_neto', className: 'text-right', render: (d) => fmt(d) },
        { data: 'kg_por_hectarea', className: 'text-right', render: (d) => (d ? fmt(d) : '-') }
      ],
      columnDefs: [{ targets: '_all', defaultContent: '-' }],
      drawCallback: function (settings) {
        const api = this.api()
        api.rows().every(function () {
          const d = this.data()
          if (d && d._frutaColor) {
            $(this.node())
              .find('td:eq(2)')
              .html(
                `<span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${d._frutaColor};border:1px solid ${d._frutaBorder};margin-right:6px;vertical-align:middle;"></span>` +
                  `${d.fruta ? d.fruta.charAt(0).toUpperCase() + d.fruta.slice(1) : '-'}`
              )
          }
        })
      }
    })
    _initTableRetries = 0
    _tablaInicializada = true
    return true
  } catch (e) {
    console.error('Error inicializando DataTable:', e)
    tablaProduccion = null
    _tablaInicializada = false
    return false
  }
}

async function cargarTablaProduccion() {
  const filters = getFilters()
  const params = filtersToParams(filters)

  try {
    const res = await fetch(`${BASE_URL}/tabla-produccion?${params}`)
    if (!res.ok) throw new Error('Error al cargar tabla producción')
    const result = await res.json()
    renderTablaProduccion(result.data || [])
  } catch (e) {
    console.error('Error cargando tabla producción:', e)
    const tbody = document.getElementById('tablaProduccionBody')
    if (tbody)
      tbody.innerHTML =
        '<tr><td colspan="6" class="text-center text-danger">Error al cargar datos</td></tr>'
  }
}

function renderTablaProduccion(data) {
  if (!_tablaInicializada || !tablaProduccion) {
    const initialized = initTablaProduccion()
    if (!initialized || !tablaProduccion) {
      if (_initTableRetries < 10) {
        setTimeout(() => renderTablaProduccion(data), 200)
      } else {
        renderTablaProduccionFallback(data)
      }
      return
    }
  }

  try {
    tablaProduccion.clear()
    if (data.length > 0) {
      const rowsWithColor = data.map((d) => ({
        ...d,
        _frutaColor: COLOR_FRUTA[d.fruta?.toLowerCase()]?.bg || 'rgba(108, 117, 125, 0.8)',
        _frutaBorder: COLOR_FRUTA[d.fruta?.toLowerCase()]?.border || 'rgba(108, 117, 125, 1)'
      }))
      tablaProduccion.rows.add(rowsWithColor).draw(false)
    } else {
      tablaProduccion.draw(false)
    }
  } catch (e) {
    console.error('Error renderizando tabla:', e)
    _tablaInicializada = false
    renderTablaProduccionFallback(data)
  }
}

function renderTablaProduccionFallback(data) {
  const tbody = document.getElementById('tablaProduccionBody')
  if (!tbody) return
  if (data.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="6" class="text-center text-muted">Aplica filtros para ver datos</td></tr>'
    return
  }
  tbody.innerHTML = data
    .map((d) => {
      const color = COLOR_FRUTA[d.fruta?.toLowerCase()]?.bg || 'rgba(108, 117, 125, 0.8)'
      const border = COLOR_FRUTA[d.fruta?.toLowerCase()]?.border || 'rgba(108, 117, 125, 1)'
      return `<tr>
      <td>${d.razon_social || '-'}</td>
      <td>${d.rancho || '-'}</td>
      <td><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${color};border:1px solid ${border};margin-right:6px;vertical-align:middle;"></span>${d.fruta ? d.fruta.charAt(0).toUpperCase() + d.fruta.slice(1) : '-'}</td>
      <td class="text-right">${d.hectareas ? fmt(d.hectareas) : '-'}</td>
      <td class="text-right">${fmt(d.kg_neto)}</td>
      <td class="text-right">${d.kg_por_hectarea ? fmt(d.kg_por_hectarea) : '-'}</td>
    </tr>`
    })
    .join('')
}

function getFilters() {
  const form = document.getElementById('formFiltros')
  const formData = new FormData(form)
  const filters = {}

  for (const [key, value] of formData.entries()) {
    if (filters[key]) {
      if (!Array.isArray(filters[key])) filters[key] = [filters[key]]
      filters[key].push(value)
    } else if (value) {
      filters[key] = value
    }
  }
  return filters
}

function filtersToParams(filters) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (Array.isArray(value)) {
      value.forEach((v) => params.append(key, v))
    } else if (value) {
      params.set(key, value)
    }
  }
  return params.toString()
}

async function cargarGraficas() {
  showSpinner()
  try {
    const filters = getFilters()
    const params = filtersToParams(filters)

    const [
      kpisRes,
      graficasRes,
      empresaFrutaRes,
      ranchoFrutaRes,
      ranchoDsaFrutaRes,
      rendimientoRanchoFrutaRes,
      temporadaFrutaRes,
      variedadRes
    ] = await Promise.all([
      fetch(`${BASE_URL}/kpis?${params}`),
      fetch(`${BASE_URL}/graficas?${params}`),
      fetch(`${BASE_URL}/graficas/empresa-fruta?${params}`),
      fetch(`${BASE_URL}/graficas/rancho-fruta?${params}`),
      fetch(`${BASE_URL}/graficas/rancho-dsa-fruta?${params}`),
      fetch(`${BASE_URL}/graficas/rendimiento-rancho-fruta?${params}`),
      fetch(`${BASE_URL}/graficas/temporada-fruta?${params}`),
      fetch(`${BASE_URL}/graficas/variedad?${params}`)
    ])

    const kpis = await kpisRes.json()
    const data = await graficasRes.json()
    const empresaFrutaData = (await empresaFrutaRes.json()).data || []
    const ranchoFrutaData = (await ranchoFrutaRes.json()).data || []
    const ranchoDsaFrutaData = (await ranchoDsaFrutaRes.json()).data || []
    const rendimientoRanchoFrutaData = (await rendimientoRanchoFrutaRes.json()).data || []
    const temporadaFrutaData = (await temporadaFrutaRes.json()).data || []
    const variedadData = (await variedadRes.json()).data || []

    document.getElementById('kpiTotalNeto').textContent = fmt(kpis.total_neto) + ' kg'
    document.getElementById('kpiTotalHa').textContent = fmt(kpis.total_hectareas) + ' ha'
    document.getElementById('kpiRendimiento').textContent = fmt(kpis.rendimiento)
    document.getElementById('kpiRegistros').textContent = fmt(kpis.registros)

    const hasData =
      (data.rancho?.length || 0) +
        (data.fruta?.length || 0) +
        (empresaFrutaData.length || 0) +
        (ranchoFrutaData.length || 0) +
        (ranchoDsaFrutaData.length || 0) +
        (rendimientoRanchoFrutaData.length || 0) +
        (temporadaFrutaData?.length || 0) +
        (variedadData?.length || 0) >
      0
    document.getElementById('emptyState').classList.toggle('d-none', hasData)
    document
      .getElementById('chartRendimientoContainer')
      .classList.toggle(
        'd-none',
        (data.rancho || []).length === 0 && (data.fruta || []).length === 0
      )
    document
      .getElementById('chartEmpresaFrutaContainer')
      .classList.toggle('d-none', empresaFrutaData.length === 0 && ranchoFrutaData.length === 0)
    document
      .getElementById('chartRanchoDsaFrutaContainer')
      .classList.toggle(
        'd-none',
        ranchoDsaFrutaData.length === 0 && rendimientoRanchoFrutaData.length === 0
      )
    document
      .getElementById('chartTemporadaFrutaContainer')
      .classList.toggle(
        'd-none',
        (temporadaFrutaData?.length || 0) === 0 && (variedadData?.length || 0) === 0
      )

    renderChartRendimiento(data.rancho || [])
    renderChartFruta(data.fruta || [])
    renderChartEmpresaFruta(empresaFrutaData)
    renderChartRanchoFruta(ranchoFrutaData)
    renderChartRanchoDsaFruta(ranchoDsaFrutaData)
    renderChartRendimientoRanchoFruta(rendimientoRanchoFrutaData)
    renderChartTemporadaFruta(temporadaFrutaData)
    renderChartVariedad(variedadData)
    Object.values(chartInstances).forEach((c) => {
      if (c && typeof c.resize === 'function') c.resize()
    })
    await cargarTablaProduccion()
  } catch (e) {
    console.error('Error cargando gráficas:', e)
    showToast('Error al cargar gráficas', 'error')
  } finally {
    hideSpinner()
  }
}

function renderChartRanchoKg(data) {
  const ctx = document.getElementById('chartRanchoKg')
  if (!ctx) return
  if (chartInstances.ranchoKg) chartInstances.ranchoKg.destroy()

  chartInstances.ranchoKg = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: data.map((d) => d.rancho_nombre),
      datasets: [
        {
          label: 'KG Neto',
          data: data.map((d) => parseFloat(d.total_neto) || 0),
          backgroundColor: COLOR_KG.bg,
          borderColor: COLOR_KG.border,
          borderWidth: 1
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => `${fmt(ctx.raw)} kg`
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: { callback: (v) => fmt(v) + ' kg' }
        }
      }
    }
  })
}

function renderChartRanchoHa(data) {
  const ctx = document.getElementById('chartRanchoHa')
  if (!ctx) return
  if (chartInstances.ranchoHa) chartInstances.ranchoHa.destroy()

  chartInstances.ranchoHa = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: data.map((d) => d.rancho_nombre),
      datasets: [
        {
          label: 'Hectáreas',
          data: data.map((d) => parseFloat(d.hectareas) || 0),
          backgroundColor: COLOR_HA.bg,
          borderColor: COLOR_HA.border,
          borderWidth: 1
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => `${fmt(ctx.raw)} ha`
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: { callback: (v) => fmt(v) + ' ha' }
        }
      }
    }
  })
}

function renderChartRendimiento(data) {
  const ctx = document.getElementById('chartRendimiento')
  if (!ctx) return
  if (chartInstances.rendimiento) chartInstances.rendimiento.destroy()

  chartInstances.rendimiento = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: data.map((d) => d.rancho_nombre),
      datasets: [
        {
          label: 'Rendimiento (kg/ha)',
          data: data.map((d) => parseFloat(d.rendimiento) || 0),
          backgroundColor: COLOR_REND.bg,
          borderColor: COLOR_REND.border,
          borderWidth: 1
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => `${fmt(ctx.raw)} kg/ha`
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: { callback: (v) => fmt(v) + ' kg/ha' }
        }
      }
    }
  })
}

function renderChartEmpresa(data) {
  const ctx = document.getElementById('chartEmpresa')
  if (!ctx) return
  if (chartInstances.empresa) chartInstances.empresa.destroy()

  chartInstances.empresa = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: data.map((d) => d.label),
      datasets: [
        {
          label: 'KG Neto',
          data: data.map((d) => parseFloat(d.total_neto) || 0),
          backgroundColor: COLOR_KG.bg,
          borderColor: COLOR_KG.border,
          borderWidth: 1
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const d = data[ctx.dataIndex]
              return [`KG Neto: ${fmt(ctx.raw)}`, `Registros: ${fmt(d.registros)}`]
            }
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: { callback: (v) => fmt(v) + ' kg' }
        }
      }
    }
  })
}

function renderChartVariedad(data) {
  const ctx = document.getElementById('chartVariedad')
  if (!ctx) return
  if (chartInstances.variedad) chartInstances.variedad.destroy()

  const colors = data.map((d) => {
    const key = (d.fruta || '').toLowerCase()
    return COLOR_FRUTA[key]?.bg || 'rgba(108, 117, 125, 0.85)'
  })
  const borders = data.map((d) => {
    const key = (d.fruta || '').toLowerCase()
    return COLOR_FRUTA[key]?.border || 'rgba(108, 117, 125, 1)'
  })

  chartInstances.variedad = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: data.map((d) => d.label),
      datasets: [
        {
          label: 'KG Neto',
          data: data.map((d) => parseFloat(d.total_neto) || 0),
          backgroundColor: colors,
          borderColor: borders,
          borderWidth: 1
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const d = data[ctx.dataIndex]
              return [
                `Variedad: ${d.label}`,
                `Fruta: ${d.fruta}`,
                `KG Neto: ${fmt(ctx.raw)}`,
                `Registros: ${fmt(d.registros)}`
              ]
            }
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: { callback: (v) => fmt(v) + ' kg' }
        }
      }
    }
  })
}

function renderChartTemporada(data) {
  const ctx = document.getElementById('chartTemporada')
  if (!ctx) return
  if (chartInstances.temporada) chartInstances.temporada.destroy()

  chartInstances.temporada = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: data.map((d) => d.label),
      datasets: [
        {
          label: 'KG Neto',
          data: data.map((d) => parseFloat(d.total_neto) || 0),
          backgroundColor: COLOR_KG.bg,
          borderColor: COLOR_KG.border,
          borderWidth: 1
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const d = data[ctx.dataIndex]
              return [
                `Temporada: ${d.label}`,
                `KG Neto: ${fmt(ctx.raw)}`,
                `Registros: ${fmt(d.registros)}`
              ]
            }
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: { callback: (v) => fmt(v) + ' kg' }
        }
      }
    }
  })
}

function renderChartRanchoDsa(data) {
  const ctx = document.getElementById('chartRanchoDsa')
  if (!ctx) return
  if (chartInstances.ranchoDsa) chartInstances.ranchoDsa.destroy()

  chartInstances.ranchoDsa = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: data.map((d) => `${d.numero_rancho_dsa} — ${d.label} (${d.rancho_general || 'N/A'})`),
      datasets: [
        {
          label: 'KG Neto',
          data: data.map((d) => parseFloat(d.total_neto) || 0),
          backgroundColor: COLOR_KG.bg,
          borderColor: COLOR_KG.border,
          borderWidth: 1
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const d = data[ctx.dataIndex]
              return [
                `Rancho DSA: ${d.numero_rancho_dsa} — ${d.label}`,
                `Rancho General: ${d.rancho_general || 'N/A'}`,
                `KG Neto: ${fmt(ctx.raw)}`,
                `Registros: ${fmt(d.registros)}`
              ]
            }
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: { callback: (v) => fmt(v) + ' kg' }
        }
      }
    }
  })
}

// ===== NUEVAS GRÁFICAS COMBINADAS =====

function renderChartEmpresaFruta(data) {
  const ctx = document.getElementById('chartEmpresaFruta')
  if (!ctx) return
  if (chartInstances.empresaFruta) chartInstances.empresaFruta.destroy()

  const labels = data.map((d) => `${d.label} — ${d.fruta}`)
  const bgColors = data.map((d) => {
    const key = (d.fruta || '').toLowerCase()
    return COLOR_FRUTA[key]?.bg || 'rgba(108, 117, 125, 0.85)'
  })
  const borderColors = data.map((d) => {
    const key = (d.fruta || '').toLowerCase()
    return COLOR_FRUTA[key]?.border || 'rgba(108, 117, 125, 1)'
  })

  chartInstances.empresaFruta = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'KG Neto',
          data: data.map((d) => parseFloat(d.total_neto) || 0),
          backgroundColor: bgColors,
          borderColor: borderColors,
          borderWidth: 1
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const d = data[ctx.dataIndex]
              return [
                `Empresa: ${d.label}`,
                `Fruta: ${d.fruta}`,
                `KG Neto: ${fmt(ctx.raw)}`,
                `Registros: ${fmt(d.registros)}`
              ]
            }
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: { callback: (v) => fmt(v) + ' kg' }
        }
      }
    }
  })
}

function renderChartRanchoFruta(data) {
  const ctx = document.getElementById('chartRanchoFruta')
  if (!ctx) return
  if (chartInstances.ranchoFruta) chartInstances.ranchoFruta.destroy()

  const labels = data.map((d) => `${d.label} — ${d.fruta}`)
  const bgColors = data.map((d) => {
    const key = (d.fruta || '').toLowerCase()
    return COLOR_FRUTA[key]?.bg || 'rgba(108, 117, 125, 0.85)'
  })
  const borderColors = data.map((d) => {
    const key = (d.fruta || '').toLowerCase()
    return COLOR_FRUTA[key]?.border || 'rgba(108, 117, 125, 1)'
  })

  chartInstances.ranchoFruta = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'KG Neto',
          data: data.map((d) => parseFloat(d.total_neto) || 0),
          backgroundColor: bgColors,
          borderColor: borderColors,
          borderWidth: 1
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const d = data[ctx.dataIndex]
              return [
                `Rancho: ${d.label}`,
                `Fruta: ${d.fruta}`,
                `KG Neto: ${fmt(ctx.raw)}`,
                `Registros: ${fmt(d.registros)}`
              ]
            }
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: { callback: (v) => fmt(v) + ' kg' }
        }
      }
    }
  })
}

function renderChartRanchoDsaFruta(data) {
  const ctx = document.getElementById('chartRanchoDsaFruta')
  if (!ctx) return
  if (chartInstances.ranchoDsaFruta) chartInstances.ranchoDsaFruta.destroy()

  const labels = data.map((d) => `${d.numero_rancho_dsa} — ${d.label} — ${d.fruta}`)
  const bgColors = data.map((d) => {
    const key = (d.fruta || '').toLowerCase()
    return COLOR_FRUTA[key]?.bg || 'rgba(108, 117, 125, 0.85)'
  })
  const borderColors = data.map((d) => {
    const key = (d.fruta || '').toLowerCase()
    return COLOR_FRUTA[key]?.border || 'rgba(108, 117, 125, 1)'
  })

  chartInstances.ranchoDsaFruta = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'KG Neto',
          data: data.map((d) => parseFloat(d.total_neto) || 0),
          backgroundColor: bgColors,
          borderColor: borderColors,
          borderWidth: 1
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const d = data[ctx.dataIndex]
              return [
                `Rancho DSA: ${d.numero_rancho_dsa} — ${d.label}`,
                `Fruta: ${d.fruta}`,
                `KG Neto: ${fmt(ctx.raw)}`,
                `Registros: ${fmt(d.registros)}`
              ]
            }
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: { callback: (v) => fmt(v) + ' kg' }
        }
      }
    }
  })
}

function renderChartRendimientoRanchoFruta(data) {
  const ctx = document.getElementById('chartRendimientoRanchoFruta')
  if (!ctx) return
  if (chartInstances.rendimientoRanchoFruta) chartInstances.rendimientoRanchoFruta.destroy()

  const labels = data.map((d) => `${d.label} — ${d.fruta}`)
  const bgColors = data.map((d) => {
    const key = (d.fruta || '').toLowerCase()
    return COLOR_FRUTA[key]?.bg || 'rgba(108, 117, 125, 0.85)'
  })
  const borderColors = data.map((d) => {
    const key = (d.fruta || '').toLowerCase()
    return COLOR_FRUTA[key]?.border || 'rgba(108, 117, 125, 1)'
  })

  chartInstances.rendimientoRanchoFruta = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Rendimiento (kg/ha)',
          data: data.map((d) => parseFloat(d.rendimiento) || 0),
          backgroundColor: bgColors,
          borderColor: borderColors,
          borderWidth: 1
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const d = data[ctx.dataIndex]
              return [
                `Rancho: ${d.label}`,
                `Fruta: ${d.fruta}`,
                `Rendimiento: ${fmt(ctx.raw)} kg/ha`,
                `KG Neto: ${fmt(d.total_neto)}`,
                `Hectáreas: ${fmt(d.hectareas)}`
              ]
            }
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: { callback: (v) => fmt(v) + ' kg/ha' }
        }
      }
    }
  })
}

function renderChartTemporadaFruta(data) {
  const ctx = document.getElementById('chartTemporadaFruta')
  if (!ctx) return
  if (chartInstances.temporadaFruta) chartInstances.temporadaFruta.destroy()

  const labels = data.map((d) => `${d.label} — ${d.fruta}`)
  const bgColors = data.map((d) => {
    const key = (d.fruta || '').toLowerCase()
    return COLOR_FRUTA[key]?.bg || 'rgba(108, 117, 125, 0.85)'
  })
  const borderColors = data.map((d) => {
    const key = (d.fruta || '').toLowerCase()
    return COLOR_FRUTA[key]?.border || 'rgba(108, 117, 125, 1)'
  })

  chartInstances.temporadaFruta = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'KG Neto',
          data: data.map((d) => parseFloat(d.total_neto) || 0),
          backgroundColor: bgColors,
          borderColor: borderColors,
          borderWidth: 1
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const d = data[ctx.dataIndex]
              return [
                `Temporada: ${d.label}`,
                `Fruta: ${d.fruta}`,
                `KG Neto: ${fmt(ctx.raw)}`,
                `Registros: ${fmt(d.registros)}`
              ]
            }
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: { callback: (v) => fmt(v) + ' kg' }
        }
      }
    }
  })
}

// Fix renderChartFruta to use proper colors and labels
function renderChartFruta(data) {
  const ctx = document.getElementById('chartFruta')
  if (!ctx) return
  if (chartInstances.fruta) chartInstances.fruta.destroy()

  const colors = data.map((d) => {
    const key = (d.fruta || d.label || '').toLowerCase()
    return COLOR_FRUTA[key]?.bg || 'rgba(108, 117, 125, 0.85)'
  })
  const borders = data.map((d) => {
    const key = (d.fruta || d.label || '').toLowerCase()
    return COLOR_FRUTA[key]?.border || 'rgba(108, 117, 125, 1)'
  })

  chartInstances.fruta = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: data.map((d) => {
        const f = d.fruta || d.label || ''
        return f.charAt(0).toUpperCase() + f.slice(1)
      }),
      datasets: [
        {
          data: data.map((d) => parseFloat(d.total_neto) || 0),
          backgroundColor: colors,
          borderColor: borders,
          borderWidth: 2
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'right' },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const total = ctx.dataset.data.reduce((a, b) => a + b, 0)
              const pct = total > 0 ? ((ctx.raw / total) * 100).toFixed(1) : 0
              return `${ctx.label}: ${fmt(ctx.raw)} kg (${pct}%)`
            }
          }
        }
      }
    }
  })
}

function abrirModalGrafica(key, title) {
  const modal = document.getElementById('modalGrafica')
  const modalTitle = document.getElementById('modalGraficaTitulo')
  const modalCanvas = document.getElementById('chartModal')

  modalTitle.textContent = title

  if (chartModalInstance) {
    chartModalInstance.destroy()
    chartModalInstance = null
  }

  const sourceChart = chartInstances[key]
  if (!sourceChart) return

  const ctx = modalCanvas.getContext('2d')
  const config = JSON.parse(JSON.stringify(sourceChart.config))

  modalCanvas.width = modalCanvas.parentElement.clientWidth
  modalCanvas.height = modalCanvas.parentElement.clientHeight

  chartModalInstance = new Chart(ctx, {
    ...config,
    options: {
      ...config.options,
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        ...config.options.plugins,
        title: {
          display: true,
          text: title,
          font: { size: 18, weight: 'bold' }
        }
      }
    }
  })

  $('#modalGrafica').modal('show')
}
