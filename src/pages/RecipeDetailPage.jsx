import { useEffect, useLayoutEffect, useState, useRef } from "react";
import { Link, useParams, useNavigate, useSearchParams, useViewTransitionState } from "react-router-dom";
import { ArrowLeft, ChefHat, Clock, User, Pencil, Trash2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useRecipes } from '../context/RecipesContext'
import CookMode from "../components/CookMode";
import FavoriteButton from "../components/FavoriteButton";
import Ingredients from "../components/Ingredients";
import ShareButton from '../components/ShareButton';
import { DetailSkeleton } from '../components/Skeletons';
import { loadCooking, saveCooking } from '../lib/cooking';
import { usePageTitle } from '../lib/focus';
import { useLeave } from '../lib/useLeave';

const HERO_MAX = 340;
const HERO_MIN = 100;
const HERO_MIN_PHONE = 64; // am Handy zählt jede Zeile, „Kochen“ sitzt dort nicht im Bild
const PHONE = matchMedia('(max-width: 768px) and (min-width: 20em)'); // bei großer Schrift braucht der Titel mehr Platz
const placeholder = `${import.meta.env.BASE_URL}placeholder.webp`;

// Mengen im Text der Zubereitung, z. B. "200 ml Wasser"
const STEP_AMOUNT = /\d\s*(g|kg|ml|l|el|tl)\b/i;

function RecipeDetailPage() {
    const { slug } = useParams();
    return <RecipeDetail key={slug} slug={slug} />;
}

function RecipeDetail({ slug }) {
    const cooking = useSearchParams()[0].has('kochen');
    const [{ factor, done }, setCooking] = useState(() => loadCooking(slug)); // factor: Menge im Verhältnis zum Rezept
    const { user } = useAuth()
    const { recipes, fresh, failed, deleteRecipe } = useRecipes()
    const navigate = useNavigate()
    const goBack = useLeave('/')
    const moving = useViewTransitionState(`/rezept/${slug}`)
    const [deleteConfirm, setDeleteConfirm] = useState(null) // null = noch nicht gefragt
    const rafRef = useRef(null);
    const heroRef = useRef(null);
    const imgRef = useRef(null);
    const overlayRef = useRef(null);
    const metaRef = useRef(null);
    const tagsRef = useRef(null);
    const backRef = useRef(null);
    const toolsRef = useRef(null);

    const recipe = recipes?.find(r => r.slug === slug);
    usePageTitle(recipe?.title)

    function updateCooking(change) {
        const next = { factor, done, ...change };
        setCooking(next);
        saveCooking(slug, { ...next, steps: recipe.steps?.length || Infinity });
    }
    const setFactor = next => updateCooking({ factor: next });

    function handleDelete() {
        deleteRecipe(recipe)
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
                const heroMin = PHONE.matches ? HERO_MIN_PHONE : HERO_MIN;
                const progress = Math.min(scrollContainer.scrollTop / (HERO_MAX - heroMin), 1);

                // Hero-Höhe
                const heroHeight = HERO_MAX - (HERO_MAX - heroMin) * progress;
                if (heroRef.current) {
                    heroRef.current.style.height = `${heroHeight}px`;
                    heroRef.current.style.setProperty('--shrink', progress);
                }

                // Bild: leicht nach oben verschieben für Parallax
                const imgScale = 1 + 0.15 * (1 - progress);
                if (imgRef.current) imgRef.current.style.transform = `scale(${imgScale})`;

                // Titel-Größe
                const titleEl = overlayRef.current?.querySelector('.detail-title');
                // Dreizeilige Titel (Handy) müssen kleiner werden, um ins geschrumpfte Bild zu passen
                const isLong = scrollContainer.clientWidth < 600 && titleEl?.textContent.length > 40;
                const titleSize = 2 - (2 - (isLong ? 1.125 : 1.375)) * progress;
                if (titleEl) {
                    titleEl.style.fontSize = `min(${titleSize}rem, var(--title-max, 11vw))`;
                    titleEl.style.webkitLineClamp = progress === 1 && PHONE.matches ? 2 : '';
                    // Rutscht beim Schrumpfen in die Mitte des Balkens
                    const middle = (heroMin - titleEl.offsetHeight) / 2;
                    titleEl.style.top = progress ? `calc(1.5rem * ${1 - progress} + ${middle * progress}px)` : '';
                }

                // Meta/Tags/Buttons ausblenden
                const metaOpacity = Math.max(0, 1 - progress * 2);
                [metaRef.current, tagsRef.current, backRef.current, toolsRef.current].forEach(el => {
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
        if (!fresh && !failed) return <DetailSkeleton />;
        return (
            <p className="page-note">
                {fresh ? 'Rezept nicht gefunden.' : 'Das Rezept konnte nicht geladen werden. Bitte lade die Seite neu.'}
                {' '}<Link to="/">Zu allen Rezepten</Link>
            </p>
        );
    }

    const stepNote = factor !== 1 && recipe.steps?.some(step => STEP_AMOUNT.test(step)) && (
        <p className="step-note">Mengen im Text gelten für das Originalrezept.</p>
    );

    return (
    <div className="page-content">
        <div className="detail-page">
            {/* Sticky-Anker: height:0 klebt oben, beeinflusst Flow nicht */}
            <div className="detail-anchor">
                <div ref={heroRef} className="detail-hero" style={{ height: HERO_MAX, viewTransitionName: moving ? 'recipe-photo' : undefined }}>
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
                    <button ref={backRef} onClick={goBack} className="round-btn detail-back" aria-label="Zurück" title="Zurück">
                        <ArrowLeft size={20} />
                    </button>
                    <div ref={toolsRef} className="detail-tools">
                        {user && (
                            <Link to={{ search: '?form=bearbeiten' }} className="round-btn" aria-label="Bearbeiten" title="Bearbeiten">
                                <Pencil size={18} />
                            </Link>
                        )}
                        <FavoriteButton recipe={recipe} />
                        <ShareButton title={recipe.title} />
                    </div>
                    {/* Am Rechner im Kopfbild, am Handy unten rechts in Daumennähe. Beides bleibt beim Scrollen stehen. */}
                    {recipe.steps?.length > 0 && (
                        <Link to={{ search: '?kochen' }} className="cook-btn"><ChefHat size={20} /> Kochen</Link>
                    )}
                </div>
            </div>

            {/* Spacer: hält den Platz den der Hero visuell einnimmt */}
            <div style={{ height: HERO_MAX, flexShrink: 0 }} />

            {/* Content: Geschwister vom Spacer, NICHT drin verschachtelt */}
            <div className="detail-content">
                <div className="detail-body">
                    {recipe.ingredients?.length > 0 && (
                        <Ingredients key={recipe.ingredients.join('\n')} items={recipe.ingredients} factor={factor} setFactor={setFactor} />
                    )}
                    {recipe.steps?.length > 0 && (
                        <div className="detail-section">
                            <h2>Zubereitung</h2>
                            {stepNote}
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
                                <span>Wirklich löschen?</span>
                                <button className="btn btn--danger" onClick={handleDelete}>Ja, löschen</button>
                                <button autoFocus className="btn btn--muted" onClick={() => setDeleteConfirm(false)}>Abbrechen</button>
                            </div>
                        ) : (
                            <button autoFocus={deleteConfirm === false} className="btn btn--muted" onClick={() => setDeleteConfirm(true)}>
                                <Trash2 size={18} /> Rezept löschen
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
        {cooking && recipe.steps?.length > 0 && (
            <CookMode recipe={recipe} factor={factor} stepNote={stepNote} done={done} setDone={next => updateCooking({ done: next })} />
        )}
    </div>
);
}

export default RecipeDetailPage;
