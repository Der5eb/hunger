import { useEffect, useRef, useState } from 'react'
import { matchPath, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useRecipes } from '../context/RecipesContext'
import RecipeForm from './RecipeForm'

// Formkarte über der aktuellen Seite, gesteuert über ?form=neu bzw. ?form=bearbeiten.
function RecipeSheet() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const form = useSearchParams()[0].get('form')

  if (!form) return null
  if (!user) return <Navigate to="/login" replace />

  const slug = form === 'bearbeiten' ? matchPath('/rezept/:slug', pathname)?.params.slug : null
  return <Sheet key={slug ?? 'neu'} slug={slug} />
}

function Sheet({ slug }) {
  const { recipes, reload } = useRecipes()
  const navigate = useNavigate()
  const location = useLocation()
  const dialogRef = useRef(null)
  const dirtyRef = useRef(false)
  const [loaded, setLoaded] = useState(null) // null = lädt, false = Fehler
  const [closing, setClosing] = useState(false)

  const recipe = slug ? recipes?.find(r => r.slug === slug) : null

  useEffect(() => {
    if (!dialogRef.current.open) dialogRef.current.showModal()
  }, [])

  // Vor dem Bearbeiten den neuesten Stand holen, um nichts vom anderen zu überschreiben.
  useEffect(() => { reload().then(setLoaded) }, [reload])

  function leave() {
    if (location.key !== 'default') navigate(-1)
    else navigate(location.pathname, { replace: true })
  }

  function requestClose() {
    if (dirtyRef.current && !window.confirm('Deine Eingaben sind noch nicht gespeichert. Trotzdem schließen?')) return
    setClosing(true)
  }

  async function handleSaved(savedSlug) {
    dirtyRef.current = false
    await reload()
    if (slug) setClosing(true)
    else navigate(`/rezept/${savedSlug}`, { replace: true })
  }

  return (
    <dialog
      ref={dialogRef}
      className={`sheet ${closing ? 'sheet--closing' : ''}`}
      aria-labelledby="sheet-title"
      onCancel={e => {
        if (e.target !== e.currentTarget) return // Abbrechen der Fotoauswahl
        e.preventDefault()
        requestClose()
      }}
      onClose={leave}
      onClick={e => e.target === e.currentTarget && requestClose()}
      onAnimationEnd={e => e.animationName === 'sheet-out' && leave()}
    >
      <div className="sheet-inner">
        <header className="sheet-header">
          <h1 id="sheet-title">{slug ? 'Rezept bearbeiten' : 'Neues Rezept'}</h1>
          <button className="round-btn" onClick={requestClose} aria-label="Schließen"><X size={20} /></button>
        </header>
        {loaded === null && <p className="sheet-note">Lädt...</p>}
        {loaded === false && <p className="sheet-note">Die Rezepte konnten nicht geladen werden. Bitte später noch einmal versuchen.</p>}
        {loaded && slug && !recipe && <p className="sheet-note">Rezept nicht gefunden.</p>}
        {loaded && (!slug || recipe) && (
          <RecipeForm recipe={recipe} onDirty={() => { dirtyRef.current = true }} onSaved={handleSaved} />
        )}
      </div>
    </dialog>
  )
}

export default RecipeSheet
