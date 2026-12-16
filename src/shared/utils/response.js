export function success(res, data, status = 200) {
  return res.status(status).json({ data })
}

export function created(res, data, message = 'Creado exitosamente') {
  return res.status(201).json({ message, data })
}

export function updated(res, data, message = 'Actualizado correctamente') {
  return res.status(200).json({ message, data })
}

export function removed(res, message = 'Eliminado correctamente') {
  return res.status(200).json({ message })
}

export function paginated(res, data, total, page, limit) {
  return res.status(200).json({ data, total, page, limit })
}

export function serverSideDataTable(res, draw, recordsTotal, data) {
  return res.status(200).json({
    draw: parseInt(draw, 10) || 0,
    recordsTotal,
    recordsFiltered: recordsTotal,
    data
  })
}

export function error(res, msg, status = 400) {
  return res.status(status).json({ error: msg })
}
