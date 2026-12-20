import { useLocation, useNavigate } from 'react-router-dom'

// Geht einen Schritt zurück. Wer die Adresse direkt geöffnet hat, landet auf fallback,
// ohne Angabe auf derselben Seite ohne Karte (?form=, ?kochen).
export function useLeave(fallback) {
  const navigate = useNavigate()
  const { key, pathname } = useLocation()
  return () => key !== 'default' ? navigate(-1) : navigate(fallback ?? pathname, { replace: true })
}
