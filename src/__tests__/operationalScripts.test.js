import { describe, expect, it } from '@jest/globals'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()

describe('operational package scripts', () => {
  it('only references existing scripts and declared dev tools', () => {
    const scripts = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).scripts
    const missing = []

    for (const [name, command] of Object.entries(scripts)) {
      for (const match of command.matchAll(/scripts\/([\w.-]+\.mjs)/g)) {
        const path = join(root, 'scripts', match[1])
        if (!existsSync(path)) missing.push(`${name}: ${match[1]}`)
      }
    }

    expect(missing).toEqual([])
    expect(scripts.dev).not.toContain('console-ninja')
  })
})
