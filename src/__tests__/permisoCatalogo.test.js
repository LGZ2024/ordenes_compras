import { describe, expect, it } from '@jest/globals'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { paths } from '../config/paths.js'
import { CATALOGO_PERMISOS } from '../shared/permisos/otorgarPermisosAdmin.js'

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name)
    return entry.isDirectory() ? walk(full) : [full]
  })

describe('catálogo de permisos master', () => {
  it('todo permiso usado en rutas, servidor, vistas o JS está en el catálogo', () => {
    const enCatalogo = new Set(CATALOGO_PERMISOS.map((p) => p.permiso))
    const fuentes = [
      ...walk(join(paths.root, 'src/modules')),
      ...walk(join(paths.root, 'src/server')),
      ...walk(join(paths.root, 'src/views')),
      ...walk(join(paths.root, 'public/js'))
    ].filter((f) => f.endsWith('.js') || f.endsWith('.ejs'))
    const usados = new Set()
    const re = /'([a-z_]+:(?:gestionar|aprobar|seleccionar|solicitar))'/g
    for (const file of fuentes) {
      for (const match of readFileSync(file, 'utf8').matchAll(re)) usados.add(match[1])
    }
    const faltantes = [...usados].filter((p) => !enCatalogo.has(p))
    expect(faltantes).toEqual([])
  })

  it('el catálogo no trae duplicados ni formatos inválidos', () => {
    const nombres = CATALOGO_PERMISOS.map((p) => p.permiso)
    expect(new Set(nombres).size).toBe(nombres.length)
    for (const nombre of nombres)
      expect(nombre).toMatch(/^[a-z_]+:(gestionar|aprobar|seleccionar|solicitar)$/)
  })
})
