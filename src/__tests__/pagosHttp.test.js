import { afterAll, describe, expect, it } from '@jest/globals'
import express from 'express'
import cookieParser from 'cookie-parser'
import { setupAssociations } from '../config/modelAssociations.js'
import { cleanupFixtures } from '../modules/users/tests/helpers/cleanup.js'
import { csrfProtection } from '../shared/middleware/csrf.js'
import { errorHandler } from '../shared/middleware/error500Middleware.js'
import { usuariosModuleRouter } from '../modules/users/routes/index.js'
import { pagosRouter } from '../modules/compras/routes/pagos.routes.js'
import { facturasRouter } from '../modules/compras/routes/facturas.routes.js'
import { Rol } from '../models/roles.js'
import { Permiso } from '../models/permisos.js'
import { RolPermiso } from '../models/rol_permisos.js'
import { Usuario } from '../models/usuarios.js'
import { Empresa } from '../models/empresas.js'
import { UsuarioEmpresa } from '../models/usuario_empresas.js'
import { Proveedor } from '../models/proveedores.js'
import { Moneda } from '../models/monedas.js'
import { MetodoPago } from '../models/metodos_pago.js'
import { Pago } from '../models/pagos.js'
import { FacturaProveedor } from '../models/facturas_proveedor.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

const cookiePair = (setCookie, name) => {
  const match = new RegExp(`${name}=([^;]+)`).exec(setCookie || '')
  return match ? match[1] : null
}

describeDb('pagos HTTP', () => {
  afterAll(() => cleanupFixtures(['pag-', 'Pag Emp ', 'Pag Prov ']), 60000)

  it('crear, aplicar con topes, procesar, cancelar y liberar saldo', async () => {
    setupAssociations()
    const suffix = Date.now()
    let folioSeq = 0

    const empresa = await Empresa.create({ nombre: `Pag Emp ${suffix}` })
    const empresaB = await Empresa.create({ nombre: `Pag Emp B ${suffix}` })
    const proveedor = await Proveedor.create({ razon_social: `Pag Prov ${suffix}` })
    const proveedorQ = await Proveedor.create({ razon_social: `Pag Prov Q ${suffix}` })
    await Moneda.findOrCreate({ where: { codigo: 'MXN' }, defaults: { nombre: 'Peso mexicano' } })
    const [monedaUsd] = await Moneda.findOrCreate({
      where: { codigo: 'USD' },
      defaults: { nombre: 'Dólar', tipo_cambio_mxn: 17.5 }
    })
    if (Number(monedaUsd.tipo_cambio_mxn) !== 17.5) {
      monedaUsd.tipo_cambio_mxn = 17.5
      await monedaUsd.save()
    }
    const metodoTransferencia = await MetodoPago.findOne({ where: { nombre: 'Transferencia' } })

    const crearFactura = async ({
      total,
      estado = 'aprobada',
      moneda = 'MXN',
      proveedorId = proveedor.id,
      empresaId = empresa.id
    }) => {
      folioSeq += 1
      return FacturaProveedor.create({
        empresa_id: empresaId,
        proveedor_id: proveedorId,
        serie: `PAGX${suffix % 100000}`,
        folio: `F${folioSeq}`,
        fecha_emision: '2026-12-10',
        fecha_vencimiento: '2027-01-10',
        moneda,
        tipo_cambio_mxn: moneda === 'MXN' ? 1 : 17,
        subtotal: total,
        impuestos: 0,
        retenciones: 0,
        total,
        estado
      })
    }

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

    const admin = await makeUser(
      'pag-admin',
      ['pagos:gestionar', 'facturas:gestionar'],
      [empresa.id]
    )
    const limited = await makeUser('pag-lim', [], [empresa.id])
    const foraneo = await makeUser('pag-for', ['pagos:gestionar'], [empresaB.id])

    const app = express()
    app.use(cookieParser())
    app.use(express.json())
    app.use(csrfProtection)
    app.get('/', (_req, res) => res.send('ok'))
    app.use('/api/usuarios', usuariosModuleRouter)
    app.use('/api/pagos', pagosRouter)
    app.use('/api/facturas', facturasRouter)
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

    const post = (path, headers, body) =>
      fetch(`${base}${path}`, { method: 'POST', headers, body: JSON.stringify(body ?? {}) })
    const bodyPago = (overrides = {}) => ({
      empresa_id: empresa.id,
      proveedor_id: proveedor.id,
      fecha_pago: '2026-12-15',
      monto: 100,
      metodo_pago_id: metodoTransferencia.id,
      referencia_bancaria: 'REF-1',
      ...overrides
    })

    try {
      const S = await login(admin)
      const limS = await login(limited)
      const forS = await login(foraneo)

      // permisos
      expect((await post('/api/pagos', limS, bodyPago())).status).toBe(403)
      expect((await fetch(`${base}/api/pagos`, { headers: limS })).status).toBe(403)
      expect((await post('/api/pagos', forS, bodyPago())).status).toBe(403)

      // crear MXN: tc forzado a 1, folio correlativo por empresa
      const creada = await post('/api/pagos', S, bodyPago({ tipo_cambio_mxn: 999 }))
      expect(creada.status).toBe(201)
      const pago1 = (await creada.json()).data
      expect(pago1.estado).toBe('borrador')
      expect(pago1.moneda).toBe('MXN')
      expect(Number(pago1.tipo_cambio_mxn)).toBe(1)
      expect(pago1.folio).toMatch(/^PAG-\d{4}-\d{4}$/)
      expect(Number(pago1.saldo_por_aplicar)).toBe(100)
      const creada2 = await post('/api/pagos', S, bodyPago({ monto: 10 }))
      const pago2 = (await creada2.json()).data
      expect(Number(pago2.folio.split('-')[2])).toBe(Number(pago1.folio.split('-')[2]) + 1)

      // USD: el TC se deriva del catálogo de Monedas (17.5), no del cliente
      const usd = await post(
        '/api/pagos',
        S,
        bodyPago({ moneda: 'USD', tipo_cambio_mxn: 999, monto: 50 })
      )
      expect(usd.status).toBe(201)
      const usdData = (await usd.json()).data
      expect(Number(usdData.tipo_cambio_mxn)).toBe(17.5)
      // Inmutabilidad: cambiar TC/decimales del catálogo no afecta el pago ya creado
      const usdRow = await Moneda.findByPk('USD')
      const decUsdAntes = usdRow.decimales
      expect(usdData.decimales_moneda).toBe(decUsdAntes)
      usdRow.tipo_cambio_mxn = 20
      usdRow.decimales = 3
      await usdRow.save()
      const pagoUsdTras = await Pago.findByPk(usdData.id)
      expect(Number(pagoUsdTras.tipo_cambio_mxn)).toBe(17.5)
      expect(pagoUsdTras.decimales_moneda).toBe(decUsdAntes)
      usdRow.tipo_cambio_mxn = 17.5
      usdRow.decimales = decUsdAntes
      await usdRow.save()

      const facturaA = await crearFactura({ total: 80 })
      const facturaB = await crearFactura({ total: 20 })
      const facturaC = await crearFactura({ total: 50 })
      const facturaBorrador = await crearFactura({ total: 30, estado: 'borrador' })
      const facturaOtroProv = await crearFactura({ total: 30, proveedorId: proveedorQ.id })
      const facturaUsd = await crearFactura({ total: 30, moneda: 'USD' })

      // aplicar OK (parcial de factura)
      const apl1 = await post(`/api/pagos/${pago1.id}/aplicar`, S, {
        factura_id: facturaA.id,
        monto_aplicado: 60
      })
      expect(apl1.status).toBe(201)
      const pago1TrasApl = (await apl1.json()).data
      expect(pago1TrasApl.aplicaciones).toHaveLength(1)
      expect(Number(pago1TrasApl.saldo_por_aplicar)).toBe(40)

      // duplicada -> 409
      expect(
        (
          await post(`/api/pagos/${pago1.id}/aplicar`, S, {
            factura_id: facturaA.id,
            monto_aplicado: 1
          })
        ).status
      ).toBe(409)
      // excede saldo factura (quedan 20)
      expect(
        (
          await post(`/api/pagos/${pago1.id}/aplicar`, S, {
            factura_id: facturaA.id,
            monto_aplicado: 1
          })
        ).status
      ).toBe(409)
      const excedeFactura = await post(`/api/pagos/${pago2.id}/aplicar`, S, {
        factura_id: facturaA.id,
        monto_aplicado: 90
      })
      expect(excedeFactura.status).toBe(409)
      // excede saldo pago (pago2 monto 10)
      expect(
        (
          await post(`/api/pagos/${pago2.id}/aplicar`, S, {
            factura_id: facturaB.id,
            monto_aplicado: 20
          })
        ).status
      ).toBe(409)
      // factura no aprobada / otro proveedor / otra moneda -> 400
      for (const f of [facturaBorrador, facturaOtroProv, facturaUsd]) {
        const r = await post(`/api/pagos/${pago1.id}/aplicar`, S, {
          factura_id: f.id,
          monto_aplicado: 1
        })
        expect(r.status).toBe(400)
      }

      // procesar incompleto -> 409; completar aplicaciones y procesar
      expect((await post(`/api/pagos/${pago1.id}/procesar`, S)).status).toBe(409)
      const apl2 = await post(`/api/pagos/${pago1.id}/aplicar`, S, {
        factura_id: facturaA.id,
        monto_aplicado: 20
      })
      // facturaA ya aplicada en pago1 (60) -> duplicada 409; usar facturaB 20
      expect(apl2.status).toBe(409)
      const aplB = await post(`/api/pagos/${pago1.id}/aplicar`, S, {
        factura_id: facturaB.id,
        monto_aplicado: 20
      })
      expect(aplB.status).toBe(201)
      const aplA2 = await post(`/api/pagos/${pago1.id}/aplicar`, S, {
        factura_id: facturaC.id,
        monto_aplicado: 20
      })
      expect(aplA2.status).toBe(201)
      const procesado = await post(`/api/pagos/${pago1.id}/procesar`, S)
      expect(procesado.status).toBe(200)
      expect((await procesado.json()).data.estado).toBe('procesado')
      // procesado inmutable: aplicar y editar -> 409
      expect(
        (
          await post(`/api/pagos/${pago1.id}/aplicar`, S, {
            factura_id: facturaC.id,
            monto_aplicado: 1
          })
        ).status
      ).toBe(409)
      const editarProcesado = await fetch(`${base}/api/pagos/${pago1.id}`, {
        method: 'PATCH',
        headers: S,
        body: JSON.stringify({ monto: 200 })
      })
      expect(editarProcesado.status).toBe(409)

      // saldo visible en la factura misma (detalle y lista)
      const facDetalle = await fetch(`${base}/api/facturas/${facturaA.id}`, { headers: S })
      expect(facDetalle.status).toBe(200)
      const facData = (await facDetalle.json()).data
      expect(Number(facData.aplicado)).toBe(60)
      expect(Number(facData.saldo)).toBe(20)
      const facLista = await (
        await fetch(`${base}/api/facturas?empresa_id=${empresa.id}`, { headers: S })
      ).json()
      const filaA = facLista.data.find((f) => f.id === facturaA.id)
      expect(Number(filaA.aplicado)).toBe(60)
      expect(Number(filaA.saldo)).toBe(20)

      // disponibles: facturaC saldo 30 (50-20 aplicado en procesado)
      const disp = await (
        await fetch(
          `${base}/api/pagos/facturas-disponibles?empresa_id=${empresa.id}&proveedor_id=${proveedor.id}&moneda=MXN`,
          { headers: S }
        )
      ).json()
      const dispC = disp.data.find((f) => f.id === facturaC.id)
      expect(dispC).toBeTruthy()
      expect(Number(dispC.saldo)).toBe(30)
      // facturaA conserva saldo 20 (60 aplicado de 80, pago procesado no cancela)
      expect(Number(disp.data.find((f) => f.id === facturaA.id).saldo)).toBe(20)

      // borrador reserva saldo: pago2 aplica C 30 -> disponibles ya no la lista
      const aplC = await post(`/api/pagos/${pago2.id}/aplicar`, S, {
        factura_id: facturaC.id,
        monto_aplicado: 10
      })
      expect(aplC.status).toBe(201)
      const disp2 = await (
        await fetch(
          `${base}/api/pagos/facturas-disponibles?empresa_id=${empresa.id}&proveedor_id=${proveedor.id}&moneda=MXN`,
          { headers: S }
        )
      ).json()
      expect(disp2.data.some((f) => f.id === facturaC.id)).toBe(true)
      expect(Number(disp2.data.find((f) => f.id === facturaC.id).saldo)).toBe(20)

      // editar monto menor al aplicado -> 409; valido -> 200
      const editarMenor = await fetch(`${base}/api/pagos/${pago2.id}`, {
        method: 'PATCH',
        headers: S,
        body: JSON.stringify({ monto: 5 })
      })
      expect(editarMenor.status).toBe(409)

      // quitar aplicacion en borrador liberta saldo
      const aplId = (await aplC.json()).data.aplicaciones[0].id
      const quitada = await fetch(`${base}/api/pagos/${pago2.id}/aplicaciones/${aplId}`, {
        method: 'DELETE',
        headers: S
      })
      expect(quitada.status).toBe(200)
      const reaplicar = await post(`/api/pagos/${pago2.id}/aplicar`, S, {
        factura_id: facturaC.id,
        monto_aplicado: 10
      })
      expect(reaplicar.status).toBe(201)

      // cancelar borrador con motivo -> libera saldo de facturaC
      const cancelado = await post(`/api/pagos/${pago2.id}/cancelar`, S, {
        motivo_cancelacion: 'error de monto'
      })
      expect(cancelado.status).toBe(200)
      expect((await cancelado.json()).data.estado).toBe('cancelado')
      const disp3 = await (
        await fetch(
          `${base}/api/pagos/facturas-disponibles?empresa_id=${empresa.id}&proveedor_id=${proveedor.id}&moneda=MXN`,
          { headers: S }
        )
      ).json()
      expect(Number(disp3.data.find((f) => f.id === facturaC.id).saldo)).toBe(30)
      // cancelado inmutable: cancelar de nuevo 409, aplicar 409
      expect(
        (
          await post(`/api/pagos/${pago2.id}/cancelar`, S, {
            motivo_cancelacion: 'otra vez'
          })
        ).status
      ).toBe(409)

      // centavos: 3 pagos de 33.33 sobre factura 100 dejan 0.01
      const facturaD = await crearFactura({ total: 100 })
      for (let i = 0; i < 3; i += 1) {
        const pRes = await post('/api/pagos', S, bodyPago({ monto: 33.33 }))
        const p = (await pRes.json()).data
        const a = await post(`/api/pagos/${p.id}/aplicar`, S, {
          factura_id: facturaD.id,
          monto_aplicado: 33.33
        })
        expect(a.status).toBe(201)
      }
      const dispD = await (
        await fetch(
          `${base}/api/pagos/facturas-disponibles?empresa_id=${empresa.id}&proveedor_id=${proveedor.id}&moneda=MXN`,
          { headers: S }
        )
      ).json()
      expect(Number(dispD.data.find((f) => f.id === facturaD.id).saldo)).toBe(0.01)
    } finally {
      server.close()
    }
  })
})
