import { useEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

// Name der Seite im Browser-Tab und im Verlauf. Ohne name nur "Hunger".
export function usePageTitle(name) {
  useEffect(() => { document.title = name ? `${name} – Hunger` : 'Hunger' }, [name])
}

export function focusHeading() {
  const heading = document.querySelector('.app-main h1') ?? document.querySelector('.app-main')
  heading.tabIndex = -1
  heading.focus({ preventScroll: true })
}

// Nach einem Seitenwechsel geht es für Tastatur und Vorlesefunktion bei der Überschrift weiter,
// nach dem Zurückgehen bei der Kachel, die geöffnet war.
export function useFocusOnNavigation() {
  const { pathname } = useLocation()
  const type = useNavigationType()
  const lastPath = useRef(pathname)

  useEffect(() => {
    const from = lastPath.current
    if (from === pathname) return
    lastPath.current = pathname
    const card = type === 'POP' && document.querySelector(`.app-main .recipe-card[href=${JSON.stringify(`#${from}`)}]`)
    if (card) card.focus({ preventScroll: true })
    else focusHeading()
  }, [pathname, type])
}

// Öffnet den Dialog und gibt den Fokus beim Schließen dorthin zurück, wo er vorher war.
export function useModal(dialogRef) {
  const openerRef = useRef(null)

  useEffect(() => {
    openerRef.current ??= document.activeElement
    const opener = openerRef.current
    if (!dialogRef.current.open) dialogRef.current.showModal()
    return () => {
      if (opener !== document.body && opener.isConnected) opener.focus({ preventScroll: true })
      else focusHeading()
    }
  }, [dialogRef])
}
