import { readFileSync } from 'fs'
import { join } from 'path'
import { describe, expect, it } from '@jest/globals'
import { paths } from '../config/paths.js'

const read = (rel) => readFileSync(join(paths.root, rel), 'utf8')

const GLOBAL_VIEWS = [
  'proveedores',
  'monedas',
  'unidades-medida',
  'condiciones-pago',
  'productos',
  'servicios'
]
const SCOPED_VIEWS = ['almacenes', 'centros-costos']

describe('catalogs views (global)', () => {
  it('ships view shell with empty state for each global catalog', () => {
    for (const view of GLOBAL_VIEWS) {
      const html = read(`src/views/app/${view}.ejs`)
      expect(html).toContain(`data-view="${view}-view"`)
      expect(html).toContain('<tbody></tbody>')
      expect(html).toContain('empty-state')
      expect(html).toContain('table-wrap')
      expect(html).toContain("include('../partials/topbar')")
    }
  })

  it('ships JS calling the right endpoints with pagination state', () => {
    const endpoints = {
      proveedores: '/api/proveedores',
      monedas: '/api/monedas',
      'unidades-medida': '/api/unidades-medida',
      'condiciones-pago': '/api/condiciones-pago',
      productos: '/api/productos',
      servicios: '/api/servicios'
    }
    for (const view of GLOBAL_VIEWS) {
      const js = read(`public/js/${view}.js`)
      expect(js).toContain(endpoints[view])
      expect(js).toContain('state.total')
      expect(js).toContain('apiFetch')
    }
    expect(read('public/js/proveedores.js')).toContain('/api/condiciones-pago/opciones')
  })

  it('registers the four files in lint/format globs', () => {
    const pkg = read('package.json')
    for (const view of GLOBAL_VIEWS) {
      expect(pkg).toContain(`public/js/${view}.js`)
    }
  })

  it('ships empresa-scoped views with selector and endpoints', () => {
    const endpoints = {
      almacenes: '/api/almacenes',
      'centros-costos': '/api/centros-costos'
    }
    for (const view of SCOPED_VIEWS) {
      const html = read(`src/views/app/${view}.ejs`)
      expect(html).toContain(`data-view="${view}-view"`)
      expect(html).toContain('<tbody></tbody>')
      expect(html).toContain('empty-state')
      expect(html).toContain('empresa')
      expect(html).toContain("include('../partials/topbar')")

      const js = read(`public/js/${view}.js`)
      expect(js).toContain(endpoints[view])
      expect(js).toContain('state.total')
      expect(js).toContain('/api/empresas/opciones')
      expect(js).toContain('empresa_id')
    }
    expect(read('public/js/productos.js')).toContain('/api/unidades-medida/opciones')
    expect(read('public/js/productos.js')).not.toContain('/api/monedas/opciones')
    expect(read('src/views/app/almacenes.ejs')).toContain('id="almacen-default"')
    expect(read('public/js/almacenes.js')).toContain('es_default')
  })

  it('registers the scoped files in lint/format globs', () => {
    const pkg = read('package.json')
    for (const view of SCOPED_VIEWS) {
      expect(pkg).toContain(`public/js/${view}.js`)
    }
  })

  it('proveedores view ships the Precios dialog and flows', () => {
    const html = read('src/views/app/proveedores.ejs')
    expect(html).toContain('precios-dialog')
    expect(html).toContain('precios-producto')
    expect(html).toContain('precios-precio')

    const js = read('public/js/proveedores.js')
    expect(js).toContain('data-precios')
    expect(js).toContain('/api/proveedores/')
    expect(js).toContain('precio_unitario')
    expect(js).toContain('/api/productos/opciones')
    expect(js).toContain('servicios')
    expect(js).toContain("getElementById('precios-tipo').value = preciosState.tipo")
  })

  it('dialogs ship the hidden id inputs their JS dereferences', () => {
    expect(read('src/views/app/unidades-medida.ejs')).toContain('id="unidad-id"')
    expect(read('src/views/app/condiciones-pago.ejs')).toContain('id="condicion-id"')
    expect(read('public/js/unidades-medida.js')).toContain("getElementById('unidad-id')")
    expect(read('public/js/condiciones-pago.js')).toContain("getElementById('condicion-id')")
  })
})
