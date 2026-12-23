import { envs } from '../config/env.mjs'
import nodemailer from 'nodemailer'
import logger from '../shared/utils/logger.js'
import { ValidationError } from '../shared/utils/CustomError.js'
import { ordenCompraTemplate } from './templates/ordenCompra.template.js'
import { pagoTemplate } from './templates/pago.template.js'

const createTransporter = () => {
  const transporter = nodemailer.createTransport({
    host: 'portalrancho.com.mx',
    port: 465,
    secure: true,
    auth: {
      user: envs.EMAIL_USER,
      pass: envs.EMAIL_PASSWORD
    },
    tls: {
      rejectUnauthorized: true,
      minVersion: 'TLSv1.2'
    },
    pool: true,
    debug: envs.MODE === 'development',
    logger: false
  })

  transporter.verify((error) => {
    if (error) {
      logger.error('Error en verificación SMTP:', error)
    } else {
      logger.info('Servidor SMTP listo')
    }
  })

  return transporter
}

let transporterUnico = null
const obtenerTransporter = () => {
  if (!transporterUnico) transporterUnico = createTransporter()
  return transporterUnico
}

const sendMail = async (message) => {
  const transporter = obtenerTransporter()

  try {
    const info = await transporter.sendMail(message)
    logger.info('Correo enviado:', {
      messageId: info.messageId,
      response: info.response
    })
    return info
  } catch (error) {
    logger.error('Error al enviar correo:', {
      error: error.message,
      code: error.code,
      command: error.command,
      response: error.response
    })
    throw error
  }
}

const validateEmailData = (type, data) => {
  const requiredFields = {
    ordenCompra: ['email', 'folio', 'data'],
    pago: ['email', 'folio', 'data']
  }

  const fields = requiredFields[type] || []
  const missing = fields.filter((field) => !data[field])

  if (missing.length > 0) {
    throw new ValidationError(
      `Faltan campos requeridos para el tipo ${type}: ${missing.join(', ')}`
    )
  }
}

const templateFns = {
  ordenCompra: ordenCompraTemplate,
  pago: pagoTemplate
}

export const enviarCorreo = async (params) => {
  const {
    type,
    email,
    token = '',
    fechaSolicitud = '',
    nombre = 'Usuario',
    solicitudId = '',
    status = '',
    usuario = {},
    data = {},
    folio = '',
    attachments = []
  } = params

  const DEV_EMAIL = 'zaragoza051@lgfrutas.com.mx'
  const PRODUCTION_MODE = 'production'

  validateEmailData(type, params)

  if (!email || !type) {
    throw new ValidationError('Email y tipo de mensaje son requeridos')
  }

  const templateFn = templateFns[type]
  if (!templateFn) {
    throw new ValidationError(`Tipo de mensaje "${type}" no válido`)
  }

  logger.debug('Enviando correo con los siguientes datos:', {
    MODE: envs.MODE,
    type,
    to: envs.MODE !== PRODUCTION_MODE ? DEV_EMAIL : email
  })

  const template = templateFn({
    nombre,
    solicitudId,
    status,
    fechaSolicitud,
    token,
    usuario,
    data,
    folio
  })

  const message = {
    ...template,
    to: envs.MODE !== PRODUCTION_MODE ? DEV_EMAIL : email,
    attachments
  }

  try {
    const result = await sendMail(message)
    return {
      success: true,
      messageId: result.messageId
    }
  } catch (error) {
    logger.error('Error en enviarCorreo:', error)
    throw error
  }
}
