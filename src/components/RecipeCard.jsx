import { Link } from 'react-router-dom'
import { Clock } from 'lucide-react'
import FavoriteButton from './FavoriteButton'

const placeholder = `${import.meta.env.BASE_URL}placeholder.webp`

function RecipeCard({ recipe }) {
  return (
    <div className="recipe-card-wrapper">
      <div className="recipe-card-favorite">
        <FavoriteButton recipeId={recipe.id} />
      </div>
      <Link to={`/rezept/${recipe.slug}`} className="recipe-card">
        <div className="recipe-card-image">
          <img src={recipe.image_url || placeholder} alt="" loading="lazy" />
        </div>
        <div className="recipe-card-body">
          <h2 className="recipe-card-title">{recipe.title}</h2>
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
