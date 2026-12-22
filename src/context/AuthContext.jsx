/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase, isPasswordRecovery, recoveryLinkFailed } from '../lib/supabase'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Ohne Netz versucht Supabase lange, die Anmeldung zu erneuern. Die Rezepte sollen trotzdem gleich da sein.
    const timeout = setTimeout(() => setLoading(false), navigator.onLine ? 4000 : 0)

    supabase.auth.getSession().then(({ data: { session } }) => {
      if ((isPasswordRecovery && session) || recoveryLinkFailed) window.location.replace('#/passwort-setzen')
      setUser(session?.user ?? null)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => {
      clearTimeout(timeout)
      subscription.unsubscribe()
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
