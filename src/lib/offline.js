// Letzter Stand der Rezepte, damit sie ohne Netz lesbar sind und beim Start sofort dastehen.
const STORAGE_KEY = 'hunger-rezepte'

export function savedRecipes() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY))
  } catch {
    return null
  }
}

export function rememberRecipes(recipes) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes))
  } catch {
    // Speicher voll oder gesperrt: dann eben ohne
  }
  forgetOldPhotos(recipes).catch(() => {})
}

// Fotos merkt sich sw.js beim Ansehen. Hier fliegen die raus, die zu keinem Rezept mehr gehören.
async function forgetOldPhotos(recipes) {
  if (!window.caches) return
  const cache = await caches.open('hunger-fotos')
  const used = new Set(recipes.map(r => r.image_url))
  for (const request of await cache.keys()) {
    if (!used.has(request.url)) await cache.delete(request)
  }
}
