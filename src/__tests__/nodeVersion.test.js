import { describe, expect, it } from '@jest/globals'
import { versionAtLeast } from '../config/nodeVersion.js'

describe('Node version floor', () => {
  it('accepts newer majors and rejects versions below the configured floor', () => {
    expect(versionAtLeast('v24.14.0', '21.6.2')).toBe(true)
    expect(versionAtLeast('v21.6.2', '21.6.2')).toBe(true)
    expect(versionAtLeast('v21.6.1', '21.6.2')).toBe(false)
    expect(versionAtLeast('v24.0.0', '24.0.1')).toBe(false)
  })
})
