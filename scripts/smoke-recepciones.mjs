// Smoke recepciones: fixtures + flujo HTTP completo + purge. Idempotente.
import express from 'express'
import cookieParser from 'cookie-parser'
import { setupAssociations } from '../src/config/modelAssociations.js'
import sequelize from '../src/db/db.js'
import { cleanupFixtures } from '../src/modules/users/tests/helpers/cleanup.js'
import { csrfProtection } from '../src/shared/middleware/csrf.js'
import { errorHandler } from '../src/shared/middleware/error500Middleware.js'
import { usuariosModuleRouter } from '../src/modules/users/routes/index.js'
import { solicitudesRouter } from '../src/modules/compras/routes/solicitudes.routes.js'
import { cotizacionesRouter } from '../src/modules/compras/routes/cotizaciones.routes.js'
import { presupuestosRouter } from '../src/modules/compras/routes/presupuestos.routes.js'
import { ordenesRouter } from '../src/modules/compras/routes/ordenes.routes.js'
import { recepcionesRouter } from '../src/modules/compras/routes/recepciones.routes.js'
import { Empresa } from '../src/models/empresas.js'
import { CentroCosto } from '../src/models/centros_costos.js'
import { UnidadMedida } from '../src/models/unidades_medidas.js'
import { Producto } from '../src/models/productos.js'
import { Proveedor } from '../src/models/proveedores.js'
import { Usuario } from '../src/models/usuarios.js'
import { UsuarioEmpresa } from '../src/models/usuario_empresas.js'
import { Rol } from '../src/models/roles.js'
import { Permiso } from '../src/models/permisos.js'
import { RolPermiso } from '../src/models/rol_permisos.js'

const PREFIXES = ['Rcs ', 'RCS', 'rcsm-']

const cookiePair = (setCookie, name) => {
  const match = new RegExp(`${name}=([^;]+)`).exec(setCookie || '')
  return match ? match[1] : null
}

setupAssociations()
const suffix = Date.now()

const empresa = await Empresa.create({ nombre: `Rcs Emp ${suffix}` })
const centro = await CentroCosto.create({
  empresa_id: empresa.id,
  clave: `RS${suffix % 10000}`,
  nombre: `Rcs Centro ${suffix}`
})
const unidad = await UnidadMedida.create({
  codigo: `RCS${suffix % 10000000}`,
  nombre: `Unidad Rcs ${suffix}`
})
const producto = await Producto.create({
  empresa_id: empresa.id,
  nombre: `Rcs Prod ${suffix}`,
  clasificacion: 'P',
  unidad_medida_id: unidad.id
})
const proveedor = await Proveedor.create({ razon_social: `Rcs Prov ${suffix}` })
const receiverRole = await Rol.create({ nombre: `rcsm-${suffix}` })
const receiverPermission = await Permiso.findOne({ where: { nombre: 'recepciones:gestionar' } })
if (!receiverPermission) throw new Error('Falta seed recepciones:gestionar')
await RolPermiso.create({ rol_id: receiverRole.id, permiso_id: receiverPermission.id })
const receiver = await Usuario.create({
  nombre_completo: 'Smoke Recepciones',
  usuario: `rcsm-${suffix}`,
  password: 'Secret123!',
  rol_id: receiverRole.id
})
await UsuarioEmpresa.create({ usuario_id: receiver.id, empresa_id: empresa.id })
const orderRole = await Rol.create({ nombre: `rcsm-order-${suffix}` })
const orderPermission = await Permiso.findOne({ where: { nombre: 'ordenes:gestionar' } })
if (!orderPermission) throw new Error('Falta seed ordenes:gestionar')
await RolPermiso.create({ rol_id: orderRole.id, permiso_id: orderPermission.id })
const orderUser = await Usuario.create({
  nombre_completo: 'Smoke Ordenes',
  usuario: `rcsm-order-${suffix}`,
  password: 'Secret123!',
  rol_id: orderRole.id
})
await UsuarioEmpresa.create({ usuario_id: orderUser.id, empresa_id: empresa.id })

const app = express()
app.use(cookieParser())
app.use(express.json())
app.use(csrfProtection)
app.get('/', (_req, res) => res.send('ok'))
app.use('/api/usuarios', usuariosModuleRouter)
app.use('/api/solicitudes', solicitudesRouter)
app.use('/api/cotizaciones', cotizacionesRouter)
app.use('/api/presupuestos', presupuestosRouter)
app.use('/api/ordenes', ordenesRouter)
app.use('/api/recepciones', recepcionesRouter)
app.use(errorHandler)
const server = app.listen(0)
const base = `http://127.0.0.1:${server.address().port}`

const indexRes = await fetch(`${base}/`)
const csrf = cookiePair(indexRes.headers.get('set-cookie'), 'csrf_token')
const loginRes = await fetch(`${base}/api/usuarios/login`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-csrf-token': csrf,
    Cookie: `csrf_token=${csrf}`
  },
  body: JSON.stringify({ user: 'admin', password: 'Admin123!' })
})
if (loginRes.status !== 200) throw new Error(`login ${loginRes.status}`)
const token = cookiePair(loginRes.headers.get('set-cookie'), 'access_token')
const S = {
  Cookie: `csrf_token=${csrf}; access_token=${token}`,
  'x-csrf-token': csrf,
  'Content-Type': 'application/json'
}

// admin real necesita empresa asignada para el scope
const adminUser = await Usuario.findOne({ where: { usuario: 'admin' } })
await UsuarioEmpresa.findOrCreate({
  where: { usuario_id: adminUser.id, empresa_id: empresa.id }
})

const api = async (path, options = {}) => {
  const res = await fetch(`${base}${path}`, {
    ...options,
    headers: { ...S, ...(options.headers || {}) }
  })
  const body = await res.json().catch(() => ({}))
  return { status: res.status, body }
}

const crearOCEnviada = async (cantidad) => {
  const n = `${suffix}-${Math.floor(Math.random() * 10000)}`
  const sol = (
    await api('/api/solicitudes', {
      method: 'POST',
      body: JSON.stringify({
        empresa_id: empresa.id,
        centro_costo_id: centro.id,
        tipo: 'material',
        descripcion: `Rcs E2E ${n}`,
        justificacion: 'smoke recepciones',
        fecha_solicitud: '2026-12-11',
        conceptos: [
          {
            descripcion: `Renglon ${n}`,
            tipo_concepto: 'producto',
            producto_id: producto.id,
            cantidad,
            precio_estimado: 5.5
          }
        ]
      })
    })
  ).body.data
  await api(`/api/solicitudes/${sol.id}/aprobar`, { method: 'POST' })
  const cot = (
    await api('/api/cotizaciones', {
      method: 'POST',
      body: JSON.stringify({
        solicitud_id: sol.id,
        proveedor_id: proveedor.id,
        fecha_cotizacion: '2026-12-11',
        conceptos: [
          {
            concepto_solicitud_id: sol.conceptos[0].id,
            descripcion: `Cot ${n}`,
            tipo_concepto: 'producto',
            producto_id: producto.id,
            cantidad,
            precio_unitario: 5.5,
            impuestos: []
          }
        ]
      })
    })
  ).body.data
  await api(`/api/cotizaciones/${cot.id}/recibir`, { method: 'POST' })
  await api(`/api/cotizaciones/${cot.id}/seleccionar`, { method: 'POST' })
  const orden = (
    await api('/api/ordenes', {
      method: 'POST',
      body: JSON.stringify({
        cotizacion_id: cot.id,
        fecha_orden: '2026-12-12',
        conceptos: [{ concepto_cotizacion_id: cot.conceptos[0].id, cantidad }]
      })
    })
  ).body.data
  const admin = (await api('/api/usuarios/me')).body.data
  await api(`/api/ordenes/${orden.id}/aprobadores`, {
    method: 'PUT',
    body: JSON.stringify({ aprobadores: [{ aprobador_id: admin.id, nivel: 1 }] })
  })
  await api(`/api/ordenes/${orden.id}/enviar-aprobacion`, { method: 'POST' })
  await api(`/api/ordenes/${orden.id}/aprobaciones/1/decidir`, {
    method: 'POST',
    body: JSON.stringify({ estado: 'aprobada' })
  })
  await api(`/api/ordenes/${orden.id}/enviar`, { method: 'POST' })
  const det = (await api(`/api/ordenes/${orden.id}`)).body.data
  if (det.estado !== 'enviada') throw new Error(`orden no enviada: ${det.estado}`)
  return det
}

const checks = []
const expect = (label, cond, extra = '') => {
  console.log(`${cond ? 'OK ' : 'FAIL '}${label}${extra ? ` :: ${extra}` : ''}`)
  checks.push(`${cond ? 'OK ' : 'FAIL'} ${label}${extra ? ` :: ${extra}` : ''}`)
  if (!cond) process.exitCode = 1
}

try {
  // ---- flujo A: parcial + cap + completa + completar ----
  const ocA = await crearOCEnviada(10)
  const linea = ocA.conceptos[0]

  const rc1 = await api('/api/recepciones', {
    method: 'POST',
    body: JSON.stringify({
      orden_compra_id: ocA.id,
      fecha_recepcion: '2026-12-11',
      conceptos: [{ concepto_orden_id: linea.id, cantidad_recibida: 6, cantidad_rechazada: 4 }]
    })
  })
  expect(
    'rc1 201 parcial',
    rc1.status === 201 && rc1.body.data.estado === 'parcial',
    JSON.stringify(rc1.body)
  )
  expect('folio REC', /^REC-\d{4}-\d{4}$/.test(rc1.body.data.folio || ''), rc1.body.data?.folio)

  const cap = await api('/api/recepciones', {
    method: 'POST',
    body: JSON.stringify({
      orden_compra_id: ocA.id,
      fecha_recepcion: '2026-12-11',
      conceptos: [{ concepto_orden_id: linea.id, cantidad_recibida: 5 }]
    })
  })
  expect('cap R1 400', cap.status === 400, cap.body.message)

  const rc2 = await api('/api/recepciones', {
    method: 'POST',
    body: JSON.stringify({
      orden_compra_id: ocA.id,
      fecha_recepcion: '2026-12-11',
      conceptos: [{ concepto_orden_id: linea.id, cantidad_recibida: 4 }]
    })
  })
  expect(
    'rc2 completa (R1 pendiente=4)',
    rc2.status === 201 && rc2.body.data.estado === 'completa',
    JSON.stringify(rc2.body)
  )

  const completarA = await api(`/api/ordenes/${ocA.id}/completar`, { method: 'POST' })
  expect(
    'completar con recepciones completas 200',
    completarA.status === 200,
    completarA.body.message
  )

  // ---- flujo B: guard sin recepcion ----
  const ocB = await crearOCEnviada(5)
  const guard = await api(`/api/ordenes/${ocB.id}/completar`, { method: 'POST' })
  expect(
    'guard completar 400 exacto',
    guard.status === 400 &&
      guard.body.message === 'La orden no tiene todas las cantidades recibidas',
    guard.body.message
  )
  const ocBDet = (await api(`/api/ordenes/${ocB.id}`)).body.data
  expect('orden B sigue enviada', ocBDet.estado === 'enviada', ocBDet.estado)

  console.log(checks.join('\n'))
  console.log(
    `\nFIXTURES empresa=${empresa.id} ocA=${ocA.id} ocB=${ocB.id} receiver=${receiver.usuario} orderUser=${orderUser.usuario}`
  )
} finally {
  await new Promise((resolve) => server.close(resolve))
  if (process.env.SMOKE_KEEP === '1') {
    console.log('KEEP: fixtures conservadas para smoke de UI')
  } else {
    await cleanupFixtures(PREFIXES)
    console.log('purge done')
  }
  await sequelize.close()
}
