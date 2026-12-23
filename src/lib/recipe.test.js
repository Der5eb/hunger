import test from 'node:test'
import assert from 'node:assert/strict'
import { searchRecipes, shoppingText, stepLines, toLines, uniqueSlug } from './recipe.js'

test('Überschriften und abgehakte Zutaten werden nicht kopiert', () => {
  const list = ['Für 2 Portionen:', '1 Dose Kichererbsen', '2 Zehen Knoblauch', '(für den Teig)', '4\t     Orangen (bio)']
  assert.equal(shoppingText(list, new Set([2])), '1 Dose Kichererbsen\n4 Orangen (bio)')
  assert.equal(shoppingText(list, new Set([1, 2, 4])), '')
})

test('Adressen sind lesbar und eindeutig', () => {
  assert.equal(uniqueSlug('Soße & Brötchen', []), 'sosse-broetchen')
  assert.equal(uniqueSlug('Pilzsuppe', ['pilzsuppe', 'pilzsuppe-2']), 'pilzsuppe-3')
  assert.equal(uniqueSlug('???', []), 'rezept')
})

test('Suche findet Titel und Zutaten, Titel zuerst', () => {
  const recipes = [
    { title: 'Kürbissuppe', ingredients: ['2 Stangen Lauch', '1 Zwiebel'] },
    { title: 'Lauchkuchen', ingredients: ['200 g Speck'] },
    { title: 'Brötchen', ingredients: null },
  ]
  const search = text => searchRecipes(recipes, text).map(r => [r.recipe.title, r.hits])
  assert.deepEqual(search('lauch'), [['Lauchkuchen', []], ['Kürbissuppe', ['2 Stangen Lauch']]])
  assert.deepEqual(search('suppe zwiebel'), [['Kürbissuppe', ['1 Zwiebel']]])
  assert.deepEqual(search('lauch schokolade'), [])
  assert.equal(search('').length, 3)

  const tricky = [{ title: 'Knoblauchpaste', ingredients: ['Schnittlauch', '250g Reis', 'Olivenöl'] }]
  const count = text => searchRecipes(tricky, text).length
  assert.deepEqual(['lauch', 'eis', 'knoblauch', 'reis', 'öl'].map(count), [0, 0, 1, 1, 1])
})

test('Suche versteht Umlaute, Mehrzahl, Tags und andere Namen', () => {
  const recipes = [
    { title: 'Geröstetes Hähnchen', ingredients: ['2 Möhren'], tags: ['Hauptgericht'] },
    { title: 'Käsesuppe', ingredients: ['1 Zwiebel', 'Crème fraîche'], tags: ['Vegetarisch', 'Suppe'] },
    { title: 'White Sauce', ingredients: ['Joghurt'], tags: ['Soßen & Dipps'] },
    { title: 'Cacio e Pepe', ingredients: ['200 g Spaghetti'], tags: [] },
  ]
  const titles = text => searchRecipes(recipes, text).map(r => r.recipe.title)
  for (const text of ['huhn', 'Hühnchen', 'hähnchen', 'karotten']) assert.deepEqual(titles(text), ['Geröstetes Hähnchen'], text)
  for (const text of ['kaese', 'käse', 'zwiebeln', 'vegetarisch', 'suppen', 'creme', 'vegetarisch suppe']) assert.deepEqual(titles(text), ['Käsesuppe'], text)
  for (const text of ['soße', 'sauce', 'sossen']) assert.deepEqual(titles(text), ['White Sauce'], text)
  for (const text of ['nudeln', 'pasta', 'spaghetti']) assert.deepEqual(titles(text), ['Cacio e Pepe'], text)
  assert.deepEqual(titles('penne'), [])
})

test('Tippfehler zählen nur, wenn es keinen genauen Treffer gibt', () => {
  const recipes = [{ title: 'Gulasch', ingredients: ['2 Zwiebeln'] }, { title: 'Brot', ingredients: ['Fett', 'Lauch'] }]
  const search = text => searchRecipes(recipes, text).map(r => [r.recipe.title, r.similar])
  assert.deepEqual(search('gulasch'), [['Gulasch', false]])
  for (const text of ['gulsch', 'gulash', 'gualsch', 'zwibel']) assert.deepEqual(search(text), [['Gulasch', true]], text)
  for (const text of ['feta', 'lachs', 'schokolade']) assert.deepEqual(search(text), [], text)
})

test('Eingefügte Listen verlieren Aufzählungszeichen, aber keine Mengen', () => {
  assert.deepEqual(toLines('- 250 g Mehl\n•\t3 Eier\n– Salz\n\n1/2 l  Milch\n1.5 kg Quark\n▢ 2 Äpfel\n4\t Orangen'),
    ['250 g Mehl', '3 Eier', 'Salz', '1/2 l Milch', '1.5 kg Quark', '2 Äpfel', '4 Orangen'])
  assert.deepEqual(stepLines('1. Mehl sieben.\n2) Rühren.\n3.Backen.\n4.\nServieren.'), ['Mehl sieben.', 'Rühren.', 'Backen.', 'Servieren.'])
  assert.deepEqual(stepLines('Schritt 1: Mehl sieben.\nSchritt 2\nRühren.'), ['Mehl sieben.', 'Rühren.'])
  assert.deepEqual(stepLines('200 g Mehl sieben.\n10. Minute abwarten'), ['200 g Mehl sieben.', '10. Minute abwarten'])
})
