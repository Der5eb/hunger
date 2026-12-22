import test from 'node:test'
import assert from 'node:assert/strict'
import { createAutosave, isEmptyDraft } from './draft.js'

const wait = ms => new Promise(resolve => setTimeout(resolve, ms))

test('leere Entwürfe werden erkannt', () => {
  assert.equal(isEmptyDraft({ title: ' ', duration: '', ingredients: '\n', steps: '', tags: [], image_url: null }), true)
  assert.equal(isEmptyDraft({ title: '', ingredients: 'Mehl', tags: [] }), false)
  assert.equal(isEmptyDraft({ title: '', tags: ['Suppe'] }), false)
  assert.equal(isEmptyDraft({ title: '', tags: [], image_url: 'x' }), false)
})

test('speichert nur den letzten Stand nach einer Pause', async () => {
  const written = []
  const autosave = createAutosave(async c => { written.push(c); return true }, 10)
  autosave.change('a')
  autosave.change('b')
  await wait(30)
  assert.deepEqual(written, ['b'])
  assert.equal(await autosave.flush(), true)
  assert.deepEqual(written, ['b'])
})

test('nie zwei gleichzeitig, der neueste Stand kommt zuletzt', async () => {
  const log = []
  const autosave = createAutosave(async c => { log.push(`start ${c}`); await wait(10); log.push(`ende ${c}`); return true })
  autosave.change('a')
  autosave.flush()
  await wait(2)
  autosave.change('b')
  await autosave.flush()
  assert.deepEqual(log, ['start a', 'ende a', 'start b', 'ende b'])
})

test('versucht es nach einem Fehler noch einmal', async () => {
  let ok = false
  const written = []
  const autosave = createAutosave(async c => { written.push(c); return ok })
  autosave.change('a')
  assert.equal(await autosave.flush(), false)
  ok = true
  assert.equal(await autosave.flush(), true)
  assert.deepEqual(written, ['a', 'a'])
})

test('nach stop wird nichts mehr geschrieben', async () => {
  const written = []
  const autosave = createAutosave(async c => { written.push(c); await wait(5); return false }, 5)
  autosave.change('a')
  autosave.flush()
  await wait(1)
  await autosave.stop()
  autosave.change('b')
  await autosave.flush()
  await wait(15)
  assert.deepEqual(written, ['a'])
})
