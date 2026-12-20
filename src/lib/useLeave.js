import { useLocation, useNavigate } from 'react-router-dom'

// Schließt eine Karte, die über einen Zusatz in der Adresse (?form=, ?kochen) geöffnet wurde.
export function useLeave() {
  const navigate = useNavigate()
  const { key, pathname } = useLocation()
  return () => key !== 'default' ? navigate(-1) : navigate(pathname, { replace: true })
}
