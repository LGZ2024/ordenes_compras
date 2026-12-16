import { AsyncLocalStorage } from 'node:async_hooks'

const storage = new AsyncLocalStorage()

const getUserId = (user) => user?.idUsuario ?? user?.id ?? null

export const runWithRequestContext = (context, callback) => storage.run(context, callback)

export const getCurrentUserId = () => {
  const context = storage.getStore()

  if (!context) {
    return null
  }

  return (
    getUserId(context.req?.user) ?? getUserId(context.req?.session?.user) ?? getUserId(context.user)
  )
}
