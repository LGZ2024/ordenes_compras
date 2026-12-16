import { createServer } from 'node:net'

const port = Number(process.env.PORT || 3000)
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT debe ser entero entre 1 y 65535')
}

const server = createServer()
server.once('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Puerto ${port} ya está ocupado`)
    process.exitCode = 1
    return
  }
  throw error
})
server.listen(port, '127.0.0.1', () => {
  server.close(() => console.log(`Puerto ${port} disponible`))
})
