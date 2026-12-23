import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useRecipes } from '../context/RecipesContext'
import { usePageTitle } from '../lib/focus'
import { useScrollMemory } from '../lib/useScrollMemory'
import ProfileMenu from '../components/ProfileMenu'
import RecipeCard from '../components/RecipeCard'
import { CardSkeletons } from '../components/Skeletons'

function FavoritesPage() {
  const { user } = useAuth()
  const { recipes, failed, favoriteIds, favoritesReady } = useRecipes()
  const ready = !!recipes && favoritesReady
  usePageTitle('Favoriten')
  useScrollMemory('favorites-scroll', ready)

  if (!user) return <Navigate to="/login" replace />
  if (!ready) {
    return (
      <div className="page-content">
        <div className="page-header">
          <h1 className="page-title">Favoriten</h1>
          <ProfileMenu />
        </div>
        {failed
          ? <p className="page-note">Die Favoriten konnten nicht geladen werden. Bitte lade die Seite neu.</p>
          : <CardSkeletons />}
      </div>
    )
  }

  const favorites = favoriteIds.map(id => recipes.find(r => r.id === id)).filter(Boolean)

  return (
    <div className="page-content">
      <div className="page-header">
        <h1 className="page-title">Favoriten</h1>
        <ProfileMenu />
      </div>

      {favorites.length === 0 ? (
        <div className="empty-state">
          <p>Noch keine Favoriten gespeichert.</p>
          <p style={{ marginTop: 'var(--space-2)', fontSize: 'var(--size-s)' }}>
            Tippe bei einem Rezept auf das Herz, um es hier zu speichern.
          </p>
        </div>
      ) : (
        <div className="recipe-grid">
          {favorites.map(recipe => <RecipeCard key={recipe.id} recipe={recipe} />)}
        </div>
      )}
    </div>
  )
}

export default FavoritesPage
