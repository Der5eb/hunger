import { useEffect, useSyncExternalStore } from 'react'
import { closeToast, getToast, runToastAction, subscribeToast } from '../lib/toast'

function Toast() {
  const toast = useSyncExternalStore(subscribeToast, getToast)

  // Beim Wechsel in eine andere App gleich abschließen, solange noch Zeit dafür ist.
  // Beim Neuladen nicht, da geht es danach mit der restlichen Zeit weiter.
  useEffect(() => {
    let leaving = false
    const onLeave = e => { leaving = e.type === 'pagehide' }
    const onHide = () => { if (document.visibilityState === 'hidden' && !leaving) closeToast() }
    window.addEventListener('pagehide', onLeave)
    window.addEventListener('pageshow', onLeave)
    document.addEventListener('visibilitychange', onHide)
    return () => {
      window.removeEventListener('pagehide', onLeave)
      window.removeEventListener('pageshow', onLeave)
      document.removeEventListener('visibilitychange', onHide)
    }
  }, [])

  return (
    <div className="toast-area" role="status">
      {toast && (
        // Ohne Knopf reicht Antippen zum Schließen, falls die Meldung etwas verdeckt.
        <div key={toast.key} className="toast" onClick={toast.action ? undefined : closeToast}>
          <span>{toast.text}</span>
          {toast.action && (
            // Die Füllung läuft mit der Zeit ab, nach dem Neuladen von der passenden Stelle.
            <button
              onClick={runToastAction}
              style={{ '--total': `${toast.action.total}ms`, '--elapsed': `${toast.duration - toast.action.total}ms` }}
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default Toast
