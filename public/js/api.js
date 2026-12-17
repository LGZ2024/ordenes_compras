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
})()
