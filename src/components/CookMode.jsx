import { useEffect, useRef, useState } from 'react'
import { ChevronDown, X } from 'lucide-react'
import { isHeading } from '../lib/recipe'
import { scaleLine } from '../lib/amounts'
import { useModal } from '../lib/focus'
import { useLeave } from '../lib/useLeave'

// Hält das Display an, solange der Kochmodus offen ist.
function useWakeLock() {
  const [active, setActive] = useState(null) // null = wird angefragt

  useEffect(() => {
    let lock = null
    let closed = false

    async function request() {
      if (document.visibilityState !== 'visible') return
      try {
        const next = await navigator.wakeLock.request('screen')
        if (closed) return next.release()
        lock = next
        setActive(true)
      } catch {
        if (!closed) setActive(false)
      }
    }

    request()
    // Beim Wechsel in eine andere App gibt das Gerät die Sperre frei.
    document.addEventListener('visibilitychange', request)
    return () => {
      closed = true
      document.removeEventListener('visibilitychange', request)
      lock?.release()
    }
  }, [])

  return active
}

function CookMode({ recipe, factor, stepNote, done, setDone }) {
  const leave = useLeave()
  const dialogRef = useRef(null)
  const awake = useWakeLock()
  const [closing, setClosing] = useState(false)
  const currentRef = useRef(null)
  const current = recipe.steps.findIndex((_, i) => !done.has(i))

  useModal(dialogRef)

  // Nach dem Abhaken (und beim Weiterkochen) rückt der nächste Schritt nach oben.
  const lastCurrent = useRef(0)
  useEffect(() => {
    if (current > lastCurrent.current) currentRef.current?.scrollIntoView({ block: 'start' })
    lastCurrent.current = current
  }, [current])

  function toggle(i) {
    const next = new Set(done)
    if (!next.delete(i)) next.add(i)
    setDone(next)
  }

  return (
    <dialog
      ref={dialogRef}
      className={`cook ${closing ? 'cook--closing' : ''}`}
      aria-labelledby="cook-title"
      onCancel={e => { e.preventDefault(); setClosing(true) }}
      onClose={leave}
      onAnimationEnd={e => e.animationName === 'cook-out' && leave()}
    >
      <header className="sheet-header">
        <h1 id="cook-title">{recipe.title}</h1>
        <button className="round-btn" onClick={() => setClosing(true)} aria-label="Kochmodus beenden"><X size={20} /></button>
      </header>
      <div className="cook-body">
        <p className="cook-status" role="status">
          {awake === true && 'Das Display bleibt an.'}
          {awake === false && 'Dieser Browser kann das Display nicht anlassen. Stell die automatische Sperre am Gerät aus.'}
        </p>
        {recipe.ingredients?.length > 0 && (
          <details className="cook-ingredients">
            <summary>Zutaten <ChevronDown size={20} /></summary>
            <ul>
              {recipe.ingredients.map((item, i) => (
                <li key={i} className={isHeading(item) ? 'ingredient-heading' : undefined}>{scaleLine(item, factor).text}</li>
              ))}
            </ul>
          </details>
        )}
        {stepNote}
        <ol className="cook-steps">
          {recipe.steps.map((step, i) => (
            <li key={i} ref={i === current ? currentRef : undefined} className={i === current ? 'cook-step--current' : undefined}>
              <label>
                <input type="checkbox" checked={done.has(i)} onChange={() => toggle(i)} />
                <span>{step}</span>
              </label>
            </li>
          ))}
        </ol>
        {current === -1 && <p className="cook-finished" role="status">Fertig. Guten Appetit!</p>}
      </div>
    </dialog>
  )
}

export default CookMode
