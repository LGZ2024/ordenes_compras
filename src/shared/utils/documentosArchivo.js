import { randomUUID } from 'node:crypto'
import { mkdir, unlink, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileTypeFromBuffer } from 'file-type'
import { XMLParser } from 'fast-xml-parser'
import { paths } from '../../config/paths.js'

export const MAX_BYTES_DOCUMENTO = 10 * 1024 * 1024

// Decodifica XML respetando el BOM (UTF-16BE se normaliza a LE antes de decodificar)
const decodificarXml = (buffer) => {
  if (buffer[0] === 0xfe && buffer[1] === 0xff) {
    const swapped = Buffer.alloc(buffer.length - (buffer.length % 2))
    for (let i = 0; i < swapped.length; i += 2) {
      swapped[i] = buffer[i + 1]
      swapped[i + 1] = buffer[i]
    }
    return swapped.toString('utf16le')
  }
  if (buffer[0] === 0xff && buffer[1] === 0xfe) return buffer.toString('utf16le')
  return buffer.toString('utf8')
}

// Tipo por contenido real, nunca por extension ni mime declarado.
export async function detectarDocumento(buffer) {
  let ft = null
  try {
    ft = await fileTypeFromBuffer(buffer)
  } catch {
    ft = null
  }
  if (ft?.mime === 'application/pdf') return { tipo: 'pdf', mime: 'application/pdf' }
  if (ft?.mime === 'image/png' || ft?.mime === 'image/jpeg')
    return { tipo: 'imagen', mime: ft.mime }
  let texto = decodificarXml(buffer.subarray(0, 65536))
  if (texto.charCodeAt(0) === 0xfeff) texto = texto.slice(1)
  let resto = texto.trimStart()
  // Saltar PI, comentarios y DOCTYPE previos a la raíz
  for (;;) {
    if (resto.startsWith('<?')) {
      const fin = resto.indexOf('?>')
      if (fin === -1) return null
      resto = resto.slice(fin + 2).trimStart()
      continue
    }
    if (resto.startsWith('<!--')) {
      const fin = resto.indexOf('-->')
      if (fin === -1) return null
      resto = resto.slice(fin + 3).trimStart()
      continue
    }
    if (/^<!doctype/i.test(resto)) {
      // Saltar el DOCTYPE completo (el subconjunto interno trae '>' propios)
      let profundidad = 0
      let fin = -1
      let comilla = null
      for (let i = 9; i < resto.length; i += 1) {
        if (resto.startsWith('<!--', i)) {
          const finComentario = resto.indexOf('-->', i + 4)
          if (finComentario === -1) {
            fin = -2
            break
          }
          i = finComentario + 2
          continue
        }
        const ch = resto[i]
        if (comilla) {
          if (ch === comilla) comilla = null
          continue
        }
        if (ch === '"' || ch === "'") comilla = ch
        else if (ch === '[') profundidad += 1
        else if (ch === ']') profundidad -= 1
        else if (ch === '>' && profundidad === 0) {
          fin = i
          break
        }
      }
      if (fin < 0) return null
      resto = resto.slice(fin + 1).trimStart()
      continue
    }
    break
  }
  if (resto.startsWith('<')) {
    const mime =
      ft?.mime === 'application/xml' || ft?.mime === 'text/xml' ? ft.mime : 'application/xml'
    return { tipo: 'xml', mime }
  }
  return null
}

// Catálogo c_FormaPago del SAT (Anexo 20): clave -> nombre
export const FORMAS_PAGO_SAT = {
  '01': 'Efectivo',
  '02': 'Cheque nominativo',
  '03': 'Transferencia electrónica de fondos',
  '04': 'Tarjeta de crédito',
  '05': 'Monedero electrónico',
  '06': 'Dinero electrónico',
  '08': 'Vales de despensa',
  10: 'Vales de gasolina',
  12: 'Dación en pago',
  13: 'Pago por subrogación',
  14: 'Pago por consignación',
  15: 'Condonación',
  17: 'Compensación',
  23: 'Novación',
  24: 'Confusión',
  25: 'Remisión de deuda',
  26: 'Prescripción o caducidad',
  27: 'A satisfacción del acreedor',
  28: 'Tarjeta de débito',
  29: 'Tarjeta de servicios',
  30: 'Aplicación de anticipos',
  99: 'Por definir'
}

const parserCfdi = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  parseTagValue: false,
  trimValues: true
})

const buscarNodoLocal = (nodo, nombreLocal) => {
  if (!nodo || typeof nodo !== 'object') return null
  for (const [clave, valor] of Object.entries(nodo)) {
    if (clave.split(':').pop() === nombreLocal) return Array.isArray(valor) ? valor[0] : valor
  }
  for (const valor of Object.values(nodo)) {
    if (Array.isArray(valor)) {
      for (const item of valor) {
        const hit = buscarNodoLocal(item, nombreLocal)
        if (hit) return hit
      }
    } else if (valor && typeof valor === 'object') {
      const hit = buscarNodoLocal(valor, nombreLocal)
      if (hit) return hit
    }
  }
  return null
}

const UUID_RE = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/

// Serie/Folio del nodo Comprobante + UUID del TimbreFiscalDigital (con
// fallback al UUID como atributo del nodo raíz, como en XMLs de prueba).
export function extraerDatosCfdiXml(buffer) {
  try {
    const doc = parserCfdi.parse(decodificarXml(buffer))
    const comp = buscarNodoLocal(doc, 'Comprobante')
    const timbre = buscarNodoLocal(doc, 'TimbreFiscalDigital')
    const emisor = buscarNodoLocal(doc, 'Emisor')
    const receptor = buscarNodoLocal(doc, 'Receptor')
    const candidatos = [timbre?.['@_UUID'], comp?.['@_UUID']]
    const uuidCrudo = candidatos.find((v) => typeof v === 'string' && UUID_RE.test(v.trim()))
    const num = (v) => {
      if (v == null || v === '') return null
      const s = String(v).trim()
      return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : NaN
    }
    const texto = (v) => (v != null ? String(v).trim() || null : null)
    return {
      serie: texto(comp?.['@_Serie']),
      folio: texto(comp?.['@_Folio']),
      uuid: uuidCrudo ? uuidCrudo.trim().toUpperCase() : null,
      total: num(comp?.['@_Total']),
      subTotal: num(comp?.['@_SubTotal']),
      fecha: texto(comp?.['@_Fecha'])?.slice(0, 10) || null,
      emisorRfc: texto(emisor?.['@_Rfc'])?.toUpperCase() || null,
      emisorRegimen: texto(emisor?.['@_RegimenFiscal']),
      receptorRfc: texto(receptor?.['@_Rfc'])?.toUpperCase() || null,
      receptorRegimen:
        texto(receptor?.['@_RegimenFiscalReceptor']) || texto(receptor?.['@_RegimenFiscal']),
      formaPago: texto(comp?.['@_FormaPago'])?.padStart(2, '0') || null,
      metodoPago: texto(comp?.['@_MetodoPago'])?.toUpperCase() || null
    }
  } catch {
    return {
      serie: null,
      folio: null,
      uuid: null,
      total: null,
      subTotal: null,
      fecha: null,
      emisorRfc: null,
      emisorRegimen: null,
      receptorRfc: null,
      receptorRegimen: null,
      formaPago: null,
      metodoPago: null
    }
  }
}

export function nombreSeguro(name) {
  const base =
    String(name ?? 'archivo')
      .replaceAll('\\', '/')
      .split('/')
      .pop() ?? ''
  const limpio = [...base]
    .filter((ch) => {
      const c = ch.codePointAt(0)
      return c >= 32 && c !== 127
    })
    .join('')
    .slice(0, 255)
  return limpio || 'archivo'
}

export function rutaAbsolutaDe(relativa) {
  return join(paths.uploads, relativa)
}

export async function guardarArchivo(carpeta, entidadId, tipo, buffer) {
  const nombreArchivo = `${randomUUID()}.${tipo}`
  const rutaRelativa = `${carpeta}/${entidadId}/${nombreArchivo}`
  const rutaAbsoluta = join(paths.uploads, rutaRelativa)
  await mkdir(dirname(rutaAbsoluta), { recursive: true })
  await writeFile(rutaAbsoluta, buffer)
  return { rutaRelativa, rutaAbsoluta }
}

export async function borrarArchivo(rutaAbsoluta) {
  await unlink(rutaAbsoluta).catch(() => {})
}
