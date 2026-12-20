import { useEffect, useLayoutEffect, useState, useRef } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Clock, User, Pencil, Trash2 } from 'lucide-react'
import { supabase } from "../lib/supabase";
import { useAuth } from '../context/AuthContext'
import { useRecipes } from '../context/RecipesContext'
import FavoriteButton from "../components/FavoriteButton";
import Ingredients from "../components/Ingredients";
import ShareButton from '../components/ShareButton';

const HERO_MAX = 340;
const HERO_MIN = 100;
const SCROLL_RANGE = 240;
const placeholder = `${import.meta.env.BASE_URL}placeholder.webp`;

function RecipeDetailPage() {
    const { slug } = useParams();
    const { user } = useAuth()
    const { recipes, failed, reload } = useRecipes()
    const navigate = useNavigate()
    const [deleteConfirm, setDeleteConfirm] = useState(false)
    const [deleteError, setDeleteError] = useState(false)
    const rafRef = useRef(null);
    const heroRef = useRef(null);
    const imgRef = useRef(null);
    const overlayRef = useRef(null);
    const metaRef = useRef(null);
    const tagsRef = useRef(null);
    const toolsRef = useRef(null);

    const recipe = recipes?.find(r => r.slug === slug);

    async function handleDelete() {
        // single() meldet auch den Fall, dass ohne gültige Anmeldung nichts gelöscht wurde.
        const { error } = await supabase.from('recipes').delete().eq('id', recipe.id).select('id').single()
        if (error) return setDeleteError(true)
        await reload()
        navigate('/', { replace: true })
    }

    useLayoutEffect(() => {
        document.querySelector('.app-main').scrollTop = 0;
    }, [slug]);

    // Scroll-Effekt direkt auf DOM — kein React State, kein Re-render
    useEffect(() => {
        const scrollContainer = document.querySelector('.app-main');
        if (!scrollContainer) return;

        const onScroll = () => {
            if (rafRef.current) return;
            rafRef.current = requestAnimationFrame(() => {
                const progress = Math.min(scrollContainer.scrollTop / SCROLL_RANGE, 1);

                // Hero-Höhe
                const heroHeight = HERO_MAX - (HERO_MAX - HERO_MIN) * progress;
                if (heroRef.current) heroRef.current.style.height = `${heroHeight}px`;

                // Bild: leicht nach oben verschieben für Parallax
                const imgScale = 1 + 0.15 * (1 - progress);
                if (imgRef.current) imgRef.current.style.transform = `scale(${imgScale})`;

                // Titel-Größe
                const titleSize = 2 - (2 - 1.4) * progress;
                const titleEl = overlayRef.current?.querySelector('.detail-title');
                if (titleEl) {
                    titleEl.style.fontSize = `${titleSize}rem`;
                    titleEl.style.marginLeft = `${2.75 * progress}rem`; // Platz für den Zurück-Button
                }

                // Meta/Tags/Buttons ausblenden, der Zurück-Button bleibt
                const metaOpacity = Math.max(0, 1 - progress * 2);
                [metaRef.current, tagsRef.current, toolsRef.current].forEach(el => {
                    if (!el) return;
                    el.style.opacity = metaOpacity;
                    el.style.visibility = metaOpacity <= 0 ? 'hidden' : 'visible';
                });

                rafRef.current = null;
            });
        };

        scrollContainer.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            scrollContainer.removeEventListener('scroll', onScroll);
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
        };
    }, []);

    if (!recipe) {
        if (!recipes && !failed) return <p className="page-note">Lädt...</p>;
        return (
            <p className="page-note">
                {recipes ? 'Rezept nicht gefunden.' : 'Das Rezept konnte nicht geladen werden. Bitte lade die Seite neu.'}
                {' '}<Link to="/">Zu allen Rezepten</Link>
            </p>
        );
    }

    return (
    <div className="page-content">
        <div className="detail-page">
            {/* Sticky-Anker: height:0 klebt oben, beeinflusst Flow nicht */}
            <div style={{ position: 'sticky', top: 0, height: 0, zIndex: 100 }}>
                <div ref={heroRef} className="detail-hero" style={{ height: HERO_MAX }}>
                    <img
                        ref={imgRef}
                        src={recipe.image_url || placeholder}
                        alt=""
                        onError={e => { e.target.onerror = null; e.target.src = placeholder }}
                        style={{ transform: 'scale(1.15)', transformOrigin: 'top center' }}
                    />
                    <div ref={overlayRef} className="detail-hero-overlay">
                        <h1 className="detail-title">{recipe.title}</h1>
                        <div ref={metaRef} className="detail-meta">
                            {recipe.duration && <span><Clock size={18} /> {recipe.duration}</span>}
                            {recipe.author && <span><User size={18} /> {recipe.author}</span>}
                        </div>
                        {recipe.tags?.length > 0 && (
                            <div ref={tagsRef} className="recipe-card-tags">
                                {recipe.tags.map((tag) => (
                                    <span key={tag} className="recipe-tag">{tag}</span>
                                ))}
                            </div>
                        )}
                    </div>
                    <Link to="/" className="round-btn detail-back" aria-label="Zu allen Rezepten" title="Zu allen Rezepten">
                        <ArrowLeft size={20} />
                    </Link>
                    <div ref={toolsRef} className="detail-tools">
                        {user && (
                            <Link to={{ search: '?form=bearbeiten' }} className="round-btn" aria-label="Bearbeiten" title="Bearbeiten">
                                <Pencil size={18} />
                            </Link>
                        )}
                        <FavoriteButton recipeId={recipe.id} />
                        <ShareButton title={recipe.title} />
                    </div>
                </div>
            </div>

            {/* Spacer: hält den Platz den der Hero visuell einnimmt */}
            <div style={{ height: HERO_MAX, flexShrink: 0 }} />

            {/* Content: Geschwister vom Spacer, NICHT drin verschachtelt */}
            <div className="detail-content">
                <div className="detail-body">
                    {recipe.ingredients?.length > 0 && (
                        <Ingredients key={recipe.ingredients.join('\n')} items={recipe.ingredients} />
                    )}
                    {recipe.steps?.length > 0 && (
                        <div className="detail-section">
                            <h2>Zubereitung</h2>
                            <ol className="steps-list">
                                {recipe.steps.map((step, i) => (
                                    <li key={i}>{step}</li>
                                ))}
                            </ol>
                        </div>
                    )}
                </div>
                {user && (
                    <div className="detail-actions">
                        {deleteConfirm ? (
                            <div className="delete-confirm">
                                <span>{deleteError ? 'Löschen hat nicht geklappt.' : 'Wirklich löschen?'}</span>
                                <button className="btn btn--danger" onClick={handleDelete}>
                                    {deleteError ? 'Noch einmal' : 'Ja, löschen'}
                                </button>
                                <button className="btn btn--muted" onClick={() => { setDeleteConfirm(false); setDeleteError(false) }}>Abbrechen</button>
                            </div>
                        ) : (
                            <button className="btn btn--muted" onClick={() => setDeleteConfirm(true)}>
                                <Trash2 size={18} /> Rezept löschen
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    </div>
);
}

export default RecipeDetailPage;
