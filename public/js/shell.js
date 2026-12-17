;(function () {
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
