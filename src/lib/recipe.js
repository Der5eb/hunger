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
