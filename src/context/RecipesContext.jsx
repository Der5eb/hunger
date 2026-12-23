/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { pendingDeletion, rememberDeletion, takeDeletion, UNDO_TIME } from '../lib/deletion'
import { rememberRecipes, savedRecipes } from '../lib/offline'
import { supabase } from '../lib/supabase'
import { showToast } from '../lib/toast'
import { useAuth } from './AuthContext'

const RecipesContext = createContext()

export function RecipesProvider({ children }) {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const userId = user?.id
  const [allRecipes, setRecipes] = useState(savedRecipes) // null = noch nie geladen
  const [fresh, setFresh] = useState(false) // false = nur der gemerkte Stand vom letzten Mal
  const [removed, setRemoved] = useState(() => [pendingDeletion()?.id]) // gelöscht, aber noch rückgängig zu machen
  const [failed, setFailed] = useState(!navigator.onLine)
  const [favorites, setFavorites] = useState({ userId: null, ids: [] })
  const [drafts, setDrafts] = useState({ userId: null, list: [] })
  const [filter, setFilter] = useState({ search: '', tags: [] })

  const reload = useCallback(() => supabase
    .from('recipes').select('*').order('created_at', { ascending: false })
    .then(({ data, error }) => {
      setFailed(!!error)
      if (!error) {
        setRecipes(data)
        setFresh(true)
        rememberRecipes(data)
      }
      return !error
    }), [])

  // Bei jedem Seitenwechsel im Hintergrund auffrischen, damit Änderungen des anderen ankommen.
  useEffect(() => { reload() }, [pathname, reload])

  useEffect(() => {
    window.addEventListener('online', reload)
    return () => window.removeEventListener('online', reload)
  }, [reload])

  // Liefert die eigenen Entwürfe, oder null bei einem Fehler.
  const reloadDrafts = useCallback(() => supabase
    .from('drafts').select('id, content, updated_at').eq('user_id', userId)
    .order('updated_at', { ascending: false })
    .then(({ data, error }) => {
      if (error) return null
      setDrafts({ userId, list: data })
      return data
    }), [userId])

  useEffect(() => { if (userId) reloadDrafts() }, [pathname, userId, reloadDrafts])

  async function saveDraft(id, content) {
    const draft = { id, content, updated_at: new Date().toISOString() }
    const { error } = await supabase.from('drafts').upsert({ ...draft, user_id: userId }).select('id').single()
    if (!error) setDrafts(prev => ({ userId, list: [draft, ...prev.list.filter(d => d.id !== id)] }))
    return !error
  }

  async function deleteDraft(id) {
    const { error } = await supabase.from('drafts').delete().eq('id', id)
    if (!error) setDrafts(prev => ({ ...prev, list: prev.list.filter(d => d.id !== id) }))
    return !error
  }

  useEffect(() => {
    if (!userId) return
    supabase.from('favorites').select('recipe_id').eq('user_id', userId)
      .order('created_at', { ascending: false })
      .then(({ data }) => data && setFavorites({ userId, ids: data.map(f => f.recipe_id) }))
  }, [userId])

  const favoritesReady = !!userId && favorites.userId === userId
  const favoriteIds = favoritesReady ? favorites.ids : []

  async function toggleFavorite(recipeId) {
    const remove = favoriteIds.includes(recipeId)
    const mark = on => setFavorites(prev => ({
      userId,
      ids: on ? [recipeId, ...prev.ids.filter(id => id !== recipeId)] : prev.ids.filter(id => id !== recipeId),
    }))
    mark(!remove) // sofort zeigen, bei einem Fehler zurücknehmen
    const { error } = remove
      ? await supabase.from('favorites').delete().eq('user_id', userId).eq('recipe_id', recipeId)
      : await supabase.from('favorites').insert({ user_id: userId, recipe_id: recipeId })
    if (error) {
      mark(remove)
      showToast({ text: 'Der Favorit konnte nicht gespeichert werden. Bitte noch einmal versuchen.' })
    }
  }

  // In der Datenbank gelöscht wird erst, wenn „Rückgängig“ weg ist.
  const offerUndo = useCallback(recipe => {
    const { id, title, until } = recipe
    const show = () => setRemoved(prev => prev.filter(other => other !== id))

    async function finish() {
      if (takeDeletion(id)) {
        // single() meldet auch den Fall, dass ohne gültige Anmeldung nichts gelöscht wurde.
        const { error } = await supabase.from('recipes').delete().eq('id', id).select('id').single()
        if (error) {
          show()
          return showToast({ text: `„${title}“ konnte nicht gelöscht werden. Bitte noch einmal versuchen.` })
        }
      }
      if (await reload()) show()
    }

    const left = until - Date.now()
    if (left <= 0) return finish()
    showToast({
      text: `„${title}“ gelöscht`,
      action: { label: 'Rückgängig', total: UNDO_TIME, run: () => { takeDeletion(id); show() } },
      onClose: finish,
    }, left)
    rememberDeletion(recipe)
  }, [reload])

  // Verschwindet sofort aus der Ansicht.
  function deleteRecipe({ id, title }) {
    setRemoved(prev => [...prev, id])
    offerUndo({ id, title, until: Date.now() + UNDO_TIME })
  }

  // Wurde die Seite während der Löschzeit neu geladen oder geschlossen, geht es hier weiter.
  const resumedRef = useRef(false)
  useEffect(() => {
    if (!userId || resumedRef.current) return
    resumedRef.current = true
    const waiting = pendingDeletion()
    if (waiting) offerUndo(waiting)
  }, [userId, offerUndo])

  const recipes = useMemo(() => allRecipes?.filter(r => !userId || !removed.includes(r.id)) ?? null, [allRecipes, removed, userId])

  return (
    <RecipesContext.Provider
      value={{
        recipes, fresh, failed, reload, deleteRecipe,
        favoriteIds, favoritesReady, toggleFavorite,
        drafts: userId && drafts.userId === userId ? drafts.list : [], reloadDrafts, saveDraft, deleteDraft,
        filter, setFilter,
      }}
    >
      {children}
    </RecipesContext.Provider>
  )
}

export function useRecipes() {
  return useContext(RecipesContext)
}
