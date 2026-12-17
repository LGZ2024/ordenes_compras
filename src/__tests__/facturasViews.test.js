import { readFileSync } from 'fs'
import { join } from 'path'
import { describe, expect, it } from '@jest/globals'
import { paths } from '../config/paths.js'

const read = (rel) => readFileSync(join(paths.root, rel), 'utf8')

describe('facturas views', () => {
  it('facturas.ejs ships shell, gates and editable invoice dialogs', () => {
    const html = read('src/views/app/facturas.ejs')
    expect(html).toContain('<!DOCTYPE html>')
    expect(html).toContain("include('../partials/head')")
    expect(html).toContain("include('../partials/topbar')")
    expect(html).toContain("include('../partials/sidebar')")
    expect(html).toContain('data-view="facturas-view"')
    expect(html).toContain('data-can-gestionar=')
    expect(html).toContain('data-can-aprobar=')
    expect(html).toContain("includes('facturas:gestionar')")
    expect(html).toContain("includes('facturas:aprobar')")
    expect(html).toContain('Nueva factura')
    expect(html).toContain('table-wrap')
    expect(html).toContain('<th>Pagado</th>')
    expect(html).toContain('<th>Saldo</th>')
    expect(html).toContain('empty-state')
    expect(html).toContain('<tbody></tbody>')
    expect(html).toContain('id="factura-dialog"')
    expect(html).toContain('id="factura-orden"')
    expect(html).toContain('id="factura-conceptos"')
    expect(html).toContain('id="factura-detalle"')
    expect(html).toContain('id="factura-documentos"')
    expect(html).toContain('class="dlg-header"')
    expect(html).toContain('class="dlg-footer"')
    expect(html).toContain('class="form-grid"')
    expect(html).toContain('id="factura-cerrar-x"')
    expect(html).toContain('class="factura-head"')
    expect(html).toContain('id="factura-archivo"')
    expect(html).toContain("include('../partials/bottom-scripts')")
    expect(html).toContain('/js/facturas.js')
    expect(html).not.toContain('/send')
    expect(html).not.toContain('/approve')
    expect(html).not.toContain('/reject')
  })

  it('facturas.js is a browser IIFE wired to the real API', () => {
    const src = read('public/js/facturas.js')
    expect(src).not.toMatch(/^import /m)
    expect(src).toContain('window.apiFetch')
    expect(src).toContain('/api/facturas')
    expect(src).toContain('/api/facturas/opciones-ordenes')
    expect(src).toContain('data-can-gestionar')
    expect(src).toContain('data-can-aprobar')
    expect(src).toContain('opciones-ordenes')
    expect(src).toContain('prompt(')
    expect(src).toContain('/enviar')
    expect(src).toContain('/aprobar')
    expect(src).toContain('/rechazar')
    expect(src).toContain('/cancelar')
    expect(src).toContain('state.total = data.total')
    expect(src).toContain('state.page * state.limit < state.total')
    expect(src).toContain('Math.ceil(state.total / state.limit)')
    expect(src).toContain('f.saldo')
    expect(src).toContain('f.aplicado')
    expect(src).toContain('/documentos')
    expect(src).toContain('FormData')
    expect(read('public/js/api.js')).toContain('instanceof FormData')
  })

  it('facturas route, sidebar and landing entry are wired', () => {
    const routes = read('src/server/viewRoutes.js')
    expect(routes).toContain("'/app/facturas'")
    expect(routes).toContain('facturas:aprobar')

    const sidebar = read('src/views/partials/sidebar.ejs')
    expect(sidebar).toContain('/app/facturas')
    expect(sidebar).toContain('facturas:gestionar')
    expect(sidebar).toContain('facturas:aprobar')

    const landing = read('src/views/app/landing.ejs')
    expect(landing).toContain('/app/facturas')
    expect(landing).toContain('facturas:gestionar')
  })

  it('order detail closes billing through the facturas endpoint', () => {
    const js = read('public/js/ordenes.js')
    expect(js).toContain('/api/facturas/ordenes/${ordenId}/cerrar-facturacion')
    expect(js).not.toContain('/api/facturas/${ordenId}/close')
    expect(js).toContain("getElementById('ord-facturar-cerrar')")

    const html = read('src/views/app/ordenes.ejs')
    expect(html).toContain('id="ord-facturar-cerrar"')
    expect(html).toContain("includes('facturas:gestionar')")
    expect(html).not.toContain('data-orden-id="<%= ordenId %>"')
  })

  it('service worker cache is bumped and facturas.js is tracked by tooling', () => {
    const sw = read('public/service-worker.js')
    expect(sw).toMatch(/CACHE_NAME = 'ordenes-compra-v\d+'/)
    expect(sw).toMatch(/VERSION = '1\.0\.\d+'/)

    const pkg = read('package.json')
    expect((pkg.match(/public\/js\/facturas\.js/g) || []).length).toBeGreaterThanOrEqual(3)
  })
})
