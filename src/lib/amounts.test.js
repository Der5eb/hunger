import test from 'node:test'
import assert from 'node:assert/strict'
import { amountOf, formatFactor, parseNumber, scaleLine, withYield, yieldOf } from './amounts.js'

const scale = (line, factor) => scaleLine(line, factor).text

test('Mengen am Zeilenanfang werden umgerechnet', () => {
  for (const [line, factor, expected] of [
    ['250g Mehl', 2, '500g Mehl'],
    ['1,5 kg Kartoffeln', 2, '3 kg Kartoffeln'],
    ['1 kg Möhren', 0.5, '0,5 kg Möhren'],
    ['ca. 100g frischer Spinat', 1.5, 'ca. 150g frischer Spinat'],
    ['½ Gurke', 3, '1½ Gurke'],
    ['1/2 TL Kreuzkümmel', 2, '1 TL Kreuzkümmel'],
    ['1 1/2 TL Salz', 2, '3 TL Salz'],
    ['⅓ Saft einer Zitrone', 2, '⅔ Saft einer Zitrone'],
    ['6-8 mittelgroße Kartoffeln', 0.5, '3-4 mittelgroße Kartoffeln'],
    ['1 -2 Stk Mango', 2, '2 -4 Stk Mango'],
    ['3 EL\tOlivenöl', 0.5, '1½ EL Olivenöl'],
    ['185 g Wasser', 700 / 250, '518 g Wasser'],
    ['4 g Hefe', 0.7, '2,8 g Hefe'],
    ['1 TL Salz', 0.01, '⅛ TL Salz'],
    ['1 große Zwiebel', 2, '2 große Zwiebeln'],
    ['2 mittlere Knoblauchzehen', 0.5, '1 mittlere Knoblauchzehe'],
    ['1 Packung Suppengrün', 2, '2 Packungen Suppengrün'],
    ['1 kg Zwiebeln', 0.5, '0,5 kg Zwiebeln'],
    ['1 TL Zwiebelpulver', 2, '2 TL Zwiebelpulver'],
  ]) assert.equal(scale(line, factor), expected, line)
})

test('Feste Maße und Prozente bleiben, wie sie sind', () => {
  assert.equal(scale('750 g Rindfleisch (ca. 180 g pro Patty)', 2), '1500 g Rindfleisch (ca. 180 g pro Patty)')
  assert.equal(scale('4 Orangen, in 0,5 cm dicke Scheiben', 2), '8 Orangen, in 0,5 cm dicke Scheiben')
  assert.equal(scale('40 % Gemüse', 2), '40 % Gemüse')
  assert.equal(scale('Salz und Pfeffer', 2), 'Salz und Pfeffer')
})

test('Unklare Mengen bleiben stehen und bekommen den Faktor dazu', () => {
  for (const line of ['1 rote & 1 grüne Paprika', '2 Becher Sahne (400 g)', 'Sellerie (2-3 Stangen oder 1/2 Knolle)', 'Eine Hand voll Petersilie', '1 Zwiebel oder eine Stange Lauch']) {
    assert.equal(scale(line, 2), `${line} (×2)`)
    assert.equal(scaleLine(line, 2).unsure, true)
    assert.equal(scale(line, 1), line)
  }
})

test('Portionsangaben werden erkannt und mitgerechnet', () => {
  assert.deepEqual(yieldOf(['Für 4 Brötchen:', '250 g Mehl']), { count: 4, label: 'Brötchen', text: '4 Brötchen' })
  assert.deepEqual(yieldOf(['(für 3 Portionen)']), { count: 3, label: 'Portionen', text: '3 Portionen' })
  assert.equal(yieldOf(['250 g Mehl']), null)
  assert.equal(yieldOf(['Blueprint:', 'Das macht z.B. für 2 Liter Suppe:']), null)
  assert.equal(scale('Für 4 Brötchen:', 1.5), 'Für 6 Brötchen:')
  assert.equal(scale('Das macht z.B. für 2 Liter Suppe:', 2), 'Das macht z.B. für 4 Liter Suppe:')
})

test('Antippbare Menge, Eingabe und Faktor', () => {
  assert.equal(amountOf('600 g Kartoffeln'), 600)
  assert.equal(amountOf('1-3 Kartoffeln'), null)
  assert.equal(amountOf('Salz'), null)
  assert.equal(amountOf('1 rote & 1 grüne Paprika'), null)
  assert.equal(parseNumber('1,5'), 1.5)
  assert.ok(Number.isNaN(parseNumber('abc')))
  assert.equal(formatFactor(1.5), '1½')
  assert.equal(formatFactor(0.7333), '0,73')
})

test('Portionen aus dem Formular werden zur ersten Zeile', () => {
  const first = text => withYield(text, ['250 g Mehl'])?.[0]
  assert.equal(first('4'), 'Für 4 Portionen:')
  assert.equal(first(' 1 '), 'Für 1 Portion:')
  assert.equal(first('für 2 Personen:'), 'Für 2 Personen:')
  assert.equal(first('1,5 kg Marmelade'), 'Für 1,5 kg Marmelade:')
  assert.equal(first('ein paar'), undefined)
  assert.deepEqual(withYield('', ['250 g Mehl']), ['250 g Mehl'])
  assert.deepEqual(withYield('6 Brötchen', ['Für 4 Brötchen:', '250 g Mehl']), ['Für 6 Brötchen:', '250 g Mehl'])
})
