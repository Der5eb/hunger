// Kurze Meldung am unteren Rand, immer nur eine. action ist ein Knopf { label, run, total }, total die volle Zeit in ms.
// duration kann kürzer sein, wenn ein Teil schon abgelaufen ist.
// onClose läuft, wenn die Meldung verschwindet, ohne dass der Knopf benutzt wurde.
let current = null
let timer
let count = 0
const listeners = new Set()

function set(next) {
  clearTimeout(timer)
  current = next
  listeners.forEach(listener => listener())
}

export const getToast = () => current

export function subscribeToast(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function showToast(toast, duration = 5000) {
  closeToast()
  set({ ...toast, duration, key: ++count })
  timer = setTimeout(closeToast, duration)
}

export function closeToast() {
  const closing = current
  if (!closing) return
  set(null)
  closing.onClose?.()
}

export function runToastAction() {
  const { action } = current
  set(null)
  action.run()
}
