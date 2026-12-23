import test from 'node:test'
import assert from 'node:assert/strict'
import { loadCooking, saveCooking } from './cooking.js'

const HOUR = 3600_000
function fakeStorage(content = null) {
  return { content, getItem() { return this.content }, setItem(_, value) { this.content = value } }
}

test('Kochstand bleibt je Rezept zwölf Stunden erhalten', () => {
  const storage = fakeStorage()
  saveCooking('gulasch', { factor: 2, done: new Set([0, 1]), steps: 6 }, storage, 0)
  saveCooking('reis', { factor: 1, done: new Set([0]), steps: 3 }, storage, HOUR)
  assert.deepEqual(loadCooking('gulasch', storage, 11 * HOUR), { factor: 2, done: new Set([0, 1]) })
  assert.deepEqual(loadCooking('gulasch', storage, 12 * HOUR), { factor: 1, done: new Set() })
  assert.deepEqual(loadCooking('reis', storage, 12 * HOUR), { factor: 1, done: new Set([0]) })
  assert.deepEqual(loadCooking('brot', storage, 0), { factor: 1, done: new Set() })
})

test('Fertig gekocht oder zurückgesetzt beginnt von vorn', () => {
  const storage = fakeStorage()
  saveCooking('reis', { factor: 2, done: new Set([0, 1, 2]), steps: 3 }, storage, 0)
  assert.equal(storage.content, '{}')
  saveCooking('reis', { factor: 2, done: new Set(), steps: 3 }, storage, 0)
  saveCooking('reis', { factor: 1, done: new Set(), steps: 3 }, storage, 0)
  assert.equal(storage.content, '{}')
})

test('Kaputter oder gesperrter Speicher stört nicht', () => {
  assert.deepEqual(loadCooking('reis', fakeStorage('kaputt'), 0), { factor: 1, done: new Set() })
  const locked = { getItem() { throw new Error() }, setItem() { throw new Error() } }
  assert.deepEqual(loadCooking('reis', locked, 0), { factor: 1, done: new Set() })
  saveCooking('reis', { factor: 2, done: new Set(), steps: 3 }, locked, 0)
})
