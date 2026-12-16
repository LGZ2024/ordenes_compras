import { describe, expect, it } from '@jest/globals'
import logger from '../shared/utils/logger.js'

describe('logger lifecycle', () => {
  it('does not keep Node alive only for periodic metrics', () => {
    expect(logger.metricsInterval).toBeTruthy()
    expect(logger.metricsInterval.hasRef()).toBe(false)
  })
})
