import { useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogIn, LogOut, SunMoon, User } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import ThemeSwitch from './ThemeSwitch'

// Nur auf dem Handy sichtbar, am Rechner sitzt der Login in der Seitenleiste.
function ProfileMenu() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const menuRef = useRef(null)

  // Tippen daneben oder Escape schließt das Menü.
  useEffect(() => {
    const close = e => {
      if (!menuRef.current?.open) return
      if (e.type === 'keydown' ? e.key === 'Escape' : !menuRef.current.contains(e.target)) menuRef.current.open = false
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [])

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/')
  }

  if (!user) {
    return (
      <div className="profile-guest">
        <details className="profile" ref={menuRef}>
          <summary className="round-btn" aria-label="Darstellung"><SunMoon size={20} /></summary>
          <div className="profile-menu"><ThemeSwitch /></div>
        </details>
        <Link to="/login" className="btn btn--muted profile-login" viewTransition><LogIn size={18} /> Login</Link>
      </div>
    )
  }

  return (
    <details className="profile" ref={menuRef}>
      <summary className="round-btn" aria-label="Profil"><User size={20} /></summary>
      <div className="profile-menu">
        <p>{user.user_metadata?.display_name || user.email}</p>
        <ThemeSwitch />
        <button onClick={handleLogout}><LogOut size={18} /> Logout</button>
      </div>
    </details>
  )
}

export default ProfileMenu
