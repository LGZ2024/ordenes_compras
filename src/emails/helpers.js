export const getStatusColor = (status) => {
  const colors = {
    Proceso: '#28a745',
    Completada: '#ffc107',
    Rechazado: '#dc3545',
    default: '#17a2b8'
  }
  return colors[status] || colors.default
}

export const getAdditionalDetails = (status) => {
  const details = {
    Proceso:
      '<p>Su solicitud está siendo procesada. Le mantendremos informado sobre cualquier actualización.</p>',
    Completada:
      '<p>Su solicitud ha sido <strong>completada</strong>. Para más detalles, por favor contacte a nuestro equipo.</p>',
    default: ''
  }
  return details[status] || details.default
}
