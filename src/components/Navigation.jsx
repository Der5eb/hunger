import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Home, PlusCircle, Heart, LogIn, LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import ThemeSwitch from './ThemeSwitch'

function Navigation() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const [collapsed, setCollapsed] = useState(() => {
    const saved = localStorage.getItem('sidebar-collapsed')
    return saved === null ? true : saved === 'true'
  })
  const iconSize = collapsed ? 22 : 20

  function toggleCollapsed() {
    const next = !collapsed
    setCollapsed(next)
    localStorage.setItem('sidebar-collapsed', next)
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/')
  }

  const links = [
    { to: '/', icon: <Home size={iconSize} />, label: 'Start' },
    ...(user ? [
      // Ohne Pfad: die Formkarte legt sich über die aktuelle Seite.
      { to: { search: '?form=neu' }, icon: <PlusCircle size={iconSize} />, label: 'Neu' },
      { to: '/favoriten', icon: <Heart size={iconSize} />, label: 'Favoriten' },
    ] : []),
  ]

  return (
    <>
      {/* Sidebar Desktop */}
      <nav aria-label="Hauptmenü" className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''}`}>
        <div className="sidebar-header">
          {!collapsed && (
            <Link to="/" className="sidebar-logo" viewTransition>
              <img src={`${import.meta.env.BASE_URL}Hunger.svg`} alt="Hunger" height="28" />
            </Link>
          )}
          <button
            className="sidebar-toggle"
            onClick={toggleCollapsed}
            aria-label={collapsed ? 'Seitenleiste ausklappen' : 'Seitenleiste einklappen'}
          >
            {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
          </button>
        </div>

        <div className="sidebar-links">
          {links.map(link => (
            <Link
              key={link.label}
              to={link.to}
              className={`sidebar-link ${pathname === link.to ? 'sidebar-link--active' : ''}`}
              title={collapsed ? link.label : undefined}
              aria-label={link.label}
              aria-current={pathname === link.to ? 'page' : undefined}
              viewTransition={typeof link.to === 'string'}
            >
              {link.icon}
              {!collapsed && <span>{link.label}</span>}
            </Link>
          ))}
        </div>

        <div className="sidebar-bottom">
          {user
            ? <button className="sidebar-link" onClick={handleLogout} title={collapsed ? 'Logout' : undefined} aria-label="Logout">
                <LogOut size={20} />
                {!collapsed && <span>Logout</span>}
              </button>
            : <Link to="/login" className="sidebar-link" title={collapsed ? 'Login' : undefined} aria-label="Login">
                <LogIn size={20} />
                {!collapsed && <span>Login</span>}
              </Link>
          }
        </div>
        <ThemeSwitch />
      </nav>

      {/* Bottom Nav Mobile, für Gäste gibt es dort nichts auszuwählen */}
      {user && createPortal(
        <nav className="bottom-nav" aria-label="Hauptmenü">
          {links.map(link => (
            <Link
              key={link.label}
              to={link.to}
              className={`bottom-nav-link ${pathname === link.to ? 'bottom-nav-link--active' : ''}`}
              aria-current={pathname === link.to ? 'page' : undefined}
              viewTransition={typeof link.to === 'string'}
            >
              {link.icon}
              <span>{link.label}</span>
            </Link>
          ))}
        </nav>,
        document.body
      )}
    </>
  )
}

export default Navigation
