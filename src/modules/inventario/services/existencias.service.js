import sequelize from '../../../db/db.js'

// Suma atomica a la existencia (almacen, producto) creando la fila si no existe.
// Una sola sentencia SQL: recepciones concurrentes no pierden actualizaciones.
export async function sumarExistencia(almacenId, productoId, delta, transaction) {
  const cantidad = Number(delta)
  await sequelize.query(
    `INSERT INTO inventario_existencias (almacen_id, producto_id, cantidad_existente, updated_at)
     VALUES (:almacenId, :productoId, :delta, NOW())
     ON DUPLICATE KEY UPDATE
       cantidad_existente = cantidad_existente + :delta,
       updated_at = NOW()`,
    { replacements: { almacenId, productoId, delta: cantidad }, transaction }
  )
}
