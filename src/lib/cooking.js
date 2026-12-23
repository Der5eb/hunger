// Merkt sich je Rezept die abgehakten Schritte und die Menge. Android beendet Seiten im Hintergrund,
// und danach soll es dort weitergehen, wo man war. Nach zwölf Stunden beginnt das Rezept von vorn.
const STORAGE_KEY = 'hunger-kochstand'
const MAX_AGE = 12 * 3600_000

function read(storage, now) {
  try {
    const all = JSON.parse(storage.getItem(STORAGE_KEY)) ?? {}
    return Object.fromEntries(Object.entries(all).filter(([, state]) => now - state.at < MAX_AGE))
  } catch {
    return {}
  }
}

export function loadCooking(slug, storage = localStorage, now = Date.now()) {
  const { factor = 1, done = [] } = read(storage, now)[slug] ?? {}
  return { factor, done: new Set(done) }
}

// steps: Zahl der Schritte. Ist alles abgehakt, beginnt das nächste Mal von vorn.
export function saveCooking(slug, { factor, done, steps }, storage = localStorage, now = Date.now()) {
  const all = read(storage, now)
  if ((factor === 1 && done.size === 0) || done.size >= steps) delete all[slug]
  else all[slug] = { factor, done: [...done], at: now }
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(all))
  } catch {
    // Speicher voll oder gesperrt: dann eben ohne
  }
}
