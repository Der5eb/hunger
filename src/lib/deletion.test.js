import test from 'node:test'
import assert from 'node:assert/strict'
import { pendingDeletion, rememberDeletion, takeDeletion } from './deletion.js'

function fakeStorage(content = null) {
  return { content, getItem() { return this.content }, setItem(_, value) { this.content = value }, removeItem() { this.content = null } }
}

test('Ein wartendes Löschen übersteht das Neuladen und wird nur einmal ausgeführt', () => {
  const storage = fakeStorage()
  rememberDeletion({ id: 'a', title: 'Reis', until: 5 }, storage)
  assert.deepEqual(pendingDeletion(storage), { id: 'a', title: 'Reis', until: 5 })
  assert.equal(takeDeletion('b', storage), false)
  assert.equal(takeDeletion('a', storage), true)
  assert.equal(takeDeletion('a', storage), false)
  assert.equal(pendingDeletion(storage), null)
})

test('Ohne lesbaren Speicher wird nichts gelöscht', () => {
  assert.equal(takeDeletion('a', fakeStorage('kaputt')), false)
  const locked = { getItem() { throw new Error() }, setItem() { throw new Error() } }
  rememberDeletion({ id: 'a' }, locked)
  assert.equal(takeDeletion('a', locked), false)
})
