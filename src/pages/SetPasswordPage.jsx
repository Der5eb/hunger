import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

function SetPasswordPage() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()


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
    setError('Fehler beim Setzen des Passworts.')
  } else {
    navigate('/')
  }
  setLoading(false)
}

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1 className="login-title">Passwort setzen</h1>
        <p className="login-subtitle">Wähle ein Passwort für deinen Account.</p>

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
          className="form-submit"
          disabled={loading || !password}
        >
          {loading ? 'Speichert...' : 'Passwort speichern'}
        </button>
      </form>
    </div>
  )
}

export default SetPasswordPage