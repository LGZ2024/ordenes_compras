/* eslint-disable no-undef */

const CACHE_NAME = 'ordenes-compra-v202'
const VERSION = '1.1.102' // Añadir control de versión

const STATIC_ASSETS = [
  '/',
  '/css/spinner.css',
  '/js/app.js',
  '/js/select2.js',
  '/manifest.json',
  '/offline.html'
]

self.addEventListener('install', (event) => {
  console.log('[SW] Instalado')
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => {
        console.log('[SW] Precargando archivos estáticos')
        return cache.addAll(STATIC_ASSETS)
      })
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all([
      // Limpieza de cachés antiguos
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((cacheName) => cacheName !== CACHE_NAME)
            .map((cacheName) => caches.delete(cacheName))
        )
      }),
      // Notificar a todos los clientes sobre la actualización
      clients.claim(),
      notifyClientsOfUpdate()
    ])
  )
})

self.addEventListener('fetch', (event) => {
  // La API nunca se intercepta ni se cachea: siempre red
  if (event.request.url.includes('/api/')) return

  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(() => caches.match('/offline.html')))
    return
  }

  // JS/CSS: network-first (nunca cache-first eterno); fallback a caché sin red
  let pathname = ''
  try {
    pathname = new URL(event.request.url).pathname
  } catch {}
  if (
    event.request.method === 'GET' &&
    (pathname.endsWith('.js') || pathname.endsWith('.css'))
  ) {
    event.respondWith(
      fetch(event.request)
        .then((fetchResponse) => {
          if (fetchResponse && fetchResponse.status === 200 && fetchResponse.type === 'basic') {
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put(event.request, fetchResponse.clone()))
              .catch(() => {})
          }
          return fetchResponse
        })
        .catch(() => caches.match(event.request))
    )
    return
  }

  event.respondWith(
    caches
      .match(event.request)
      .then((response) => {
        if (response) {
          return response
        }

        return fetch(event.request).then((fetchResponse) => {
          // No cachear respuestas de la API y URLs de extensiones
          if (
            event.request.url.includes('/api/') ||
            event.request.url.startsWith('chrome-extension://')
          ) {
            return fetchResponse
          }

          // Verificar si la respuesta es válida antes de almacenarla
          if (!fetchResponse || fetchResponse.status !== 200 || fetchResponse.type !== 'basic') {
            return fetchResponse
          }

          return caches.open(CACHE_NAME).then((cache) => {
            console.log('Intentando almacenar en caché:', event.request.url)
            // Clona la respuesta para guardarla en caché.
            // Es importante devolver la respuesta original (fetchResponse) a la página.
            cache.put(event.request, fetchResponse.clone()).catch((error) => {
              console.error('Error al almacenar en caché:', event.request.url, error)
            })
            return fetchResponse // Devuelve la respuesta original obtenida de la red.
          })
        })
      })

      .catch(() => {
        // Retornar un fallback para imágenes
        if (event.request.url.match(/\.(jpg|jpeg|png|gif|webp|svg)$/)) {
          return caches.match('/images/logo.svg')
        }
        return new Response('Error de conexión', {
          status: 503,
          statusText: 'Service Unavailable',
          headers: new Headers({ 'Content-Type': 'text/plain' })
        })
      })
  )
})

// Función para notificar actualización
// (se llama desde el listener 'activate' principal; aquí no debe
// existir un segundo listener 'activate' duplicado)
const notifyClientsOfUpdate = async () => {
  const clients = await self.clients.matchAll()
  clients.forEach((client) => {
    client.postMessage({
      type: 'UPDATE_AVAILABLE',
      version: VERSION,
      cacheName: CACHE_NAME
    })
  })
}
