;(function () {
  const csrfFromCookie = () => {
    const match = document.cookie.match(/(?:^|;\s*)csrf_token=([^;]+)/)
    return match ? decodeURIComponent(match[1]) : null
  }

  window.apiFetch = async function apiFetch(path, options = {}) {
    const { body, headers = {}, ...rest } = options
    const method = (rest.method || 'GET').toUpperCase()
    const finalHeaders = { ...headers }

    const esFormData = typeof FormData !== 'undefined' && body instanceof FormData
    if (body !== undefined && !finalHeaders['Content-Type'] && !esFormData) {
      finalHeaders['Content-Type'] = 'application/json'
    }
    if (method !== 'GET' && method !== 'HEAD') {
      const token = csrfFromCookie()
      if (token) finalHeaders['x-csrf-token'] = token
    }

    const response = await fetch(path, {
      ...rest,
      body:
        body !== undefined && typeof body !== 'string' && !esFormData ? JSON.stringify(body) : body,
      credentials: 'same-origin',
      headers: finalHeaders
    })

    // 403 = sin permiso (no sesión expirada): se devuelve y cada vista muestra el mensaje
    if (response.status === 401) {
      window.location.href = '/'
      throw new Error('Sesión expirada')
    }
    return response
  }

  // Paginación estándar: "Página X de Y · Z registros" + extremos deshabilitados
  // Píldora de estado para celdas de tabla: tono semántico compartido (ver app.css)
  window.estadoPill = (texto, tono) => {
    const esc = String(texto ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;')
    return `<span class="estado-pill estado-${tono || 'gris'}">${esc}</span>`
  }

  window.paginacion = {
    actualizar({ infoId, prevId, nextId, page, total, limit }) {
      const lim = Math.max(1, Number(limit) || 10)
      const tot = Math.max(0, Number(total) || 0)
      const totalPaginas = Math.max(1, Math.ceil(tot / lim))
      const pagina = Math.min(Math.max(1, Number(page) || 1), totalPaginas)
      const info = infoId ? document.getElementById(infoId) : null
      if (info)
        info.textContent = `Página ${pagina} de ${totalPaginas} · ${tot} registro${tot === 1 ? '' : 's'}`
      const prev = prevId ? document.getElementById(prevId) : null
      const next = nextId ? document.getElementById(nextId) : null
      if (prev) prev.disabled = pagina <= 1
      if (next) next.disabled = pagina >= totalPaginas
    }
  }

  // Combo buscable (input + datalist) para catálogos grandes:
  // el texto se resuelve contra la lista; si no coincide con un elemento, no hay id.
  window.comboCatalogo = (() => {
    const resolver = (input) => {
      if (!input) return null
      const items = input._comboItems || []
      const texto = normaliza(input.value || '')
      const item = texto ? items.find((i) => normaliza(i.label) === texto) : null
      input._comboItem = item || null
      input.dataset.comboId = item ? String(item.id) : ''
      return item
    }

    const normaliza = (s) =>
      String(s || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()

    const cerrarPopup = (input) => {
      const popup = input?._comboPopup
      if (!popup) return
      try {
        popup.hidePopover()
      } catch {}
      popup.remove()
    }

    document.addEventListener(
      'scroll',
      (e) => {
        // El scroll dentro del propio dropdown no lo cierra (es su lista)
        if (e.target instanceof Element && e.target.closest('.combo-popup')) return
        document.querySelectorAll('.combo-popup').forEach((p) => {
          try {
            p.hidePopover()
          } catch {}
          p.remove()
        })
      },
      true
    )

    const posicionarPopup = (input, popup) => {
      const r = input.getBoundingClientRect()
      const ancho = Math.min(Math.max(r.width, 260), window.innerWidth - 16)
      popup.style.width = `${ancho}px`
      popup.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - ancho - 8))}px`
      const alto = popup.offsetHeight || 248
      popup.style.top =
        r.bottom + 4 + alto <= window.innerHeight
          ? `${r.bottom + 4}px`
          : `${Math.max(8, r.top - alto - 4)}px`
    }

    const abrirPopup = (input) => {
      const items = input._comboItems || []
      if (!items.length || input.disabled) return
      const q = normaliza(input.value)
      const filtrados = q ? items.filter((i) => normaliza(i.label).includes(q)) : items
      let popup = input._comboPopup
      if (!popup) {
        popup = document.createElement('div')
        popup.className = 'combo-popup'
        popup.setAttribute('popover', 'manual')
        popup.addEventListener('mouseenter', () => {
          input._comboHover = true
        })
        popup.addEventListener('mouseleave', () => {
          input._comboHover = false
          if (document.activeElement !== input) cerrarPopup(input)
        })
        input._comboPopup = popup
      }
      input._comboActivo = -1
      const abiertos = [...document.querySelectorAll('dialog[open]')]
      const host = abiertos[abiertos.length - 1] || document.body
      if (popup.parentElement !== host) host.appendChild(popup)
      popup.replaceChildren()
      if (!filtrados.length) {
        const div = document.createElement('div')
        div.className = 'combo-vacio'
        div.textContent = 'Sin coincidencias'
        popup.appendChild(div)
      }
      filtrados.slice(0, 50).forEach((item, idx) => {
        const btn = document.createElement('button')
        btn.type = 'button'
        btn.className = 'combo-opt'
        btn.textContent = item.label
        btn.dataset.comboIdx = String(idx)
        btn.addEventListener('mousedown', (e) => e.preventDefault())
        btn.addEventListener('click', () => {
          input.value = item.label
          resolver(input)
          cerrarPopup(input)
          if (typeof input._comboOnSeleccionar === 'function')
            input._comboOnSeleccionar(item, input)
        })
        popup.appendChild(btn)
      })
      if (filtrados.length > 50) {
        const div = document.createElement('div')
        div.className = 'combo-mas'
        div.textContent = `Y ${filtrados.length - 50} más… sigue escribiendo`
        popup.appendChild(div)
      }
      try {
        if (!popup.matches(':popover-open')) popup.showPopover()
      } catch {}
      posicionarPopup(input, popup)
    }

    const enlazar = (input, listEl, items, onSeleccionar) => {
      if (!input) return
      input.removeAttribute('list')
      input._comboItems = items || []
      if (listEl) {
        listEl.replaceChildren(
          ...(items || []).map((item) => {
            const opt = document.createElement('option')
            opt.value = item.label
            opt.dataset.id = String(item.id)
            return opt
          })
        )
      }
      if (!input._comboWired) {
        input._comboWired = true
        input.addEventListener('input', () => {
          resolver(input)
          abrirPopup(input)
        })
        input.addEventListener('focus', () => abrirPopup(input))
        input.addEventListener('blur', () =>
          setTimeout(() => {
            if (!input._comboHover) cerrarPopup(input)
          }, 150)
        )
        input.addEventListener('keydown', (e) => {
          const popup = input._comboPopup
          const abierto = popup?.isConnected
          if (e.key === 'Escape') {
            cerrarPopup(input)
            return
          }
          if (!abierto) {
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              abrirPopup(input)
            }
            return
          }
          const opts = [...popup.querySelectorAll('.combo-opt')]
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault()
            input._comboActivo =
              e.key === 'ArrowDown'
                ? Math.min((input._comboActivo ?? -1) + 1, opts.length - 1)
                : Math.max((input._comboActivo ?? -1) - 1, 0)
            opts.forEach((o, i) => o.classList.toggle('activo', i === input._comboActivo))
            opts[input._comboActivo]?.scrollIntoView({ block: 'nearest' })
          } else if (e.key === 'Enter' && input._comboActivo >= 0 && opts[input._comboActivo]) {
            e.preventDefault()
            opts[input._comboActivo].click()
          }
        })
        input.addEventListener('change', () => {
          const item = resolver(input)
          if (typeof input._comboOnSeleccionar === 'function')
            input._comboOnSeleccionar(item, input)
        })
      }
      input._comboOnSeleccionar = onSeleccionar
      resolver(input)
    }

    const fijar = (input, listEl, items, id, onSeleccionar) => {
      enlazar(input, listEl, items, onSeleccionar)
      const item = (items || []).find((i) => String(i.id) === String(id))
      input.value = item ? item.label : ''
      resolver(input)
      return item || null
    }

    const idDe = (input) => {
      if (!input) return null
      resolver(input)
      return input.dataset.comboId ? Number(input.dataset.comboId) : null
    }

    return { enlazar, fijar, resolver, idDe }
  })()
})()
