import { createClient } from '@supabase/supabase-js'

// Muss vor createClient stehen: supabase-js leert den Hash nach dem Auslesen.
export const isPasswordRecovery = window.location.hash.includes('type=recovery')
// Abgelaufener oder schon benutzter Link: Supabase hängt dann einen Fehler statt der Anmeldung an.
export const recoveryLinkFailed = window.location.hash.includes('error_code=')

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)
