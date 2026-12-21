// Normalización de campos de texto en formularios (schemas Zod):
// - aMayusculas: códigos, claves, RFC, razón social (todo en mayúsculas).
// - capitalizar: nombres propios/descriptivos (primera letra de cada palabra
//   en mayúscula, el resto en minúscula; conserva acentos y espacios múltiples).
export const aMayusculas = (valor) => String(valor).toUpperCase()

export const capitalizar = (valor) =>
  String(valor)
    .toLowerCase()
    .replace(/(^|\s)(\S)/g, (_match, espacio, letra) => `${espacio}${letra.toUpperCase()}`)
