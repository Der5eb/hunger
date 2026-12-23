import { useRecipes } from "../context/RecipesContext";
import { focusHeading, usePageTitle } from "../lib/focus";
import { useScrollMemory } from "../lib/useScrollMemory";
import { searchRecipes } from "../lib/recipe";
import DraftList from "../components/DraftList";
import ProfileMenu from "../components/ProfileMenu";
import RecipeCard from "../components/RecipeCard";
import { CardSkeletons } from "../components/Skeletons";

function HomePage() {
  const { recipes, failed, filter, setFilter } = useRecipes();
  const { search, tags: activeTags } = filter;
  usePageTitle();
  useScrollMemory("homepage-scroll", !!recipes);

  if (!recipes) {
    return (
      <div className="page-content">
        <div className="page-header">
          <h1 className="page-title">Alle Rezepte</h1>
          <ProfileMenu />
        </div>
        {failed
          ? <p className="page-note">Die Rezepte konnten nicht geladen werden. Bitte lade die Seite neu.</p>
          : <CardSkeletons />}
      </div>
    );
  }

  const allTags = [...new Set(recipes.flatMap((r) => r.tags ?? []))];

  function toggleTag(tag) {
    const tags = activeTags.includes(tag) ? activeTags.filter((t) => t !== tag) : [...activeTags, tag];
    setFilter({ ...filter, tags });
  }

  function resetFilter() {
    setFilter({ search: "", tags: [] });
    focusHeading(); // der Knopf verschwindet
  }

  const filtered = searchRecipes(recipes, search)
    .filter(({ recipe }) => activeTags.every((tag) => recipe.tags?.includes(tag)));

  return (
    <div className="page-content">
      <div className="page-header">
        <h1 className="page-title">Alle Rezepte</h1>
        <ProfileMenu />
      </div>

      <div className="filter-bar">
        <input
          type="search"
          className="search-input"
          placeholder="Rezept oder Zutat suchen..."
          aria-label="Rezept oder Zutat suchen"
          value={search}
          onChange={(e) => setFilter({ ...filter, search: e.target.value })}
        />
        <div className="filter-tags">
          <button
            className={`tag-option ${activeTags.length === 0 ? "tag-option--active" : ""}`}
            aria-pressed={activeTags.length === 0}
            onClick={() => setFilter({ ...filter, tags: [] })}>
            Alle
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              className={`tag-option ${activeTags.includes(tag) ? "tag-option--active" : ""}`}
              aria-pressed={activeTags.includes(tag)}
              onClick={() => toggleTag(tag)}>
              {tag}
            </button>
          ))}
        </div>
      </div>

      {failed && <p className="home-note" role="status">Keine Verbindung. Du siehst den zuletzt geladenen Stand.</p>}

      {!search && activeTags.length === 0 && <DraftList />}

      {filtered[0]?.similar && <p className="home-note" role="status">Kein genauer Treffer, aber vielleicht meinst du:</p>}

      <div className="recipe-grid">
        {filtered.map(({ recipe, hits }) => <RecipeCard key={recipe.id} recipe={recipe} hits={hits} />)}
        {filtered.length === 0 && (
          <div className="empty-state">
            <p>{recipes.length === 0 ? "Noch keine Rezepte vorhanden." : "Kein Rezept passt zu Suche und Filter."}</p>
            {recipes.length > 0 && <button className="btn btn--muted" onClick={resetFilter}>Suche und Filter zurücksetzen</button>}
          </div>
        )}
      </div>
    </div>
  );
}

export default HomePage;
