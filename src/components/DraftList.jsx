import { Link } from 'react-router-dom'
import { PencilLine } from 'lucide-react'
import { useRecipes } from '../context/RecipesContext'

const when = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

// Angefangene Rezepte, nur für einen selbst sichtbar.
function DraftList() {
  const { drafts } = useRecipes()
  if (drafts.length === 0) return null

  return (
    <section className="drafts" aria-labelledby="drafts-title">
      <h2 id="drafts-title">{drafts.length === 1 ? 'Entwurf' : 'Entwürfe'}</h2>
      <ul>
        {drafts.map(({ id, content, updated_at }) => (
          <li key={id}>
            <Link to={{ search: `?form=neu&entwurf=${id}` }} className="draft">
              <span className="draft-image">
                {content.image_url ? <img src={content.image_url} alt="" /> : <PencilLine size={20} />}
              </span>
              <span className="draft-text">
                <strong>{content.title.trim() || 'Ohne Titel'}</strong>
                <small>{when.format(new Date(updated_at))}</small>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default DraftList
