// Macht die App ohne Netz lesbar. Der Build setzt VERSION und FILES ein (vite.config.js).
// Die Texte der Rezepte merkt sich die App selbst (RecipesContext).
const VERSION = '__VERSION__'
const FILES = __FILES__
const APP = `hunger-app-${VERSION}`
const PHOTOS = 'hunger-fotos'
const HOME = self.registration.scope

self.addEventListener('install', event => {
  self.skipWaiting()
  event.waitUntil(caches.open(APP).then(cache =>
    cache.addAll([HOME, ...FILES].map(url => new Request(url, { cache: 'reload' })))))
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('hunger-app-') && key !== APP) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})

// Startseite: bei Empfang immer die neueste, sonst die gemerkte.
async function home() {
  const cache = await caches.open(APP)
  try {
    const response = await fetch(HOME, { cache: 'no-cache', signal: AbortSignal.timeout(4000) })
    if (response.ok) await cache.put(HOME, response.clone())
    return response
  } catch {
    return await cache.match(HOME) ?? Response.error()
  }
}

async function fromCache(name, url, load) {
  const cache = await caches.open(name)
  const saved = await cache.match(url)
  if (saved) return saved
  const response = await load()
  if (response.ok) await cache.put(url, response.clone())
  return response
}

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)

  if (request.mode === 'navigate') {
    if (!url.href.startsWith(HOME)) return
    const path = url.pathname.slice(new URL(HOME).pathname.length)
    if (path === '' || path === 'index.html') event.respondWith(home())
    // Geteilter Link ohne Netz: direkt zum Rezept in der App
    const shared = path.match(/^rezept\/([a-z0-9-]+)$/)
    if (shared) event.respondWith(fetch(request).catch(() => Response.redirect(`${HOME}#/rezept/${shared[1]}`)))
    return
  }
  // Ein neues Foto bekommt immer eine neue Adresse, deshalb darf das gemerkte bleiben.
  if (request.destination === 'image' && url.pathname.includes('/storage/v1/object/public/recipe-images/')) {
    event.respondWith(fromCache(PHOTOS, url.href, () =>
      fetch(url.href, { mode: 'cors', credentials: 'omit' }).catch(() => fetch(request))))
    return
  }
  if (FILES.some(file => url.href === new URL(file, HOME).href)) {
    event.respondWith(fromCache(APP, url.href, () => fetch(request)))
  }
})
