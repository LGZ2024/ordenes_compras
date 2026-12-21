import { spawnSync } from 'node:child_process'

const npmCli = process.env.npm_execpath
if (!npmCli) throw new Error('Ejecuta este verificador con npm run verify')
const steps = [
  ['run', 'verify:env'],
  ['run', 'lint'],
  ['run', 'format:check'],
  ['test'],
  ['run', 'test:db']
]

for (const args of steps) {
  console.log(`\n> npm ${args.join(' ')}`)
  const result = spawnSync(process.execPath, [npmCli, ...args], {
    stdio: 'inherit',
    env: process.env
  })
  if (result.error) throw result.error
  if (result.status !== 0) {
    process.exit(result.status ?? 1)
  }
}

console.log('\nVerificación completa')
