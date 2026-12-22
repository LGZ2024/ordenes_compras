import { afterAll, describe, expect, it, jest } from '@jest/globals'
import express from 'express'
import cookieParser from 'cookie-parser'
import sequelize from '../db/db.js'
import { setupAssociations } from '../config/modelAssociations.js'
import { cleanupFixtures } from '../modules/users/tests/helpers/cleanup.js'
import { csrfProtection } from '../shared/middleware/csrf.js'
import { usuariosModuleRouter } from '../modules/users/routes/index.js'
import { solicitudesRouter } from '../modules/compras/routes/solicitudes.routes.js'
import { productosRouter } from '../modules/catalogs/routes/productos.routes.js'
import { SolicitudCompra } from '../models/solicitudes_compras.js'
import { Rol } from '../models/roles.js'
import { Permiso } from '../models/permisos.js'
import { RolPermiso } from '../models/rol_permisos.js'
import { Usuario } from '../models/usuarios.js'
import { Empresa } from '../models/empresas.js'
import { UsuarioEmpresa } from '../models/usuario_empresas.js'
import { CentroCosto } from '../models/centros_costos.js'
import { PresupuestoCentroCosto } from '../models/presupuestos_centro_costo.js'
import { UnidadMedida } from '../models/unidades_medidas.js'
import { Producto } from '../models/productos.js'
import { Proveedor } from '../models/proveedores.js'
import { Temporada } from '../models/temporadas.js'
import { CondicionPago } from '../models/condiciones_pago.js'
import { MetodoPago } from '../models/metodos_pago.js'
import { Moneda } from '../models/monedas.js'
import { ProveedorProducto } from '../models/proveedor_productos.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

const cookiePair = (setCookie, name) => {
  const match = new RegExp(`${name}=([^;]+)`).exec(setCookie || '')
  return match ? match[1] : null
}

describeDb('solicitudes HTTP', () => {
  afterAll(
    () =>
      cleanupFixtures([
        'sol-emp-',
        'sol-admin-',
        'sol-user-',
        'sol-apr-',
        'sol-lim-',
        'sol-for-',
        'sol-none-',
        'Sol E2E ',
        'Sol Emp A ',
        'Sol Emp B ',
        'Centro A ',
        'Centro B ',
        'Sol Prod ',
        'SOLU'
      ]),
    60000
  )

  it('covers CRUD, state machine, folio, approvals and empresa scope', async () => {
    setupAssociations()
    const suffix = Date.now()

    const empresaA = await Empresa.create({ nombre: `Sol Emp A ${suffix}` })
    const empresaB = await Empresa.create({ nombre: `Sol Emp B ${suffix}` })
    const centroA = await CentroCosto.create({
      empresa_id: empresaA.id,
      clave: `CA${suffix % 10000}`,
      nombre: `Centro A ${suffix}`
    })
    const centroB = await CentroCosto.create({
      empresa_id: empresaB.id,
      clave: `CB${suffix % 10000}`,
      nombre: `Centro B ${suffix}`
    })
    // Todo centro aprobado requiere presupuesto del periodo (anual cubre cualquier mes)
    for (const [empresaId, centroId] of [
      [empresaA.id, centroA.id],
      [empresaB.id, centroB.id]
    ]) {
      await PresupuestoCentroCosto.create({
        empresa_id: empresaId,
        centro_costo_id: centroId,
        anio: 2026,
        mes: 0,
        grupo: '',
        monto_asignado: 10000000
      })
    }
    const unidad = await UnidadMedida.create({
      codigo: `SOLU${suffix % 10000000}`,
      nombre: `Unidad Sol ${suffix}`
    })
    const producto = await Producto.create({
      empresa_id: empresaA.id,
      nombre: `Sol Prod ${suffix}`,
      unidad_medida_id: unidad.id,
      clasificacion: 'P'
    })
    const [temporada] = await Temporada.findOrCreate({
      where: { temporada: '2026-2027' },
      defaults: { temporada: '2026-2027', activo: true }
    })

    const GESTIONAR = ['solicitudes:gestionar']
    const APROBAR = ['solicitudes:aprobar']

    const makeUser = async (prefix, permisos, empresaIds = []) => {
      const rol = await Rol.create({ nombre: `${prefix}-rol-${suffix}` })
      for (const nombre of permisos) {
        const [permiso] = await Permiso.findOrCreate({ where: { nombre } })
        await RolPermiso.findOrCreate({ where: { rol_id: rol.id, permiso_id: permiso.id } })
      }
      const usuario = await Usuario.create({
        nombre_completo: prefix,
        usuario: `${prefix}-${suffix}`,
        password: 'Secret123!',
        rol_id: rol.id
      })
      for (const empresa_id of empresaIds) {
        await UsuarioEmpresa.create({ usuario_id: usuario.id, empresa_id })
      }
      return usuario
    }

    const admin = await makeUser('sol-admin', [...GESTIONAR, ...APROBAR], [empresaA.id])
    const solicitante = await makeUser('sol-user', GESTIONAR, [empresaA.id])
    const aprobador = await makeUser('sol-apr', APROBAR, [empresaA.id])
    const limited = await makeUser('sol-lim', [])
    const foreign = await makeUser('sol-for', GESTIONAR, [empresaB.id])
    const none = await makeUser('sol-none', GESTIONAR)

    const app = express()
    app.use(cookieParser())
    app.use(express.json())
    app.use(csrfProtection)
    app.get('/', (_req, res) => res.send('ok'))
    app.use('/api/usuarios', usuariosModuleRouter)
    app.use('/api/solicitudes', solicitudesRouter)
    app.use('/api/productos', productosRouter)
    const server = app.listen(0)
    const base = `http://127.0.0.1:${server.address().port}`

    const login = async (usuario) => {
      const indexRes = await fetch(`${base}/`)
      const csrf = cookiePair(indexRes.headers.get('set-cookie'), 'csrf_token')
      const loginRes = await fetch(`${base}/api/usuarios/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-csrf-token': csrf,
          Cookie: `csrf_token=${csrf}`
        },
        body: JSON.stringify({ user: usuario.usuario, password: 'Secret123!' })
      })
      expect(loginRes.status).toBe(200)
      const token = cookiePair(loginRes.headers.get('set-cookie'), 'access_token')
      return {
        csrf,
        headers: {
          'Content-Type': 'application/json',
          'x-csrf-token': csrf,
          Cookie: `csrf_token=${csrf}; access_token=${token}`
        }
      }
    }

    const conceptos = [
      {
        descripcion: 'Tornillería',
        tipo_concepto: 'producto',
        producto_id: producto.id,
        cantidad: 10,
        unidad_medida_id: unidad.id
      },
      {
        descripcion: 'Pintura',
        tipo_concepto: 'producto',
        producto_id: producto.id,
        cantidad: 2.5,
        unidad_medida_id: unidad.id,
        precio_estimado: 150
      }
    ]

    const buildCreate = (overrides = {}) =>
      JSON.stringify({
        empresa_id: empresaA.id,
        centro_costo_id: centroA.id,
        temporada_id: temporada.id,
        tipo: 'material',
        descripcion: `Sol E2E ${suffix}`,
        justificacion: 'Prueba del plan',
        fecha_solicitud: '2026-12-09',
        conceptos,
        ...overrides
      })

    try {
      const adminS = await login(admin)
      const userS = await login(solicitante)
      const aprS = await login(aprobador)
      const limS = await login(limited)
      const forS = await login(foreign)
      const noneS = await login(none)

      // 1) permission matrix
      expect((await fetch(`${base}/api/solicitudes`, { headers: limS.headers })).status).toBe(403)
      expect((await fetch(`${base}/api/solicitudes`, { headers: userS.headers })).status).toBe(200)
      expect((await fetch(`${base}/api/solicitudes`, { headers: aprS.headers })).status).toBe(200)

      // 2) create happy path: folio, estado, conceptos, historial
      const created = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: userS.headers,
        body: buildCreate()
      })
      expect(created.status).toBe(201)
      const createdBody = (await created.json()).data
      expect(createdBody.folio).toMatch(/^SOL-\d{4}-\d{4}$/)
      expect(createdBody.estado).toBe('pendiente_revision')
      expect(createdBody.conceptos).toHaveLength(2)
      expect(createdBody.historial).toHaveLength(1)
      expect(createdBody.historial[0].estado_nuevo).toBe('pendiente_revision')
      const solId = createdBody.id
      expect(
        (await fetch(`${base}/api/solicitudes/${solId}`, { headers: aprS.headers })).status
      ).toBe(200)
      expect(
        (
          await fetch(`${base}/api/solicitudes/${solId}`, {
            method: 'PATCH',
            headers: aprS.headers,
            body: JSON.stringify({ descripcion: 'No administrar' })
          })
        ).status
      ).toBe(403)

      // 2b) folio distinct
      const created2 = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: userS.headers,
        body: buildCreate({ descripcion: `Sol E2E 2 ${suffix}` })
      })
      expect(created2.status).toBe(201)
      const sol2Body = (await created2.json()).data
      expect(sol2Body.folio).not.toBe(createdBody.folio)

      // 2c) retry de folio:2 colisiones seguidas → reintenta hasta crear
      const dupError = () =>
        Object.assign(new Error('folio dup'), { name: 'SequelizeUniqueConstraintError' })
      const createSpy = jest
        .spyOn(SolicitudCompra, 'create')
        .mockRejectedValueOnce(dupError())
        .mockRejectedValueOnce(dupError())
      const retryRes = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: userS.headers,
        body: buildCreate({ descripcion: `Sol E2E retry ${suffix}` })
      })
      createSpy.mockRestore()
      expect(retryRes.status).toBe(201)

      // 3) composite-FK validations
      const wrongCentro = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: userS.headers,
        body: buildCreate({ centro_costo_id: centroB.id })
      })
      expect(wrongCentro.status).toBe(400)
      const noEmpresa = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: noneS.headers,
        body: buildCreate()
      })
      expect(noEmpresa.status).toBe(403)
      const foreignCentro = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: forS.headers,
        body: buildCreate({ empresa_id: empresaA.id, centro_costo_id: centroA.id })
      })
      expect(foreignCentro.status).toBe(403)

      // 4) empty conceptos -> 400; unlinked concepto -> 400 (schema CHECK requires tipo+ref)
      const noConceptos = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: userS.headers,
        body: buildCreate({ conceptos: [] })
      })
      expect(noConceptos.status).toBe(400)
      const sinTipo = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: userS.headers,
        body: buildCreate({ conceptos: [{ descripcion: 'Libre', cantidad: 1 }] })
      })
      expect(sinTipo.status).toBe(400)

      // 4b) flujo directo vs con cotización + reparto por concepto
      const proveedorSol = await Proveedor.create({
        razon_social: `Sol Proveedor ${suffix}`
      })
      const directaSinProveedor = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: userS.headers,
        body: buildCreate({
          requiere_cotizacion: false,
          conceptos: [
            {
              descripcion: 'Directa',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 1,
              precio_estimado: 10
            }
          ]
        })
      })
      expect(directaSinProveedor.status).toBe(400)
      const directaSinPrecio = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: userS.headers,
        body: buildCreate({
          requiere_cotizacion: false,
          proveedor_id: proveedorSol.id,
          moneda: 'MXN',
          conceptos: [
            {
              descripcion: 'Directa sin precio',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 1
            }
          ]
        })
      })
      expect(directaSinPrecio.status).toBe(400)
      const sinJustificacion = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: userS.headers,
        body: buildCreate({
          descripcion: `Sol E2E sin justificacion ${suffix}`,
          justificacion: undefined,
          conceptos: [
            {
              descripcion: 'Sin justificacion',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 1,
              precio_estimado: 10
            }
          ]
        })
      })
      expect(sinJustificacion.status).toBe(201)
      const [condicionSol] = await CondicionPago.findOrCreate({
        where: { nombre: 'Contado' },
        defaults: { nombre: 'Contado', dias_credito: 0, activo: true }
      })
      const metodoTransferencia = await MetodoPago.findOne({
        where: { nombre: 'Transferencia' }
      })
      const metodoEfectivo = await MetodoPago.findOne({ where: { nombre: 'Efectivo' } })
      const [monedaUsd] = await Moneda.findOrCreate({
        where: { codigo: 'TSL' },
        defaults: {
          codigo: 'TSL',
          nombre: 'Moneda prueba solicitudes',
          tipo_cambio_mxn: 17.1234,
          activo: true
        }
      })
      if (Number(monedaUsd.tipo_cambio_mxn) !== 17.1234) {
        monedaUsd.tipo_cambio_mxn = 17.1234
        await monedaUsd.save()
      }
      const directaConImpuesto = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: userS.headers,
        body: buildCreate({
          descripcion: `Sol E2E directa impuesto ${suffix}`,
          requiere_cotizacion: false,
          proveedor_id: proveedorSol.id,
          metodo_pago_id: metodoTransferencia.id,
          moneda: 'TSL',
          condicion_pago_id: condicionSol.id,
          conceptos: [
            {
              descripcion: 'Directa con IVA',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 2,
              precio_estimado: 100,
              impuestos: [
                {
                  codigo_impuesto: 'IVA16',
                  tipo_impuesto: 'traslado',
                  tipo_factor: 'tasa',
                  tasa_cuota: 16
                }
              ]
            }
          ]
        })
      })
      expect(directaConImpuesto.status).toBe(201)
      const directaImpBody = (await directaConImpuesto.json()).data
      expect(directaImpBody.conceptos[0].impuestosDetalle).toHaveLength(1)
      expect(Number(directaImpBody.conceptos[0].impuestosDetalle[0].importe)).toBe(32)
      expect(directaImpBody.moneda).toBe('TSL')
      expect(Number(directaImpBody.tipo_cambio_mxn)).toBe(17.1234)
      expect(Number(directaImpBody.conceptos[0].tipo_cambio_mxn_estimado)).toBe(17.1234)
      expect(directaImpBody.conceptos[0].moneda_estimacion).toBe('TSL')
      const linkDirecta = await ProveedorProducto.findOne({
        where: { proveedor_id: proveedorSol.id, producto_id: producto.id }
      })
      expect(linkDirecta).toBeTruthy()
      expect(Number(linkDirecta.precio_unitario)).toBe(100)
      expect(linkDirecta.moneda).toBe('TSL')
      // Segunda directa mismo proveedor+producto: el precio de referencia se actualiza al último
      const directa2 = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: userS.headers,
        body: buildCreate({
          descripcion: `Sol E2E directa actualiza precio ${suffix}`,
          requiere_cotizacion: false,
          proveedor_id: proveedorSol.id,
          metodo_pago_id: metodoEfectivo.id,
          moneda: 'MXN',
          condicion_pago_id: condicionSol.id,
          conceptos: [
            {
              descripcion: 'Directa precio nuevo',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 1,
              precio_estimado: 130
            }
          ]
        })
      })
      expect(directa2.status).toBe(201)
      const linksTrasDirecta2 = await ProveedorProducto.findAll({
        where: { proveedor_id: proveedorSol.id, producto_id: producto.id }
      })
      expect(linksTrasDirecta2).toHaveLength(1)
      expect(Number(linksTrasDirecta2[0].precio_unitario)).toBe(130)
      expect(linksTrasDirecta2[0].moneda).toBe('MXN')
      // Flujo directo simplificado: sin método/condición/moneda en la solicitud -> 201
      const directaMinima = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: userS.headers,
        body: buildCreate({
          descripcion: `Sol E2E directa minima ${suffix}`,
          requiere_cotizacion: false,
          proveedor_id: proveedorSol.id,
          conceptos: [
            {
              descripcion: 'Directa minima',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 1,
              precio_estimado: 10
            }
          ]
        })
      })
      expect(directaMinima.status).toBe(201)
      const directaMinimaData = (await directaMinima.json()).data
      expect(directaMinimaData.metodo_pago_id).toBeNull()
      expect(directaMinimaData.condicion_pago_id).toBeNull()
      expect(directaMinimaData.moneda).toBeNull()
      const centroFlujo = await CentroCosto.create({
        empresa_id: empresaA.id,
        clave: `CAF${suffix % 10000}`,
        nombre: `Centro Flujo ${suffix}`
      })
      await PresupuestoCentroCosto.create({
        empresa_id: empresaA.id,
        centro_costo_id: centroFlujo.id,
        anio: 2026,
        mes: 0,
        grupo: '',
        monto_asignado: 10000000
      })
      const conCotizacionSinPrecio = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: userS.headers,
        body: buildCreate({
          descripcion: `Sol E2E sin precio ${suffix}`,
          conceptos: [
            {
              descripcion: 'Sin precio estimado',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 3,
              distribuciones: [
                { centro_costo_id: centroA.id, porcentaje: 60 },
                { centro_costo_id: centroFlujo.id, porcentaje: 40 }
              ]
            },
            {
              descripcion: 'Segundo renglon',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 1,
              precio_estimado: 50,
              distribuciones: [{ centro_costo_id: centroFlujo.id, porcentaje: 100 }]
            }
          ]
        })
      })
      expect(conCotizacionSinPrecio.status).toBe(201)
      const sinPrecioBody = (await conCotizacionSinPrecio.json()).data
      expect(sinPrecioBody.conceptos[0].distribuciones).toHaveLength(2)
      expect(Number(sinPrecioBody.conceptos[0].distribuciones[0].porcentaje)).toBe(60)
      // Con cotización precio 0 es válido (>=0), pero al pasarla a directa sin conceptos debe rechazarse (>0)
      const precioCeroRes = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: userS.headers,
        body: buildCreate({
          descripcion: `Sol E2E precio cero ${suffix}`,
          conceptos: [
            {
              descripcion: 'Precio cero con cotizacion',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 1,
              precio_estimado: 0
            }
          ]
        })
      })
      expect(precioCeroRes.status).toBe(201)
      const precioCeroId = (await precioCeroRes.json()).data.id
      const aDirectaSinPrecio = await fetch(`${base}/api/solicitudes/${precioCeroId}`, {
        method: 'PATCH',
        headers: userS.headers,
        body: JSON.stringify({
          requiere_cotizacion: false,
          proveedor_id: proveedorSol.id,
          metodo_pago_id: metodoTransferencia.id,
          condicion_pago_id: condicionSol.id,
          moneda: 'MXN'
        })
      })
      expect(aDirectaSinPrecio.status).toBe(400)
      const aprobarSinPrecio = await fetch(`${base}/api/solicitudes/${sinPrecioBody.id}/aprobar`, {
        method: 'POST',
        headers: aprS.headers
      })
      expect(aprobarSinPrecio.status).toBe(200)

      // opciones guards: solicitudes:gestionar is a consumer of productos/opciones
      expect(
        (await fetch(`${base}/api/productos/opciones`, { headers: userS.headers })).status
      ).toBe(200)

      // 5) update replaces conceptos; state guards on edit/delete
      const updated = await fetch(`${base}/api/solicitudes/${solId}`, {
        method: 'PATCH',
        headers: userS.headers,
        body: JSON.stringify({
          descripcion: `Sol E2E editada ${suffix}`,
          conceptos: [
            {
              descripcion: 'Solo uno',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 1,
              precio_estimado: 10
            }
          ]
        })
      })
      expect(updated.status).toBe(200)
      expect((await updated.json()).data.conceptos).toHaveLength(1)

      // 6) approve flow
      const approveNoPerm = await fetch(`${base}/api/solicitudes/${solId}/aprobar`, {
        method: 'POST',
        headers: userS.headers
      })
      expect(approveNoPerm.status).toBe(403)

      const approve = await fetch(`${base}/api/solicitudes/${solId}/aprobar`, {
        method: 'POST',
        headers: aprS.headers
      })
      expect(approve.status).toBe(200)
      const approved = (await approve.json()).data
      expect(approved.estado).toBe('aprobada')
      expect(approved.autorizado_por).toBeTruthy()
      expect(approved.aprobaciones).toHaveLength(1)
      expect(approved.aprobaciones[0].nivel).toBe(1)
      expect(approved.aprobaciones[0].estado).toBe('aprobada')
      expect(approved.historial[0].estado_nuevo).toBe('aprobada')

      // state guards after approval
      const editAfter = await fetch(`${base}/api/solicitudes/${solId}`, {
        method: 'PATCH',
        headers: userS.headers,
        body: JSON.stringify({ descripcion: 'nope' })
      })
      expect(editAfter.status).toBe(409)
      const deleteAfter = await fetch(`${base}/api/solicitudes/${solId}`, {
        method: 'DELETE',
        headers: userS.headers
      })
      expect(deleteAfter.status).toBe(409)
      const approveAgain = await fetch(`${base}/api/solicitudes/${solId}/aprobar`, {
        method: 'POST',
        headers: aprS.headers
      })
      expect(approveAgain.status).toBe(409)

      // reject flow: motivo required
      const rejectNoMotivo = await fetch(`${base}/api/solicitudes/${sol2Body.id}/rechazar`, {
        method: 'POST',
        headers: aprS.headers,
        body: JSON.stringify({})
      })
      expect(rejectNoMotivo.status).toBe(400)
      const reject = await fetch(`${base}/api/solicitudes/${sol2Body.id}/rechazar`, {
        method: 'POST',
        headers: aprS.headers,
        body: JSON.stringify({ motivo_rechazo: 'Presupuesto agotado' })
      })
      expect(reject.status).toBe(200)
      const rejected = (await reject.json()).data
      expect(rejected.estado).toBe('rechazada')
      expect(rejected.motivo_rechazo).toBe('Presupuesto agotado')
      expect(rejected.aprobaciones[0].estado).toBe('rechazada')

      // rejected solicitud cannot be deleted (state guard)
      const deleteRejected = await fetch(`${base}/api/solicitudes/${sol2Body.id}`, {
        method: 'DELETE',
        headers: userS.headers
      })
      expect(deleteRejected.status).toBe(409)

      // a fresh pending solicitud deletes fine (soft)
      const sol3 = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: userS.headers,
        body: buildCreate({ descripcion: `Sol E2E 3 ${suffix}` })
      })
      expect(sol3.status).toBe(201)
      const sol3Id = (await sol3.json()).data.id
      const deleteOk = await fetch(`${base}/api/solicitudes/${sol3Id}`, {
        method: 'DELETE',
        headers: userS.headers
      })
      expect(deleteOk.status).toBe(200)
      const gone = await fetch(`${base}/api/solicitudes/${sol3Id}`, { headers: userS.headers })
      expect(gone.status).toBe(404)

      // admin can also use it
      expect((await fetch(`${base}/api/solicitudes`, { headers: adminS.headers })).status).toBe(200)

      // TOCTOU: PATCH/DELETE concurrentes con aprobación re-validan estado con lock (I14)
      const toctouRes = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: userS.headers,
        body: buildCreate({ descripcion: `Sol E2E toctou ${suffix}` })
      })
      expect(toctouRes.status).toBe(201)
      const toctouId = (await toctouRes.json()).data.id
      const lockTx = await sequelize.transaction()
      await SolicitudCompra.findByPk(toctouId, {
        transaction: lockTx,
        lock: lockTx.LOCK.UPDATE
      })
      const toctouPatch = fetch(`${base}/api/solicitudes/${toctouId}`, {
        method: 'PATCH',
        headers: userS.headers,
        body: JSON.stringify({ descripcion: 'post-approval' })
      })
      const toctouDelete = fetch(`${base}/api/solicitudes/${toctouId}`, {
        method: 'DELETE',
        headers: userS.headers
      })
      await new Promise((resolve) => setTimeout(resolve, 300))
      await sequelize.query(
        `UPDATE solicitudes_compra SET estado = 'aprobada' WHERE id = ${toctouId}`,
        { transaction: lockTx }
      )
      await lockTx.commit()
      expect((await toctouPatch).status).toBe(409)
      expect((await toctouDelete).status).toBe(409)

      // T1a: referencias de catálogo cross-empresa/inactivas ->400 y sin escritura
      const productoB = await Producto.create({
        empresa_id: empresaB.id,
        nombre: `Sol Prod B ${suffix}`,
        unidad_medida_id: unidad.id,
        clasificacion: 'P'
      })
      const productoOff = await Producto.create({
        empresa_id: empresaA.id,
        nombre: `Sol Prod Off ${suffix}`,
        unidad_medida_id: unidad.id,
        clasificacion: 'P'
      })
      await productoOff.update({ activo: false })

      const forRef = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: userS.headers,
        body: buildCreate({
          descripcion: `Sol E2E ref-for ${suffix}`,
          conceptos: [
            {
              descripcion: 'Ajeno',
              tipo_concepto: 'producto',
              producto_id: productoB.id,
              cantidad: 1
            }
          ]
        })
      })
      // Catálogo global: producto de otra empresa sí es válido en la solicitud
      expect(forRef.status).toBe(201)
      expect(
        await SolicitudCompra.count({
          where: { descripcion: `Sol E2E ref-for ${suffix}` },
          paranoid: false
        })
      ).toBe(1)

      const offRef = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: userS.headers,
        body: buildCreate({
          descripcion: `Sol E2E ref-off ${suffix}`,
          conceptos: [
            {
              descripcion: 'Inactivo',
              tipo_concepto: 'producto',
              producto_id: productoOff.id,
              cantidad: 1
            }
          ]
        })
      })
      expect(offRef.status).toBe(400)

      const solPatchBase = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: userS.headers,
        body: buildCreate({ descripcion: `Sol E2E patchref ${suffix}` })
      })
      expect(solPatchBase.status).toBe(201)
      const patchRefId = (await solPatchBase.json()).data.id
      const patchForRef = await fetch(`${base}/api/solicitudes/${patchRefId}`, {
        method: 'PATCH',
        headers: userS.headers,
        body: JSON.stringify({
          conceptos: [
            {
              descripcion: 'Ajeno edit',
              tipo_concepto: 'producto',
              producto_id: productoB.id,
              cantidad: 2
            }
          ]
        })
      })
      // Catálogo global: editar con producto de otra empresa también es válido
      expect(patchForRef.status).toBe(200)

      // T1b: update/delete revalidan empresa bajo lock ->403 (stale-company)
      const solStale = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: userS.headers,
        body: buildCreate({ descripcion: `Sol E2E stale ${suffix}` })
      })
      expect(solStale.status).toBe(201)
      const staleId = (await solStale.json()).data.id

      const lockUpd = await sequelize.transaction()
      await SolicitudCompra.findByPk(staleId, {
        transaction: lockUpd,
        lock: lockUpd.LOCK.UPDATE
      })
      const stalePatch = fetch(`${base}/api/solicitudes/${staleId}`, {
        method: 'PATCH',
        headers: userS.headers,
        body: JSON.stringify({ descripcion: 'stale edit' })
      })
      await new Promise((resolve) => setTimeout(resolve, 300))
      await sequelize.query(
        `UPDATE solicitudes_compra SET empresa_id = ${empresaB.id}, centro_costo_id = ${centroB.id}, solicitante_id = ${foreign.id} WHERE id = ${staleId}`,
        { transaction: lockUpd }
      )
      await lockUpd.commit()
      expect((await stalePatch).status).toBe(403)

      const solStaleDel = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: userS.headers,
        body: buildCreate({ descripcion: `Sol E2E stale-del ${suffix}` })
      })
      expect(solStaleDel.status).toBe(201)
      const staleDelId = (await solStaleDel.json()).data.id
      const lockDel = await sequelize.transaction()
      await SolicitudCompra.findByPk(staleDelId, {
        transaction: lockDel,
        lock: lockDel.LOCK.UPDATE
      })
      const staleDelete = fetch(`${base}/api/solicitudes/${staleDelId}`, {
        method: 'DELETE',
        headers: userS.headers
      })
      await new Promise((resolve) => setTimeout(resolve, 300))
      await sequelize.query(
        `UPDATE solicitudes_compra SET empresa_id = ${empresaB.id}, centro_costo_id = ${centroB.id}, solicitante_id = ${foreign.id} WHERE id = ${staleDelId}`,
        { transaction: lockDel }
      )
      await lockDel.commit()
      expect((await staleDelete).status).toBe(403)

      // multi-centro: la lista resume ambos centros y el detalle conserva el
      // reparto tras aprobar (base de presupuestos: reserva por centro)
      const centroA2 = await CentroCosto.create({
        empresa_id: empresaA.id,
        clave: `CA2${suffix % 10000}`,
        nombre: `Centro A2 ${suffix}`
      })
      await PresupuestoCentroCosto.create({
        empresa_id: empresaA.id,
        centro_costo_id: centroA2.id,
        anio: 2026,
        mes: 0,
        grupo: '',
        monto_asignado: 10000000
      })
      const solMultiRes = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: userS.headers,
        body: buildCreate({
          descripcion: `Sol E2E multi ${suffix}`,
          conceptos: [
            {
              descripcion: 'Renglon multi',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 10,
              unidad_medida_id: unidad.id,
              precio_estimado: 10
            }
          ],
          distribuciones: [
            { centro_costo_id: centroA.id, porcentaje: 60 },
            { centro_costo_id: centroA2.id, porcentaje: 40 }
          ]
        })
      })
      expect(solMultiRes.status).toBe(201)
      const solMulti = (await solMultiRes.json()).data
      const listaMulti = await (
        await fetch(
          `${base}/api/solicitudes?search=${encodeURIComponent(`Sol E2E multi ${suffix}`)}`,
          { headers: userS.headers }
        )
      ).json()
      const filaMulti = listaMulti.data.find((s) => s.id === solMulti.id)
      expect(filaMulti.centros_resumen).toContain(centroA.clave)
      expect(filaMulti.centros_resumen).toContain(centroA2.clave)

      const aprobarMulti = await fetch(`${base}/api/solicitudes/${solMulti.id}/aprobar`, {
        method: 'POST',
        headers: aprS.headers
      })
      expect(aprobarMulti.status).toBe(200)
      const detalleMulti = await (
        await fetch(`${base}/api/solicitudes/${solMulti.id}`, { headers: userS.headers })
      ).json()
      expect(detalleMulti.data.estado).toBe('aprobada')
      expect(detalleMulti.data.conceptos[0].distribuciones).toHaveLength(2)
      expect(
        detalleMulti.data.conceptos[0].distribuciones.map((d) => Number(d.porcentaje))
      ).toEqual([60, 40])
    } finally {
      server.close()
    }
  })
})
