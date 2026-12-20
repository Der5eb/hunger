import test from 'node:test'
import assert from 'node:assert/strict'
import { shoppingText, uniqueSlug } from './recipe.js'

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
