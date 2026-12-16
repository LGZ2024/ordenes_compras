import { AuditoriaCambios } from '../../schema/auditoria_cambios.js'

const TABLAS_AUDITADAS = new Set(['tarimas', 'reportes_entrega', 'conciliaciones'])

const CAMPOS_IGNORADOS = new Set(['updated_at', 'updated_by'])

export async function registrarCambio({
  tabla,
  operacion,
  registroId,
  cambios,
  usuarioId,
  transaction
}) {
  if (!TABLAS_AUDITADAS.has(tabla)) return

  const registros = []
  for (const [campo, values] of Object.entries(cambios)) {
    if (CAMPOS_IGNORADOS.has(campo)) continue
    if (values.anterior === values.nuevo) continue

    registros.push({
      tabla,
      operacion,
      registro_id: registroId,
      campo,
      valor_anterior: values.anterior != null ? String(values.anterior) : null,
      valor_nuevo: values.nuevo != null ? String(values.nuevo) : null,
      usuario_id: usuarioId || null,
      created_at: new Date()
    })
  }

  if (registros.length > 0) {
    await AuditoriaCambios.bulkCreate(registros, { transaction })
  }
}
