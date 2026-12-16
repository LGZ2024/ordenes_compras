import { readFile } from 'node:fs/promises'

const requiredMajor = Number(
  (await readFile(new URL('../node-version', import.meta.url), 'utf8')).trim()
)
const actualMajor = Number(process.versions.node.split('.')[0])

if (!Number.isInteger(requiredMajor) || requiredMajor < 1) {
  throw new Error('node-version debe contener la versión major de Node.js')
}
if (actualMajor !== requiredMajor) {
  console.error(`Node.js ${requiredMajor}.x requerido; actual ${process.versions.node}`)
  process.exitCode = 1
} else {
  console.log(`Node.js ${process.versions.node} compatible`)
}
