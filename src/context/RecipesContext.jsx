/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'

const RecipesContext = createContext()

export function RecipesProvider({ children }) {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const userId = user?.id
  const [recipes, setRecipes] = useState(null) // null = noch nicht geladen
  const [failed, setFailed] = useState(false)
  const [favorites, setFavorites] = useState({ userId: null, ids: [] })
  const [filter, setFilter] = useState({ search: '', tags: [] })

  const reload = useCallback(() => supabase
    .from('recipes').select('*').order('created_at', { ascending: false })
    .then(({ data, error }) => {
      setFailed(!!error)
      if (!error) setRecipes(data)
      return !error
    }), [])

  // Bei jedem Seitenwechsel im Hintergrund auffrischen, damit Änderungen des anderen ankommen.
  useEffect(() => { reload() }, [pathname, reload])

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
    if (error) mark(remove)
  }

  return (
    <RecipesContext.Provider
      value={{ recipes, failed, reload, favoriteIds, favoritesReady, toggleFavorite, filter, setFilter }}
    >
      {children}
    </RecipesContext.Provider>
  )
}

export function useRecipes() {
  return useContext(RecipesContext)
}
