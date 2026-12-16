import { describe, expect, it } from '@jest/globals'
import { setupAssociations } from '../../../config/modelAssociations.js'
import { Usuario } from '../../../models/usuarios.js'
import { Rol } from '../../../models/roles.js'
import { Permiso } from '../../../models/permisos.js'
import { Empresa } from '../../../models/empresas.js'
import { PermisoAccion } from '../../../models/permiso_acciones.js'
import { SolicitudCompra } from '../../../models/solicitudes_compras.js'
import { ConceptoSolicitud } from '../../../models/conceptos_solicituds.js'
import { SolicitudAprobacion } from '../../../models/solicitud_aprobaciones.js'
import { Cotizacion } from '../../../models/cotizaciones.js'
import { ConceptoCotizacion } from '../../../models/conceptos_cotizacion.js'
import { ConceptoCotizacionImpuesto } from '../../../models/conceptos_cotizacion_impuestos.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('users/RBAC associations', () => {
  it('defines the aliases used by the module', () => {
    setupAssociations()
    expect(Usuario.associations.rol).toBeDefined()
    expect(Usuario.associations.empresas).toBeDefined()
    expect(Rol.associations.usuarios).toBeDefined()
    expect(Rol.associations.permisos).toBeDefined()
    expect(Permiso.associations.roles).toBeDefined()
    expect(Permiso.associations.permisoAcciones).toBeDefined()
    expect(Empresa.associations.usuarios).toBeDefined()
    expect(PermisoAccion.associations.modulo).toBeDefined()
    expect(PermisoAccion.associations.accion).toBeDefined()
  })

  it('defines the solicitudes associations', () => {
    setupAssociations()
    expect(SolicitudCompra.associations.solicitante).toBeDefined()
    expect(SolicitudCompra.associations.empresa).toBeDefined()
    expect(SolicitudCompra.associations.centroCosto).toBeDefined()
    expect(SolicitudCompra.associations.conceptos).toBeDefined()
    expect(SolicitudCompra.associations.aprobaciones).toBeDefined()
    expect(ConceptoSolicitud.associations.unidadMedida).toBeDefined()
    expect(ConceptoSolicitud.associations.solicitud).toBeDefined()
    expect(SolicitudAprobacion.associations.aprobador).toBeDefined()
    expect(Usuario.associations.solicitudes).toBeDefined()
  })

  it('defines the cotizaciones associations', () => {
    setupAssociations()
    expect(Cotizacion.associations.solicitud).toBeDefined()
    expect(Cotizacion.associations.proveedor).toBeDefined()
    expect(Cotizacion.associations.condicionPago).toBeDefined()
    expect(Cotizacion.associations.cotizacionAnterior).toBeDefined()
    expect(Cotizacion.associations.conceptos).toBeDefined()
    expect(ConceptoCotizacion.associations.cotizacion).toBeDefined()
    expect(ConceptoCotizacion.associations.conceptoSolicitud).toBeDefined()
    expect(ConceptoCotizacion.associations.unidadMedida).toBeDefined()
    expect(ConceptoCotizacion.associations.impuestosDetalle).toBeDefined()
    expect(ConceptoCotizacionImpuesto.associations.conceptoCotizacion).toBeDefined()
  })
})
