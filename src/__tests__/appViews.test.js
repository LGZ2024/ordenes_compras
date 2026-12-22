import { readFileSync, readdirSync } from 'fs'
import { join } from 'path'
import { afterAll, describe, expect, it } from '@jest/globals'
import express from 'express'
import cookieParser from 'cookie-parser'
import { SignJWT } from 'jose'
import { paths } from '../config/paths.js'
import { setupAssociations } from '../config/modelAssociations.js'
import { csrfProtection } from '../shared/middleware/csrf.js'
import { registerViewRoutes } from '../server/viewRoutes.js'
import { usuariosModuleRouter } from '../modules/users/routes/index.js'
import { cleanupFixtures } from '../modules/users/tests/helpers/cleanup.js'
import { Rol } from '../models/roles.js'
import { Permiso } from '../models/permisos.js'
import { RolPermiso } from '../models/rol_permisos.js'
import { Usuario } from '../models/usuarios.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip
const read = (rel) => readFileSync(join(paths.root, rel), 'utf8')

const cookiePair = (setCookie, name) => {
  const match = new RegExp(`${name}=([^;]+)`).exec(setCookie || '')
  return match ? match[1] : null
}

describe('view sources', () => {
  it('login redirects to /app on success', () => {
    expect(read('src/views/main.ejs')).toContain("window.location.href = '/app'")
  })

  it('login inline script carries the CSP nonce', () => {
    expect(read('src/views/main.ejs')).toContain('<script type="module" nonce=')
  })

  it('links app-shell.css last so it wins the cascade', () => {
    const head = read('src/views/partials/head.ejs')
    const shellIdx = head.indexOf('/css/app-shell.css')
    expect(shellIdx).toBeGreaterThan(-1)
    expect(shellIdx).toBeGreaterThan(head.indexOf('/css/dashboard.css'))
  })

  it('app.css no longer references the missing paise2 asset', () => {
    expect(read('public/css/app.css')).not.toContain('paise2')
  })

  it('links tokens.css before component stylesheets', () => {
    const head = read('src/views/partials/head.ejs')
    const tokensIdx = head.indexOf('/css/tokens.css')
    expect(tokensIdx).toBeGreaterThan(-1)
    expect(tokensIdx).toBeLessThan(head.indexOf('/css/app-shell.css'))
    const login = read('src/views/main.ejs')
    const loginTokens = login.indexOf('/css/tokens.css')
    expect(loginTokens).toBeGreaterThan(-1)
    expect(loginTokens).toBeLessThan(login.indexOf('/css/estiloLogin.css'))
  })

  it('sidebar links carry icons and active-state support', () => {
    const sidebar = read('src/views/partials/sidebar.ejs')
    expect(sidebar).toContain('fa-users')
    expect(sidebar).toContain('fa-shield')
    expect(sidebar).toContain('fa-key')
    expect(sidebar).toContain("currentPath === '/app/usuarios'")
  })

  it('table views ship an empty state', () => {
    for (const view of ['usuarios', 'roles', 'permisos']) {
      const html = read(`src/views/app/${view}.ejs`)
      expect(html).toContain('empty-state')
      expect(html).toContain('table-wrap')
      expect(html).toContain('<tbody></tbody>')
    }
  })

  it('login and manifest are branded Órdenes de Compra', () => {
    expect(read('src/views/main.ejs')).toContain('Órdenes de Compra')
    expect(read('public/manifest.json')).toContain('Órdenes de Compra')
    expect(read('public/manifest.json')).not.toContain('Reporte Cosecha')
  })

  it('solicitudes view ships shell and flows', () => {
    const html = read('src/views/app/solicitudes.ejs')
    expect(html).toContain('data-view="solicitudes-view"')
    expect(html).toContain('<tbody></tbody>')
    expect(html).toContain('empty-state')
    expect(html).toContain("includes('solicitudes:aprobar')")

    const js = read('public/js/solicitudes.js')
    expect(js).toContain('/api/solicitudes')
    expect(js).toContain('estado')
    expect(js).toContain('conceptos')
    expect(js).toContain('/api/centros-costos/opciones')
    expect(js).toContain('/distribuciones')
    // Productos/servicios del concepto se filtran por empresa de la solicitud y
    // se recargan al cambiarla (antes: lista stale de todas las empresas del usuario)
    expect(js).toContain('/api/productos/opciones?empresa_id=')
    expect(js).toContain('/api/servicios/opciones?empresa_id=')
    expect(js).toContain('refreshConceptoRefs')
    expect(js).toContain('centros_resumen')
    expect(html).toContain('id="solicitud-flujo"')
    expect(html).toContain('id="solicitud-proveedor"')
    expect(html).toContain('id="solicitud-temporada"')
    expect(html).toContain('id="solicitud-metodo"')
    expect(js).toContain('data-con-reparto')
    expect(js).toContain('item.descripcion')
    expect(js).toContain('comboCatalogo')
    expect(js).toContain('getRepartoDeCard')
    expect(html).not.toContain('solicitud-justificacion')
    expect(js).toContain('data-con-impuestos')
    // Impuestos ya no se capturan en la solicitud (van en la orden directa)
    expect(js).toContain('data-con-impuestos style="display:none"')
    expect(js).toContain('renderRepartoLectura')
    expect(html).toContain('aria-label="Ayuda Precio estimado"')
    expect(js).toContain("'Precio est.'")
    expect(js).not.toContain('placeholder="Precio est. (opcional)"')
    expect(html).toContain('data-can-gestionar=')
    expect(js).toContain('canManage')
    expect(js).toContain('if (nuevaBtn)')
    // detalle debe abrir sin botones de aprobación (rol solo-gestionar) (I15)
    expect(js).toMatch(/if \(aprobarBtn\)/)
    expect(js).toMatch(/if \(rechazarBtn\)/)
    // M16: filtro de estados completo (8 estados de la cadena)
    expect(html).toContain('value="orden_generada"')
    expect(html).toContain('value="completada"')
    // Tras crear: cierra el modal y recarga la lista (no salta al detalle)
    expect(js).toMatch(/Solicitud creada[\s\S]{0,160}dialog\.close\(\)/)
    // D-C: replica con estado vivo (filasOrigen) — clonar innerHTML pierde .value
    expect(html).toContain('detalle-aplicar-todos')
    expect(js).toContain('detalle-aplicar-todos')
    expect(js).toContain('filasOrigen')

    // Editar: botón solo en pendiente_revision + permiso gestionar
    expect(js).toContain('data-editar')
    expect(js).toContain("row.estado === 'pendiente_revision'")
    expect(js).toContain('openEdit(Number')
    expect(js).toContain('const openEdit = async (id) =>')
    expect(js).toContain('Editar solicitud de compra')
    // La API serializa la relación como unidadMedida (alias Sequelize)
    expect(js).toContain('c.unidadMedida ? c.unidadMedida.nombre')

    expect(read('package.json')).toContain('public/js/solicitudes.js')
  })

  it('inventario view ships shell and flows', () => {
    const html = read('src/views/app/inventario.ejs')
    expect(html).toContain('data-view="inventario-view"')
    expect(html).toContain('<tbody></tbody>')
    expect(html).toContain('id="ajuste-dialog"')
    expect(html).toContain('id="ajuste-costo"')
    expect(html).toContain('Costo prom. MXN')
    expect(html).toContain('id="salida-dialog"')
    expect(html).toContain('Centro costo')
    // Pestañas Existencias/Movimientos: solo una sección visible a la vez
    expect(html).toContain('id="inv-tab-existencias"')
    expect(html).toContain('id="inv-tab-movimientos"')
    expect(html).toContain('id="inv-panel-existencias"')
    expect(html).toContain('id="inv-panel-movimientos"')
    const js = read('public/js/inventario.js')
    expect(js).toContain("state.tab === 'movimientos'")
    expect(js).toContain('/api/inventario/existencias')
    expect(js).toContain('/api/inventario/movimientos')
    expect(js).toContain('/api/inventario/ajustes')
    expect(js).toContain('/api/inventario/salidas')
    expect(js).toContain('data-salida')
    expect(js).toContain('costo_promedio_mxn')
    expect(js).toContain('valor_total')
    expect(js).toContain('/api/almacenes/opciones')
    expect(js).toContain('data-ajuste')
    expect(read('package.json')).toContain('public/js/inventario.js')
  })

  it('inventario solicitudes view ships shell and flows', () => {
    const html = read('src/views/app/inventario-solicitudes.ejs')
    expect(html).toContain('data-view="inventario-solicitudes-view"')
    expect(html).toContain('id="solinv-dialog"')
    expect(html).toContain('id="despacho-dialog"')
    expect(html).toContain('id="recepcion-inv-dialog"')
    const js = read('public/js/inventario-solicitudes.js')
    expect(js).toContain('/api/inventario/solicitudes')
    expect(js).toContain('despachar')
    expect(js).toContain('recibir')
    expect(read('src/views/partials/sidebar.ejs')).toContain('href="/app/inventario-solicitudes"')
    expect(read('package.json')).toContain('public/js/inventario-solicitudes.js')
  })

  it('pagos view ships shell and flows', () => {
    const html = read('src/views/app/pagos.ejs')
    expect(html).toContain('data-view="pagos-view"')
    expect(html).toContain('id="pago-detalle"')
    expect(html).toContain('id="aplicar-form"')
    expect(html).toContain('id="pago-documentos"')
    expect(html).toContain('adjunto-dropzone')
    expect(html).toContain('Comprobantes del pago')
    const js = read('public/js/pagos.js')
    expect(js).toContain('/api/pagos/facturas-disponibles')
    expect(js).toContain('/aplicar')
    expect(js).toContain('data-quitar')
    expect(js).toContain('/documentos')
    expect(read('src/views/partials/sidebar.ejs')).toContain('href="/app/pagos"')
    expect(read('package.json')).toContain('public/js/pagos.js')
  })

  it('presupuestos view ships shell and flows', () => {
    const html = read('src/views/app/presupuestos.ejs')
    expect(html).toContain('data-view="presupuestos-view"')
    expect(html).toContain('<tbody></tbody>')
    expect(html).toContain('empty-state')
    expect(html).toContain("includes('presupuestos:gestionar')")

    const js = read('public/js/presupuestos.js')
    expect(js).toContain('/api/presupuestos')
    expect(js).toContain('/movimientos')
    expect(js).toContain('disponible')

    expect(read('package.json')).toContain('public/js/presupuestos.js')
  })

  it('cotizaciones view ships shell and flows', () => {
    const html = read('src/views/app/cotizaciones.ejs')
    expect(html).toContain('data-view="cotizaciones-view"')
    expect(html).toContain('<tbody></tbody>')
    expect(html).toContain('empty-state')
    expect(html).toContain("includes('cotizaciones:seleccionar')")
    expect(html).toContain('id="detalle-cot-recibir"')
    expect(html).toContain('<th>Unidad</th>')
    // Moneda/condición/impuestos se capturan en la orden, no en la cotización
    expect(html).not.toContain('id="cotizacion-condicion"')
    expect(html).not.toContain('id="cotizacion-moneda"')
    expect(html).toContain(
      'Moneda, condición de pago e impuestos se capturan al crear la orden de compra.'
    )
    expect(html).toContain('Requerido para recibir la cotización')
    expect(html).toContain('id="cotizacion-vigencia" required')
    expect(html).toContain('id="cotizacion-dias" min="0" step="1" required')

    const js = read('public/js/cotizaciones.js')
    expect(js).toContain('req con-tipo')
    expect(js).not.toContain('data-imp-tipo')
    expect(js).toContain('impuestos: []')
    expect(js).toContain('/api/cotizaciones')
    expect(js).toContain('/api/solicitudes/opciones')
    expect(js).toContain('/api/proveedores/opciones')
    expect(js).toContain('/api/proveedores/${proveedorId}/productos')
    expect(js).toContain('/api/proveedores/${proveedorId}/servicios')
    expect(js).toContain('data-precio-referencia')
    expect(js).toContain('help-tip')
    expect(js).toContain('Precio unitario')
    expect(js).toContain('Aplicar precio de referencia')
    expect(js).toContain('seleccionar')
    expect(js).not.toContain('cotizacion-add-concepto')
    expect(html).not.toContain('cotizacion-add-concepto')
    expect(js).toContain('renderRenglones')
    expect(js).toContain('unidad_medida_id')
    expect(js).toContain('dataset.unidadId')
    expect(js).toContain('select._opciones')
    expect(js).not.toContain('syncTipoCambio')
    expect(js).toContain("Intl.NumberFormat('es-MX'")
    expect(js).toContain('currency')
    expect(js).toContain("decidir('recibir'")
    expect(js).toContain("estado === 'recibida'")
    expect(js).not.toContain('cotizacion-tc')
    expect(html).toContain('data-can-gestionar=')
    expect(js).toContain('canManage')
    expect(html).toContain('id="cotizacion-dialog-title"')
    expect(html).toContain('class="dlg-header"')
    expect(html).toContain('concepto-card')
    expect(js).toContain('concepto-card')
    expect(html).toContain('overflow-x: hidden')
    expect(html).toContain('@media (max-width: 640px)')
    expect(html).toContain('class="dlg-footer"')
    expect(html).toContain('id="cotizacion-cerrar-x"')
    expect(html).not.toContain('cotizacion-tc-field')
    expect(js).not.toContain('cotizacion-tc-field')
    expect(js).toContain('tipoSelect.disabled = true')
    expect(js).toContain("[data-con-ref-input]').disabled = true")
    expect(js).toContain("[data-con-descripcion]').disabled = true")
    expect(js).toContain('buildRefOptions')
    expect(js).toContain('proveedorRefs')
    expect(js).not.toContain('data-sustituto')
    expect(html).not.toContain('sustituto-badge')
    expect(js).toContain('renglones-head')
    expect(html).toContain('renglones-count')
    expect(html).toContain('id="detalle-cot-totales"')
    expect(js).toContain('detalle-cot-totales')
    expect(js).toContain('data-editar')
    expect(js).toContain('openEdit')
    expect(js).toContain('Editar cotización')
    expect(js).toContain('ensureOption')
    expect(js).toContain('state.editingId')
    expect(js).toContain('if (nuevaBtn)')

    expect(read('package.json')).toContain('public/js/cotizaciones.js')
  })

  it('mandatory marks match schema-required fields in newer forms', () => {
    const pagos = read('src/views/app/pagos.ejs')
    expect(pagos).toContain('class="req">Proveedor')
    expect(pagos).toContain('class="req">Fecha de pago')
    expect(pagos).toContain('class="req">Monto')
    expect(pagos).toContain('class="req">Método')
    expect(pagos).toContain('class="opt">Referencia bancaria')
    expect(pagos).toContain('class="req">Factura disponible')
    expect(pagos).toContain('class="req">Monto a aplicar')
    const pagosJs = read('public/js/pagos.js')
    expect(pagosJs).toContain("wrap.classList.toggle('req', !esMxn)")
    expect(pagosJs).toContain("wrap.classList.toggle('opt', esMxn)")

    const solinv = read('src/views/app/inventario-solicitudes.ejs')
    expect(solinv).toMatch(/class="req">Tipo\s*<select id="solinv-tipo-crear" required/)
    expect(solinv).toMatch(/class="req">Almacén origen\s*<select id="solinv-origen" required/)
    expect(solinv).toContain('class="opt">Comentario')
    const solinvJs = read('public/js/inventario-solicitudes.js')
    expect(solinvJs).toContain("classList.toggle('req', esTraspaso)")
    expect(solinvJs).toContain("classList.toggle('req', esConsumo)")

    const usuarios = read('src/views/app/usuarios.ejs')
    expect(usuarios).toContain('class="req">Nombre completo')
    expect(usuarios).toContain('class="req">Usuario')
    expect(usuarios).toContain('class="req">Rol')
    expect(usuarios).toContain('class="opt">Correo')
    expect(usuarios).toContain('id="usuario-password-field"')
    expect(read('public/js/usuarios.js')).toContain('usuario-password-field')

    const roles = read('src/views/app/roles.ejs')
    expect(roles).toContain('class="req">Nombre')
    expect(roles).toContain('class="opt">Descripción')

    const permisos = read('src/views/app/permisos.ejs')
    expect(permisos).toContain('class="req">Nombre')
    expect(permisos).toContain('class="opt">Descripción')

    const cotJs = read('public/js/cotizaciones.js')
    expect(cotJs).toContain('class="req con-desc"')
    expect(cotJs).not.toContain('<select data-imp-tipo required>')
    expect(cotJs).not.toContain('<select data-imp-factor required>')

    const solicitudes = read('src/views/app/solicitudes.ejs')
    expect(solicitudes).toContain('<span>Referencia *</span>')
    expect(solicitudes).toContain('<span>Descripción *</span>')
    expect(solicitudes).toContain('<span>Cant. *</span>')
    expect(solicitudes).toContain('se captura en cada concepto agregado')

    expect(read('src/views/app/proveedores.ejs')).toContain('<select id="precios-tipo" required>')
    expect(read('src/views/app/inventario.ejs')).toContain('<select id="ajuste-tipo" required>')
    expect(read('public/js/ordenes.js')).toContain('orden-totales-bar')
    expect(read('public/js/ordenes.js')).not.toContain('data-cc-cantidad')
  })

  it('supplier prices dialog fits the viewport and keeps its table usable', () => {
    const html = read('src/views/app/proveedores.ejs')
    const css = read('public/css/app-shell.css')

    expect(html).toContain('id="precios-dialog"')
    expect(html).toContain('class="precios-tabla-wrap"')
    expect(html).toContain('class="precios-fields"')
    expect(css).toContain('#precios-dialog')
    expect(css).toContain('width: min(1400px, calc(100vw - 2rem))')
    expect(css).toContain('grid-template-columns: repeat(2, minmax(0, 1fr))')
    expect(css).toContain('overflow-x: auto')

    const js = read('public/js/proveedores.js')
    expect(js).toContain('idsActivos')
    expect(js).toContain('precio dado de baja')
    expect(js).toContain('ya tiene precio')
    expect(js).toContain('Precio reactivado')
    expect(js).toContain('activo: true')
  })

  it('ordenes view ships shell and flows', () => {
    const html = read('src/views/app/ordenes.ejs')
    expect(html).toContain('data-view="ordenes-view"')
    expect(html).toContain('<tbody></tbody>')
    expect(html).toContain('empty-state')
    expect(html).toContain("includes('ordenes:aprobar')")

    const js = read('public/js/ordenes.js')
    expect(js).toContain('/api/ordenes')
    expect(html).not.toContain('id="ord-enviar-aprobacion"')
    expect(html).not.toContain('id="ord-enviar"')
    expect(html).toContain('data-user-id=')
    expect(js).toContain('esMiTurno')
    expect(html).toContain('id="detalle-ord-documentos"')
    expect(html).toContain('Documentos de soporte de la orden')
    expect(html).toContain('adjunto-dropzone')
    expect(js).toContain('adjunto-badge')
    expect(js).toContain('/documentos')
    expect(js).toContain('aprobaciones')
    // review minors: sin controles muertos en editor de aprobadores + max de cantidad
    expect(html).not.toContain('id="aprobador-usuario"')
    expect(js).toContain('orden-info-grid')
    expect(js).toContain('orden-totales-bar')
    expect(js).not.toContain('data-cc-cantidad')

    // entrada a recepciones desde la OC enviada (módulo recepciones)
    expect(html).toContain('Registrar recepcion')
    expect(html).toContain("includes('recepciones:gestionar')")
    expect(html).toMatch(
      /includes\('recepciones:gestionar'\)[\s\S]*?id="detalle-ord-recepciones"[\s\S]*?<% } %>/
    )
    expect(js).toContain('/api/recepciones')
    expect(js).toContain('if (recepcionesList)')
    expect(html).toContain('data-can-gestionar=')
    expect(html).toContain('id="detalle-ord-totales"')
    expect(js).toContain('detalle-ord-totales')
    expect(html).toContain('class="dlg-header"')
    expect(js).toContain('detalle-grid')
    expect(read('src/emails/index.js')).toContain('ordenCompra')
    expect(read('src/emails/templates/ordenCompra.template.js')).toContain('Orden de Compra')
    expect(read('src/modules/compras/routes/ordenes.routes.js')).toContain('enviar-proveedor')
    expect(read('src/modules/compras/services/ordenes.service.js')).toContain(
      'enviarOrdenProveedor'
    )
    expect(read('package.json')).toContain('pdfkit')
    expect(html).toContain('id="ord-enviar-proveedor"')
    expect(js).toContain('ord-enviar-proveedor')
    expect(js).toContain('enviar-proveedor')
    expect(js).toContain('btn.disabled = true')
    expect(js).toContain('btn.disabled = false')
    expect(html).toMatch(/#orden-detalle \.dlg-footer #ord-enviar-proveedor/)
    expect(read('src/emails/index.js')).not.toContain('solicitudTemplate')
    expect(html).toContain('id="ord-descargar-pdf"')
    expect(js).toContain('ord-descargar-pdf')
    expect(js.match(/\/api\/ordenes\/\$\{o\.id\}\/pdf/g) || []).toHaveLength(1)
    expect(read('src/modules/compras/routes/ordenes.routes.js')).toContain('/:id/pdf')
    expect(read('src/modules/compras/services/ordenes.service.js')).toContain('getOrdenPdf')
    expect(js).toContain('canManage')
    expect(js).toContain('if (nuevaBtn)')

    expect(read('package.json')).toContain('public/js/ordenes.js')
  })

  it('recepciones view ships shell and flows', () => {
    const html = read('src/views/app/recepciones.ejs')
    expect(html).toContain('data-view="recepciones-view"')
    expect(html).toContain('<tbody></tbody>')
    expect(html).toContain('empty-state')
    expect(html).toContain('Nueva recepción')

    const js = read('public/js/recepciones.js')
    expect(js).toContain('/api/recepciones')
    expect(js).toContain('estado')
    expect(js).toContain('data-rc-cantidad')
    expect(js).toContain('state.total = data.total')
    expect(js).toContain('state.page * state.limit < state.total')
    // review: modo edición (updateRecepcion) + prefill de pendiente real
    expect(js).toContain("method: 'PATCH'")
    expect(js).toContain('pendiente')
    expect(js).toContain('formatDateOnly')
    expect(js).toContain('/api/recepciones/opciones-ordenes')
    // selector de almacén en el alta (requerido para productos inventariables)
    expect(html).toContain('id="recepcion-almacen"')
    expect(js).toContain('/api/almacenes/opciones?empresa_id=')
    expect(js).toContain('almacen_id:')
    // diálogos con CSS scoped: sin esto el contenido desborda el <dialog>
    // (ancho fit-content + .accion-fila flex sin min-width:0), ver capturas
    expect(html).toMatch(/#recepcion-dialog\s*\{[^}]*width:\s*min\(760px,\s*95vw\)/)
    expect(html).toMatch(/#recepcion-detalle\s*\{[^}]*width:\s*min\(900px,\s*95vw\)/)
    expect(html).toContain('class="dlg-header"')
    expect(html).toContain('class="dlg-body"')
    expect(html).toContain('class="dlg-footer"')
    expect(html).toContain('class="tabla-scroll"')
    expect(html).toContain('overflow-x: hidden')
    expect(html).toContain('@media (max-width: 640px)')
    // cerrar la orden desde el detalle: botón gateado por permiso en EJS,
    // visible en runtime solo con orden enviada + recepción completa
    expect(html).toContain("includes('ordenes:gestionar')")
    expect(html).toMatch(
      /includes\('ordenes:gestionar'\)[\s\S]*?id="rc-completar"[\s\S]*?Completar orden/
    )
    expect(js).toContain('rc-completar')
    expect(js).toContain('detalle-grid')
    expect(js).toMatch(/\/api\/ordenes\/\$\{[^}]+\}\/completar/)
    expect(js).toContain("r.estado === 'completa'")
    expect(js).toContain("r.orden.estado === 'enviada'")

    expect(read('package.json')).toContain('public/js/recepciones.js')
  })

  it('views have no inline event handlers or javascript: hrefs, and CSP drops scriptSrcAttr', () => {
    const walk = (dir) =>
      readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = join(dir, entry.name)
        return entry.isDirectory() ? walk(full) : [full]
      })
    const ejsFiles = walk(join(paths.root, 'src/views')).filter((f) => f.endsWith('.ejs'))
    const handlerRe =
      /\son(click|change|input|submit|keydown|keyup|mouseover|mouseout|focus|blur)\s*=/i
    for (const file of ejsFiles) {
      const content = readFileSync(file, 'utf8')
      expect({ file, match: content.match(handlerRe)?.[0] }).toEqual({ file, match: undefined })
      expect(content).not.toContain('href="javascript:')
      // Todo <script> inline debe llevar nonce
      for (const tag of content.match(/<script(?![^>]*\bsrc=)[^>]*>/gi) || []) {
        expect(tag).toContain('nonce=')
      }
    }
    expect(read('src/server/server.mjs')).not.toContain('scriptSrcAttr')
  })

  it('service worker ships bumped cache and version for recepciones', () => {
    const sw = read('public/service-worker.js')
    expect(sw).toMatch(/CACHE_NAME = 'ordenes-compra-v\d+'/)
    expect(sw).toMatch(/VERSION = '1\.\d+\.\d+'/)
  })

  it('topbar shows brand, user and logout without secrets', () => {
    const topbar = read('src/views/partials/topbar.ejs')
    expect(topbar).toContain('logo.svg')
    expect(topbar).toContain('btn-logout')
    expect(topbar).toContain('usuario.usuario')
    expect(topbar).not.toContain('password')
    for (const view of ['landing', 'usuarios', 'roles', 'permisos']) {
      expect(read(`src/views/app/${view}.ejs`)).toContain("include('../partials/topbar')")
    }
  })

  it('shell.js wires collapse persistence and logout', () => {
    const shell = read('public/js/shell.js')
    expect(shell).toContain('sidebar-collapsed')
    expect(shell).toContain('/api/usuarios/logout')
    expect(shell).toContain('location.href')
    expect(read('src/views/partials/bottom-scripts.ejs')).toContain('/js/shell.js')
    expect(read('src/views/partials/sidebar.ejs')).toContain('btn-collapse')
    expect(read('package.json')).toContain('public/js/shell.js')
  })

  it('shell.js only redirects after a confirmed logout', () => {
    const shell = read('public/js/shell.js')
    expect(shell).toContain('res.ok')
    expect(shell).not.toContain('finally')
  })

  it('collapsed sidebar links keep accessible names', () => {
    const sidebar = read('src/views/partials/sidebar.ejs')
    expect(sidebar).toContain('title="Usuarios"')
    expect(sidebar).toContain('title="Roles"')
    expect(sidebar).toContain('title="Permisos"')
  })

  it('sidebar has catalog sections and all catalog routes', () => {
    const sidebar = read('src/views/partials/sidebar.ejs')
    expect(sidebar).toContain('Sistema')
    expect(sidebar).toContain('Catálogos')
    const hrefs = [
      '/app/proveedores',
      '/app/productos',
      '/app/servicios',
      '/app/unidades-medida',
      '/app/almacenes',
      '/app/centros-costos',
      '/app/condiciones-pago',
      '/app/monedas',
      '/app/temporadas',
      '/app/regimenes-fiscales',
      '/app/empresas'
    ]
    for (const href of hrefs) {
      expect(sidebar).toContain(`href="${href}"`)
      expect(read('src/server/viewRoutes.js')).toContain(`'${href}'`)
    }
    expect(read('src/server/viewRoutes.js').match(/viewRoute\(/g)).toHaveLength(24)
    // FA4.7 build lacks fa-box/fa-ruler — use glyphs that exist in the vendored CSS
    expect(sidebar).toContain('fa-cube')
    expect(sidebar).toContain('fa-arrows-h')
    expect(sidebar).not.toContain('fa-box"')
    expect(sidebar).not.toContain('fa-ruler"')
    // Compras section (solicitudes + cotizaciones + presupuestos)
    expect(sidebar).toContain('Compras')
    expect(sidebar).toContain('fa-shopping-cart')
    expect(sidebar).toContain('href="/app/solicitudes"')
    expect(read('src/server/viewRoutes.js')).toContain("'/app/solicitudes'")
    expect(sidebar).toContain('fa-exchange')
    expect(sidebar).toContain('href="/app/cotizaciones"')
    expect(read('src/server/viewRoutes.js')).toContain("'/app/cotizaciones'")
    expect(sidebar).toContain('fa-balance-scale')
    expect(sidebar).toContain('href="/app/presupuestos"')
    expect(read('src/server/viewRoutes.js')).toContain("'/app/presupuestos'")
    expect(sidebar).toContain('href="/app/inventario"')
    expect(read('src/server/viewRoutes.js')).toContain("'/app/inventario'")
    expect(sidebar).toContain('fa-clipboard')
    expect(sidebar).toContain('href="/app/ordenes"')
    expect(read('src/server/viewRoutes.js')).toContain("'/app/ordenes'")
    expect(sidebar).toContain('fa-inbox')
    expect(sidebar).toContain('href="/app/recepciones"')
    expect(read('src/server/viewRoutes.js')).toContain("'/app/recepciones'")
  })

  it('app views have no mojibake', () => {
    const views = [
      'landing',
      'usuarios',
      'roles',
      'permisos',
      'proveedores',
      'productos',
      'servicios',
      'unidades-medida',
      'almacenes',
      'centros-costos',
      'condiciones-pago',
      'monedas',
      'temporadas',
      'cotizaciones',
      'presupuestos',
      'ordenes',
      'recepciones'
    ]
    for (const view of views) {
      expect(read(`src/views/app/${view}.ejs`)).not.toContain('Ã')
    }
  })

  it('every view JS clamps pagination against total', () => {
    const files = [
      'usuarios',
      'roles',
      'permisos',
      'proveedores',
      'monedas',
      'temporadas',
      'unidades-medida',
      'condiciones-pago',
      'productos',
      'servicios',
      'almacenes',
      'centros-costos',
      'solicitudes',
      'cotizaciones',
      'presupuestos',
      'ordenes',
      'recepciones'
    ]
    for (const file of files) {
      const js = read(`public/js/${file}.js`)
      expect(js).toContain('state.total = data.total')
      expect(js).toContain('state.page * state.limit < state.total')
      expect(js).toContain('Math.ceil(state.total / state.limit)')
    }
  })

  it('project files (non-vendor) have no mojibake', () => {
    const files = ['public/service-worker.js', 'public/offline.html']
    for (const file of files) {
      expect(read(file)).not.toContain('Ã')
    }
  })

  it('admin head pre-applies collapsed sidebar before paint', () => {
    const head = read('src/views/partials/head.ejs')
    expect(head).toContain('nonce=')
    expect(head).toContain('dataset.sidebar')
    expect(head).toContain('sidebar-collapsed')
  })

  it('shell.js syncs toggle label and aria state', () => {
    const shell = read('public/js/shell.js')
    expect(shell).toContain('aria-expanded')
    expect(shell).toContain('Expandir menú')
  })

  it('api.js centralizes CSRF header and auth redirect', () => {
    const api = read('public/js/api.js')
    expect(api).toContain('x-csrf-token')
    expect(api).toContain("location.href = '/'")
    expect(api).toContain('response.status === 401')
    expect(api).not.toContain('status === 403')
  })

  it('api.js stops callers after auth redirect', () => {
    const api = read('public/js/api.js')
    expect(api).toMatch(/location\.href = '\/'[\s\S]{0,80}throw/)
  })

  it('permisos modal does not rebind listeners', () => {
    const src = read('public/js/permisos.js')
    const start = src.indexOf('const fillCatalogo')
    const end = src.indexOf('const openCreate')
    expect(start).toBeGreaterThan(-1)
    expect(end).toBeGreaterThan(start)
    expect(src.slice(start, end)).not.toContain('addEventListener')
    expect((src.match(/contenedorAcciones\.addEventListener\('click'/g) || []).length).toBe(1)
  })

  it('pagination clamps to total in every view', () => {
    for (const file of ['usuarios', 'roles', 'permisos']) {
      const src = read(`public/js/${file}.js`)
      expect(src).toContain('state.total = data.total')
      expect(src).toContain('state.page * state.limit < state.total')
    }
  })

  it('role select keeps inactive roles for editing', () => {
    const src = read('public/js/usuarios.js')
    expect(src).not.toContain('.filter((rol) => rol.activo)')
    expect(src).toContain('(inactivo)')
    expect(src).toContain('disabled')
  })
})

describeDb('app views HTTP', () => {
  afterAll(() => cleanupFixtures(['appview-']))

  it('renders the menu only for permitted users and guards view routes', async () => {
    setupAssociations()
    const suffix = Date.now()

    const limitedRol = await Rol.create({ nombre: `appview-limited-${suffix}` })
    const limitedUser = await Usuario.create({
      nombre_completo: 'App View Limited',
      usuario: `appview-limited-${suffix}`,
      password: 'Secret123!',
      rol_id: limitedRol.id
    })

    const approverRol = await Rol.create({ nombre: `appview-approver-${suffix}` })
    const [orderApprovalPermission] = await Permiso.findOrCreate({
      where: { nombre: 'ordenes:aprobar' }
    })
    await RolPermiso.findOrCreate({
      where: { rol_id: approverRol.id, permiso_id: orderApprovalPermission.id }
    })
    const approverUser = await Usuario.create({
      nombre_completo: 'App View Approver',
      usuario: `appview-approver-${suffix}`,
      password: 'Secret123!',
      rol_id: approverRol.id
    })

    const purchaseApproverRole = await Rol.create({
      nombre: `appview-purchase-approver-${suffix}`
    })
    for (const nombre of ['solicitudes:aprobar', 'cotizaciones:seleccionar']) {
      const [permiso] = await Permiso.findOrCreate({ where: { nombre } })
      await RolPermiso.findOrCreate({
        where: { rol_id: purchaseApproverRole.id, permiso_id: permiso.id }
      })
    }
    const purchaseApproverUser = await Usuario.create({
      nombre_completo: 'App View Purchase Approver',
      usuario: `appview-purchase-approver-${suffix}`,
      password: 'Secret123!',
      rol_id: purchaseApproverRole.id
    })

    const adminRol = await Rol.create({ nombre: `appview-admin-${suffix}` })
    const ALL_PERMS = [
      'usuarios:gestionar',
      'roles:gestionar',
      'permisos:gestionar',
      'proveedores:gestionar',
      'productos:gestionar',
      'servicios:gestionar',
      'unidades_medida:gestionar',
      'almacenes:gestionar',
      'centros_costos:gestionar',
      'condiciones_pago:gestionar',
      'monedas:gestionar',
      'solicitudes:gestionar',
      'solicitudes:aprobar',
      'cotizaciones:gestionar',
      'cotizaciones:seleccionar',
      'presupuestos:gestionar',
      'ordenes:gestionar',
      'ordenes:aprobar',
      'recepciones:gestionar'
    ]
    for (const nombre of ALL_PERMS) {
      const [permiso] = await Permiso.findOrCreate({ where: { nombre } })
      await RolPermiso.findOrCreate({ where: { rol_id: adminRol.id, permiso_id: permiso.id } })
    }
    const adminUser = await Usuario.create({
      nombre_completo: 'App View Admin',
      usuario: `appview-admin-${suffix}`,
      password: 'Secret123!',
      rol_id: adminRol.id
    })

    const sectionRol = await Rol.create({ nombre: `appview-section-${suffix}` })
    const [onlyProducto] = await Permiso.findOrCreate({ where: { nombre: 'productos:gestionar' } })
    await RolPermiso.findOrCreate({
      where: { rol_id: sectionRol.id, permiso_id: onlyProducto.id }
    })
    const sectionUser = await Usuario.create({
      nombre_completo: 'App View Section',
      usuario: `appview-section-${suffix}`,
      password: 'Secret123!',
      rol_id: sectionRol.id
    })

    const app = express()
    app.set('views', paths.views)
    app.set('view engine', 'ejs')
    app.use(cookieParser())
    app.use(express.json())
    app.use(csrfProtection)
    app.get('/', (_req, res) => res.send('ok'))
    registerViewRoutes(app)
    app.use('/api/usuarios', usuariosModuleRouter)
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
      return { csrf, token, headers: { Cookie: `csrf_token=${csrf}; access_token=${token}` } }
    }

    try {
      const anon = await fetch(`${base}/app`)
      expect(anon.status).toBe(403)

      const limited = await login(limitedUser)
      const limitedLanding = await fetch(`${base}/app`, { headers: limited.headers })
      expect(limitedLanding.status).toBe(200)
      const limitedHtml = await limitedLanding.text()
      expect(limitedHtml).not.toContain('/app/usuarios')
      expect(limitedHtml).not.toContain('/app/roles')
      expect(limitedHtml).not.toContain('/app/permisos')
      expect(limitedHtml).not.toContain('/app/cotizaciones')
      expect(limitedHtml).not.toContain('/app/presupuestos')
      expect(limitedHtml).not.toContain('/app/ordenes')

      const approver = await login(approverUser)
      const approverLanding = await fetch(`${base}/app`, { headers: approver.headers })
      expect(approverLanding.status).toBe(200)
      expect(await approverLanding.text()).toContain('/app/ordenes')
      const approverOrdersView = await fetch(`${base}/app/ordenes`, {
        headers: approver.headers,
        redirect: 'manual'
      })
      expect(approverOrdersView.status).toBe(200)
      expect(await approverOrdersView.text()).toContain('ordenes-view')

      const purchaseApprover = await login(purchaseApproverUser)
      const purchaseLanding = await fetch(`${base}/app`, { headers: purchaseApprover.headers })
      const purchaseLandingHtml = await purchaseLanding.text()
      expect(purchaseLandingHtml).toContain('/app/solicitudes')
      expect(purchaseLandingHtml).toContain('/app/cotizaciones')
      const solicitudesViewForApprover = await fetch(`${base}/app/solicitudes`, {
        headers: purchaseApprover.headers,
        redirect: 'manual'
      })
      expect(solicitudesViewForApprover.status).toBe(200)
      // la capacidad real es el botón de alta (el título del diálogo es markup estático)
      expect(await solicitudesViewForApprover.text()).not.toContain('id="solicitudes-nueva"')
      const cotizacionesViewForApprover = await fetch(`${base}/app/cotizaciones`, {
        headers: purchaseApprover.headers,
        redirect: 'manual'
      })
      expect(cotizacionesViewForApprover.status).toBe(200)
      expect(await cotizacionesViewForApprover.text()).not.toContain('id="cotizaciones-nueva"')
      expect(limitedHtml).not.toContain('/app/recepciones')

      const bounced = await fetch(`${base}/app/usuarios`, {
        headers: limited.headers,
        redirect: 'manual'
      })
      expect(bounced.status).toBe(302)
      expect(bounced.headers.get('location')).toBe('/app')

      const admin = await login(adminUser)
      const adminLanding = await fetch(`${base}/app`, { headers: admin.headers })
      expect(adminLanding.status).toBe(200)
      const adminHtml = await adminLanding.text()
      expect(adminHtml).toContain('/app/usuarios')
      expect(adminHtml).toContain('/app/roles')
      expect(adminHtml).toContain('/app/permisos')
      expect(adminHtml).toContain('Catálogos')
      expect(adminHtml).toContain('/app/productos')
      expect(adminHtml).toContain('/app/monedas')
      expect(adminHtml).toContain('Compras')
      expect(adminHtml).toContain('/app/solicitudes')
      expect(adminHtml).toContain('/app/cotizaciones')
      expect(adminHtml).toContain('/app/presupuestos')
      expect(adminHtml).toContain('/app/ordenes')
      expect(adminHtml).toContain('/app/recepciones')

      // minor#9: section headers only render when the section has any permission
      const section = await login(sectionUser)
      const sectionLanding = await fetch(`${base}/app`, { headers: section.headers })
      expect(sectionLanding.status).toBe(200)
      const sectionHtml = await sectionLanding.text()
      expect(sectionHtml).toContain('Catálogos')
      expect(sectionHtml).toContain('/app/productos')
      expect(sectionHtml).not.toContain('Sistema</li>')
      expect(sectionHtml).not.toContain('/app/usuarios')
      expect(sectionHtml).not.toContain('Compras</li>')
      expect(sectionHtml).not.toContain('/app/solicitudes')

      const allowed = await fetch(`${base}/app/usuarios`, {
        headers: admin.headers,
        redirect: 'manual'
      })
      expect(allowed.status).toBe(200)
      const usuariosHtml = await allowed.text()
      expect(usuariosHtml).toContain('usuarios-view')
      expect(usuariosHtml).toContain('Nuevo usuario')

      for (const path of [
        '/app/roles',
        '/app/permisos',
        '/app/solicitudes',
        '/app/cotizaciones',
        '/app/presupuestos',
        '/app/ordenes',
        '/app/recepciones'
      ]) {
        const bouncedView = await fetch(`${base}${path}`, {
          headers: limited.headers,
          redirect: 'manual'
        })
        expect(bouncedView.status).toBe(302)
        expect(bouncedView.headers.get('location')).toBe('/app')
      }

      const rolesView = await fetch(`${base}/app/roles`, {
        headers: admin.headers,
        redirect: 'manual'
      })
      expect(rolesView.status).toBe(200)
      expect(await rolesView.text()).toContain('roles-view')

      const permisosView = await fetch(`${base}/app/permisos`, {
        headers: admin.headers,
        redirect: 'manual'
      })
      expect(permisosView.status).toBe(200)
      expect(await permisosView.text()).toContain('permisos-view')

      const solicitudesView = await fetch(`${base}/app/solicitudes`, {
        headers: admin.headers,
        redirect: 'manual'
      })
      expect(solicitudesView.status).toBe(200)
      expect(await solicitudesView.text()).toContain('solicitudes-view')

      const cotizacionesView = await fetch(`${base}/app/cotizaciones`, {
        headers: admin.headers,
        redirect: 'manual'
      })
      expect(cotizacionesView.status).toBe(200)
      expect(await cotizacionesView.text()).toContain('cotizaciones-view')

      const presupuestosView = await fetch(`${base}/app/presupuestos`, {
        headers: admin.headers,
        redirect: 'manual'
      })
      expect(presupuestosView.status).toBe(200)
      expect(await presupuestosView.text()).toContain('presupuestos-view')

      const ordenesView = await fetch(`${base}/app/ordenes`, {
        headers: admin.headers,
        redirect: 'manual'
      })
      expect(ordenesView.status).toBe(200)
      expect(await ordenesView.text()).toContain('ordenes-view')

      const recepcionesView = await fetch(`${base}/app/recepciones`, {
        headers: admin.headers,
        redirect: 'manual'
      })
      expect(recepcionesView.status).toBe(200)
      expect(await recepcionesView.text()).toContain('recepciones-view')

      const logoutRes = await fetch(`${base}/api/usuarios/logout`, {
        method: 'POST',
        headers: { ...admin.headers, 'x-csrf-token': admin.csrf }
      })
      expect(logoutRes.status).toBe(200)
      expect(logoutRes.headers.get('set-cookie')).toContain('access_token=;')
      const meAfterLogout = await fetch(`${base}/api/usuarios/me`, {
        headers: { Cookie: `csrf_token=${admin.csrf}` }
      })
      expect(meAfterLogout.status).toBe(403)
    } finally {
      server.close()
    }
  })

  it('renders landing even with no render locals', async () => {
    const bareApp = express()
    bareApp.set('views', paths.views)
    bareApp.set('view engine', 'ejs')
    bareApp.get('/bare', (_req, res) => res.render('app/landing'))
    const bareServer = bareApp.listen(0)
    try {
      const bareRes = await fetch(`http://127.0.0.1:${bareServer.address().port}/bare`)
      expect(bareRes.status).toBe(200)
    } finally {
      bareServer.close()
    }
  })

  it('rejects an expired access token on view routes', async () => {
    const app = express()
    app.set('views', paths.views)
    app.set('view engine', 'ejs')
    app.use(cookieParser())
    registerViewRoutes(app)
    const server = app.listen(0)
    try {
      const expired = await new SignJWT({
        id: 999999,
        usuario: 'expired',
        rol: 'admin',
        rol_id: 1
      })
        .setProtectedHeader({ alg: 'HS256' })
        .setExpirationTime('-1m')
        .sign(new TextEncoder().encode(process.env.SECRET_JWT_KEY))
      const expiredRes = await fetch(`http://127.0.0.1:${server.address().port}/app`, {
        headers: { Cookie: `access_token=${expired}` },
        redirect: 'manual'
      })
      expect(expiredRes.status).toBe(401)
    } finally {
      server.close()
    }
  })

  it('view routes re-validate user activity and rol freshness', async () => {
    setupAssociations()
    const suffix = Date.now()

    const rolConPermiso = await Rol.create({ nombre: `appview-fresh-rol-${suffix}` })
    const [permiso] = await Permiso.findOrCreate({ where: { nombre: 'usuarios:gestionar' } })
    await RolPermiso.findOrCreate({ where: { rol_id: rolConPermiso.id, permiso_id: permiso.id } })
    const rolSinPermiso = await Rol.create({ nombre: `appview-fresh-empty-${suffix}` })
    const user = await Usuario.create({
      nombre_completo: 'App View Fresh',
      usuario: `appview-fresh-${suffix}`,
      password: 'Secret123!',
      rol_id: rolConPermiso.id
    })

    const app = express()
    app.set('views', paths.views)
    app.set('view engine', 'ejs')
    app.use(cookieParser())
    app.use(express.json())
    app.use(csrfProtection)
    app.get('/', (_req, res) => res.send('ok'))
    registerViewRoutes(app)
    app.use('/api/usuarios', usuariosModuleRouter)
    const server = app.listen(0)
    const base = `http://127.0.0.1:${server.address().port}`

    try {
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
      const headers = { Cookie: `csrf_token=${csrf}; access_token=${token}` }

      // JWT vigente con rol con permisos -> menu presente
      const fresh = await fetch(`${base}/app`, { headers, redirect: 'manual' })
      expect(fresh.status).toBe(200)
      expect(await fresh.text()).toContain('/app/usuarios')

      // (a) usuario desactivado con JWT valido -> rechazado en vista
      await Usuario.update({ activo: false }, { where: { id: user.id } })
      const deactivated = await fetch(`${base}/app`, { headers, redirect: 'manual' })
      expect(deactivated.status).toBe(403)
      await Usuario.update({ activo: true }, { where: { id: user.id } })

      // (b) rol cambiado en DB tras emitir el JWT -> menu refleja el rol nuevo
      await user.update({ rol_id: rolSinPermiso.id })
      const switched = await fetch(`${base}/app`, { headers, redirect: 'manual' })
      expect(switched.status).toBe(200)
      expect(await switched.text()).not.toContain('/app/usuarios')
    } finally {
      server.close()
    }
  })
})
