import { CentroCosto } from '../../schema/centro_costo.js'

/**
 * Utilidades para normalizar datos de importación
 */

// Mapeo de meses en español
export const MESES = {
  1: 'ENERO',
  2: 'FEBRERO',
  3: 'MARZO',
  4: 'ABRIL',
  5: 'MAYO',
  6: 'JUNIO',
  7: 'JULIO',
  8: 'AGOSTO',
  9: 'SEPTIEMBRE',
  10: 'OCTUBRE',
  11: 'NOVIEMBRE',
  12: 'DICIEMBRE'
}

// Mapeo inverso de meses
export const MESES_INVERSO = {
  jan: 'ENERO',
  feb: 'FEBRERO',
  mar: 'MARZO',
  apr: 'ABRIL',
  may: 'MAYO',
  jun: 'JUNIO',
  jul: 'JULIO',
  aug: 'AGOSTO',
  sep: 'SEPTIEMBRE',
  oct: 'OCTUBRE',
  nov: 'NOVIEMBRE',
  dec: 'DICIEMBRE',
  ene: 'ENERO',
  abr: 'ABRIL',
  ago: 'AGOSTO',
  dic: 'DICIEMBRE'
}

// Mapeo de razón social
export const RAZON_SOCIAL_MAP = {
  'MORAS FINAS': 'Moras Finas',
  'BAYAS DEL CENTRO': 'Bayas del Centro',
  BIOAGRICULTURA: 'Bioagricultura',
  'LUGAR AGRICOLA': 'Lugar Agricola',
  'LG FRUTAS': 'Lg Frutas'
}

// Mapeo de cultivos
export const CULTIVO_MAP = {
  FRAMBUESA: 'Frambueza',
  ZARZAMORA: 'Zarzamora',
  FRESA: 'Fresa',
  ARANDANO: 'Arandano',
  MAIZ: 'Maiz'
}

// Mapeo de variedades
export const VARIEDAD_MAP = {
  REBECAS: 'REBECA',
  PAULINAS: 'PAULINA',
  NORMITAS: 'NORMITA',
  MARILYN: 'MARILYN',
  BT304: 'BT304',
  MYA: 'MYA',
  LAURITAS: 'LAURITA',
  ELVIRAS: 'ELVIRA'
}

// Cache para centros de costo
let centroCostoCache = null
let centroCostoAgrianCache = null

/**
 * Cargar cache de centros de costo
 */
export async function loadCentroCostoCache() {
  if (!centroCostoCache) {
    const centros = await CentroCosto.findAll()
    centroCostoCache = new Map()
    centroCostoAgrianCache = new Map()

    centros.forEach((centro) => {
      // Cache por código (MFIMCA, etc)
      centroCostoCache.set(centro.cc, centro)

      // Cache por nombre Agrian (tal cual viene en el Excel de Driscoll's)
      if (centro.rancho_agrian) {
        // Usamos mayúsculas en la llave para búsqueda insensible
        centroCostoAgrianCache.set(centro.rancho_agrian.toString().toUpperCase().trim(), centro)
      }
    })
  }
  return { centroCostoCache, centroCostoAgrianCache }
}

/**
 * Parsear centro de costo
 * Formato: "MFIMCA - CASAS DE ALTOS-Casas de altos"
 * Extrae el código (MFIMCA) y busca en la tabla centrocoste
 */
export async function parseCentroCosto(centroCostoStr) {
  if (!centroCostoStr) return null

  // Extraer código (primera parte antes del espacio o guión)
  const codigo = centroCostoStr.split(/[\s-]/)[0].trim()

  // Cargar cache si no existe
  const { centroCostoCache } = await loadCentroCostoCache()

  // Buscar en cache
  const centro = centroCostoCache.get(codigo)
  if (centro) {
    return {
      razon_social: centro.razon_social,
      rancho: centro.rancho,
      cultivo: centro.cultivo
    }
  }

  return {
    razon_social: null,
    rancho: null,
    cultivo: null
  }
}

/**
 * Normalizar razón social
 */
export function normalizeRazonSocial(razonSocial) {
  if (!razonSocial || typeof razonSocial !== 'string') return null

  const upper = razonSocial.toUpperCase().trim()
  return RAZON_SOCIAL_MAP[upper] || razonSocial
}

/**
 * Normalizar cultivo
 */
export function normalizeCultivo(cultivo) {
  if (!cultivo || typeof cultivo !== 'string') return null

  const upper = cultivo.toUpperCase().trim()
  return CULTIVO_MAP[upper] || cultivo
}

export async function extractRanchoName(nombreRancho) {
  if (!nombreRancho) return { rancho: null, razon_social: null, cultivo: null }

  // Cargar cache
  const { centroCostoAgrianCache } = await loadCentroCostoCache()

  // Buscar coincidencia en el catálogo (Agrian -> CentroCosto Object)
  const normKey = nombreRancho.toString().toUpperCase().trim()
  const centro = centroCostoAgrianCache.get(normKey)

  if (centro) {
    return {
      rancho: centro.rancho || centro.dataValues?.rancho,
      razon_social: centro.razon_social || centro.dataValues?.razon_social,
      cultivo: centro.cultivo || centro.dataValues?.cultivo
    }
  }

  // Fallback: Si no está en el catálogo, intentar limpieza básica
  let nombre = nombreRancho.toString().replace(/^\d+/, '')
  nombre = nombre.replace(/\s+(RASP|STRAW|BLUE|BLACK)\s+\d{4}/gi, '')

  return {
    rancho: nombre.trim(),
    razon_social: null,
    cultivo: null
  }
}

/**
 * Obtener periodo fiscal (Semana, Mes, Año) basado en Domingo como inicio de semana.
 * El año y mes se determinan por el jueves de la semana (punto medio).
 * Ejemplo: 28/Dic/2025 es Semana 1 de 2026 porque el jueves de esa semana es 01/Ene/2026.
 */
export function getFiscalPeriod(fecha) {
  if (!fecha) return { semana: null, mes: null, año: null }

  const date = new Date(fecha)
  if (isNaN(date.getTime())) return { semana: null, mes: null, año: null }

  // Encontrar el jueves de la semana (Domingo-Sábado)
  // d.getDay() devuelve: 0=Dom, 1=Lun, ..., 6=Sab
  const target = new Date(date.getTime())
  const day = target.getDay()
  // Offset para llegar al jueves (dia 4): Dom(0)->+4, Lun(1)->+3, ..., Jue(4)->+0, ..., Sab(6)->-2
  target.setDate(target.getDate() + (4 - day))

  const año = target.getFullYear()
  const mes = MESES[target.getMonth() + 1]

  // Encontrar el primer jueves del año fiscal
  const firstDayOfYear = new Date(año, 0, 1)
  const firstThursday = new Date(año, 0, 1)
  // El primer jueves es el 1 de enero + el ajuste para llegar al jueves
  firstThursday.setDate(1 + ((4 - firstDayOfYear.getDay() + 7) % 7))

  const weekNo = Math.floor(
    (target.getTime() - firstThursday.getTime()) / (7 * 24 * 60 * 60 * 1000) + 1
  )

  return { semana: weekNo, mes, año }
}

/**
 * Obtener mes desde fecha (Calendario Real)
 */
export function getMesFromDate(fecha) {
  if (!fecha) return null
  const date = new Date(fecha)
  const month = date.getMonth() + 1
  return MESES[month]
}

/**
 * Obtener año desde fecha (Calendario Real)
 */
export function getAñoFromDate(fecha) {
  if (!fecha) return null
  const date = new Date(fecha)
  return date.getFullYear()
}

/**
 * Obtener semana desde fecha (Fiscal Sunday-start)
 */
export function getSemanaFromDate(fecha) {
  return getFiscalPeriod(fecha).semana
}

/**
 * Convertir mes corto a mes completo
 * Ejemplo: "sep" -> "SEPTIEMBRE"
 */
export function convertShortMonthToFull(shortMonth) {
  if (!shortMonth) return null

  const lower = shortMonth.toLowerCase().trim()
  return MESES_INVERSO[lower] || null
}

/**
 * Normalizar fecha desde Excel
 * Excel puede devolver Date object o string
 */
export function normalizeExcelDate(excelDate) {
  if (!excelDate) return null

  // 1. Si ya es un Date object
  if (excelDate instanceof Date) {
    if (isNaN(excelDate.getTime())) return null
    return excelDate
  }

  // 2. Si es un número (formato serial de Excel)
  if (typeof excelDate === 'number') {
    const date = new Date(Math.round((excelDate - 25569) * 86400 * 1000))
    if (!isNaN(date.getTime())) {
      // Ajustar el shift de UTC que introduce crear desde timestamp
      return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
    }
  }

  // 3. Si es string
  if (typeof excelDate === 'string') {
    const cleanDate = excelDate.trim()
    if (!cleanDate) return null

    // Caso especial: DD-MM-YYYY o DD/MM/YYYY
    const dmyMatch = cleanDate.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/)
    if (dmyMatch) {
      const day = parseInt(dmyMatch[1])
      const month = parseInt(dmyMatch[2]) - 1
      const year = parseInt(dmyMatch[3])
      const d = new Date(year, month, day)
      if (!isNaN(d.getTime())) return d
    }

    // Caso especial: YYYY-MM-DD o YYYY/MM/DD
    const ymdMatch = cleanDate.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/)
    if (ymdMatch) {
      const year = parseInt(ymdMatch[1])
      const month = parseInt(ymdMatch[2]) - 1
      const day = parseInt(ymdMatch[3])
      const d = new Date(year, month, day)
      if (!isNaN(d.getTime())) return d
    }

    // Fallback: intentar parseo directo pero evitando el problema de UTC de YYYY-MM-DD
    const directDate = new Date(cleanDate)
    if (!isNaN(directDate.getTime())) {
      // Si el string era YYYY-MM-DD (longitud 10), es probable que sea UTC
      if (/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
        // Forzar a local
        return new Date(
          directDate.getUTCFullYear(),
          directDate.getUTCMonth(),
          directDate.getUTCDate()
        )
      }
      return directDate
    }
  }

  return null
}

/**
 * Normalizar tiempo desde Excel
 */
export function normalizeExcelTime(excelTime) {
  if (!excelTime) return null

  // Si es string, retornar directamente
  if (typeof excelTime === 'string') {
    return excelTime
  }

  // Si es número (formato Excel), convertir
  if (typeof excelTime === 'number') {
    const hours = Math.floor(excelTime * 24)
    const minutes = Math.floor((excelTime * 24 * 60) % 60)
    const seconds = Math.floor((excelTime * 24 * 60 * 60) % 60)
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  }

  return null
}

/**
 * Normalizar registro de destajo
 */
export async function normalizeDestajoRecord(record) {
  const centroCostoData = await parseCentroCosto(record.centro_costo)
  const fecha = normalizeExcelDate(record.fecha)
  const producto = normalizeProductString(record.producto)

  return {
    encargado: record.encargado,
    cve_empleado: record.cve_empleado,
    nombre: record.nombre,
    apellidos: record.apellidos,
    centro_costo: record.centro_costo,
    variedad: normalizeVariedadKey(record.variedad),
    destajos: record.destajos || 0,
    producto,
    fecha,
    hr_primer_registro: normalizeExcelTime(record.hr_primer_registro),
    hr_ultimo_registro: normalizeExcelTime(record.hr_ultimo_registro),
    razon_social: centroCostoData.razon_social,
    rancho: centroCostoData.rancho,
    cultivo: centroCostoData.cultivo,
    // Campos calculados
    mes: getMesFromDate(fecha),
    año: getAñoFromDate(fecha),
    semana: getSemanaFromDate(fecha),
    temporada: record.temporada
  }
}

/**
 * Normalizar registro de cosecha
 */
export async function normalizeCosechaRecord(record) {
  const fecha = normalizeExcelDate(record.fecha)

  // Obtener mes desde la fórmula de Excel o calcular
  let mes = record.mes
  if (mes && typeof mes === 'object' && mes.result) {
    mes = mes.result
  }

  // Normalizar si es texto (ej. "ene" -> "ENERO")
  if (mes && typeof mes === 'string') {
    const fullMes = convertShortMonthToFull(mes)
    mes = fullMes || mes.toUpperCase().trim()
  } else if (!mes) {
    mes = getMesFromDate(fecha)
  }

  // Obtener año desde la fórmula de Excel o calcular
  let año = record.año
  if (año && typeof año === 'object' && año.result) {
    año = parseInt(año.result)
  } else if (!año) {
    año = getAñoFromDate(fecha)
  }

  // Obtener semana desde la fórmula de Excel o calcular
  let semana = record.semana
  if (semana && typeof semana === 'object' && semana.result) {
    semana = parseInt(semana.result)
  } else if (!semana) {
    semana = getSemanaFromDate(fecha)
  }

  // Obtener datos del rancho desde catálogo o limpieza
  const ranchoInfo = await extractRanchoName(record.nombre_rancho)
  return {
    temporada: record.temporada,
    semana,
    mes,
    año,
    fecha,
    numero_rancho: record.numero_rancho ? String(record.numero_rancho) : null,
    nombre_rancho: record.nombre_rancho,
    razon_social: normalizeRazonSocial(ranchoInfo.razon_social || record.razon_social),
    convencional_organico: record.convencional_organico,
    fruta: record.fruta,
    licencia: record.licencia,
    item: record.item,
    presentacion: normalizeProductString(record.presentacion),
    cajas_por_sector: record.cajas_por_sector ? parseInt(record.cajas_por_sector) : 0,
    sector: record.sector ? String(record.sector) : null,
    np_o_mc: record.np_o_mc,
    codigo: record.codigo,
    variedad: normalizeVariedadKey(record.variedad),
    observaciones: record.observaciones,
    // Campos normalizados
    cultivo: normalizeCultivo(record.fruta || ranchoInfo.cultivo),
    rancho: normalizeRanchoKey(ranchoInfo.rancho)
  }
}
/**
 * Normalizar nombre de producto/presentación
 * Elimina "Con ", espacios extra y estandariza mayúsculas
 */
export function normalizeProductString(str) {
  if (!str) return 'DESCONOCIDO'

  let normalized = str.toString().toUpperCase().trim()

  // Eliminar prefijos comunes de Driscoll's (ej. "DRISC ", "DRISCOLL ", "DRIS ")
  normalized = normalized.replace(/^DRISC\b|^DRISCOLL\b|^DRIS\b/g, '')

  // Eliminar prefijos numéricos (ej. "7.")
  normalized = normalized.replace(/^\d+\./, '')

  // Eliminar "CON" como palabra completa (ej. "DRISC CON BLACK" -> "DRISC BLACK")
  normalized = normalized.replace(/\bCON\b/g, '')

  // Eliminar espacios dobles resultantes y trim final
  normalized = normalized.replace(/\s+/g, ' ').trim()

  // eliminamos POR DÍA o por día y trim final
  normalized = normalized.replace(/\bPOR DÍA\b/g, '').trim()
  normalized = normalized.replace(/\bpor dia\b/g, '').trim()

  return normalized
}

/**
 * Normalizar CLAVE de Rancho para comparación estricta
 * "Casas de altos" -> "CASAS DE ALTO"
 * "Casas de alto" -> "CASAS DE ALTO"
 */
export function normalizeRanchoKey(str) {
  if (!str) return 'DESCONOCIDO'
  const norm = str.toString()

  // 2. Limpieza básica
  let clean = norm

  // Solo singularizar si termina en 'S' y no es parte de un nombre propio conocido que mantenga la S
  // Por ahora, aplicamos una regla más conservadora
  if (clean.endsWith('S') && clean.length > 5) {
    // Si termina en 'OS' o 'AS' (común en plurales españoles)
    if (clean.endsWith('OS') || clean.endsWith('AS')) {
      // Pero no si es "ALTOS" (ya manejado arriba, pero por si acaso)
      if (!clean.endsWith('ALTOS')) {
        clean = clean.slice(0, -1)
      }
    }
  }

  return clean.trim()
}

export function normalizeVariedadKey(str) {
  if (!str) return 'DESCONOCIDO'
  let norm = str.toString().toUpperCase().trim()

  // 1. Quitar MC o NP (como palabras independientes)
  norm = norm.replace(/\b(MC|NP)\b/gi, '').trim()

  // 2. Colapsar espacios múltiples
  norm = norm.replace(/\s+/g, ' ').trim()

  // 3. Caso especial: variedades que empiezan con BT (ej. BT304)
  // El usuario indica que a estas solo se les debe quitar el MC/NP, manteniendo los números
  if (/^BT\d+/i.test(norm)) {
    return norm
  }

  // 4. Para el resto de las variedades, quitar todos los números
  // Ejemplo: "MYA 3" -> "MYA", "ELVIRAS 2" -> "ELVIRAS"
  norm = norm.replace(/\d+/g, '').trim()

  // Limpieza final de espacios por si quedaron huecos al quitar números
  norm = norm.replace(/\s+/g, ' ').trim()

  // 2. Limpieza básica
  let clean = norm

  // Solo singularizar si termina en 'S' y no es parte de un nombre propio conocido que mantenga la S
  // Por ahora, aplicamos una regla más conservadora
  if (clean.endsWith('S') && clean.length > 5) {
    // Si termina en 'OS' o 'AS' (común en plurales españoles)
    if (clean.endsWith('OS') || clean.endsWith('AS')) {
      clean = clean.slice(0, -1)
    }
  }
  return clean.trim()
}
