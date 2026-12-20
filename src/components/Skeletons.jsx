// Platzhalter in der Form des Inhalts, solange die Rezepte laden.
export function CardSkeletons() {
  return (
    <div className="recipe-grid" role="status" aria-label="Rezepte werden geladen">
      {[0, 1, 2, 3, 4, 5].map(i => (
        <div key={i} className="recipe-card skeleton">
          <div className="recipe-card-image" />
          <span className="skeleton-line" />
          <span className="skeleton-line skeleton-line--short" />
        </div>
      ))}
    </div>
  )
}

export function DetailSkeleton() {
  return (
    <div className="page-content detail-skeleton skeleton" role="status" aria-label="Rezept wird geladen">
      <div className="detail-skeleton-hero" />
      {[0, 1, 2, 3, 4].map(i => <span key={i} className="skeleton-line" />)}
    </div>
  )
}
