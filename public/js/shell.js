;(function () {
  // Toasts por encima de modales: un <dialog> abierto vive en el top layer y
  // cualquier z-index de body queda debajo de su backdrop. Si hay un diálogo
  // abierto, el toast se inserta dentro de él (queda en el mismo top layer).
  if (typeof window.Toastify === 'function') {
    const ToastifyOriginal = window.Toastify
    window.Toastify = function (options = {}) {
      try {
        const abiertos = [...document.querySelectorAll('dialog[open]')]
        const dialog = abiertos[abiertos.length - 1]
        // Toastify acepta el elemento destino en `selector` (HTMLElement o id)
        if (dialog && !options.selector) {
          options = { ...options, selector: dialog }
        }
      } catch {
        /* sin dialog disponible: el toast va a body como siempre */
      }
      return ToastifyOriginal(options)
    }
  }

  // Si un toast quedó en body antes de abrirse un diálogo, se mueve adentro
  // al abrirlo (de otro modo queda bajo el backdrop del top layer).
  const reparentStrayToasts = () => {
    const abiertos = [...document.querySelectorAll('dialog[open]')]
    const dialog = abiertos[abiertos.length - 1]
    if (!dialog) return
    document
      .querySelectorAll('body > .Toastify__toast-container, body > .toastify')
      .forEach((node) => {
        if (!dialog.contains(node)) dialog.appendChild(node)
      })
  }
  const agendarReparent = () => setTimeout(reparentStrayToasts, 0)
  document.addEventListener('click', agendarReparent, true)
  document.addEventListener(
    'toggle',
    (event) => {
      if (event.target instanceof HTMLDialogElement && event.target.open) agendarReparent()
    },
    true
  )

  // Si el modal se cierra con un toast adentro (éxito/error), se mueve al body
  // para que siga visible hasta expirar en vez de perderse con el diálogo.
  document.addEventListener(
    'close',
    (event) => {
      const dialog = event.target
      if (!(dialog instanceof HTMLDialogElement)) return
      dialog.querySelectorAll('.toastify').forEach((toast) => {
        document.body.appendChild(toast)
      })
    },
    true
  )

  const collapseBtn = document.getElementById('btn-collapse')
  const logoutBtn = document.getElementById('btn-logout')

  const isCollapsed = () => document.documentElement.dataset.sidebar === 'collapsed'

  const syncToggle = (collapsed) => {
    if (!collapseBtn) return
    const label = collapsed ? 'Expandir menú' : 'Contraer menú'
    collapseBtn.title = label
    collapseBtn.setAttribute('aria-label', label)
    collapseBtn.setAttribute('aria-expanded', String(!collapsed))
  }

  syncToggle(isCollapsed())

  collapseBtn?.addEventListener('click', () => {
    const collapsed = !isCollapsed()
    if (collapsed) {
      document.documentElement.dataset.sidebar = 'collapsed'
    } else {
      delete document.documentElement.dataset.sidebar
    }
    try {
      localStorage.setItem('sidebar-collapsed', collapsed ? '1' : '0')
    } catch {
      /* storage no disponible */
    }
    syncToggle(collapsed)
  })

  // Botón ✕ genérico de diálogos .dlg (header estándar)
  document.addEventListener('click', (event) => {
    const btn = event.target.closest('.dlg-close')
    if (btn) btn.closest('dialog')?.close()
  })

  logoutBtn?.addEventListener('click', async () => {
    try {
      const res = await window.apiFetch?.('/api/usuarios/logout', { method: 'POST' })
      if (!res || !res.ok) {
        throw new Error('logout failed')
      }
      window.location.href = '/'
    } catch {
      if (typeof Toastify === 'function') {
        Toastify({
          text: 'No se pudo cerrar la sesión, intenta de nuevo',
          duration: 2500,
          backgroundColor: '#dc3545'
        }).showToast()
      }
    }
  })
})()
