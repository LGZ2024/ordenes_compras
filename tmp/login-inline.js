const formLogin = document.getElementById('form-login')
const btnSubmit = document.getElementById('btn-submit')
const errorDiv = document.getElementById('login-error')

formLogin.addEventListener('submit', async (e) => {
  e.preventDefault()
  errorDiv.classList.add('hide')
  btnSubmit.value = 'Ingresando...'
  btnSubmit.disabled = true

  try {
    const csrfMatch = document.cookie.match(/(?:^|;\s*)csrf_token=([^;]+)/)
    const headers = { 'Content-Type': 'application/json' }
    if (csrfMatch) headers['x-csrf-token'] = csrfMatch[1]

    const res = await fetch('/api/usuarios/login', {
      method: 'POST',
      credentials: 'same-origin',
      headers,
      body: JSON.stringify({
        user: document.getElementById('email').value,
        password: document.getElementById('password').value
      })
    })
    const data = await res.json()

    if (res.ok) {
      Toastify({ text: data.message || 'Inicio de sesión exitoso', duration: 1500 }).showToast()
      localStorage.setItem('rol', data.rol)
      window.location.href = '/app'
    } else {
      errorDiv.textContent = data.message || 'Credenciales inválidas'
      errorDiv.classList.remove('hide')
    }
  } catch {
    errorDiv.textContent = 'Error de conexión con el servidor'
    errorDiv.classList.remove('hide')
  } finally {
    btnSubmit.value = 'Iniciar sesión'
    btnSubmit.disabled = false
  }
})
