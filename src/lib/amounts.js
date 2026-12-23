import { isHeading } from './recipe.js'

const FRACTIONS = { '⅛': 1 / 8, '¼': 1 / 4, '⅓': 1 / 3, '½': 1 / 2, '⅔': 2 / 3, '¾': 3 / 4 }
const F = `[${Object.keys(FRACTIONS).join('')}]`
const NUM = `(?:\\d+\\s+\\d+/\\d+|\\d+\\s*/\\s*\\d+|\\d+(?:[.,]\\d+)?(?:\\s*${F})?|${F})`
const AMOUNT = new RegExp(`^((?:ca\\.?\\s*)?)(${NUM})(?:(\\s*[-–]\\s*)(${NUM}))?(.*)$`, 'i')
const HEADING_AMOUNT = new RegExp(`(für\\s+)(${NUM})(?:(\\s*[-–]\\s*)(${NUM}))?`, 'i')
const YIELD = new RegExp(`^\\(?\\s*für\\s+(${NUM})\\s+([^\\d\\s].*?)\\s*[:)]+$`, 'i')
const HAS_NUMBER = new RegExp(`\\d|${F}`)
// Angaben, die sich mit der Menge nicht ändern: "180 g pro Patty", "0,5 cm dick"
const FIXED = /\([^)]*\bpro\b[^)]*\)|\d+(?:[.,]\d+)?\s*cm\b/gi

// "1 Zwiebel oder eine Stange Lauch": die zweite Menge steht als Wort da
const WORD_ALTERNATIVE = /\boder eine?\b/i

const clean = line => line.replace(/\s+/g, ' ').trim()

export function parseNumber(text) {
  return text.trim().replace(/\s*\/\s*/g, '/').replace(new RegExp(`(${F})`), ' $1').trim().split(/\s+/)
    .reduce((sum, part) => {
      const [a, b] = part.split('/')
      return sum + (FRACTIONS[part] ?? (b ? a / b : Number(a.replace(',', '.'))))
    }, 0)
}

// Ein- und Mehrzahl für die häufigsten Wörter: "2 große Zwiebeln", "½ Zitrone"
const UNIT = /^\s*(g|gr|gramm|kg|ml|l|liter|el|tl|stk|stück)\b/i
const NOUN = /\b([a-zäöüß]*(?:zwiebel|zehe|schote)|dose|zitrone|limette|packung)(?:e?n)?\b/i

function inflect(rest, value) {
  if (UNIT.test(rest)) return rest
  return rest.replace(NOUN, (_, noun) => value > 1 ? noun + (/packung$/i.test(noun) ? 'en' : 'n') : noun)
}

const decimal = (value, digits) => String(Number(value.toFixed(digits))).replace('.', ',')

// Stückzahlen und Löffel als Bruch (1½), Gewichte und Volumen als Zahl.
function formatNumber(value, rest) {
  if (/^\s*(g|gr|gramm|ml)\b/i.test(rest)) return decimal(value, value < 10 ? 1 : 0)
  if (/^\s*(kg|l|liter)\b/i.test(rest)) return decimal(value, 2)
  if (value >= 10) return decimal(value, 0)
  const whole = Math.floor(value)
  const [sign, size] = [['', 0], ...Object.entries(FRACTIONS).slice(whole ? 1 : 0), ['', 1]]
    .reduce((best, f) => Math.abs(f[1] - (value - whole)) < Math.abs(best[1] - (value - whole)) ? f : best)
  const full = whole + (size === 1 ? 1 : 0)
  return full || sign ? `${full || ''}${sign}` : '⅛'
}

export function formatFactor(factor) {
  const nice = { 0.5: '½', 1.5: '1½', 2.5: '2½' }
  return nice[factor] ?? decimal(factor, 2)
}

// Zerlegt "ca. 6-8 Kartoffeln". null, wenn die Menge fehlt oder nicht eindeutig ist.
function parseAmount(line) {
  const match = clean(line).match(AMOUNT)
  if (!match) return null
  const [, prefix, from, dash, to, rest] = match
  if (/^\s*%/.test(rest) || WORD_ALTERNATIVE.test(rest) || HAS_NUMBER.test(rest.replace(FIXED, ''))) return null
  return { prefix, from, dash, to, rest }
}

// Einzelne Menge zum Antippen, z. B. 600 bei "600 g Kartoffeln"
export function amountOf(line) {
  const amount = !isHeading(line) && parseAmount(line)
  return amount && !amount.to ? parseNumber(amount.from) : null
}

// unsure: Die Menge ließ sich nicht sicher umrechnen, der Faktor steht dahinter.
export function scaleLine(line, factor) {
  const text = clean(line)
  const plain = { text, unsure: false }
  if (factor === 1) return plain

  if (isHeading(text)) {
    return {
      text: text.replace(HEADING_AMOUNT, (_, before, from, dash, to) =>
        before + formatNumber(parseNumber(from) * factor, '') + (to ? dash + formatNumber(parseNumber(to) * factor, '') : '')),
      unsure: false,
    }
  }

  const amount = parseAmount(text)
  if (amount) {
    const { prefix, from, dash, to, rest } = amount
    const number = part => formatNumber(parseNumber(part) * factor, rest)
    return { text: prefix + number(from) + (to ? dash + number(to) : '') + inflect(rest, parseNumber(to ?? from) * factor), unsure: false }
  }

  const isPercent = /^[\d.,]+\s*%/.test(text)
  if (!isPercent && (HAS_NUMBER.test(text) || /^(eine?n?|halbe|den saft)\b/i.test(text))) {
    return { text: `${text} (×${formatFactor(factor)})`, unsure: true }
  }
  return plain
}

// "Für 4 Brötchen:" in der ersten Zeile
export function yieldOf(ingredients) {
  const match = ingredients[0] && clean(ingredients[0]).match(YIELD)
  return match ? { count: parseNumber(match[1]), label: match[2], text: `${match[1]} ${match[2]}` } : null
}

// Setzt "4 Portionen" als erste Zeile vor die Zutaten. Nur "4" heißt Portionen. null, wenn vorn keine Zahl steht.
export function withYield(text, ingredients) {
  if (!text.trim()) return ingredients
  const label = clean(text).replace(/^für\s+/i, '').replace(/[\s:]+$/, '').replace(/^(\d+)$/, (_, n) => `${n} ${n === '1' ? 'Portion' : 'Portionen'}`)
  const line = `Für ${label}:`
  if (!yieldOf([line])) return null
  return [line, ...(yieldOf(ingredients) ? ingredients.slice(1) : ingredients)]
}
