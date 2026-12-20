import { useLayoutEffect } from 'react'

// Merkt sich die Scrollposition einer Liste und stellt sie bei der Rückkehr wieder her.
export function useScrollMemory(key, ready) {
  useLayoutEffect(() => {
    const container = document.querySelector('.app-main')
    if (!container || !ready) return
    container.scrollTop = Number(sessionStorage.getItem(key)) || 0
    const save = () => sessionStorage.setItem(key, container.scrollTop)
    container.addEventListener('scroll', save, { passive: true })
    return () => container.removeEventListener('scroll', save)
  }, [key, ready])
}
