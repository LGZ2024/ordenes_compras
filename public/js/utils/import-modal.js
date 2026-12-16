/**
 * Componente de Importación de Archivos Excel
 * Estándar para todos los módulos
 *
 * Uso:
 * initImportModal({
 *   modalId: 'modalImportar',
 *   endpoint: '/api/reportes/importar',
 *   fieldName: 'archivo',
 *   additionalFields: [],
 *   onSuccess: () => {},
 *   onError: (error) => {}
 * })
 */

// Función para obtener el token CSRF de las cookies
function getCSRFToken() {
  const match = document.cookie.match(/(?:^|;\s*)csrf_token=([^;]*)/)
  return match ? match[1] : null
}

function initImportModal(config) {
  const {
    modalId,
    endpoint,
    fieldName = 'archivo',
    additionalFields = [],
    onSuccess = () => {},
    onError = () => {}
  } = config

  const modal = document.getElementById(modalId)
  if (!modal) {
    console.error(`Modal ${modalId} no encontrado`)
    return
  }

  const form = modal.querySelector('form')
  const dropZone = modal.querySelector('.import-drop-zone')
  const fileInput = modal.querySelector('input[type="file"]')
  const fileNameDisplay = modal.querySelector('.file-name')
  const progressContainer = modal.querySelector('.import-progress')
  const progressBar = modal.querySelector('.progress-bar')
  const resultsContainer = modal.querySelector('.import-results')
  const resultsAlert = modal.querySelector('.import-results .alert')
  const submitBtn = modal.querySelector('button[type="submit"]')

  let selectedFile = null

  // Drag & Drop
  if (dropZone && fileInput) {
    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault()
      dropZone.classList.add('drag-over')
    })

    dropZone.addEventListener('dragleave', () => {
      dropZone.classList.remove('drag-over')
    })

    dropZone.addEventListener('drop', (e) => {
      e.preventDefault()
      dropZone.classList.remove('drag-over')

      const files = e.dataTransfer.files
      if (files.length > 0) {
        handleFileSelect(files[0])
      }
    })

    fileInput.addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        handleFileSelect(e.target.files[0])
      }
    })
  }

  function handleFileSelect(file) {
    selectedFile = file

    if (fileNameDisplay) {
      fileNameDisplay.textContent = file.name
    }

    if (dropZone) {
      dropZone.classList.add('has-file')
    }
  }

  function resetModal() {
    selectedFile = null

    if (fileInput) {
      fileInput.value = ''
    }

    if (fileNameDisplay) {
      fileNameDisplay.textContent = ''
    }

    if (dropZone) {
      dropZone.classList.remove('has-file')
    }

    if (progressContainer) {
      progressContainer.classList.remove('active')
    }

    if (resultsContainer) {
      resultsContainer.classList.remove('active')
    }

    if (submitBtn) {
      submitBtn.disabled = false
      submitBtn.innerHTML = '<i class="mdi mdi-upload"></i> Importar'
    }
  }

  function showProgress(percent, text) {
    if (progressContainer && progressBar) {
      progressContainer.classList.add('active')
      progressBar.style.width = `${percent}%`
      progressBar.textContent = text || `${percent}%`
    }
  }

  function showResults(success, data) {
    if (!resultsContainer || !resultsAlert) return

    resultsContainer.classList.add('active')

    const hasStats = data && data.total !== undefined
    const hasErrorFile = data && data.archivo_errores

    resultsAlert.className = success ? 'alert alert-success' : 'alert alert-danger'

    let html = `
      <div class="alert-title">
        <i class="mdi ${success ? 'mdi-check-circle' : 'mdi-alert-circle'}"></i>
        ${success ? 'Importación Completada' : 'Importación con Errores'}
      </div>
    `

    if (hasStats) {
      html += '<div class="stats-grid">'
      html += `
        <div class="stat-item">
          <div class="stat-label">Total</div>
          <div class="stat-value">${data.total}</div>
        </div>
        <div class="stat-item">
          <div class="stat-label">Insertados</div>
          <div class="stat-value">${data.inserted || 0}</div>
        </div>
        <div class="stat-item">
          <div class="stat-label">Válidos</div>
          <div class="stat-value">${data.validos || 0}</div>
        </div>
        <div class="stat-item">
          <div class="stat-label">Con Mapping</div>
          <div class="stat-value">${data.con_mapping || 0}</div>
        </div>
        <div class="stat-item">
          <div class="stat-label">Sin Mapping</div>
          <div class="stat-value">${data.sin_mapping || 0}</div>
        </div>
        <div class="stat-item">
          <div class="stat-label">Errores</div>
          <div class="stat-value">${data.errores ? data.errores.length : 0}</div>
        </div>
      `
      html += '</div>'
    }

    if (data && data.message) {
      html += `<div style="margin-top: 1rem;">${data.message}</div>`
    }

    if (hasErrorFile) {
      html += `
        <div class="error-download">
          <a href="${data.archivo_errores}" class="btn btn-sm" download>
            <i class="mdi mdi-download"></i> Descargar archivo de errores
          </a>
        </div>
      `
    }

    resultsAlert.innerHTML = html
  }

  // Submit
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault()

      if (!selectedFile) {
        alert('Por favor selecciona un archivo')
        return
      }

      // Validar campos adicionales requeridos
      for (const field of additionalFields) {
        if (field.required) {
          const element = document.querySelector(field.selector)
          if (!element || !element.value) {
            alert(field.message || `Por favor selecciona ${field.name}`)
            return
          }
        }
      }

      // Deshabilitar botón
      if (submitBtn) {
        submitBtn.disabled = true
        submitBtn.innerHTML = '<i class="mdi mdi-loading mdi-spin"></i> Importando...'
      }

      // Ocultar resultados previos
      if (resultsContainer) {
        resultsContainer.classList.remove('active')
      }

      // Mostrar progreso
      showProgress(30, 'Subiendo archivo...')

      try {
        const formData = new FormData()
        formData.append(fieldName, selectedFile)

        // Agregar campos adicionales
        for (const field of additionalFields) {
          const element = document.querySelector(field.selector)
          if (element && element.value) {
            formData.append(field.name, element.value)
          }
        }

        showProgress(60, 'Procesando...')

        // Obtener token CSRF
        const csrfToken = getCSRFToken()
        const headers = {}
        if (csrfToken) {
          headers['x-csrf-token'] = csrfToken
        }

        const response = await fetch(endpoint, {
          method: 'POST',
          headers: headers,
          body: formData
        })

        const result = await response.json()

        showProgress(100, 'Completado')

        if (response.ok) {
          const data = result.data || result

          const tieneErrores = data.errores && data.errores.length > 0
          showResults(!tieneErrores, {
            message: tieneErrores
              ? `Se insertaron ${data.inserted || 0} de ${data.total || 0} registros. ${data.errores.length} filas con errores.`
              : data.message,
            total: data.total,
            inserted: data.inserted,
            validos: data.validos,
            con_mapping: data.con_mapping,
            sin_mapping: data.sin_mapping,
            errores: data.errores,
            archivo_errores: data.archivo_errores
          })

          if (tieneErrores) {
            // Con errores: NO cerrar modal, NO ejecutar onSuccess
            // El usuario ve los resultados y puede descargar el archivo de errores
            if (submitBtn) {
              submitBtn.disabled = false
              submitBtn.innerHTML = '<i class="mdi mdi-upload"></i> Importar'
            }
          } else {
            // Sin errores: callback de éxito y cerrar modal
            onSuccess(data)

            setTimeout(() => {
              resetModal()
              if (typeof $ !== 'undefined') {
                $(modal).modal('hide')
              } else {
                modal.classList.remove('show')
                modal.style.display = 'none'
                document.body.classList.remove('modal-open')
                const backdrop = document.querySelector('.modal-backdrop')
                if (backdrop) backdrop.remove()
              }
            }, 3000)
          }
        } else {
          throw new Error(result.error || result.message || 'Error al importar')
        }
      } catch (error) {
        console.error('Error en importación:', error)
        showResults(false, { message: error.message })
        onError(error)
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false
          submitBtn.innerHTML = '<i class="mdi mdi-upload"></i> Importar'
        }
      }
    })
  }

  // Reset al cerrar modal
  modal.addEventListener('hidden.bs.modal', resetModal)

  return {
    reset: resetModal,
    showProgress,
    showResults
  }
}

// Función global para descargar archivos de error
function downloadErrorFile(url) {
  const a = document.createElement('a')
  a.href = url
  a.download = ''
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}

// Función para convertir base64 a blob y descargar
function downloadBase64File(base64, filename, mimeType) {
  const byteChars = atob(base64)
  const byteArrays = []
  for (let i = 0; i < byteChars.length; i++) {
    byteArrays.push(byteChars.charCodeAt(i))
  }
  const blob = new Blob([new Uint8Array(byteArrays)], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
