import { Link, useNavigate } from 'react-router-dom'
import { LogIn, LogOut, User } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

// Nur auf dem Handy sichtbar, am Rechner sitzt der Login in der Seitenleiste.
function ProfileMenu() {
  const { user } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/')
  }

  if (!user) {
    return <Link to="/login" className="profile-login"><LogIn size={18} /> Login</Link>
  }

  return (
    <details className="profile">
      <summary aria-label="Profil"><User size={20} /></summary>
      <div className="profile-menu">
        <p>{user.user_metadata?.display_name || user.email}</p>
        <button onClick={handleLogout}><LogOut size={18} /> Logout</button>
      </div>
    </details>
  )
}

export default ProfileMenu
