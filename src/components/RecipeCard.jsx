import { Link, useViewTransitionState } from 'react-router-dom'
import { Clock } from 'lucide-react'
import FavoriteButton from './FavoriteButton'

const placeholder = `${import.meta.env.BASE_URL}placeholder.webp`

// hits: Zutaten, wegen denen das Rezept in der Suche auftaucht
function RecipeCard({ recipe, hits = [] }) {
  // Beim Öffnen und Zurückgehen wächst das Foto der Kachel zum Kopfbild des Rezepts.
  const moving = useViewTransitionState(`/rezept/${recipe.slug}`)
  return (
    <div className="recipe-card-wrapper">
      <div className="recipe-card-favorite">
        <FavoriteButton recipeId={recipe.id} />
      </div>
      <Link to={`/rezept/${recipe.slug}`} className="recipe-card" viewTransition>
        <div className="recipe-card-image" style={moving ? { viewTransitionName: 'recipe-photo' } : undefined}>
          <img src={recipe.image_url || placeholder} alt="" loading="lazy"
            onError={e => { e.target.onerror = null; e.target.src = placeholder }} />
        </div>
        <div className="recipe-card-body">
          <h2 className="recipe-card-title">{recipe.title}</h2>
          {hits.length > 0 && <p className="recipe-card-hits">{hits.join(', ')}</p>}
          {recipe.duration && (
            <span className="recipe-card-duration">
              <Clock size={14} /> {recipe.duration}
            </span>
          )}
          {recipe.tags?.length > 0 && (
            <div className="recipe-card-tags">
              {recipe.tags.map(tag => (
                <span key={tag} className="recipe-tag">{tag}</span>
              ))}
            </div>
          )}
        </div>
      </Link>
    </div>
  )
}

export default RecipeCard
