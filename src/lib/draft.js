export function isEmptyDraft({ title, duration, portions, ingredients, steps, tags, image_url, imageFile }) {
  return ![title, duration, portions, ingredients, steps].some(text => text?.trim()) && !tags?.length && !image_url && !imageFile
}

// Speichert kurz nach der letzten Eingabe. write(content) meldet mit true, dass alles gespeichert ist.
// Es läuft immer nur ein Speichern gleichzeitig, damit ein alter Stand keinen neuen überschreibt.
export function createAutosave(write, delay = 1500) {
  let pending = null
  let timer
  let running = Promise.resolve(true)
  let stopped = false

  async function writePending() {
    if (!pending) return true
    const content = pending
    pending = null
    const ok = await write(content)
    if (!ok && !stopped) pending ??= content // beim nächsten Speichern noch einmal versuchen
    return ok
  }

  function flush() {
    clearTimeout(timer)
    running = running.then(writePending)
    return running
  }

  return {
    flush,
    change(content) {
      if (stopped) return
      pending = content
      clearTimeout(timer)
      timer = setTimeout(flush, delay)
    },
    // Danach wird nichts mehr geschrieben. Wartet ein laufendes Speichern ab.
    stop() {
      stopped = true
      pending = null
      clearTimeout(timer)
      return running
    },
  }
}
