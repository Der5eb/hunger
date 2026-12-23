import test from 'node:test'
import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'
import { closeToast, getToast, runToastAction, showToast } from './toast.js'

test('Meldung schließt sich von selbst und meldet das einmal', async () => {
  const log = []
  showToast({ text: 'gelöscht', onClose: () => log.push('endgültig') }, 10)
  assert.equal(getToast().text, 'gelöscht')
  await wait(30)
  closeToast()
  assert.equal(getToast(), null)
  assert.deepEqual(log, ['endgültig'])
})

test('Rückgängig verhindert das endgültige Löschen', async () => {
  const log = []
  showToast({ text: 'a', action: { label: 'Rückgängig', run: () => log.push('zurück') }, onClose: () => log.push('endgültig') }, 10)
  runToastAction()
  await wait(30)
  assert.deepEqual(log, ['zurück'])
})

test('Eine neue Meldung schließt die alte ab und behält ihre eigene Zeit', async () => {
  const log = []
  showToast({ text: 'a', onClose: () => log.push('a') }, 10)
  showToast({ text: 'b', onClose: () => log.push('b') }, 60)
  assert.deepEqual(log, ['a'])
  await wait(30)
  assert.equal(getToast().text, 'b')
  closeToast()
})
