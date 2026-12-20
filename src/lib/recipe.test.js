import test from 'node:test'
import assert from 'node:assert/strict'
import { searchRecipes, shoppingText, uniqueSlug } from './recipe.js'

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
