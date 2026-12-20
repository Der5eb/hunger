// "Für 4 Brötchen:" oder "(für 3 Portionen)" sind Überschriften, keine Zutaten.
export function isHeading(line) {
  const text = line.trim()
  return text.endsWith(':') || /^\(.*\)$/.test(text)
}

// Eine Zutat pro Zeile, ohne Überschriften und ohne abgehakte Einträge.
export function shoppingText(ingredients, checked) {
  return ingredients
    .filter((line, i) => !isHeading(line) && !checked.has(i))
    .map(line => line.replace(/\s+/g, ' ').trim())
    .join('\n')
}

export function uniqueSlug(title, taken) {
  const base = title
    .toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s-]+/g, '-')
    || 'rezept'
  let slug = base
  for (let n = 2; taken.includes(slug); n++) slug = `${base}-${n}`
  return slug
}

export function toLines(text) {
  return text.split('\n').map(line => line.trim()).filter(Boolean)
}

// Diese Wörter stecken in ganz anderen Zutaten (Knoblauch, Reis) und zählen nur am Wortanfang.
const WORD_START_ONLY = ['lauch', 'ei', 'eis']

function contains(text, word) {
  const lower = text.toLowerCase()
  return WORD_START_ONLY.includes(word)
    ? new RegExp(`(^|[^\\p{L}])${word}`, 'u').test(lower)
    : lower.includes(word)
}

// Jedes Suchwort muss im Titel oder in einer Zutat stehen. Treffer im Titel kommen zuerst.
export function searchRecipes(recipes, search) {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean)
  const results = []
  for (const recipe of recipes) {
    const missing = words.filter(word => !contains(recipe.title, word))
    const found = missing.map(word =>
      recipe.ingredients?.find(line => !isHeading(line) && contains(line, word)))
    if (found.every(Boolean)) results.push({ recipe, hits: [...new Set(found)] })
  }
  return results.sort((a, b) => (a.hits.length > 0) - (b.hits.length > 0))
}
