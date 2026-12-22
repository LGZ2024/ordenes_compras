import { z } from 'zod'

export const fechaIsoSchema = z
  .string({ error: 'La fecha es obligatoria: usa el formato AAAA-MM-DD (ej. 2026-12-21)' })
  .trim()
  .superRefine((value, ctx) => {
    if (value === '') {
      ctx.addIssue({
        code: 'custom',
        message: 'La fecha es obligatoria: usa el formato AAAA-MM-DD (ej. 2026-12-21)'
      })
      return
    }
    const fecha = new Date(`${value}T00:00:00.000Z`)
    const formatoValido = /^\d{4}-\d{2}-\d{2}$/.test(value)
    const fechaReal = !Number.isNaN(fecha.getTime()) && fecha.toISOString().slice(0, 10) === value
    if (!formatoValido || !fechaReal) {
      ctx.addIssue({
        code: 'custom',
        message: 'Fecha inválida: usa el formato AAAA-MM-DD (ej. 2026-12-21)'
      })
    }
  })
