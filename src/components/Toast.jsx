import { useEffect, useSyncExternalStore } from 'react'
import { closeToast, getToast, runToastAction, subscribeToast } from '../lib/toast'

function Toast() {
  const toast = useSyncExternalStore(subscribeToast, getToast)

  // Beim Wechsel in eine andere App oder beim Schließen gleich abschließen, solange noch Zeit dafür ist.
  useEffect(() => {
    const onHide = () => { if (document.visibilityState === 'hidden') closeToast() }
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [])

  return (
    <div className="toast-area" role="status">
      {toast && (
        // Ohne Knopf reicht Antippen zum Schließen, falls die Meldung etwas verdeckt.
        <div className="toast" onClick={toast.action ? undefined : closeToast}>
          <span>{toast.text}</span>
          {toast.action && <button onClick={runToastAction}>{toast.action.label}</button>}
        </div>
      )}
    </div>
  )
}

export default Toast
