import { LRUCache } from 'lru-cache'
import { EventEmitter } from 'events'
import logger from './logger.js'

// Cache configuration
const CACHE_TTL = 15 * 60 * 1000 // 15 minutes
const MAX_CACHE_ITEMS = 500

const cache = new LRUCache({
  max: MAX_CACHE_ITEMS,
  ttl: CACHE_TTL
})

// Event bus for cache invalidation
export const cacheEvents = new EventEmitter()
cacheEvents.setMaxListeners(50)

// Auto-invalidate cache entries when entities change
cacheEvents.on('entity:changed', (entityName) => {
  const keys = Array.from(cache.keys())
  let count = 0
  keys.forEach((key) => {
    if (key.includes(entityName)) {
      cache.delete(key)
      count++
    }
  })
  if (count > 0) {
    logger.debug(`Cache invalidated for ${entityName}`, { keysRemoved: count })
  }
})

cacheEvents.on('entity:deleted', (entityName) => {
  const keys = Array.from(cache.keys())
  let count = 0
  keys.forEach((key) => {
    if (key.includes(entityName)) {
      cache.delete(key)
      count++
    }
  })
  if (count > 0) {
    logger.debug(`Cache invalidated after ${entityName} deletion`, { keysRemoved: count })
  }
})

// Cache utilities
const normalizeForKey = (value) => {
  if (typeof value === 'symbol') return String(value)
  if (Array.isArray(value)) return value.map(normalizeForKey)
  if (value && typeof value === 'object') {
    const out = {}
    for (const key of Reflect.ownKeys(value)) {
      out[String(key)] = normalizeForKey(value[key])
    }
    return out
  }
  return value
}

export const generateCacheKey = (operation, params = {}) => {
  return `mezcla_${operation}_${JSON.stringify(normalizeForKey(params))}`
}

export const getCachedData = (key) => {
  const data = cache.get(key)
  if (data) {
    logger.debug('Cache hit', { key })
    return data
  }
  logger.debug('Cache miss', { key })
  return null
}

export const setCachedData = (key, data) => {
  cache.set(key, data)
  logger.debug('Cache set', { key })
}

export const invalidateCache = (pattern = null) => {
  if (pattern) {
    const keys = Array.from(cache.keys())
    keys.forEach((key) => {
      if (key.includes(pattern)) {
        cache.delete(key)
        logger.debug('Cache invalidated', { key })
      }
    })
  } else {
    cache.clear()
    logger.debug('Cache cleared')
  }
}

export default {
  generateCacheKey,
  getCachedData,
  setCachedData,
  invalidateCache,
  cacheEvents
}
