/* eslint-disable no-undef */
import cron from 'node-cron'

import logger from '../utils/logger.js'

export class SchedulerService {
  static _isRunning = false

  static init() {
    const cronJob = envs.CRON_JOB_VALIDACIONES_PROGRAMADAS || '*/5 * * * *'
    logger.info('✅ Scheduler Service inicializado correctamente')
    logger.info(
      `⏰ Cron job configurado para ejecutarse cada ${cronJob === '*/5 * * * *' ? '5 minutos' : cronJob === '*/15 * * * *' ? '15 minutos' : cronJob === '* * * * *' ? '1 minuto' : cronJob}`
    )

    cron.schedule(
      cronJob,
      async () => {
        if (SchedulerService._isRunning) {
          logger.warn('⚠️ Cron anterior aún ejecutándose — saltando este ciclo')
          return
        }
        SchedulerService._isRunning = true
        const timeout = setTimeout(
          () => {
            SchedulerService._isRunning = false
            logger.error('⚠️ Scheduler timeout liberado después de 30 minutos')
          },
          30 * 60 * 1000
        )
        try {
          logger.info('🔄 Ejecutando verificación de validaciones programadas...')
          await SchedulerService.procesarValidacionesProgramadas()
        } finally {
          clearTimeout(timeout)
          SchedulerService._isRunning = false
        }
      },
      {
        scheduled: true,
        timezone: 'America/Mexico_City'
      }
    )
  }
}
