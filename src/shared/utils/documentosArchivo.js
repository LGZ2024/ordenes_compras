import { randomUUID } from 'node:crypto'
import { mkdir, unlink, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileTypeFromBuffer } from 'file-type'
import { paths } from '../../config/paths.js'

export const MAX_BYTES_DOCUMENTO = 10 * 1024 * 1024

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
  let texto = buffer.subarray(0, 2048).toString('utf8')
  if (texto.charCodeAt(0) === 0xfeff) texto = texto.slice(1)
  texto = texto.trimStart()
  if (texto.startsWith('<?xml') || texto.startsWith('<Comprobante')) {
    const mime =
      ft?.mime === 'application/xml' || ft?.mime === 'text/xml' ? ft.mime : 'application/xml'
    return { tipo: 'xml', mime }
  }
  return null
}

export function extraerUuidXml(buffer) {
  const match = buffer
    .toString('utf8')
    .match(/UUID="([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})"/)
  return match ? match[1].toUpperCase() : null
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
