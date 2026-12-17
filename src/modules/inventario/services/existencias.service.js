import sequelize from '../../../db/db.js'

// Suma atomica a la existencia (almacen, producto) creando la fila si no existe.
// Una sola sentencia SQL: recepciones concurrentes no pierden actualizaciones.
// Con costoUnitario recalcula el promedio ponderado en el mismo upsert
// (la asignacion de costo va ANTES que la de cantidad: usa valores viejos).
export async function sumarExistencia(
  almacenId,
  productoId,
  delta,
  transaction,
  costoUnitario = null
) {
  const cantidad = Number(delta)
  if (costoUnitario == null) {
    await sequelize.query(
      `INSERT INTO inventario_existencias (almacen_id, producto_id, cantidad_existente, updated_at)
       VALUES (:almacenId, :productoId, :delta, NOW())
       ON DUPLICATE KEY UPDATE
         cantidad_existente = cantidad_existente + :delta,
         updated_at = NOW()`,
      { replacements: { almacenId, productoId, delta: cantidad }, transaction }
    )
    return
  }
  const costo = Number(costoUnitario)
  await sequelize.query(
    `INSERT INTO inventario_existencias (almacen_id, producto_id, cantidad_existente, costo_promedio_mxn, updated_at)
     VALUES (:almacenId, :productoId, :delta, :costo, NOW())
     ON DUPLICATE KEY UPDATE
       costo_promedio_mxn = CASE
         WHEN cantidad_existente + VALUES(cantidad_existente) = 0 THEN 0
         ELSE (cantidad_existente * costo_promedio_mxn + VALUES(cantidad_existente) * VALUES(costo_promedio_mxn))
              / (cantidad_existente + VALUES(cantidad_existente))
       END,
       cantidad_existente = cantidad_existente + VALUES(cantidad_existente),
       updated_at = NOW()`,
    { replacements: { almacenId, productoId, delta: cantidad, costo }, transaction }
  )
}
