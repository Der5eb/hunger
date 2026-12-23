import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { usePageTitle } from '../lib/focus'
import { supabase, recoveryLinkFailed } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

// Supabase nennt den Grund als Code. Unbekannte Gründe zeigen wir mit Originaltext, damit man sie nachschlagen kann.
function reason(error) {
  switch (error.code) {
    case 'same_password':
      return 'Das neue Passwort muss sich vom bisherigen unterscheiden.'
    case 'weak_password':
      return 'Das Passwort ist zu schwach. Nimm ein längeres, am besten mit Zahlen und Sonderzeichen.'
    case 'session_not_found':
    case 'session_expired':
    case 'reauthentication_needed':
      return 'Dein Link ist abgelaufen. Bitte fordere einen neuen an.'
    case 'over_request_rate_limit':
      return 'Zu viele Versuche. Bitte warte ein paar Minuten.'
  }
  if (error.name === 'AuthSessionMissingError') return 'Dein Link ist abgelaufen. Bitte fordere einen neuen an.'
  return `Fehler beim Setzen des Passworts (${error.message}).`
}

function SetPasswordPage() {
  const { user } = useAuth()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  usePageTitle('Passwort setzen')

  async function handleSubmit(e) {
    e.preventDefault()
    if (password !== confirmPassword) {
      setError('Passwörter stimmen nicht überein.')
      return
    }
    if (password.length < 6) {
      setError('Passwort muss mindestens 6 Zeichen lang sein.')
      return
    }

    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.updateUser({ password })

    if (error) {
      setError(reason(error))
    } else {
      navigate('/')
    }
    setLoading(false)
  }

  // Ohne gültigen Link gibt es keine Anmeldung, für die ein Passwort gesetzt werden könnte.
  if (recoveryLinkFailed || !user) {
    return (
      <div className="login-page">
        <div className="login-card">
          <h1 className="login-title">Link abgelaufen</h1>
          <p className="login-subtitle">
            Dieser Link ist abgelaufen oder wurde schon benutzt. Links zum Zurücksetzen gelten nur einmal und nur für kurze Zeit.
            Lass dir einen neuen schicken und öffne ihn direkt.
          </p>
          <Link to="/login" className="btn btn--primary">Zum Login</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1 className="login-title">Passwort setzen</h1>
        <p className="login-subtitle">Wähle ein neues Passwort für {user.email}.</p>

        <div className="form-group">
          <label htmlFor="new-password">Neues Passwort</label>
          <input
            id="new-password"
            autoComplete="new-password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Mindestens 6 Zeichen"
          />
        </div>

        <div className="form-group">
          <label htmlFor="confirm-password">Passwort bestätigen</label>
          <input
            id="confirm-password"
            autoComplete="new-password"
            type="password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            placeholder="Passwort wiederholen"
          />
        </div>

        {error && <p className="login-error" role="alert">{error}</p>}

        <button
          className="btn btn--primary"
          disabled={loading || !password}
        >
          {loading ? 'Speichert...' : 'Passwort speichern'}
        </button>
      </form>
    </div>
  )
}

export default SetPasswordPage
