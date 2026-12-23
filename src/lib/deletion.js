// Merkt sich ein gelöschtes Rezept, solange „Rückgängig“ möglich ist. So übersteht das Löschen
// ein Neuladen der Seite. Es wartet immer höchstens ein Rezept: { id, title, until }.
const STORAGE_KEY = 'hunger-loeschen'

export const UNDO_TIME = 10_000

export function pendingDeletion(storage = localStorage) {
  try {
    return JSON.parse(storage.getItem(STORAGE_KEY))
  } catch {
    return null
  }
}

export function rememberDeletion(recipe, storage = localStorage) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(recipe))
  } catch {
    // Speicher voll oder gesperrt: dann bleibt das Rezept stehen
  }
}

// true nur beim ersten Aufruf. Ist die App in zwei Tabs offen, löscht so nur einer,
// und keiner löscht mehr, wenn im anderen „Rückgängig“ getippt wurde.
export function takeDeletion(id, storage = localStorage) {
  if (pendingDeletion(storage)?.id !== id) return false
  storage.removeItem(STORAGE_KEY)
  return true
}
