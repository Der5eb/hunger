import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { usePageTitle } from '../lib/focus'
import { supabase } from '../lib/supabase'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  usePageTitle('Login')

  async function handleLogin(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) {
      setError('Login fehlgeschlagen. Bitte prüfe deine Zugangsdaten.')
    } else {
      navigate('/')
    }
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleLogin}>
        <h1 className="login-title">Willkommen zurück.</h1>
        <p className="login-subtitle">Meld dich an, um Rezepte zu verwalten. Zum Lesen und Kochen brauchst du kein Konto.</p>

        <div className="form-group">
          <label htmlFor="login-email">E-Mail</label>
          <input
            id="login-email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="du@example.com"
          />
        </div>

        <div className="form-group">
          <label htmlFor="login-password">Passwort</label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
        </div>

        {error && <p className="login-error" role="alert">{error}</p>}

        <button className="btn btn--primary" disabled={loading}>
          {loading ? 'Meldet an...' : 'Einloggen'}
        </button>
        <Link to="/" className="btn btn--muted login-back">Zu den Rezepten</Link>
      </form>
    </div>
  )
}

export default LoginPage
