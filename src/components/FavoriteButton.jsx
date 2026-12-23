import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useRecipes } from '../context/RecipesContext'
import { Heart } from 'lucide-react'

function FavoriteButton({ recipe }) {
  const { user } = useAuth()
  const { favoriteIds, favoritesReady, toggleFavorite } = useRecipes()
  const [loading, setLoading] = useState(false)
  const [touched, setTouched] = useState(false)
  const isFavorite = favoriteIds.includes(recipe.id)

  async function handleClick() {
    if (loading) return
    setTouched(true)
    setLoading(true)
    await toggleFavorite(recipe.id)
    setLoading(false)
  }

  if (!user) return null

  return (
    <button
      onClick={handleClick}
      className="round-btn"
      disabled={!favoritesReady}
      title={isFavorite ? 'Aus Favoriten entfernen' : 'Zu Favoriten hinzufügen'}
      aria-label={`Favorit: ${recipe.title}`}
      aria-pressed={isFavorite}
    >
      <Heart size={20} className={touched && isFavorite ? 'heart-pop' : undefined} fill={isFavorite ? '#e05555' : 'none'} color={isFavorite ? '#e05555' : 'currentColor'} />
    </button>
  )
}

export default FavoriteButton
