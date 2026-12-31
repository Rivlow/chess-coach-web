// Garde l'application en cache pour qu'elle s'ouvre sans connexion.
const CACHE = 'chess-coach-v1'

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      // Le réseau d'abord, pour recevoir les mises à jour ; le cache quand il n'y a pas de connexion.
      try {
        const fresh = await fetch(req)
        if (fresh.ok) void cache.put(req, fresh.clone())
        return fresh
      } catch (err) {
        const cached = (await cache.match(req)) ?? (req.mode === 'navigate' ? await cache.match('./') : undefined)
        if (cached) return cached
        throw err
      }
    })
  )
})
