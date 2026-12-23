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

// Kleinbuchstaben ohne Umlaute und Akzente: "Crème" wird "creme", "Käse" wird "kaese".
function plain(text) {
  return text.normalize('NFC').toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFD').replace(/\p{M}/gu, '')
}

export function uniqueSlug(title, taken) {
  const base = plain(title)
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s-]+/g, '-')
    || 'rezept'
  let slug = base
  for (let n = 2; taken.includes(slug); n++) slug = `${base}-${n}`
  return slug
}

// Eine Zeile pro Eintrag. Aufzählungszeichen aus eingefügten Listen fallen weg.
export function toLines(text) {
  return text.split('\n')
    .map(line => line.replace(/\s+/g, ' ').trim().replace(/^[-–—•·*▪◦☐□▢]\s*/u, ''))
    .filter(Boolean)
}

// Bei Schritten zusätzlich die Nummern, denn die App nummeriert selbst.
export function stepLines(text) {
  const lines = toLines(text)
  const number = [/^\d{1,2}[.)]\s*(?=\D|$)/, /^schritt \d+\s*[:.)–-]?\s*/i]
    .find(pattern => /^\D*1\b/.test(lines[0]?.match(pattern)?.[0] ?? ''))
  return number ? lines.map(line => line.replace(number, '')).filter(Boolean) : lines
}

// Diese Wörter stecken in ganz anderen Zutaten (Knoblauch, Reis) und zählen nur am Wortanfang.
const WORD_START_ONLY = ['lauch', 'ei', 'eis']

// Beginnt ein Suchwort wie links, zählen auch die Namen rechts.
const OTHER_NAMES = [
  [/^(huhn|huehn|huen|haehn|haen|chicken)/, ['huhn', 'huehn', 'haehn', 'chicken']],
  [/^(sauce|sosse)/, ['sauce', 'sosse']],
  [/^(nudel|pasta)/, ['nudel', 'pasta', 'spaghetti', 'penne', 'tagliatelle', 'linguine', 'makkaroni', 'lasagne']],
  [/^(moehre|karotte)/, ['moehre', 'karotte']],
  [/^(hackfleisch|gehacktes)/, ['hackfleisch', 'gehacktes']],
]

// "Zwiebeln" soll auch "Zwiebel" finden. Mindestens vier Buchstaben bleiben stehen.
const stem = word => word.replace(/^(.{4,}?)(en|er|n|e)$|^(.{5,})s$/, '$1$3')

function contains(text, word) {
  const lower = plain(text)
  if (WORD_START_ONLY.includes(word)) return new RegExp(`(^|[^\\p{L}])${word}`, 'u').test(lower)
  const others = OTHER_NAMES.find(([start]) => start.test(word))?.[1] ?? []
  return [stem(word), ...others].some(form => lower.includes(form))
}

// Zahl der Tippfehler zwischen zwei Wörtern: Buchstabe falsch, zu viel, zu wenig oder vertauscht
function typos(a, b) {
  const d = [...Array(a.length + 1)].map((_, i) => [i])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
    }
  }
  return d[a.length][b.length]
}

function resembles(text, word) {
  if (contains(text, word)) return true
  if (word.length < 5) return false
  const allowed = word.length < 8 ? 1 : 2
  return (plain(text).match(/\p{L}{4,}/gu) ?? [])
    .some(other => other[0] === word[0] && typos(stem(other), stem(word)) <= allowed)
}

function find(recipes, words, matches) {
  const results = []
  for (const recipe of recipes) {
    const missing = words.filter(word => !matches(recipe.title, word))
    const hits = new Set()
    const complete = missing.every(word => {
      if (recipe.tags?.some(tag => matches(tag, word))) return true
      const line = recipe.ingredients?.find(line => !isHeading(line) && matches(line, word))
      if (line) hits.add(line)
      return !!line
    })
    if (complete) results.push({ recipe, hits: [...hits], similar: false, rank: hits.size ? 2 : missing.length ? 1 : 0 })
  }
  return results.sort((a, b) => a.rank - b.rank)
}

// Jedes Suchwort muss im Titel, in den Tags oder in einer Zutat stehen, in dieser Reihenfolge kommen die Treffer.
// Gibt es keinen, zählen auch Wörter mit Tippfehlern (similar).
export function searchRecipes(recipes, search) {
  const words = plain(search).split(/\s+/).filter(Boolean)
  const exact = find(recipes, words, contains)
  return exact.length > 0 ? exact : find(recipes, words, resembles).map(result => ({ ...result, similar: true }))
}
