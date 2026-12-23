import { afterAll, describe, expect, it } from '@jest/globals'
import express from 'express'
import cookieParser from 'cookie-parser'
import { setupAssociations } from '../config/modelAssociations.js'
import { cleanupFixtures } from '../modules/users/tests/helpers/cleanup.js'
import { csrfProtection } from '../shared/middleware/csrf.js'
import { errorHandler } from '../shared/middleware/error500Middleware.js'
import { usuariosModuleRouter } from '../modules/users/routes/index.js'
import { solicitudesRouter } from '../modules/compras/routes/solicitudes.routes.js'
import { cotizacionesRouter } from '../modules/compras/routes/cotizaciones.routes.js'
import { presupuestosRouter } from '../modules/compras/routes/presupuestos.routes.js'
import { ordenesRouter } from '../modules/compras/routes/ordenes.routes.js'
import { recepcionesRouter } from '../modules/compras/routes/recepciones.routes.js'
import { inventarioRouter } from '../modules/inventario/routes/inventario.routes.js'
import { centrosRouter } from '../modules/catalogs/routes/centros.routes.js'
import { Rol } from '../models/roles.js'
import { MetodoPago } from '../models/metodos_pago.js'
import { Permiso } from '../models/permisos.js'
import { RolPermiso } from '../models/rol_permisos.js'
import { Usuario } from '../models/usuarios.js'
import { Empresa } from '../models/empresas.js'
import { UsuarioEmpresa } from '../models/usuario_empresas.js'
import { CentroCosto } from '../models/centros_costos.js'
import { PresupuestoCentroCosto } from '../models/presupuestos_centro_costo.js'
import { Proveedor } from '../models/proveedores.js'
import { Producto } from '../models/productos.js'
import { Temporada } from '../models/temporadas.js'
import { Servicio } from '../models/servicios.js'
import { UnidadMedida } from '../models/unidades_medidas.js'
import { CondicionPago } from '../models/condiciones_pago.js'
import { Almacen } from '../models/almacenes.js'
import { MovimientoInventario } from '../models/movimientos_inventario.js'
import { InventarioExistencia } from '../models/inventario_existencias.js'

const metodoPagoId = async () =>
  (await MetodoPago.findOne({ where: { activo: true }, order: [['id', 'ASC']] }))?.id
const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

const cookiePair = (setCookie, name) => {
  const match = new RegExp(`${name}=([^;]+)`).exec(setCookie || '')
  return match ? match[1] : null
}

describeDb('inventario entradas desde recepcion', () => {
  afterAll(
    () =>
      cleanupFixtures([
        'inv-admin-',
        'inv-lim-',
        'inv-only-',
        'Inv E2E ',
        'Inv Emp ',
        'Inv Centro ',
        'Inv Prod ',
        'Inv Serv ',
        'Inv Prov ',
        'Inv Alm ',
        'INVU',
        'INVA',
        'INVS'
      ]),
    60000
  )

  it('entrada automatica, almacen requerido, suma parciales y bloqueos', async () => {
    setupAssociations()
    const suffix = Date.now()

    const empresa = await Empresa.create({ nombre: `Inv Emp ${suffix}` })
    const centro = await CentroCosto.create({
      empresa_id: empresa.id,
      clave: `IC${suffix % 10000}`,
      nombre: `Inv Centro ${suffix}`
    })
    await PresupuestoCentroCosto.create({
      empresa_id: empresa.id,
      centro_costo_id: centro.id,
      anio: 2026,
      mes: 0,
      grupo: '',
      monto_asignado: 10000000
    })
    const unidad = await UnidadMedida.create({
      codigo: `INVU${suffix % 10000000}`,
      nombre: `Unidad Inv ${suffix}`
    })
    const productoControl = await Producto.create({
      empresa_id: empresa.id,
      nombre: `Inv Prod control ${suffix}`,
      clasificacion: 'P',
      unidad_medida_id: unidad.id,
      controla_inventario: true
    })
    const productoNoControl = await Producto.create({
      empresa_id: empresa.id,
      nombre: `Inv Prod libre ${suffix}`,
      clasificacion: 'P',
      unidad_medida_id: unidad.id,
      controla_inventario: false
    })
    const servicio = await Servicio.create({
      empresa_id: empresa.id,
      codigo: `INVS${suffix % 10000000}`,
      nombre: `Inv Serv ${suffix}`,
      unidad_medida_id: unidad.id
    })
    const almacen = await Almacen.create({
      empresa_id: empresa.id,
      codigo: `INVA${suffix % 100000}`,
      nombre: `Inv Alm ${suffix}`
    })
    const empresaB = await Empresa.create({ nombre: `Inv Emp B ${suffix}` })
    const almacenB = await Almacen.create({
      empresa_id: empresaB.id,
      codigo: `INVB${suffix % 100000}`,
      nombre: `Inv Alm B ${suffix}`
    })
    const centroB = await CentroCosto.create({
      empresa_id: empresaB.id,
      clave: `ICB${suffix % 10000}`,
      nombre: `Inv Centro B ${suffix}`
    })
    await PresupuestoCentroCosto.create({
      empresa_id: empresaB.id,
      centro_costo_id: centroB.id,
      anio: 2026,
      mes: 0,
      grupo: '',
      monto_asignado: 10000000
    })
    const proveedor = await Proveedor.create({ razon_social: `Inv Prov ${suffix}` })
    const [cond] = await CondicionPago.findOrCreate({ where: { nombre: 'Inv Cond Terminos' } })

    const PERMS = [
      'recepciones:gestionar',
      'ordenes:gestionar',
      'ordenes:aprobar',
      'solicitudes:gestionar',
      'solicitudes:aprobar',
      'cotizaciones:gestionar',
      'cotizaciones:seleccionar',
      'inventario:gestionar'
    ]
    const rol = await Rol.create({ nombre: `inv-admin-rol-${suffix}` })
    for (const nombre of PERMS) {
      const [permiso] = await Permiso.findOrCreate({ where: { nombre } })
      await RolPermiso.findOrCreate({ where: { rol_id: rol.id, permiso_id: permiso.id } })
    }
    const admin = await Usuario.create({
      nombre_completo: 'inv-admin',
      usuario: `inv-admin-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })
    await UsuarioEmpresa.create({ usuario_id: admin.id, empresa_id: empresa.id })
    const rolLim = await Rol.create({ nombre: `inv-lim-rol-${suffix}` })
    const limited = await Usuario.create({
      nombre_completo: 'inv-lim',
      usuario: `inv-lim-${suffix}`,
      password: 'Secret123!',
      rol_id: rolLim.id
    })
    await UsuarioEmpresa.create({ usuario_id: limited.id, empresa_id: empresa.id })
    const rolInv = await Rol.create({ nombre: `inv-only-rol-${suffix}` })
    const [permInv] = await Permiso.findOrCreate({ where: { nombre: 'inventario:gestionar' } })
    await RolPermiso.findOrCreate({ where: { rol_id: rolInv.id, permiso_id: permInv.id } })
    const invOnly = await Usuario.create({
      nombre_completo: 'inv-only',
      usuario: `inv-only-${suffix}`,
      password: 'Secret123!',
      rol_id: rolInv.id
    })
    await UsuarioEmpresa.create({ usuario_id: invOnly.id, empresa_id: empresa.id })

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
    app.use('/api/inventario', inventarioRouter)
    app.use('/api/centros-costos', centrosRouter)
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

    const crearOCEnviada = async (S, ref, cantidad = 10) => {
      const esServicio = ref.tipo === 'servicio'
      const n = `${suffix}-${Math.floor(Math.random() * 100000)}`
      const solRes = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          empresa_id: empresa.id,
          centro_costo_id: centro.id,
          tipo: esServicio ? 'servicio' : 'material',
          temporada_id: (
            await Temporada.findOrCreate({
              where: { temporada: '2026-2027' },
              defaults: { temporada: '2026-2027', activo: true }
            })
          )[0].id,
          descripcion: `Inv E2E sol ${n} ${suffix}`,
          justificacion: 'inventario test',
          fecha_solicitud: '2026-12-10',
          conceptos: [
            {
              descripcion: `Renglon ${n}`,
              tipo_concepto: ref.tipo,
              ...(esServicio ? { servicio_id: ref.id } : { producto_id: ref.id }),
              cantidad,
              precio_estimado: 5.5
            }
          ]
        })
      })
      expect(solRes.status).toBe(201)
      const sol = (await solRes.json()).data
      expect(
        (await fetch(`${base}/api/solicitudes/${sol.id}/aprobar`, { method: 'POST', headers: S }))
          .status
      ).toBe(200)

      const cotRes = await fetch(`${base}/api/cotizaciones`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          solicitud_id: sol.id,
          proveedor_id: proveedor.id,
          fecha_cotizacion: '2026-12-10',
          fecha_vigencia: '2026-12-31',
          dias_entrega: 5,
          condicion_pago_id: cond.id,
          conceptos: [
            {
              concepto_solicitud_id: sol.conceptos[0].id,
              descripcion: `Cot ${n}`,
              tipo_concepto: ref.tipo,
              ...(esServicio ? { servicio_id: ref.id } : { producto_id: ref.id }),
              cantidad,
              precio_unitario: 5.5,
              impuestos: []
            }
          ]
        })
      })
      expect(cotRes.status).toBe(201)
      const cot = (await cotRes.json()).data
      expect(
        (await fetch(`${base}/api/cotizaciones/${cot.id}/recibir`, { method: 'POST', headers: S }))
          .status
      ).toBe(200)
      expect(
        (
          await fetch(`${base}/api/cotizaciones/${cot.id}/seleccionar`, {
            method: 'POST',
            headers: S
          })
        ).status
      ).toBe(200)

      const createRes = await fetch(`${base}/api/ordenes`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          metodo_pago_id: await metodoPagoId(),
          cotizacion_id: cot.id,
          fecha_orden: '2026-12-12',
          conceptos: [{ concepto_cotizacion_id: cot.conceptos[0].id, cantidad }]
        })
      })
      expect(createRes.status).toBe(201)
      const orden = (await createRes.json()).data
      expect(
        (
          await fetch(`${base}/api/ordenes/${orden.id}/aprobaciones/1/decidir`, {
            method: 'POST',
            headers: S,
            body: JSON.stringify({ estado: 'aprobada' })
          })
        ).status
      ).toBe(200)
      expect(
        (await fetch(`${base}/api/ordenes/${orden.id}/enviar`, { method: 'POST', headers: S }))
          .status
      ).toBe(200)
      const det = (await (await fetch(`${base}/api/ordenes/${orden.id}`, { headers: S })).json())
        .data
      expect(det.estado).toBe('enviada')
      return det
    }

    const postRecepcion = async (S, ordenId, lineaId, cantidad, almacenId) =>
      fetch(`${base}/api/recepciones`, {
        method: 'POST',
        headers: S,
        body: JSON.stringify({
          orden_compra_id: ordenId,
          fecha_recepcion: '2026-12-12',
          ...(almacenId ? { almacen_id: almacenId } : {}),
          conceptos: [{ concepto_orden_id: lineaId, cantidad_recibida: cantidad }]
        })
      })

    try {
      const S = await login(admin)
      const limS = await login(limited)
      const invS = await login(invOnly)

      // (b) producto con control sin almacen -> 400
      const orden1 = await crearOCEnviada(S, { tipo: 'producto', id: productoControl.id }, 10)
      const linea1 = orden1.conceptos[0]
      const sinAlmacen = await postRecepcion(S, orden1.id, linea1.id, 4, null)
      expect(sinAlmacen.status).toBe(400)

      // (a) con almacen -> movimiento entrada + existencia
      const conAlmacenRes = await postRecepcion(S, orden1.id, linea1.id, 4, almacen.id)
      expect(conAlmacenRes.status).toBe(201)
      const recep1 = (await conAlmacenRes.json()).data
      const mov1 = await MovimientoInventario.findOne({
        where: { concepto_recepcion_id: recep1.conceptos[0].id }
      })
      expect(mov1).not.toBeNull()
      expect(mov1.tipo).toBe('entrada')
      expect(Number(mov1.cantidad)).toBe(4)
      expect(Number(mov1.costo_unitario_mxn)).toBe(5.5)
      expect(mov1.centro_costo_id).toBe(centro.id)
      const ex1 = await InventarioExistencia.findOne({
        where: { almacen_id: almacen.id, producto_id: productoControl.id }
      })
      expect(Number(ex1.cantidad_existente)).toBe(4)

      // (e) segunda parcial acumula en la misma existencia
      const segunda = await postRecepcion(S, orden1.id, linea1.id, 3, almacen.id)
      expect(segunda.status).toBe(201)
      const ex2 = await InventarioExistencia.findOne({
        where: { almacen_id: almacen.id, producto_id: productoControl.id }
      })
      expect(Number(ex2.cantidad_existente)).toBe(7)

      // (h) update conceptos -> 409; solo observaciones -> 200
      const updConceptos = await fetch(`${base}/api/recepciones/${recep1.id}`, {
        method: 'PATCH',
        headers: S,
        body: JSON.stringify({
          conceptos: [{ concepto_orden_id: linea1.id, cantidad_recibida: 4 }]
        })
      })
      expect(updConceptos.status).toBe(409)
      const updObs = await fetch(`${base}/api/recepciones/${recep1.id}`, {
        method: 'PATCH',
        headers: S,
        body: JSON.stringify({ observaciones: 'nota inv' })
      })
      expect(updObs.status).toBe(200)

      // (i) delete con movimientos -> 409
      const del = await fetch(`${base}/api/recepciones/${recep1.id}`, {
        method: 'DELETE',
        headers: S
      })
      expect(del.status).toBe(409)

      // (f) linea en cero: sin movimiento ni exigencia de almacen
      const ordenCero = await crearOCEnviada(S, { tipo: 'producto', id: productoControl.id }, 5)
      const ceroRes = await postRecepcion(S, ordenCero.id, ordenCero.conceptos[0].id, 0, null)
      expect(ceroRes.status).toBe(201)
      const recepCero = (await ceroRes.json()).data
      const movCero = await MovimientoInventario.count({
        where: { concepto_recepcion_id: recepCero.conceptos[0].id }
      })
      expect(movCero).toBe(0)
      // (f2) editar la recepción en cero a cantidad positiva sí genera entrada de inventario
      const updCero = await fetch(`${base}/api/recepciones/${recepCero.id}`, {
        method: 'PATCH',
        headers: S,
        body: JSON.stringify({
          almacen_id: almacen.id,
          conceptos: [{ concepto_orden_id: ordenCero.conceptos[0].id, cantidad_recibida: 3 }]
        })
      })
      expect(updCero.status).toBe(200)
      const recepCeroEditada = (await updCero.json()).data
      const movCeroEditado = await MovimientoInventario.findOne({
        where: { concepto_recepcion_id: recepCeroEditada.conceptos[0].id }
      })
      expect(movCeroEditado).not.toBeNull()
      expect(Number(movCeroEditado.cantidad)).toBe(3)

      // (d) producto sin control: sin almacen y sin movimiento
      const ordenLibre = await crearOCEnviada(S, { tipo: 'producto', id: productoNoControl.id }, 5)
      const libreRes = await postRecepcion(S, ordenLibre.id, ordenLibre.conceptos[0].id, 5, null)
      expect(libreRes.status).toBe(201)
      expect(
        await MovimientoInventario.count({ where: { producto_id: productoNoControl.id } })
      ).toBe(0)

      // (c) servicio: sin almacen y sin movimiento
      const ordenServ = await crearOCEnviada(S, { tipo: 'servicio', id: servicio.id }, 5)
      const servRes = await postRecepcion(S, ordenServ.id, ordenServ.conceptos[0].id, 5, null)
      expect(servRes.status).toBe(201)
      const recepServ = (await servRes.json()).data
      expect(
        await MovimientoInventario.count({
          where: { concepto_recepcion_id: recepServ.conceptos[0].id }
        })
      ).toBe(0)

      // --- API inventario: permisos, listados y ajustes ---
      const exSinPermiso = await fetch(`${base}/api/inventario/existencias`, { headers: limS })
      expect(exSinPermiso.status).toBe(403)
      const movSinPermiso = await fetch(`${base}/api/inventario/movimientos`, { headers: limS })
      expect(movSinPermiso.status).toBe(403)

      const exRes = await fetch(`${base}/api/inventario/existencias?almacen_id=${almacen.id}`, {
        headers: S
      })
      expect(exRes.status).toBe(200)
      const exData = (await exRes.json()).data
      const filaControl = exData.find((f) => Number(f.producto_id) === productoControl.id)
      expect(filaControl).toBeTruthy()
      expect(Number(filaControl.cantidad_existente)).toBe(10)
      expect(exData.some((f) => Number(f.producto_id) === productoNoControl.id)).toBe(false)

      const exAjena = await fetch(`${base}/api/inventario/existencias?empresa_id=${empresaB.id}`, {
        headers: S
      })
      expect(exAjena.status).toBe(403)

      const movRes = await fetch(
        `${base}/api/inventario/movimientos?almacen_id=${almacen.id}&tipo=entrada`,
        { headers: S }
      )
      expect(movRes.status).toBe(200)
      const movData = (await movRes.json()).data
      expect(movData.length).toBeGreaterThanOrEqual(2)
      expect(
        movData.every((m) => Number(m.almacen_id) === almacen.id && m.tipo === 'entrada')
      ).toBe(true)

      const postAjuste = async (body, headers = S) =>
        fetch(`${base}/api/inventario/ajustes`, {
          method: 'POST',
          headers,
          body: JSON.stringify(body)
        })

      // ajuste positivo suma y crea movimiento
      const ajPos = await postAjuste({
        almacen_id: almacen.id,
        producto_id: productoControl.id,
        tipo: 'ajuste_positivo',
        cantidad: 2,
        comentario: 'conteo inv'
      })
      expect(ajPos.status).toBe(201)
      let ex = await InventarioExistencia.findOne({
        where: { almacen_id: almacen.id, producto_id: productoControl.id }
      })
      expect(Number(ex.cantidad_existente)).toBe(12)

      // ajuste negativo mayor al saldo -> 409 sin tocar saldo
      const ajNegGrande = await postAjuste({
        almacen_id: almacen.id,
        producto_id: productoControl.id,
        tipo: 'ajuste_negativo',
        cantidad: 20
      })
      expect(ajNegGrande.status).toBe(409)
      ex = await InventarioExistencia.findOne({
        where: { almacen_id: almacen.id, producto_id: productoControl.id }
      })
      expect(Number(ex.cantidad_existente)).toBe(12)

      // ajuste negativo valido descuenta
      const ajNeg = await postAjuste({
        almacen_id: almacen.id,
        producto_id: productoControl.id,
        tipo: 'ajuste_negativo',
        cantidad: 4
      })
      expect(ajNeg.status).toBe(201)
      ex = await InventarioExistencia.findOne({
        where: { almacen_id: almacen.id, producto_id: productoControl.id }
      })
      expect(Number(ex.cantidad_existente)).toBe(8)

      // ajuste negativo con producto no inventariable -> 400 (validación de producto)
      const ajSinFila = await postAjuste({
        almacen_id: almacen.id,
        producto_id: productoNoControl.id,
        tipo: 'ajuste_negativo',
        cantidad: 1
      })
      expect(ajSinFila.status).toBe(400)
      expect(
        await InventarioExistencia.findOne({
          where: { almacen_id: almacen.id, producto_id: productoNoControl.id }
        })
      ).toBeNull()

      // almacen de empresa no asignada -> 403
      const ajAjena = await postAjuste({
        almacen_id: almacenB.id,
        producto_id: productoControl.id,
        tipo: 'ajuste_positivo',
        cantidad: 1
      })
      expect(ajAjena.status).toBe(403)

      // --- Salidas manuales con centro de costo ---
      const postSalida = async (body, headers = S) =>
        fetch(`${base}/api/inventario/salidas`, {
          method: 'POST',
          headers,
          body: JSON.stringify(body)
        })

      // usuario solo-inventario puede cargar centros de costo (consumidor agregado)
      const centrosInv = await fetch(
        `${base}/api/centros-costos/opciones?empresa_id=${empresa.id}`,
        { headers: invS }
      )
      expect(centrosInv.status).toBe(200)
      expect((await centrosInv.json()).data.some((c) => c.id === centro.id)).toBe(true)

      // salida sin permiso -> 403
      const salSinPermiso = await postSalida(
        {
          almacen_id: almacen.id,
          producto_id: productoControl.id,
          centro_costo_id: centro.id,
          cantidad: 1
        },
        limS
      )
      expect(salSinPermiso.status).toBe(403)

      // salida valida descuenta y persiste centro (saldo era 8)
      const salOk = await postSalida({
        almacen_id: almacen.id,
        producto_id: productoControl.id,
        centro_costo_id: centro.id,
        cantidad: 2,
        comentario: 'consumo piso'
      })
      expect(salOk.status).toBe(201)
      const salData = (await salOk.json()).data
      expect(salData.tipo).toBe('salida')
      expect(salData.centro_costo_id).toBe(centro.id)
      ex = await InventarioExistencia.findOne({
        where: { almacen_id: almacen.id, producto_id: productoControl.id }
      })
      expect(Number(ex.cantidad_existente)).toBe(6)

      // sin centro -> 400 por schema
      const salSinCentro = await postSalida({
        almacen_id: almacen.id,
        producto_id: productoControl.id,
        cantidad: 1
      })
      expect(salSinCentro.status).toBe(400)

      // centro de otra empresa -> 400
      const salCentroAjeno = await postSalida({
        almacen_id: almacen.id,
        producto_id: productoControl.id,
        centro_costo_id: centroB.id,
        cantidad: 1
      })
      expect(salCentroAjeno.status).toBe(400)

      // cantidad mayor al saldo -> 409 sin tocar saldo
      const salExcede = await postSalida({
        almacen_id: almacen.id,
        producto_id: productoControl.id,
        centro_costo_id: centro.id,
        cantidad: 99
      })
      expect(salExcede.status).toBe(409)
      ex = await InventarioExistencia.findOne({
        where: { almacen_id: almacen.id, producto_id: productoControl.id }
      })
      expect(Number(ex.cantidad_existente)).toBe(6)

      // filtro de movimientos por centro
      const movCentro = await fetch(
        `${base}/api/inventario/movimientos?centro_costo_id=${centro.id}&tipo=salida`,
        { headers: S }
      )
      expect(movCentro.status).toBe(200)
      const movCentroData = (await movCentro.json()).data
      expect(movCentroData.length).toBe(1)
      expect(movCentroData[0].centroCosto.clave).toBe(centro.clave)

      // ajuste_positivo con centro -> 400 (centro solo en salida/consumo)
      const ajConCentro = await postAjuste({
        almacen_id: almacen.id,
        producto_id: productoControl.id,
        tipo: 'ajuste_positivo',
        centro_costo_id: centro.id,
        cantidad: 1
      })
      expect(ajConCentro.status).toBe(400)

      // ajuste_positivo sin centro -> 201 con centro nulo
      const ajPosSinCentro = await postAjuste({
        almacen_id: almacen.id,
        producto_id: productoControl.id,
        tipo: 'ajuste_positivo',
        cantidad: 1
      })
      expect(ajPosSinCentro.status).toBe(201)
      expect((await ajPosSinCentro.json()).data.centro_costo_id).toBeNull()

      // Valuación: promedio ponderado al entrar con costo distinto (7 @5.5 + 2 @8.5 -> 6.1667)
      const ajConCosto = await postAjuste({
        almacen_id: almacen.id,
        producto_id: productoControl.id,
        tipo: 'ajuste_positivo',
        costo_unitario_mxn: 8.5,
        cantidad: 2
      })
      expect(ajConCosto.status).toBe(201)
      ex = await InventarioExistencia.findOne({
        where: { almacen_id: almacen.id, producto_id: productoControl.id }
      })
      expect(Number(ex.cantidad_existente)).toBe(9)
      expect(Number(ex.costo_promedio_mxn)).toBeCloseTo(6.1667, 4)

      // Salida registra el promedio vigente como costo y no lo altera (9 - 1 = 8)
      const salValuada = await postSalida({
        almacen_id: almacen.id,
        producto_id: productoControl.id,
        centro_costo_id: centro.id,
        cantidad: 1
      })
      expect(salValuada.status).toBe(201)
      expect(Number((await salValuada.json()).data.costo_unitario_mxn)).toBeCloseTo(6.1667, 4)
      ex = await InventarioExistencia.findOne({
        where: { almacen_id: almacen.id, producto_id: productoControl.id }
      })
      expect(Number(ex.cantidad_existente)).toBe(8)
      expect(Number(ex.costo_promedio_mxn)).toBeCloseTo(6.1667, 4)

      // Listado expone costo promedio y valor total (8 x 6.1667 ≈ 49.3333)
      const exList2 = await (
        await fetch(`${base}/api/inventario/existencias?almacen_id=${almacen.id}`, { headers: S })
      ).json()
      const filaVal = exList2.data.find((f) => Number(f.producto_id) === productoControl.id)
      expect(Number(filaVal.costo_promedio_mxn)).toBeCloseTo(6.1667, 4)
      expect(Number(filaVal.valor_total)).toBeCloseTo(49.33, 2)

      // --- Movimientos directos sin solicitud: entrada, merma y traspaso ---
      const postMovDirecto = (ruta, body, headers = S) =>
        fetch(`${base}/api/inventario/${ruta}`, {
          method: 'POST',
          headers,
          body: JSON.stringify(body)
        })

      // entrada directa con costo: 8 @6.1667 + 2 @10 -> 10 @6.9333
      const entDirecta = await postMovDirecto('entradas', {
        almacen_id: almacen.id,
        producto_id: productoControl.id,
        cantidad: 2,
        costo_unitario_mxn: 10,
        comentario: 'entrada manual'
      })
      expect(entDirecta.status).toBe(201)
      expect((await entDirecta.json()).data.tipo).toBe('entrada')
      ex = await InventarioExistencia.findOne({
        where: { almacen_id: almacen.id, producto_id: productoControl.id }
      })
      expect(Number(ex.cantidad_existente)).toBe(10)
      expect(Number(ex.costo_promedio_mxn)).toBeCloseTo(6.9334, 4)

      // entrada de producto no inventariable -> 400
      const entNoInv = await postMovDirecto('entradas', {
        almacen_id: almacen.id,
        producto_id: productoNoControl.id,
        cantidad: 1
      })
      expect(entNoInv.status).toBe(400)

      // entrada sin permiso -> 403
      const entSinPermiso = await postMovDirecto(
        'entradas',
        { almacen_id: almacen.id, producto_id: productoControl.id, cantidad: 1 },
        limS
      )
      expect(entSinPermiso.status).toBe(403)

      // merma directa descuenta sin centro de costo (10 -> 9)
      const mermaOk = await postMovDirecto('mermas', {
        almacen_id: almacen.id,
        producto_id: productoControl.id,
        cantidad: 1,
        comentario: 'dañado'
      })
      expect(mermaOk.status).toBe(201)
      const mermaData = (await mermaOk.json()).data
      expect(mermaData.tipo).toBe('merma')
      expect(mermaData.centro_costo_id).toBeNull()
      ex = await InventarioExistencia.findOne({
        where: { almacen_id: almacen.id, producto_id: productoControl.id }
      })
      expect(Number(ex.cantidad_existente)).toBe(9)

      // merma mayor al saldo -> 409 sin tocar saldo
      const mermaExcede = await postMovDirecto('mermas', {
        almacen_id: almacen.id,
        producto_id: productoControl.id,
        cantidad: 99
      })
      expect(mermaExcede.status).toBe(409)
      ex = await InventarioExistencia.findOne({
        where: { almacen_id: almacen.id, producto_id: productoControl.id }
      })
      expect(Number(ex.cantidad_existente)).toBe(9)

      // traspaso directo a almacén de otra empresa: sin asignación destino -> 403 (tenant)
      const traspasoBase = {
        almacen_origen_id: almacen.id,
        almacen_destino_id: almacenB.id,
        producto_id: productoControl.id,
        cantidad: 3,
        comentario: 'mover a planta B'
      }
      const traspasoSinAcceso = await postMovDirecto('traspasos-directos', traspasoBase)
      expect(traspasoSinAcceso.status).toBe(403)
      await UsuarioEmpresa.create({ usuario_id: admin.id, empresa_id: empresaB.id })
      const traspasoOk = await postMovDirecto('traspasos-directos', traspasoBase)
      expect(traspasoOk.status).toBe(201)
      const traspasoData = (await traspasoOk.json()).data
      expect(traspasoData.salida.tipo).toBe('salida')
      expect(traspasoData.entrada.tipo).toBe('entrada')
      ex = await InventarioExistencia.findOne({
        where: { almacen_id: almacen.id, producto_id: productoControl.id }
      })
      expect(Number(ex.cantidad_existente)).toBe(6)
      const exDestino = await InventarioExistencia.findOne({
        where: { almacen_id: almacenB.id, producto_id: productoControl.id }
      })
      expect(Number(exDestino.cantidad_existente)).toBe(3)
      expect(Number(exDestino.costo_promedio_mxn)).toBeCloseTo(6.9334, 4)

      // traspaso al mismo almacén -> 400
      const traspasoMismo = await postMovDirecto('traspasos-directos', {
        almacen_origen_id: almacen.id,
        almacen_destino_id: almacen.id,
        producto_id: productoControl.id,
        cantidad: 1
      })
      expect(traspasoMismo.status).toBe(400)

      // traspaso mayor al saldo -> 409 sin tocar origen ni destino
      const traspasoExcede = await postMovDirecto('traspasos-directos', {
        almacen_origen_id: almacen.id,
        almacen_destino_id: almacenB.id,
        producto_id: productoControl.id,
        cantidad: 99
      })
      expect(traspasoExcede.status).toBe(409)
      ex = await InventarioExistencia.findOne({
        where: { almacen_id: almacen.id, producto_id: productoControl.id }
      })
      expect(Number(ex.cantidad_existente)).toBe(6)

      // --- Lote multi-producto: todos los renglones en una transacción ---
      const productoLote = await Producto.create({
        nombre: `Inv Prod lote ${suffix}`,
        clasificacion: 'P',
        unidad_medida_id: unidad.id,
        controla_inventario: true
      })
      const loteEntrada = await postMovDirecto('movimientos-directos', {
        tipo: 'entrada',
        almacen_origen_id: almacen.id,
        comentario: 'carga lote',
        detalles: [
          { producto_id: productoControl.id, cantidad: 1 },
          { producto_id: productoLote.id, cantidad: 2, costo_unitario_mxn: 5 }
        ]
      })
      expect(loteEntrada.status).toBe(201)
      expect(Number((await loteEntrada.json()).data.cantidad_detalles)).toBe(2)
      ex = await InventarioExistencia.findOne({
        where: { almacen_id: almacen.id, producto_id: productoControl.id }
      })
      expect(Number(ex.cantidad_existente)).toBe(7)
      const exLote = await InventarioExistencia.findOne({
        where: { almacen_id: almacen.id, producto_id: productoLote.id }
      })
      expect(Number(exLote.cantidad_existente)).toBe(2)
      expect(Number(exLote.costo_promedio_mxn)).toBe(5)

      // lote con cantidad fraccionaria en unidad entera (Pieza) -> 400 con mensaje claro
      const unidadPieza = await UnidadMedida.findOne({ where: { codigo: 'PZ' } })
      await productoLote.update({ unidad_medida_id: unidadPieza.id })
      const loteFraccion = await postMovDirecto('movimientos-directos', {
        tipo: 'entrada',
        almacen_origen_id: almacen.id,
        detalles: [{ producto_id: productoLote.id, cantidad: 1.5 }]
      })
      expect(loteFraccion.status).toBe(400)
      expect((await loteFraccion.json()).message).toContain('cantidades enteras')

      // lote con producto repetido -> 400
      const loteDuplicado = await postMovDirecto('movimientos-directos', {
        tipo: 'entrada',
        almacen_origen_id: almacen.id,
        detalles: [
          { producto_id: productoControl.id, cantidad: 1 },
          { producto_id: productoControl.id, cantidad: 1 }
        ]
      })
      expect(loteDuplicado.status).toBe(400)

      // lote salida sin centro de costo -> 400
      const loteSalidaSinCentro = await postMovDirecto('movimientos-directos', {
        tipo: 'salida',
        almacen_origen_id: almacen.id,
        detalles: [{ producto_id: productoControl.id, cantidad: 1 }]
      })
      expect(loteSalidaSinCentro.status).toBe(400)

      // lote traspaso al mismo almacén -> 400
      const loteTraspasoMismo = await postMovDirecto('movimientos-directos', {
        tipo: 'traspaso',
        almacen_origen_id: almacen.id,
        almacen_destino_id: almacen.id,
        detalles: [{ producto_id: productoControl.id, cantidad: 1 }]
      })
      expect(loteTraspasoMismo.status).toBe(400)
    } finally {
      server.close()
    }
  })
})
