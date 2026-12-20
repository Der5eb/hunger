import { useSyncExternalStore } from 'react'

// Die Auswahl wird auf dem Gerät gespeichert. Angewendet wird sie in index.html, noch bevor die Seite erscheint.
const getTheme = () => localStorage.getItem('theme') || 'auto'

function subscribe(onChange) {
  window.addEventListener('themechange', onChange)
  return () => window.removeEventListener('themechange', onChange)
}

export function setTheme(theme) {
  localStorage.setItem('theme', theme)
  window.applyTheme()
  window.dispatchEvent(new Event('themechange'))
}

export const useTheme = () => useSyncExternalStore(subscribe, getTheme)
