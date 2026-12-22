import { useCallback, useEffect, useRef, useState } from 'react'
import { matchPath, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Trash2, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useRecipes } from '../context/RecipesContext'
import { createAutosave, isEmptyDraft } from '../lib/draft'
import { uploadImage } from '../lib/image'
import { useLeave } from '../lib/useLeave'
import RecipeForm from './RecipeForm'

const STATUS = {
  saving: 'Entwurf wird gespeichert...',
  saved: 'Als Entwurf gespeichert',
  failed: 'Entwurf noch nicht gespeichert',
}

// Formkarte über der aktuellen Seite, gesteuert über ?form=neu (mit &entwurf=… für einen Entwurf) bzw. ?form=bearbeiten.
function RecipeSheet() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const params = useSearchParams()[0]
  const form = params.get('form')

  if (!form) return null
  if (!user) return <Navigate to="/login" replace />

  const slug = form === 'bearbeiten' ? matchPath('/rezept/:slug', pathname)?.params.slug : null
  return <Sheet key={slug ?? 'neu'} slug={slug} openedDraft={slug ? null : params.get('entwurf')} />
}

function Sheet({ slug, openedDraft }) {
  const { recipes, reload, reloadDrafts, saveDraft, deleteDraft } = useRecipes()
  const navigate = useNavigate()
  const { key: locationKey } = useLocation()
  const leave = useLeave()
  const dialogRef = useRef(null)
  const dirtyRef = useRef(false)
  const closeRef = useRef(null) // null, 'saving' oder 'closed'
  const [loaded, setLoaded] = useState(null) // null = lädt, false = Fehler
  const [closing, setClosing] = useState(false)

  // Neue Rezepte sichern sich selbst als Entwurf. Beim Bearbeiten bleibt es bei der Rückfrage.
  const [startDraft] = useState(openedDraft)
  const [draftId] = useState(() => openedDraft ?? crypto.randomUUID())
  const [draft, setDraft] = useState(null)
  const [status, setStatus] = useState(null)

  async function writeDraft({ imageFile, ...content }) {
    setStatus('saving')
    let photoSaved = true
    if (imageFile) {
      try {
        content.image_url = await uploadImage(imageFile)
      } catch {
        photoSaved = false // den Text trotzdem sichern
      }
    }
    const empty = photoSaved && isEmptyDraft(content)
    const ok = (empty ? await deleteDraft(draftId) : await saveDraft(draftId, content)) && photoSaved
    setStatus(!ok ? 'failed' : empty ? null : 'saved')
    return ok
  }

  const [autosave] = useState(() => createAutosave(writeDraft))

  const recipe = slug ? recipes?.find(r => r.slug === slug) : null
  const hasDraft = !!draft || !!status

  useEffect(() => {
    if (!dialogRef.current.open) dialogRef.current.showModal()
  }, [])

  // Vor dem Bearbeiten den neuesten Stand holen, um nichts vom anderen zu überschreiben.
  useEffect(() => {
    Promise.all([reload(), startDraft ? reloadDrafts() : null]).then(([ok, drafts]) => {
      setDraft(drafts?.find(d => d.id === startDraft) ?? null)
      setLoaded(ok && (!startDraft || !!drafts))
    })
  }, [reload, reloadDrafts, startDraft])

  // Auch beim Wechsel in eine andere App und bei der Zurück-Taste sichern.
  useEffect(() => {
    const onHide = () => { if (document.visibilityState === 'hidden') autosave.flush() }
    document.addEventListener('visibilitychange', onHide)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      autosave.flush()
    }
  }, [autosave])

  // Den Entwurf in die Adresse schreiben, damit er auch nach einem Neuladen der Seite wieder offen ist.
  useEffect(() => {
    if (status === 'saved' && !openedDraft && !closing && locationKey !== 'default') {
      navigate({ search: `?form=neu&entwurf=${draftId}` }, { replace: true })
    }
  }, [status, openedDraft, closing, locationKey, draftId, navigate])

  const handleChange = useCallback(content => {
    if (dirtyRef.current && !slug) autosave.change(content)
  }, [autosave, slug])

  function close() {
    closeRef.current = 'closed'
    setClosing(true)
  }

  async function requestClose() {
    if (closeRef.current === 'closed') return
    if (slug) {
      if (dirtyRef.current && !window.confirm('Deine Eingaben sind noch nicht gespeichert. Trotzdem schließen?')) return
      return close()
    }
    if (closeRef.current === 'saving') {
      if (window.confirm('Der Entwurf wird noch gespeichert. Trotzdem schließen?')) close()
      return
    }
    closeRef.current = 'saving'
    const ok = await autosave.flush()
    if (closeRef.current === 'closed') return
    closeRef.current = null
    if (ok || window.confirm('Der Entwurf konnte nicht vollständig gespeichert werden. Trotzdem schließen?')) close()
  }

  async function discard() {
    if (!window.confirm('Diesen Entwurf endgültig löschen?')) return
    await autosave.stop()
    if (!await deleteDraft(draftId)) window.alert('Der Entwurf konnte nicht gelöscht werden. Du findest ihn weiter auf der Startseite.')
    close()
  }

  async function handleSaved(savedSlug) {
    dirtyRef.current = false
    if (!slug) {
      await autosave.stop()
      if (hasDraft) await deleteDraft(draftId)
    }
    await reload()
    if (slug) close()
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
          <div>
            <h1 id="sheet-title">{slug ? 'Rezept bearbeiten' : startDraft ? 'Entwurf' : 'Neues Rezept'}</h1>
            {!slug && <p className="sheet-status" role="status">{STATUS[status]}</p>}
          </div>
          <div className="sheet-tools">
            {hasDraft && (
              <button className="round-btn" onClick={discard} aria-label="Entwurf löschen"><Trash2 size={18} /></button>
            )}
            <button className="round-btn" onClick={requestClose} aria-label="Schließen"><X size={20} /></button>
          </div>
        </header>
        {loaded === null && <p className="sheet-note">Lädt...</p>}
        {loaded === false && <p className="sheet-note">Die Rezepte konnten nicht geladen werden. Bitte später noch einmal versuchen.</p>}
        {loaded && slug && !recipe && <p className="sheet-note">Rezept nicht gefunden.</p>}
        {loaded && startDraft && !draft && <p className="sheet-note">Diesen Entwurf gibt es nicht mehr.</p>}
        {loaded && (slug ? recipe : !startDraft || draft) && (
          <RecipeForm
            recipe={recipe}
            draft={draft?.content}
            onDirty={() => { dirtyRef.current = true }}
            onChange={handleChange}
            onSaved={handleSaved}
          />
        )}
      </div>
    </dialog>
  )
}

export default RecipeSheet
