import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useRecipes } from '../context/RecipesContext'
import { Heart } from 'lucide-react'

function FavoriteButton({ recipeId }) {
  const { user } = useAuth()
  const { favoriteIds, favoritesReady, toggleFavorite } = useRecipes()
  const [loading, setLoading] = useState(false)
  const [touched, setTouched] = useState(false)
  const isFavorite = favoriteIds.includes(recipeId)
  const label = isFavorite ? 'Aus Favoriten entfernen' : 'Zu Favoriten hinzufügen'

  async function handleClick() {
    setTouched(true)
    setLoading(true)
    await toggleFavorite(recipeId)
    setLoading(false)
  }

  if (!user) return null

  return (
    <button
      onClick={handleClick}
      className="round-btn"
      disabled={loading || !favoritesReady}
      title={label}
      aria-label={label}
      aria-pressed={isFavorite}
    >
      <Heart size={20} className={touched && isFavorite ? 'heart-pop' : undefined} fill={isFavorite ? '#e05555' : 'none'} color={isFavorite ? '#e05555' : 'currentColor'} />
    </button>
  )
}

export default FavoriteButton
