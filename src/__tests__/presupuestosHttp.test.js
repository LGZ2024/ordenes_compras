import { afterAll, describe, expect, it } from '@jest/globals'
import express from 'express'
import cookieParser from 'cookie-parser'
import sequelize from '../db/db.js'
import { setupAssociations } from '../config/modelAssociations.js'
import { cleanupFixtures } from '../modules/users/tests/helpers/cleanup.js'
import { csrfProtection } from '../shared/middleware/csrf.js'
import { usuariosModuleRouter } from '../modules/users/routes/index.js'
import { solicitudesRouter } from '../modules/compras/routes/solicitudes.routes.js'
import { presupuestosRouter } from '../modules/compras/routes/presupuestos.routes.js'
import {
  registrarMovimiento,
  registrarMovimientoPool,
  registrarConversionRealPool
} from '../modules/compras/services/presupuestos.service.js'
import { PresupuestoCentroCosto } from '../models/presupuestos_centro_costo.js'
import { Rol } from '../models/roles.js'
import { Permiso } from '../models/permisos.js'
import { RolPermiso } from '../models/rol_permisos.js'
import { Usuario } from '../models/usuarios.js'
import { Empresa } from '../models/empresas.js'
import { UsuarioEmpresa } from '../models/usuario_empresas.js'
import { CentroCosto } from '../models/centros_costos.js'
import { SolicitudCompra } from '../models/solicitudes_compras.js'
import { Temporada } from '../models/temporadas.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

const cookiePair = (setCookie, name) => {
  const match = new RegExp(`${name}=([^;]+)`).exec(setCookie || '')
  return match ? match[1] : null
}

describeDb('presupuestos HTTP', () => {
  afterAll(() =>
    cleanupFixtures([
      'presu-emp-',
      'presu-empresa-',
      'presu-admin-',
      'presu-user-',
      'presu-for-',
      'presu-res-',
      'presu-race-',
      'presu-hard-',
      'presu-scope-',
      'Presu E2E ',
      'RESU',
      'RACEU',
      'HARDU'
    ])
  )

  it('covers CRUD guards, consumption guards, movement guards, scope and listing', async () => {
    setupAssociations()
    const suffix = Date.now()

    const makeUser = async (prefix, empresaIds = []) => {
      const rol = await Rol.create({ nombre: `${prefix}-rol-${suffix}` })
      const [permiso] = await Permiso.findOrCreate({
        where: { nombre: 'presupuestos:gestionar' }
      })
      await RolPermiso.findOrCreate({ where: { rol_id: rol.id, permiso_id: permiso.id } })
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

    const empresaA = await Empresa.create({ nombre: `Presu E2E Emp A ${suffix}` })
    const empresaB = await Empresa.create({ nombre: `Presu E2E Emp B ${suffix}` })
    const centroA = await CentroCosto.create({
      empresa_id: empresaA.id,
      clave: `PE${suffix % 10000}`,
      nombre: `Presu E2E Centro A ${suffix}`
    })
    const centroB = await CentroCosto.create({
      empresa_id: empresaB.id,
      clave: `PF${suffix % 10000}`,
      nombre: `Presu E2E Centro B ${suffix}`
    })
    const admin = await makeUser('presu-admin', [empresaA.id])
    const foreign = await makeUser('presu-for', [empresaB.id])

    const app = express()
    app.use(cookieParser())
    app.use(express.json())
    app.use(csrfProtection)
    app.get('/', (_req, res) => res.send('ok'))
    app.use('/api/usuarios', usuariosModuleRouter)
    app.use('/api/presupuestos', presupuestosRouter)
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
          Cookie: `csrf_token=${csrf}; access_token=${token}`,
          'x-csrf-token': csrf
        }
      }
    }

    let adminS
    const body = (payload) => ({
      method: 'POST',
      headers: { ...adminS.headers, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })

    try {
      adminS = await login(admin)
      const forS = await login(foreign)

      // CRUD happy path
      const created = await fetch(
        `${base}/api/presupuestos`,
        body({
          empresa_id: empresaA.id,
          centro_costo_id: centroA.id,
          anio: 2026,
          mes: 12,
          monto_asignado: 5000
        })
      )
      expect(created.status).toBe(201)
      const presu = (await created.json()).data[0]
      expect(Number(presu.disponible)).toBe(5000)

      // duplicate (empresa, centro, anio, mes) -> 409
      const dup = await fetch(
        `${base}/api/presupuestos`,
        body({
          empresa_id: empresaA.id,
          centro_costo_id: centroA.id,
          anio: 2026,
          mes: 12,
          monto_asignado: 1
        })
      )
      expect(dup.status).toBe(409)

      // Grupo: alta multcentro divide el monto en partes iguales
      const centroC = await CentroCosto.create({
        empresa_id: empresaA.id,
        clave: `PG${suffix % 10000}`,
        nombre: `Presu E2E Centro C ${suffix}`
      })
      const grupoRes = await fetch(
        `${base}/api/presupuestos`,
        body({
          empresa_id: empresaA.id,
          centro_costo_ids: [centroA.id, centroC.id],
          grupo: 'A',
          anio: 2028,
          mes: 0,
          monto_asignado: 1000
        })
      )
      expect(grupoRes.status).toBe(201)
      const grupoData = (await grupoRes.json()).data
      expect(grupoData).toHaveLength(2)
      expect(grupoData.every((f) => f.grupo === 'A')).toBe(true)
      expect(grupoData.reduce((acc, f) => acc + Number(f.monto_asignado), 0)).toBe(1000)
      // mismo centro+periodo con otro grupo: permitido
      const grupoB = await fetch(
        `${base}/api/presupuestos`,
        body({
          empresa_id: empresaA.id,
          centro_costo_id: centroA.id,
          grupo: 'B',
          anio: 2028,
          mes: 0,
          monto_asignado: 10
        })
      )
      expect(grupoB.status).toBe(201)

      // Pool FIFO: consumo nuevo se reparte entre grupos del mismo centro/periodo (id ASC)
      const centroDPool = await CentroCosto.create({
        empresa_id: empresaA.id,
        clave: `PP${suffix % 10000}`,
        nombre: `Presu E2E Centro Pool ${suffix}`
      })
      for (const grupo of ['A', 'B']) {
        const altaGrupo = await fetch(
          `${base}/api/presupuestos`,
          body({
            empresa_id: empresaA.id,
            centro_costo_id: centroDPool.id,
            grupo,
            anio: 2029,
            mes: 0,
            monto_asignado: 500
          })
        )
        expect(altaGrupo.status).toBe(201)
      }
      const reservaPool = await sequelize.transaction(async (transaction) =>
        registrarMovimientoPool(
          {
            empresaId: empresaA.id,
            centroCostoId: centroDPool.id,
            anio: 2029,
            mes: 0,
            tipo: 'reservado',
            monto: 650,
            entidad: 'solicitud',
            entidad_id: 999001,
            usuario_id: admin.id
          },
          transaction
        )
      )
      expect(reservaPool).toHaveLength(2)
      const filasPool = await PresupuestoCentroCosto.findAll({
        where: { centro_costo_id: centroDPool.id },
        order: [['id', 'ASC']]
      })
      expect(Number(filasPool[0].monto_reservado)).toBe(500)
      expect(Number(filasPool[1].monto_reservado)).toBe(150)
      // Conversión a real sigue el vivo comprometido por fila (centro independiente, sin reserva previa)
      const centroEPool = await CentroCosto.create({
        empresa_id: empresaA.id,
        clave: `PQ${suffix % 10000}`,
        nombre: `Presu E2E Centro Conv ${suffix}`
      })
      for (const grupo of ['A', 'B']) {
        const altaGrupoE = await fetch(
          `${base}/api/presupuestos`,
          body({
            empresa_id: empresaA.id,
            centro_costo_id: centroEPool.id,
            grupo,
            anio: 2029,
            mes: 0,
            monto_asignado: 500
          })
        )
        expect(altaGrupoE.status).toBe(201)
      }
      await sequelize.transaction(async (transaction) => {
        await registrarMovimientoPool(
          {
            empresaId: empresaA.id,
            centroCostoId: centroEPool.id,
            anio: 2029,
            mes: 0,
            tipo: 'comprometido',
            monto: 300,
            entidad: 'orden',
            entidad_id: 999002,
            orden_compra_id: null,
            usuario_id: admin.id
          },
          transaction
        )
      })
      const conversion = await sequelize.transaction(async (transaction) =>
        registrarConversionRealPool(
          {
            ordenId: 999002,
            ordenCompraId: null,
            centroCostoId: centroEPool.id,
            empresaId: empresaA.id,
            anio: 2029,
            mes: 0,
            monto: 200,
            usuario_id: admin.id
          },
          transaction
        )
      )
      expect(conversion).toHaveLength(1)
      expect(Number(conversion[0].monto)).toBe(200)
      const filasPool3 = await PresupuestoCentroCosto.findAll({
        where: { centro_costo_id: centroEPool.id },
        order: [['id', 'ASC']]
      })
      expect(Number(filasPool3[0].monto_real)).toBe(200)
      expect(Number(filasPool3[1].monto_real)).toBe(0)

      // centro de otra empresa -> 400
      const crossCentro = await fetch(
        `${base}/api/presupuestos`,
        body({
          empresa_id: empresaA.id,
          centro_costo_id: centroB.id,
          anio: 2026,
          mes: 1,
          monto_asignado: 10
        })
      )
      expect(crossCentro.status).toBe(400)

      // M-P8: bounds de rango ->400 (antes500 por overflow de DB)
      const anioHuge = await fetch(
        `${base}/api/presupuestos`,
        body({
          empresa_id: empresaA.id,
          centro_costo_id: centroA.id,
          anio: 99999999999,
          mes: 1,
          monto_asignado: 10
        })
      )
      expect(anioHuge.status).toBe(400)
      const montoHuge = await fetch(
        `${base}/api/presupuestos`,
        body({
          empresa_id: empresaA.id,
          centro_costo_id: centroA.id,
          anio: 2028,
          mes: 1,
          monto_asignado: 1e15
        })
      )
      expect(montoHuge.status).toBe(400)

      // PATCH monto ok; PATCH anio (immutable/unknown) -> 400
      const patchOk = await fetch(`${base}/api/presupuestos/${presu.id}`, {
        method: 'PATCH',
        headers: { ...adminS.headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ monto_asignado: 6000 })
      })
      expect(patchOk.status).toBe(200)
      const patchData = (await patchOk.json()).data
      expect(Number(patchData.monto_asignado)).toBe(6000)
      expect(Number(patchData.disponible)).toBe(6000)
      const patchAnio = await fetch(`${base}/api/presupuestos/${presu.id}`, {
        method: 'PATCH',
        headers: { ...adminS.headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ anio: 2027 })
      })
      expect(patchAnio.status).toBe(400)

      // consumption guards: reserve 1000, then shrink/deactivate/delete blocked
      await sequelize.transaction((transaction) =>
        registrarMovimiento(
          {
            presupuesto_id: presu.id,
            tipo: 'reservado',
            entidad: 'solicitud',
            entidad_id: 1,
            monto: 1000,
            usuario_id: admin.id,
            comentario: 'test'
          },
          transaction
        )
      )
      const shrink = await fetch(`${base}/api/presupuestos/${presu.id}`, {
        method: 'PATCH',
        headers: { ...adminS.headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ monto_asignado: 500 })
      })
      expect(shrink.status).toBe(409)
      const deactivate = await fetch(`${base}/api/presupuestos/${presu.id}`, {
        method: 'PATCH',
        headers: { ...adminS.headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ activo: false })
      })
      expect(deactivate.status).toBe(409)
      const delWithMov = await fetch(`${base}/api/presupuestos/${presu.id}`, {
        method: 'DELETE',
        headers: adminS.headers
      })
      expect(delWithMov.status).toBe(409)

      // registrarMovimiento guards (trigger parity)
      await expect(
        sequelize.transaction((transaction) =>
          registrarMovimiento(
            {
              presupuesto_id: presu.id,
              tipo: 'reservado',
              entidad: 'solicitud',
              entidad_id: 2,
              monto: 999999,
              usuario_id: admin.id
            },
            transaction
          )
        )
      ).rejects.toThrow('El movimiento excede el presupuesto disponible')
      await expect(
        sequelize.transaction((transaction) =>
          registrarMovimiento(
            {
              presupuesto_id: presu.id,
              tipo: 'liberacion_reserva',
              entidad: 'solicitud',
              entidad_id: 3,
              monto: 999999,
              usuario_id: admin.id
            },
            transaction
          )
        )
      ).rejects.toThrow('La liberacion excede la reserva existente')
      await expect(
        sequelize.transaction((transaction) =>
          registrarMovimiento(
            {
              presupuesto_id: presu.id,
              tipo: 'reservado',
              entidad: 'solicitud',
              entidad_id: 4,
              monto: 0,
              usuario_id: admin.id
            },
            transaction
          )
        )
      ).rejects.toThrow('El monto del movimiento debe ser mayor que cero')

      // movements are immutable: no mutation endpoints exist (app-side policy, no triggers)
      const movPatch = await fetch(`${base}/api/presupuestos/${presu.id}/movimientos`, {
        method: 'PATCH',
        headers: { ...adminS.headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ monto: 1 }),
        redirect: 'manual'
      })
      expect(movPatch.status).toBe(404)
      const movDel = await fetch(`${base}/api/presupuestos/${presu.id}/movimientos`, {
        method: 'DELETE',
        headers: adminS.headers,
        redirect: 'manual'
      })
      expect(movDel.status).toBe(404)

      // listing with derived disponible + movimientos endpoint
      const list = await (
        await fetch(`${base}/api/presupuestos`, { headers: adminS.headers })
      ).json()
      expect(list.data.length).toBeGreaterThanOrEqual(1)
      expect(list.data[0]).toHaveProperty('disponible')
      const movs = await (
        await fetch(`${base}/api/presupuestos/${presu.id}/movimientos`, { headers: adminS.headers })
      ).json()
      expect(movs.data.length).toBe(1)
      expect(movs.data[0].tipo).toBe('reservado')
      expect(movs.data[0].monto).toBeDefined()

      // cross-empresa scope
      const forList = await (
        await fetch(`${base}/api/presupuestos`, { headers: forS.headers })
      ).json()
      expect(forList.data).toHaveLength(0)
      const forGet = await fetch(`${base}/api/presupuestos/${presu.id}`, {
        headers: forS.headers,
        redirect: 'manual'
      })
      expect(forGet.status).toBe(403)
      const forPatch = await fetch(`${base}/api/presupuestos/${presu.id}`, {
        method: 'PATCH',
        headers: { ...forS.headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ monto_asignado: 1 }),
        redirect: 'manual'
      })
      expect(forPatch.status).toBe(403)
      const forDel = await fetch(`${base}/api/presupuestos/${presu.id}`, {
        method: 'DELETE',
        headers: forS.headers,
        redirect: 'manual'
      })
      expect(forDel.status).toBe(403)

      // delete without movimientos (separate budget) -> 200 then 404
      const created2 = await fetch(
        `${base}/api/presupuestos`,
        body({
          empresa_id: empresaA.id,
          centro_costo_id: centroA.id,
          anio: 2027,
          mes: 0,
          monto_asignado: 100
        })
      )
      expect(created2.status).toBe(201)
      const presu2 = (await created2.json()).data[0]
      const delOk = await fetch(`${base}/api/presupuestos/${presu2.id}`, {
        method: 'DELETE',
        headers: adminS.headers
      })
      expect(delOk.status).toBe(200)
      const getGone = await fetch(`${base}/api/presupuestos/${presu2.id}`, {
        headers: adminS.headers,
        redirect: 'manual'
      })
      expect(getGone.status).toBe(404)
    } finally {
      server.close()
    }
  })

  it('reserves budget on approval and manages centro distributions', async () => {
    setupAssociations()
    const suffix = Date.now()

    const rol = await Rol.create({ nombre: `presu-res-rol-${suffix}` })
    for (const nombre of [
      'presupuestos:gestionar',
      'solicitudes:gestionar',
      'solicitudes:aprobar'
    ]) {
      const [permiso] = await Permiso.findOrCreate({ where: { nombre } })
      await RolPermiso.findOrCreate({ where: { rol_id: rol.id, permiso_id: permiso.id } })
    }
    const user = await Usuario.create({
      nombre_completo: 'Presu Reserva',
      usuario: `presu-res-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })

    const empresaR = await Empresa.create({ nombre: `Presu E2E Emp R ${suffix}` })
    const centroR1 = await CentroCosto.create({
      empresa_id: empresaR.id,
      clave: `R1${suffix % 10000}`,
      nombre: `Presu E2E Centro R1 ${suffix}`
    })
    const centroR2 = await CentroCosto.create({
      empresa_id: empresaR.id,
      clave: `R2${suffix % 10000}`,
      nombre: `Presu E2E Centro R2 ${suffix}`
    })
    const centroR3 = await CentroCosto.create({
      empresa_id: empresaR.id,
      clave: `R3${suffix % 10000}`,
      nombre: `Presu E2E Centro R3 ${suffix}`
    })
    const empresaAjena = await Empresa.create({ nombre: `Presu E2E Emp Ajena ${suffix}` })
    const centroAjeno = await CentroCosto.create({
      empresa_id: empresaAjena.id,
      clave: `AJ${suffix % 10000}`,
      nombre: `Presu E2E Centro Ajeno ${suffix}`
    })
    await UsuarioEmpresa.create({ usuario_id: user.id, empresa_id: empresaR.id })

    const app = express()
    app.use(cookieParser())
    app.use(express.json())
    app.use(csrfProtection)
    app.get('/', (_req, res) => res.send('ok'))
    app.use('/api/usuarios', usuariosModuleRouter)
    app.use('/api/solicitudes', solicitudesRouter)
    app.use('/api/presupuestos', presupuestosRouter)
    const server = app.listen(0)
    const base = `http://127.0.0.1:${server.address().port}`

    const loginRes0 = await fetch(`${base}/`)
    const csrf = cookiePair(loginRes0.headers.get('set-cookie'), 'csrf_token')
    const loginRes = await fetch(`${base}/api/usuarios/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': csrf,
        Cookie: `csrf_token=${csrf}`
      },
      body: JSON.stringify({ user: user.usuario, password: 'Secret123!' })
    })
    expect(loginRes.status).toBe(200)
    const token = cookiePair(loginRes.headers.get('set-cookie'), 'access_token')
    const S = {
      Cookie: `csrf_token=${csrf}; access_token=${token}`,
      'x-csrf-token': csrf
    }

    const json = (payload) => ({
      method: 'POST',
      headers: { ...S, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })

    app.use((err, _req, res, _next) => {
      res.status(err.statusCode || 500).json({ error: err.name, message: err.message })
    })

    const crearPresupuesto = async (centroId, anio, mes, monto) => {
      const res = await fetch(
        `${base}/api/presupuestos`,
        json({
          empresa_id: empresaR.id,
          centro_costo_id: centroId,
          anio,
          mes,
          monto_asignado: monto
        })
      )
      expect(res.status).toBe(201)
      const creado = (await res.json()).data
      return Array.isArray(creado) ? creado[0] : creado
    }

    let n = 0
    const crearSolicitud = async (conceptoExtra = {}) => {
      n += 1
      const res = await fetch(
        `${base}/api/solicitudes`,
        json({
          empresa_id: empresaR.id,
          centro_costo_id: centroR1.id,
          tipo: 'material',
          fecha_solicitud: '2026-12-10',
          temporada_id: (
            await Temporada.findOrCreate({
              where: { temporada: '2026-2027' },
              defaults: { temporada: '2026-2027', activo: true }
            })
          )[0].id,
          descripcion: `Presu E2E sol ${suffix}-${n}`,
          justificacion: 'reserva test',
          conceptos: [
            {
              descripcion: `Renglon ${n}`,
              tipo_concepto: 'producto',
              producto_id: null,
              cantidad: 2,
              precio_estimado: 100,
              ...conceptoExtra
            }
          ]
        })
      )
      expect(res.status).toBe(201)
      return (await res.json()).data
    }

    try {
      // concepto fixture needs a real producto? tipo producto requires producto_id NOT NULL (CHECK)
      // -> use servicio instead? servicio needs servicio_id. Create producto quickly:
      const { Producto } = await import('../models/productos.js')
      const { UnidadMedida } = await import('../models/unidades_medidas.js')
      const unidad = await UnidadMedida.create({
        codigo: `RESU${suffix % 10000000}`,
        nombre: `Unidad Reserva ${suffix}`
      })
      const producto = await Producto.create({
        empresa_id: empresaR.id,
        nombre: `Presu E2E Prod R ${suffix}`,
        clasificacion: 'P',
        unidad_medida_id: unidad.id
      })

      // default distribution on create
      const solDefault = await crearSolicitud({ producto_id: producto.id })
      expect(solDefault.conceptos[0].distribuciones).toHaveLength(1)
      expect(Number(solDefault.conceptos[0].distribuciones[0].porcentaje)).toBe(100)
      expect(Number(solDefault.conceptos[0].distribuciones[0].centro_costo_id)).toBe(centroR1.id)

      // 1) reserva basica: monthly budget, 2 x 100 x 1 = 200
      const presuMes = await crearPresupuesto(centroR1.id, 2026, 12, 1000)
      const aprobar1 = await fetch(`${base}/api/solicitudes/${solDefault.id}/aprobar`, {
        method: 'POST',
        headers: S
      })
      expect(aprobar1.status).toBe(200)
      const [[mov]] = await sequelize.query(
        `SELECT tipo, monto FROM movimientos_presupuesto WHERE presupuesto_id = ${presuMes.id} AND entidad = 'solicitud' AND entidad_id = ${solDefault.id}`
      )
      expect(mov.tipo).toBe('reservado')
      expect(Number(mov.monto)).toBe(200)
      const presuMesAfter = await (
        await fetch(`${base}/api/presupuestos/${presuMes.id}`, { headers: S })
      ).json()
      expect(Number(presuMesAfter.data.monto_reservado)).toBe(200)
      expect(Number(presuMesAfter.data.disponible)).toBe(800)

      // 2) fallback anual (mes=0) — centro sin presupuesto mensual
      const presuAnual = await crearPresupuesto(centroR2.id, 2026, 0, 500)
      const solAnual = await crearSolicitud({ producto_id: producto.id })
      const putAnual = await fetch(`${base}/api/solicitudes/${solAnual.id}/distribuciones`, {
        method: 'PUT',
        headers: { ...S, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          distribuciones: [
            {
              concepto_solicitud_id: solAnual.conceptos[0].id,
              centro_costo_id: centroR2.id,
              porcentaje: 100
            }
          ]
        })
      })
      expect(putAnual.status).toBe(200)
      const aprobar2 = await fetch(`${base}/api/solicitudes/${solAnual.id}/aprobar`, {
        method: 'POST',
        headers: S
      })
      expect(aprobar2.status).toBe(200)
      const presuAnualAfter = await (
        await fetch(`${base}/api/presupuestos/${presuAnual.id}`, { headers: S })
      ).json()
      expect(Number(presuAnualAfter.data.monto_reservado)).toBe(200)

      // 3) sin presupuesto -> 400 (todo centro debe tener presupuesto configurado)
      const solSinPresu = await crearSolicitud({ producto_id: producto.id })
      const putSinPresu = await fetch(`${base}/api/solicitudes/${solSinPresu.id}/distribuciones`, {
        method: 'PUT',
        headers: { ...S, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          distribuciones: [
            {
              concepto_solicitud_id: solSinPresu.conceptos[0].id,
              centro_costo_id: centroR3.id,
              porcentaje: 100
            }
          ]
        })
      })
      expect(putSinPresu.status).toBe(200)
      const aprobar3 = await fetch(`${base}/api/solicitudes/${solSinPresu.id}/aprobar`, {
        method: 'POST',
        headers: S
      })
      expect(aprobar3.status).toBe(400)
      const solSinPresuAfter = await (
        await fetch(`${base}/api/solicitudes/${solSinPresu.id}`, { headers: S })
      ).json()
      expect(solSinPresuAfter.data.estado).toBe('pendiente_revision')
      const [[countMov]] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM movimientos_presupuesto WHERE entidad = 'solicitud' AND entidad_id = ${solSinPresu.id}`
      )
      expect(Number(countMov.n)).toBe(0)

      // 4) excede el mes pero cabe en mensual+anual -> aprueba con cargo FIFO dividido
      const presuChico = await crearPresupuesto(centroR2.id, 2026, 12, 150)
      const solExcede = await crearSolicitud({ producto_id: producto.id })
      // repartir al centro chico para que caiga en ese presupuesto
      const csId = solExcede.conceptos[0].id
      const putExcede = await fetch(`${base}/api/solicitudes/${solExcede.id}/distribuciones`, {
        method: 'PUT',
        headers: { ...S, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          distribuciones: [
            { concepto_solicitud_id: csId, centro_costo_id: centroR2.id, porcentaje: 100 }
          ]
        })
      })
      expect(putExcede.status).toBe(200)
      const aprobar4 = await fetch(`${base}/api/solicitudes/${solExcede.id}/aprobar`, {
        method: 'POST',
        headers: S
      })
      expect(aprobar4.status).toBe(200)
      const solExcedeAfter = await (
        await fetch(`${base}/api/solicitudes/${solExcede.id}`, { headers: S })
      ).json()
      expect(solExcedeAfter.data.estado).toBe('aprobada')
      const presuChicoAfter = await (
        await fetch(`${base}/api/presupuestos/${presuChico.id}`, { headers: S })
      ).json()
      expect(Number(presuChicoAfter.data.monto_reservado)).toBe(150)
      const presuAnualAfter4 = await (
        await fetch(`${base}/api/presupuestos/${presuAnual.id}`, { headers: S })
      ).json()
      expect(Number(presuAnualAfter4.data.monto_reservado)).toBe(250)

      // 5) con cotización: precio estimado nulo aprueba sin reserva (el precio va en cotización)
      const solSinPrecio = await crearSolicitud({ producto_id: producto.id, precio_estimado: null })
      const aprobar5 = await fetch(`${base}/api/solicitudes/${solSinPrecio.id}/aprobar`, {
        method: 'POST',
        headers: S
      })
      expect(aprobar5.status).toBe(200)
      const solSinPrecioAfter = await (
        await fetch(`${base}/api/solicitudes/${solSinPrecio.id}`, { headers: S })
      ).json()
      expect(solSinPrecioAfter.data.estado).toBe('aprobada')

      // 6) rechazar no reserva
      const solRech = await crearSolicitud({ producto_id: producto.id })
      const rechazar = await fetch(`${base}/api/solicitudes/${solRech.id}/rechazar`, {
        method: 'POST',
        headers: { ...S, 'Content-Type': 'application/json' },
        body: JSON.stringify({ motivo_rechazo: 'no aplica' })
      })
      expect(rechazar.status).toBe(200)
      const [[countRech]] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM movimientos_presupuesto WHERE entidad = 'solicitud' AND entidad_id = ${solRech.id}`
      )
      expect(Number(countRech.n)).toBe(0)

      // 7) PUT distribuciones happy (split 60/40)
      const solSplit = await crearSolicitud({ producto_id: producto.id })
      const csSplit = solSplit.conceptos[0].id
      const putSplit = await fetch(`${base}/api/solicitudes/${solSplit.id}/distribuciones`, {
        method: 'PUT',
        headers: { ...S, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          distribuciones: [
            { concepto_solicitud_id: csSplit, centro_costo_id: centroR1.id, porcentaje: 60 },
            { concepto_solicitud_id: csSplit, centro_costo_id: centroR2.id, porcentaje: 40 }
          ]
        })
      })
      expect(putSplit.status).toBe(200)
      const solSplitAfter = await (
        await fetch(`${base}/api/solicitudes/${solSplit.id}`, { headers: S })
      ).json()
      expect(solSplitAfter.data.conceptos[0].distribuciones).toHaveLength(2)

      // 8) PUT guards
      const putAprobada = await fetch(`${base}/api/solicitudes/${solDefault.id}/distribuciones`, {
        method: 'PUT',
        headers: { ...S, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          distribuciones: [
            {
              concepto_solicitud_id: solDefault.conceptos[0].id,
              centro_costo_id: centroR1.id,
              porcentaje: 100
            }
          ]
        })
      })
      expect(putAprobada.status).toBe(409)
      const putCentroAjeno = await fetch(`${base}/api/solicitudes/${solSplit.id}/distribuciones`, {
        method: 'PUT',
        headers: { ...S, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          distribuciones: [
            { concepto_solicitud_id: csSplit, centro_costo_id: centroAjeno.id, porcentaje: 100 }
          ]
        })
      })
      expect(putCentroAjeno.status).toBe(400)
      const putSuma = await fetch(`${base}/api/solicitudes/${solSplit.id}/distribuciones`, {
        method: 'PUT',
        headers: { ...S, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          distribuciones: [
            { concepto_solicitud_id: csSplit, centro_costo_id: centroR1.id, porcentaje: 50 }
          ]
        })
      })
      expect(putSuma.status).toBe(400)
      const putCero = await fetch(`${base}/api/solicitudes/${solSplit.id}/distribuciones`, {
        method: 'PUT',
        headers: { ...S, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          distribuciones: [
            { concepto_solicitud_id: csSplit, centro_costo_id: centroR1.id, porcentaje: 0 }
          ]
        })
      })
      expect(putCero.status).toBe(400)

      // 9) remapeo de default al cambiar centro
      const solRemap = await crearSolicitud({ producto_id: producto.id })
      const patchCentro = await fetch(`${base}/api/solicitudes/${solRemap.id}`, {
        method: 'PATCH',
        headers: { ...S, 'Content-Type': 'application/json' },
        body: JSON.stringify({ centro_costo_id: centroR2.id })
      })
      expect(patchCentro.status).toBe(200)
      const solRemapAfter = await (
        await fetch(`${base}/api/solicitudes/${solRemap.id}`, { headers: S })
      ).json()
      expect(solRemapAfter.data.conceptos[0].distribuciones).toHaveLength(1)
      expect(Number(solRemapAfter.data.conceptos[0].distribuciones[0].centro_costo_id)).toBe(
        centroR2.id
      )

      // reparto custom NO se remapea
      const solCustom = await crearSolicitud({ producto_id: producto.id })
      const csCustom = solCustom.conceptos[0].id
      await fetch(`${base}/api/solicitudes/${solCustom.id}/distribuciones`, {
        method: 'PUT',
        headers: { ...S, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          distribuciones: [
            { concepto_solicitud_id: csCustom, centro_costo_id: centroR1.id, porcentaje: 60 },
            { concepto_solicitud_id: csCustom, centro_costo_id: centroR2.id, porcentaje: 40 }
          ]
        })
      })
      const patchCentro2 = await fetch(`${base}/api/solicitudes/${solCustom.id}`, {
        method: 'PATCH',
        headers: { ...S, 'Content-Type': 'application/json' },
        body: JSON.stringify({ centro_costo_id: centroR2.id })
      })
      expect(patchCentro2.status).toBe(200)
      const solCustomAfter = await (
        await fetch(`${base}/api/solicitudes/${solCustom.id}`, { headers: S })
      ).json()
      const centrosCustom = solCustomAfter.data.conceptos[0].distribuciones.map((d) =>
        Number(d.centro_costo_id)
      )
      expect(centrosCustom).toContain(centroR1.id)
      expect(centrosCustom).toContain(centroR2.id)
    } finally {
      server.close()
    }
  })

  it('serializes concurrent approval and budget edits (trigger parity)', async () => {
    setupAssociations()
    const suffix = Date.now()

    const rol = await Rol.create({ nombre: `presu-race-rol-${suffix}` })
    for (const nombre of [
      'presupuestos:gestionar',
      'solicitudes:gestionar',
      'solicitudes:aprobar'
    ]) {
      const [permiso] = await Permiso.findOrCreate({ where: { nombre } })
      await RolPermiso.findOrCreate({ where: { rol_id: rol.id, permiso_id: permiso.id } })
    }
    const user = await Usuario.create({
      nombre_completo: 'Presu Race',
      usuario: `presu-race-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })
    const empresa = await Empresa.create({ nombre: `Presu E2E Emp Race ${suffix}` })
    const centro = await CentroCosto.create({
      empresa_id: empresa.id,
      clave: `RC${suffix % 10000}`,
      nombre: `Presu E2E Centro Race ${suffix}`
    })
    await UsuarioEmpresa.create({ usuario_id: user.id, empresa_id: empresa.id })
    const { Producto } = await import('../models/productos.js')
    const unidadMod = await import('../models/unidades_medidas.js')
    const unidad = await unidadMod.UnidadMedida.create({
      codigo: `RACEU${suffix % 10000000}`,
      nombre: `Unidad Race ${suffix}`
    })
    const producto = await Producto.create({
      empresa_id: empresa.id,
      nombre: `Presu E2E Prod Race ${suffix}`,
      clasificacion: 'P',
      unidad_medida_id: unidad.id
    })

    const app = express()
    app.use(cookieParser())
    app.use(express.json())
    app.use(csrfProtection)
    app.get('/', (_req, res) => res.send('ok'))
    app.use('/api/usuarios', usuariosModuleRouter)
    app.use('/api/solicitudes', solicitudesRouter)
    app.use('/api/presupuestos', presupuestosRouter)
    app.use((err, _req, res, _next) => {
      res.status(err.statusCode || 500).json({ error: err.name, message: err.message })
    })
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
      body: JSON.stringify({ user: user.usuario, password: 'Secret123!' })
    })
    expect(loginRes.status).toBe(200)
    const token = cookiePair(loginRes.headers.get('set-cookie'), 'access_token')
    const S = {
      Cookie: `csrf_token=${csrf}; access_token=${token}`,
      'x-csrf-token': csrf
    }

    try {
      const presuRes = await fetch(`${base}/api/presupuestos`, {
        method: 'POST',
        headers: { ...S, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          empresa_id: empresa.id,
          centro_costo_id: centro.id,
          anio: 2026,
          mes: 12,
          monto_asignado: 1000
        })
      })
      expect(presuRes.status).toBe(201)

      // A) doble aprobacion concurrente: una sola gana, un solo movimiento
      const solRes = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: { ...S, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          empresa_id: empresa.id,
          centro_costo_id: centro.id,
          temporada_id: (
            await Temporada.findOrCreate({
              where: { temporada: '2026-2027' },
              defaults: { temporada: '2026-2027', activo: true }
            })
          )[0].id,
          tipo: 'material',
          fecha_solicitud: '2026-12-10',
          descripcion: `Presu E2E race sol ${suffix}`,
          justificacion: 'race test',
          conceptos: [
            {
              descripcion: 'Renglon race',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 2,
              precio_estimado: 100
            }
          ]
        })
      })
      expect(solRes.status).toBe(201)
      const sol = (await solRes.json()).data

      const [apr1, apr2] = await Promise.all([
        fetch(`${base}/api/solicitudes/${sol.id}/aprobar`, { method: 'POST', headers: S }),
        fetch(`${base}/api/solicitudes/${sol.id}/aprobar`, { method: 'POST', headers: S })
      ])
      const statuses = [apr1.status, apr2.status].sort()
      expect(statuses.filter((s) => s === 200)).toHaveLength(1)
      expect(statuses[1]).toBe(409)
      const [[countMov]] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM movimientos_presupuesto WHERE entidad = 'solicitud' AND entidad_id = ${sol.id}`
      )
      expect(Number(countMov.n)).toBe(1)
      const solEstado = await (
        await fetch(`${base}/api/solicitudes/${sol.id}`, { headers: S })
      ).json()
      expect(solEstado.data.estado).toBe('aprobada')

      // B) resize concurrente con reserva: el invariante asignado >= consumo siempre se cumple
      const presuRes2 = await fetch(`${base}/api/presupuestos`, {
        method: 'POST',
        headers: { ...S, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          empresa_id: empresa.id,
          centro_costo_id: centro.id,
          anio: 2027,
          mes: 1,
          monto_asignado: 1000
        })
      })
      expect(presuRes2.status).toBe(201)
      const presu2 = (await presuRes2.json()).data[0]

      const [resize, reserva] = await Promise.all([
        fetch(`${base}/api/presupuestos/${presu2.id}`, {
          method: 'PATCH',
          headers: { ...S, 'Content-Type': 'application/json' },
          body: JSON.stringify({ monto_asignado: 500 })
        }),
        sequelize
          .transaction((transaction) =>
            registrarMovimiento(
              {
                presupuesto_id: presu2.id,
                tipo: 'reservado',
                entidad: 'solicitud',
                entidad_id: 999999,
                monto: 900,
                usuario_id: user.id
              },
              transaction
            )
          )
          .then(
            () => 200,
            () => 409
          )
      ])
      const statusesB = [resize.status, reserva].sort()
      expect(statusesB.filter((s) => s === 200)).toHaveLength(1)
      // el perdedor es400 (excede) o409 (conflicto), nunca500
      expect([400, 409]).toContain(statusesB[0] === 200 ? statusesB[1] : statusesB[0])

      const presu2After = await (
        await fetch(`${base}/api/presupuestos/${presu2.id}`, { headers: S })
      ).json()
      const consumo =
        Number(presu2After.data.monto_reservado) +
        Number(presu2After.data.monto_comprometido) +
        Number(presu2After.data.monto_real)
      expect(Number(presu2After.data.monto_asignado)).toBeGreaterThanOrEqual(consumo)
    } finally {
      server.close()
    }
  })

  it('hardens distributions, guards and listing (review minors)', async () => {
    setupAssociations()
    const suffix = Date.now()

    const rol = await Rol.create({ nombre: `presu-hard-rol-${suffix}` })
    for (const nombre of [
      'presupuestos:gestionar',
      'solicitudes:gestionar',
      'solicitudes:aprobar'
    ]) {
      const [permiso] = await Permiso.findOrCreate({ where: { nombre } })
      await RolPermiso.findOrCreate({ where: { rol_id: rol.id, permiso_id: permiso.id } })
    }
    const user = await Usuario.create({
      nombre_completo: 'Presu Hard',
      usuario: `presu-hard-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })
    const sinEmpresaRol = await Rol.create({ nombre: `presu-scope-rol-${suffix}` })
    const [permisoG] = await Permiso.findOrCreate({ where: { nombre: 'presupuestos:gestionar' } })
    await RolPermiso.findOrCreate({
      where: { rol_id: sinEmpresaRol.id, permiso_id: permisoG.id }
    })
    const userSinEmpresa = await Usuario.create({
      nombre_completo: 'Presu Scope',
      usuario: `presu-scope-${suffix}`,
      password: 'Secret123!',
      rol_id: sinEmpresaRol.id
    })

    const empresa = await Empresa.create({ nombre: `Presu E2E Emp Hard ${suffix}` })
    const centro = await CentroCosto.create({
      empresa_id: empresa.id,
      clave: `HD${suffix % 10000}`,
      nombre: `Presu E2E Centro Hard ${suffix}`
    })
    await UsuarioEmpresa.create({ usuario_id: user.id, empresa_id: empresa.id })
    const { Producto } = await import('../models/productos.js')
    const { ConceptoSolicitud } = await import('../models/conceptos_solicituds.js')
    const unidadMod = await import('../models/unidades_medidas.js')
    const unidad = await unidadMod.UnidadMedida.create({
      codigo: `HARDU${suffix % 10000000}`,
      nombre: `Unidad Hard ${suffix}`
    })
    const producto = await Producto.create({
      empresa_id: empresa.id,
      nombre: `Presu E2E Prod Hard ${suffix}`,
      clasificacion: 'P',
      unidad_medida_id: unidad.id
    })

    const app = express()
    app.use(cookieParser())
    app.use(express.json())
    app.use(csrfProtection)
    app.get('/', (_req, res) => res.send('ok'))
    app.use('/api/usuarios', usuariosModuleRouter)
    app.use('/api/solicitudes', solicitudesRouter)
    app.use('/api/presupuestos', presupuestosRouter)
    app.use((err, _req, res, _next) => {
      res.status(err.statusCode || 500).json({ error: err.name, message: err.message })
    })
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
        'x-csrf-token': csrf
      }
    }

    const crearSolicitud = async (S) => {
      const res = await fetch(`${base}/api/solicitudes`, {
        method: 'POST',
        headers: { ...S, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          empresa_id: empresa.id,
          centro_costo_id: centro.id,
          temporada_id: (
            await Temporada.findOrCreate({
              where: { temporada: '2026-2027' },
              defaults: { temporada: '2026-2027', activo: true }
            })
          )[0].id,
          tipo: 'material',
          fecha_solicitud: '2026-12-10',
          descripcion: `Presu E2E hard sol ${suffix}`,
          justificacion: 'hard test',
          conceptos: [
            {
              descripcion: 'Renglon hard',
              tipo_concepto: 'producto',
              producto_id: producto.id,
              cantidad: 1,
              precio_estimado: 100
            }
          ]
        })
      })
      expect(res.status).toBe(201)
      return (await res.json()).data
    }

    try {
      const S = await login(user)

      // 1) centro duplicado en payload -> 400 (no 500)
      const solDup = await crearSolicitud(S)
      const csDup = solDup.conceptos[0].id
      const putDup = await fetch(`${base}/api/solicitudes/${solDup.id}/distribuciones`, {
        method: 'PUT',
        headers: { ...S, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          distribuciones: [
            { concepto_solicitud_id: csDup, centro_costo_id: centro.id, porcentaje: 60 },
            { concepto_solicitud_id: csDup, centro_costo_id: centro.id, porcentaje: 40 }
          ]
        })
      })
      expect(putDup.status).toBe(400)
      expect((await putDup.json()).message).toContain('duplicado')

      // 2) sin distribuciones -> aprobacion rechazada (no sub-reserva silenciosa)
      const solSinDist = await crearSolicitud(S)
      await sequelize.query(
        `DELETE FROM distribuciones_centro_costo WHERE concepto_solicitud_id = ${solSinDist.conceptos[0].id}`
      )
      const aprSinDist = await fetch(`${base}/api/solicitudes/${solSinDist.id}/aprobar`, {
        method: 'POST',
        headers: S
      })
      expect(aprSinDist.status).toBe(400)
      expect((await aprSinDist.json()).message).toContain('100%')
      const solSinDistAfter = await (
        await fetch(`${base}/api/solicitudes/${solSinDist.id}`, { headers: S })
      ).json()
      expect(solSinDistAfter.data.estado).toBe('pendiente_revision')

      // 3) concepto soft-deleted no reserva ni aprueba con0 renglones vivos
      const solSoft = await crearSolicitud(S)
      await ConceptoSolicitud.destroy({ where: { id: solSoft.conceptos[0].id } })
      const aprSoft = await fetch(`${base}/api/solicitudes/${solSoft.id}/aprobar`, {
        method: 'POST',
        headers: S
      })
      expect(aprSoft.status).toBe(400)
      expect((await aprSoft.json()).message).toContain('al menos un concepto')
      const [[countSoft]] = await sequelize.query(
        `SELECT COUNT(*) AS n FROM movimientos_presupuesto WHERE entidad = 'solicitud' AND entidad_id = ${solSoft.id}`
      )
      expect(Number(countSoft.n)).toBe(0)

      // 4) estado-check dentro de transaccion: PUT concurrente post-aprobacion -> 409
      const solToctou = await crearSolicitud(S)
      const lockTx = await sequelize.transaction()
      await SolicitudCompra.findByPk(solToctou.id, {
        transaction: lockTx,
        lock: lockTx.LOCK.UPDATE
      })
      const putPromise = fetch(`${base}/api/solicitudes/${solToctou.id}/distribuciones`, {
        method: 'PUT',
        headers: { ...S, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          distribuciones: [
            {
              concepto_solicitud_id: solToctou.conceptos[0].id,
              centro_costo_id: centro.id,
              porcentaje: 100
            }
          ]
        })
      })
      await new Promise((resolve) => setTimeout(resolve, 300))
      await sequelize.query(
        `UPDATE solicitudes_compra SET estado = 'aprobada' WHERE id = ${solToctou.id}`,
        { transaction: lockTx }
      )
      await lockTx.commit()
      const putToctou = await putPromise
      expect(putToctou.status).toBe(409)

      // 5) guards de los 6 tipos de movimiento
      const presuRes = await fetch(`${base}/api/presupuestos`, {
        method: 'POST',
        headers: { ...S, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          empresa_id: empresa.id,
          centro_costo_id: centro.id,
          anio: 2030,
          mes: 6,
          monto_asignado: 1000
        })
      })
      expect(presuRes.status).toBe(201)
      const presu = (await presuRes.json()).data[0]

      const mov = (tipo, monto) =>
        sequelize.transaction((transaction) =>
          registrarMovimiento(
            {
              presupuesto_id: presu.id,
              tipo,
              entidad: 'solicitud',
              entidad_id: 1,
              monto,
              usuario_id: user.id
            },
            transaction
          )
        )

      await expect(mov('reserva_a_compromiso', 1)).rejects.toThrow(
        'La conversion excede la reserva existente'
      )
      await expect(mov('comprometido', 2000)).rejects.toThrow(
        'El movimiento excede el presupuesto disponible'
      )
      await expect(mov('liberacion_compromiso', 1)).rejects.toThrow(
        'La liberacion excede el compromiso existente'
      )
      await expect(mov('comprometido_a_real', 1500)).rejects.toThrow(
        'El monto real excede el compromiso y el presupuesto disponible'
      )
      // happy: reservado -> reserva_a_compromiso mueve contadores
      await mov('reservado', 100)
      await mov('reserva_a_compromiso', 100)
      const presuTras = await (
        await fetch(`${base}/api/presupuestos/${presu.id}`, { headers: S })
      ).json()
      expect(Number(presuTras.data.monto_reservado)).toBe(0)
      expect(Number(presuTras.data.monto_comprometido)).toBe(100)

      // 6) scope vacio respeta page/limit pedidos
      const S0 = await login(userSinEmpresa)
      const listVacia = await (
        await fetch(`${base}/api/presupuestos?page=3&limit=5`, { headers: S0 })
      ).json()
      expect(listVacia.data).toHaveLength(0)
      expect(listVacia.page).toBe(3)
      expect(listVacia.limit).toBe(5)
    } finally {
      server.close()
    }
  })
})
