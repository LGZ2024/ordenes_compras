import { RegimenFiscal } from '../../models/regimenes_fiscales.js'

// Catálogo SAT de regímenes fiscales (el mismo que siembra la migración
// 20261217070000 + RESICO 626 de 20261217120000). Idempotente: garantiza las
// 24 filas oficiales en cualquier BD, incluso si la migración no corrió.
const REGIMENES = [
  ['605', 'Sueldos y Salarios e Ingresos Asimilados a Salarios', 'fisica'],
  ['606', 'Arrendamiento', 'fisica'],
  ['608', 'Demás ingresos', 'fisica'],
  ['611', 'Ingresos por Dividendos (socios y accionistas)', 'fisica'],
  ['612', 'Personas Físicas con Actividades Empresariales y Profesionales', 'fisica'],
  ['614', 'Ingresos por intereses', 'fisica'],
  ['615', 'Régimen de los ingresos por obtención de premios', 'fisica'],
  ['616', 'Sin obligaciones fiscales', 'fisica'],
  ['621', 'Incorporación Fiscal', 'fisica'],
  ['622', 'Actividades Agrícolas, Ganaderas, Silvícolas y Pesqueras', 'fisica'],
  ['626', 'Régimen Simplificado de Confianza', 'fisica'],
  ['629', 'De los Regímenes Fiscales Preferentes y de las Empresas Multinacionales', 'fisica'],
  ['630', 'Enajenación de acciones en bolsa de valores', 'fisica'],
  ['601', 'General de Ley Personas Morales', 'moral'],
  ['603', 'Personas Morales con Fines no Lucrativos', 'moral'],
  ['607', 'Régimen de Enajenación o Adquisición de Bienes', 'moral'],
  ['609', 'Consolidación', 'moral'],
  ['620', 'Sociedades Cooperativas de Producción que optan por diferir sus ingresos', 'moral'],
  ['622', 'Actividades Agrícolas, Ganaderas, Silvícolas y Pesqueras', 'moral'],
  ['623', 'Opcional para Grupos de Sociedades', 'moral'],
  ['624', 'Coordinados', 'moral'],
  ['626', 'Régimen Simplificado de Confianza', 'moral'],
  ['628', 'Hidrocarburos', 'moral'],
  ['610', 'Residentes en el Extranjero sin Establecimiento Permanente en México', 'extranjero']
]

export async function up() {
  for (const [codigo, nombre, tipo_persona] of REGIMENES) {
    await RegimenFiscal.findOrCreate({
      where: { codigo, tipo_persona },
      defaults: { codigo, nombre, tipo_persona, activo: true }
    })
  }
}
