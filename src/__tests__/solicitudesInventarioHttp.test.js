import { afterAll, describe, expect, it } from '@jest/globals'
import express from 'express'
import cookieParser from 'cookie-parser'
import { setupAssociations } from '../config/modelAssociations.js'
import { cleanupFixtures } from '../modules/users/tests/helpers/cleanup.js'
import { csrfProtection } from '../shared/middleware/csrf.js'
import { errorHandler } from '../shared/middleware/error500Middleware.js'
import { usuariosModuleRouter } from '../modules/users/routes/index.js'
import { inventarioRouter } from '../modules/inventario/routes/inventario.routes.js'
import { solicitudesInventarioRouter } from '../modules/inventario/routes/solicitudes-inventario.routes.js'
import { Rol } from '../models/roles.js'
import { Permiso } from '../models/permisos.js'
import { RolPermiso } from '../models/rol_permisos.js'
import { Usuario } from '../models/usuarios.js'
import { Empresa } from '../models/empresas.js'
import { UsuarioEmpresa } from '../models/usuario_empresas.js'
import { CentroCosto } from '../models/centros_costos.js'
import { PresupuestoCentroCosto } from '../models/presupuestos_centro_costo.js'
import { Producto } from '../models/productos.js'
import { UnidadMedida } from '../models/unidades_medidas.js'
import { Almacen } from '../models/almacenes.js'
import { MovimientoInventario } from '../models/movimientos_inventario.js'
import { InventarioExistencia } from '../models/inventario_existencias.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

const cookiePair = (setCookie, name) => {
  const match = new RegExp(`${name}=([^;]+)`).exec(setCookie || '')
  return match ? match[1] : null
}

describeDb('solicitudes internas de inventario HTTP', () => {
  afterAll(
    () =>
      cleanupFixtures([
        'invsol-',
        'InvSol Emp ',
        'InvSol Centro ',
        'InvSol Prod ',
        'InvSol Alm ',
        'Unidad InvSol ',
        'INVSU'
      ]),
    60000
  )

  it('consumo: crear, validar, folio, aprobar y despachar', async () => {
    setupAssociations()
    const suffix = Date.now()

    const empresa = await Empresa.create({ nombre: `InvSol Emp ${suffix}` })
    const empresaB = await Empresa.create({ nombre: `InvSol Emp B ${suffix}` })
    const centro = await CentroCosto.create({
      empresa_id: empresa.id,
      clave: `ISC${suffix % 10000}`,
      nombre: `InvSol Centro ${suffix}`
    })
    await PresupuestoCentroCosto.create({
      empresa_id: empresa.id,
      centro_costo_id: centro.id,
      anio: 2026,
      mes: 0,
      grupo: '',
      monto_asignado: 10000000
    })
    const centroB = await CentroCosto.create({
      empresa_id: empresaB.id,
      clave: `ISCB${suffix % 10000}`,
      nombre: `InvSol Centro B ${suffix}`
    })
    await PresupuestoCentroCosto.create({
      empresa_id: empresaB.id,
      centro_costo_id: centroB.id,
      anio: 2026,
      mes: 0,
      grupo: '',
      monto_asignado: 10000000
    })
    const unidad = await UnidadMedida.create({
      codigo: `INVSU${suffix % 10000000}`,
      nombre: `Unidad InvSol ${suffix}`
    })
    const producto = await Producto.create({
      empresa_id: empresa.id,
      nombre: `InvSol Prod ${suffix}`,
      clasificacion: 'P',
      unidad_medida_id: unidad.id,
      controla_inventario: true
    })
    const producto2 = await Producto.create({
      empresa_id: empresa.id,
      nombre: `InvSol Prod2 ${suffix}`,
      clasificacion: 'P',
      unidad_medida_id: unidad.id,
      controla_inventario: true
    })
    const productoLibre = await Producto.create({
      empresa_id: empresa.id,
      nombre: `InvSol Prod libre ${suffix}`,
      clasificacion: 'P',
      unidad_medida_id: unidad.id,
      controla_inventario: false
    })
    const productoB = await Producto.create({
      empresa_id: empresaB.id,
      nombre: `InvSol Prod B ${suffix}`,
      clasificacion: 'P',
      unidad_medida_id: unidad.id,
      controla_inventario: true
    })
    const almacenOrigen = await Almacen.create({
      empresa_id: empresa.id,
      codigo: `ISAO${suffix % 100000}`,
      nombre: `InvSol Alm origen ${suffix}`
    })
    const almacenDestino = await Almacen.create({
      empresa_id: empresa.id,
      codigo: `ISAD${suffix % 100000}`,
      nombre: `InvSol Alm destino ${suffix}`
    })
    const almacenB = await Almacen.create({
      empresa_id: empresaB.id,
      codigo: `ISAB${suffix % 100000}`,
      nombre: `InvSol Alm B ${suffix}`
    })

    const makeUser = async (nombre, permisos, empresaIds) => {
      const rol = await Rol.create({ nombre: `${nombre}-rol-${suffix}` })
      for (const p of permisos) {
        const [permiso] = await Permiso.findOrCreate({ where: { nombre: p } })
        await RolPermiso.findOrCreate({ where: { rol_id: rol.id, permiso_id: permiso.id } })
      }
      const usuario = await Usuario.create({
        nombre_completo: nombre,
        usuario: `${nombre}-${suffix}`,
        password: 'Secret123!',
        rol_id: rol.id
      })
      for (const empresa_id of empresaIds) {
        await UsuarioEmpresa.create({ usuario_id: usuario.id, empresa_id })
      }
      return usuario
    }

    const solicitante = await makeUser('invsol-sol', ['inventario:solicitar'], [empresa.id])
    const gestor = await makeUser('invsol-ges', ['inventario:gestionar'], [empresa.id, empresaB.id])
    const limited = await makeUser('invsol-lim', [], [empresa.id])
    const foraneo = await makeUser('invsol-for', ['inventario:solicitar'], [empresaB.id])

    const app = express()
    app.use(cookieParser())
    app.use(express.json())
    app.use(csrfProtection)
    app.get('/', (_req, res) => res.send('ok'))
    app.use('/api/usuarios', usuariosModuleRouter)
    app.use('/api/inventario', inventarioRouter)
    app.use('/api/inventario/solicitudes', solicitudesInventarioRouter)
    app.use(errorHandler)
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
        Cookie: `csrf_token=${csrf}; access_token=${token}`,
        'x-csrf-token': csrf,
        'Content-Type': 'application/json'
      }
    }

    const existencia = async (almacenId, productoId) => {
      const fila = await InventarioExistencia.findOne({
        where: { almacen_id: almacenId, producto_id: productoId }
      })
      return fila ? Number(fila.cantidad_existente) : 0
    }
    const darStock = async (headers, almacenId, productoId, cantidad) => {
      const res = await fetch(`${base}/api/inventario/ajustes`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          almacen_id: almacenId,
          producto_id: productoId,
          tipo: 'ajuste_positivo',
          cantidad
        })
      })
      expect(res.status).toBe(201)
    }

    try {
      const solS = await login(solicitante)
      const gesS = await login(gestor)
      const limS = await login(limited)
      const forS = await login(foraneo)

      const post = (path, headers, body) =>
        fetch(`${base}${path}`, { method: 'POST', headers, body: JSON.stringify(body ?? {}) })

      const bodyConsumo = (overrides = {}) => ({
        empresa_id: empresa.id,
        tipo: 'consumo_interno',
        almacen_origen_id: almacenOrigen.id,
        centro_costo_id: centro.id,
        detalles: [{ producto_id: producto.id, cantidad_solicitada: 10 }],
        ...overrides
      })

      // permisos base
      expect((await post('/api/inventario/solicitudes', limS, bodyConsumo())).status).toBe(403)
      expect((await post('/api/inventario/solicitudes', gesS, bodyConsumo())).status).toBe(403)
      expect((await post('/api/inventario/solicitudes', forS, bodyConsumo())).status).toBe(403)
      expect((await fetch(`${base}/api/inventario/solicitudes`, { headers: limS })).status).toBe(
        403
      )
      expect((await fetch(`${base}/api/inventario/solicitudes`, { headers: solS })).status).toBe(
        200
      )

      // validaciones de creación
      const sinCentro = await post(
        '/api/inventario/solicitudes',
        solS,
        bodyConsumo({ centro_costo_id: null })
      )
      expect(sinCentro.status).toBe(400)
      const consumoConDestino = await post(
        '/api/inventario/solicitudes',
        solS,
        bodyConsumo({ almacen_destino_id: almacenDestino.id })
      )
      expect(consumoConDestino.status).toBe(400)
      const centroAjena = await post(
        '/api/inventario/solicitudes',
        solS,
        bodyConsumo({ centro_costo_id: centroB.id })
      )
      expect(centroAjena.status).toBe(400)
      const prodLibre = await post(
        '/api/inventario/solicitudes',
        solS,
        bodyConsumo({ detalles: [{ producto_id: productoLibre.id, cantidad_solicitada: 1 }] })
      )
      expect(prodLibre.status).toBe(400)
      // Catálogo global: producto de otra empresa sí es válido (el almacén/centro sí son de la empresa)
      const prodAjena = await post(
        '/api/inventario/solicitudes',
        solS,
        bodyConsumo({ detalles: [{ producto_id: productoB.id, cantidad_solicitada: 1 }] })
      )
      expect(prodAjena.status).toBe(201)
      const duplicado = await post(
        '/api/inventario/solicitudes',
        solS,
        bodyConsumo({
          detalles: [
            { producto_id: producto.id, cantidad_solicitada: 1 },
            { producto_id: producto.id, cantidad_solicitada: 2 }
          ]
        })
      )
      expect(duplicado.status).toBe(400)
      const almacenAjena = await post(
        '/api/inventario/solicitudes',
        solS,
        bodyConsumo({ almacen_origen_id: almacenB.id })
      )
      expect(almacenAjena.status).toBe(400)

      // crear consumo válido + folio correlativo por empresa
      const creada = await post('/api/inventario/solicitudes', solS, bodyConsumo())
      expect(creada.status).toBe(201)
      const sol1 = (await creada.json()).data
      expect(sol1.estado).toBe('pendiente_aprobacion')
      expect(sol1.folio).toMatch(/^INV-\d{4}-\d{4}$/)
      const creada2 = await post('/api/inventario/solicitudes', solS, bodyConsumo())
      const sol2 = (await creada2.json()).data
      const n1 = Number(sol1.folio.split('-')[2])
      const n2 = Number(sol2.folio.split('-')[2])
      expect(n2).toBe(n1 + 1)

      // aprobar: solicitante no (403), gestor sí; reaprobación 409
      expect((await post(`/api/inventario/solicitudes/${sol1.id}/aprobar`, solS)).status).toBe(403)
      await darStock(gesS, almacenOrigen.id, producto.id, 10)
      const aprobada = await post(`/api/inventario/solicitudes/${sol1.id}/aprobar`, gesS)
      expect(aprobada.status).toBe(200)
      expect((await aprobada.json()).data.estado).toBe('aprobada')
      expect((await post(`/api/inventario/solicitudes/${sol1.id}/aprobar`, gesS)).status).toBe(409)

      // despachar total: descuenta, movimiento surtido con centro, completada
      const detalle1 = sol1.detalles[0]
      const despachada = await post(`/api/inventario/solicitudes/${sol1.id}/despachar`, gesS, {
        detalles: [{ detalle_id: detalle1.id, cantidad: 10 }]
      })
      expect(despachada.status).toBe(200)
      expect((await despachada.json()).data.estado).toBe('completada')
      expect(await existencia(almacenOrigen.id, producto.id)).toBe(0)
      const movSurtido = await MovimientoInventario.findOne({
        where: { solicitud_inventario_detalle_id: detalle1.id, etapa_solicitud: 'surtido' }
      })
      expect(movSurtido.tipo).toBe('salida')
      expect(movSurtido.centro_costo_id).toBe(centro.id)
      expect(Number(movSurtido.cantidad)).toBe(10)
      // doble despacho -> 409
      expect(
        (
          await post(`/api/inventario/solicitudes/${sol1.id}/despachar`, gesS, {
            detalles: [{ detalle_id: detalle1.id, cantidad: 1 }]
          })
        ).status
      ).toBe(409)

      // rechazo: sin motivo 400; con motivo 200 y ya no aprobable
      const sol3Res = await post(
        '/api/inventario/solicitudes',
        solS,
        bodyConsumo({ detalles: [{ producto_id: producto2.id, cantidad_solicitada: 3 }] })
      )
      const sol3 = (await sol3Res.json()).data
      expect((await post(`/api/inventario/solicitudes/${sol3.id}/rechazar`, gesS, {})).status).toBe(
        400
      )
      const rechazada = await post(`/api/inventario/solicitudes/${sol3.id}/rechazar`, gesS, {
        motivo_rechazo: 'sin presupuesto'
      })
      expect(rechazada.status).toBe(200)
      expect((await rechazada.json()).data.estado).toBe('rechazada')
      expect((await post(`/api/inventario/solicitudes/${sol3.id}/aprobar`, gesS)).status).toBe(409)

      // cancelar pendiente sin motivo 400; con motivo 200
      const sol4Res = await post(
        '/api/inventario/solicitudes',
        solS,
        bodyConsumo({ detalles: [{ producto_id: producto2.id, cantidad_solicitada: 3 }] })
      )
      const sol4 = (await sol4Res.json()).data
      expect((await post(`/api/inventario/solicitudes/${sol4.id}/cancelar`, gesS, {})).status).toBe(
        400
      )
      const cancelada = await post(`/api/inventario/solicitudes/${sol4.id}/cancelar`, gesS, {
        motivo_cancelacion: 'error de captura'
      })
      expect(cancelada.status).toBe(200)
      expect((await cancelada.json()).data.estado).toBe('cancelada')

      // consumo 2 detalles: sin saldo en 2º -> despacho atómico 409, nada se mueve
      const sol5Res = await post(
        '/api/inventario/solicitudes',
        solS,
        bodyConsumo({
          detalles: [
            { producto_id: producto.id, cantidad_solicitada: 5 },
            { producto_id: producto2.id, cantidad_solicitada: 5 }
          ]
        })
      )
      expect(sol5Res.status).toBe(201)
      const sol5 = (await sol5Res.json()).data
      await post(`/api/inventario/solicitudes/${sol5.id}/aprobar`, gesS)
      await darStock(gesS, almacenOrigen.id, producto.id, 5)
      const detalle5a = sol5.detalles.find((d) => d.producto_id === producto.id)
      const detalle5b = sol5.detalles.find((d) => d.producto_id === producto2.id)
      const despFalla = await post(`/api/inventario/solicitudes/${sol5.id}/despachar`, gesS, {
        detalles: [
          { detalle_id: detalle5a.id, cantidad: 5 },
          { detalle_id: detalle5b.id, cantidad: 5 }
        ]
      })
      expect(despFalla.status).toBe(409)
      expect(await existencia(almacenOrigen.id, producto.id)).toBe(5)
      expect(
        await MovimientoInventario.count({
          where: { solicitud_inventario_detalle_id: [detalle5a.id, detalle5b.id] }
        })
      ).toBe(0)
      // despacho parcial explicito (2º en 0) -> completada_parcial
      const despParcial = await post(`/api/inventario/solicitudes/${sol5.id}/despachar`, gesS, {
        detalles: [
          { detalle_id: detalle5a.id, cantidad: 5 },
          { detalle_id: detalle5b.id, cantidad: 0 }
        ]
      })
      expect(despParcial.status).toBe(200)
      expect((await despParcial.json()).data.estado).toBe('completada_parcial')
      expect(await existencia(almacenOrigen.id, producto.id)).toBe(0)

      // traspaso: validaciones + flujo completo parcial
      const bodyTraspaso = (overrides = {}) => ({
        empresa_id: empresa.id,
        tipo: 'traspaso',
        almacen_origen_id: almacenOrigen.id,
        almacen_destino_id: almacenDestino.id,
        detalles: [{ producto_id: producto.id, cantidad_solicitada: 10 }],
        ...overrides
      })
      expect(
        (
          await post(
            '/api/inventario/solicitudes',
            solS,
            bodyTraspaso({ almacen_destino_id: almacenOrigen.id })
          )
        ).status
      ).toBe(400)
      expect(
        (
          await post(
            '/api/inventario/solicitudes',
            solS,
            bodyTraspaso({ centro_costo_id: centro.id })
          )
        ).status
      ).toBe(400)
      const trasRes = await post('/api/inventario/solicitudes', solS, bodyTraspaso())
      expect(trasRes.status).toBe(201)
      const solT = (await trasRes.json()).data
      const detalleT = solT.detalles[0]
      await post(`/api/inventario/solicitudes/${solT.id}/aprobar`, gesS)
      await darStock(gesS, almacenOrigen.id, producto.id, 10)
      const despT = await post(`/api/inventario/solicitudes/${solT.id}/despachar`, gesS, {
        detalles: [{ detalle_id: detalleT.id, cantidad: 7 }]
      })
      expect(despT.status).toBe(200)
      expect((await despT.json()).data.estado).toBe('en_transito')
      expect(await existencia(almacenOrigen.id, producto.id)).toBe(3)
      expect(await existencia(almacenDestino.id, producto.id)).toBe(0)
      // recibir mas de lo surtido -> 400
      expect(
        (
          await post(`/api/inventario/solicitudes/${solT.id}/recibir`, gesS, {
            detalles: [{ detalle_id: detalleT.id, cantidad: 8 }]
          })
        ).status
      ).toBe(400)
      const recT = await post(`/api/inventario/solicitudes/${solT.id}/recibir`, gesS, {
        detalles: [{ detalle_id: detalleT.id, cantidad: 5 }]
      })
      expect(recT.status).toBe(200)
      expect((await recT.json()).data.estado).toBe('completada_parcial')
      expect(await existencia(almacenDestino.id, producto.id)).toBe(5)
      expect(await existencia(almacenOrigen.id, producto.id)).toBe(3)
      const movEntrada = await MovimientoInventario.findOne({
        where: {
          solicitud_inventario_detalle_id: detalleT.id,
          etapa_solicitud: 'recepcion_traspaso'
        }
      })
      expect(movEntrada.tipo).toBe('entrada')
      expect(movEntrada.almacen_id).toBe(almacenDestino.id)
      // doble recepción -> 409
      expect(
        (
          await post(`/api/inventario/solicitudes/${solT.id}/recibir`, gesS, {
            detalles: [{ detalle_id: detalleT.id, cantidad: 1 }]
          })
        ).status
      ).toBe(409)

      // Ajuste por conteo: existencia origen era 3; conteo 8 -> suma delta 5
      const ajusteRes = await post('/api/inventario/solicitudes', solS, {
        empresa_id: empresa.id,
        tipo: 'ajuste',
        almacen_origen_id: almacenOrigen.id,
        detalles: [{ producto_id: producto.id, cantidad_solicitada: 8 }]
      })
      expect(ajusteRes.status).toBe(201)
      const solAjuste = (await ajusteRes.json()).data
      expect((await post(`/api/inventario/solicitudes/${solAjuste.id}/aprobar`, gesS)).status).toBe(
        200
      )
      const despAjuste = await post(`/api/inventario/solicitudes/${solAjuste.id}/despachar`, gesS, {
        detalles: [{ detalle_id: solAjuste.detalles[0].id, cantidad: 8 }]
      })
      expect(despAjuste.status).toBe(200)
      expect(await existencia(almacenOrigen.id, producto.id)).toBe(8)
      const movAjuste = await MovimientoInventario.findOne({
        where: {
          solicitud_inventario_detalle_id: solAjuste.detalles[0].id,
          tipo: 'ajuste_positivo'
        }
      })
      expect(movAjuste).toBeTruthy()
      expect(Number(movAjuste.cantidad)).toBe(5)

      // Merma: descuenta sin centro de costo, movimiento tipo merma
      const mermaRes = await post('/api/inventario/solicitudes', solS, {
        empresa_id: empresa.id,
        tipo: 'merma',
        almacen_origen_id: almacenOrigen.id,
        detalles: [{ producto_id: producto.id, cantidad_solicitada: 2 }]
      })
      expect(mermaRes.status).toBe(201)
      const solMerma = (await mermaRes.json()).data
      expect((await post(`/api/inventario/solicitudes/${solMerma.id}/aprobar`, gesS)).status).toBe(
        200
      )
      const despMerma = await post(`/api/inventario/solicitudes/${solMerma.id}/despachar`, gesS, {
        detalles: [{ detalle_id: solMerma.detalles[0].id, cantidad: 2 }]
      })
      expect(despMerma.status).toBe(200)
      expect(await existencia(almacenOrigen.id, producto.id)).toBe(6)
      const movMerma = await MovimientoInventario.findOne({
        where: { solicitud_inventario_detalle_id: solMerma.detalles[0].id, tipo: 'merma' }
      })
      expect(movMerma).toBeTruthy()

      // Despacho parcial: detalle omitido = 0 (no surte lo no indicado)
      const parcialRes = await post('/api/inventario/solicitudes', solS, {
        empresa_id: empresa.id,
        tipo: 'merma',
        almacen_origen_id: almacenOrigen.id,
        detalles: [
          { producto_id: producto.id, cantidad_solicitada: 1 },
          { producto_id: producto2.id, cantidad_solicitada: 1 }
        ]
      })
      expect(parcialRes.status).toBe(201)
      const solParcial = (await parcialRes.json()).data
      expect(
        (await post(`/api/inventario/solicitudes/${solParcial.id}/aprobar`, gesS)).status
      ).toBe(200)
      const despParcialInv = await post(
        `/api/inventario/solicitudes/${solParcial.id}/despachar`,
        gesS,
        {
          detalles: [{ detalle_id: solParcial.detalles[0].id, cantidad: 1 }]
        }
      )
      expect(despParcialInv.status).toBe(200)
      expect((await despParcialInv.json()).data.estado).toBe('completada_parcial')
      expect(await existencia(almacenOrigen.id, producto.id)).toBe(5)
      expect(await existencia(almacenOrigen.id, producto2.id)).toBe(0)

      // Traspaso entre empresas: destino de empresa B desde origen de empresa A
      const crossRes = await post('/api/inventario/solicitudes', solS, {
        empresa_id: empresa.id,
        tipo: 'traspaso',
        almacen_origen_id: almacenOrigen.id,
        almacen_destino_id: almacenB.id,
        detalles: [{ producto_id: producto.id, cantidad_solicitada: 1 }]
      })
      expect(crossRes.status).toBe(201)
      const solCross = (await crossRes.json()).data
      expect((await post(`/api/inventario/solicitudes/${solCross.id}/aprobar`, gesS)).status).toBe(
        200
      )
      const despCross = await post(`/api/inventario/solicitudes/${solCross.id}/despachar`, gesS, {
        detalles: [{ detalle_id: solCross.detalles[0].id, cantidad: 1 }]
      })
      expect(despCross.status).toBe(200)
      expect((await despCross.json()).data.estado).toBe('en_transito')
      const recCross = await post(`/api/inventario/solicitudes/${solCross.id}/recibir`, gesS, {
        detalles: [{ detalle_id: solCross.detalles[0].id, cantidad: 1 }]
      })
      expect(recCross.status).toBe(200)
      expect(await existencia(almacenB.id, producto.id)).toBe(1)
    } finally {
      server.close()
    }
  })
})
