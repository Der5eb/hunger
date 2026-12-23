import { useEffect, useRef, useState } from 'react'
import { Camera, Check, Images, Trash2, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useRecipes } from '../context/RecipesContext'
import { withYield, yieldOf } from '../lib/amounts'
import { uploadImage } from '../lib/image'
import { stepLines, toLines, uniqueSlug } from '../lib/recipe'

// Ohne recipe wird ein neues Rezept angelegt, sonst das vorhandene geändert.
// draft ist der Inhalt eines Entwurfs. onChange bekommt den Inhalt des Formulars.
function RecipeForm({ recipe, draft, onDirty, onChange, onSaved }) {
  const { user } = useAuth()
  const { recipes } = useRecipes()

  const recipeYield = yieldOf(recipe?.ingredients ?? []) // steht als erste Zeile in den Zutaten, hier ein eigenes Feld
  const [values, setValues] = useState(() => ({
    title: recipe?.title ?? draft?.title ?? '',
    duration: recipe?.duration ?? draft?.duration ?? '',
    portions: recipeYield?.text ?? draft?.portions ?? '',
    ingredients: recipe?.ingredients?.slice(recipeYield ? 1 : 0).join('\n') ?? draft?.ingredients ?? '',
    steps: recipe?.steps?.join('\n') ?? draft?.steps ?? '',
  }))
  const [tags, setTags] = useState(recipe?.tags ?? draft?.tags ?? [])
  const [newTag, setNewTag] = useState('')
  const [showNewTag, setShowNewTag] = useState(false)
  const [savedImage, setSavedImage] = useState(recipe?.image_url || draft?.image_url || null)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(savedImage)
  const titleRef = useRef(null)
  const portionsRef = useRef(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    onChange({ ...values, tags, image_url: savedImage, imageFile })
  }, [values, tags, savedImage, imageFile, onChange])

  const allTags = [...new Set([...recipes.flatMap(r => r.tags ?? []), ...tags])].sort()

  const field = name => ({
    id: `recipe-${name}`,
    value: values[name],
    onChange: e => {
      onDirty()
      setValues(prev => ({ ...prev, [name]: e.target.value }))
    },
  })

  function toggleTag(tag) {
    onDirty()
    setTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag])
  }

  function addNewTag() {
    const trimmed = newTag.trim()
    if (!trimmed) return
    if (!tags.includes(trimmed)) toggleTag(trimmed)
    setNewTag('')
    setShowNewTag(false)
  }

  function handleImageChange(e) {
    const file = e.target.files[0]
    if (!file) return
    onDirty()
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
    e.target.value = '' // damit sich dasselbe Foto nach dem Entfernen wieder wählen lässt
  }

  function removeImage() {
    onDirty()
    setSavedImage(null)
    setImageFile(null)
    setImagePreview(null)
  }

  async function handleSubmit() {
    if (!values.title.trim()) {
      setError('Bitte gib einen Titel ein.')
      return titleRef.current.focus()
    }
    const ingredients = withYield(values.portions, toLines(values.ingredients))
    if (!ingredients) {
      setError('Bei „Ergibt“ muss vorn eine Zahl stehen, zum Beispiel „4 Portionen“.')
      return portionsRef.current.focus()
    }
    setSaving(true)
    setError(null)

    const row = {
      title: values.title.trim(),
      duration: values.duration,
      tags,
      ingredients,
      steps: stepLines(values.steps),
      image_url: savedImage,
    }

    if (imageFile) {
      try {
        row.image_url = await uploadImage(imageFile)
      } catch {
        setError('Das Bild konnte nicht hochgeladen werden. Das Rezept ist noch nicht gespeichert.')
        setSaving(false)
        return
      }
    }

    // Die Adresse (slug) bleibt beim Bearbeiten gleich, damit geteilte Links gültig bleiben.
    const query = recipe
      ? supabase.from('recipes').update(row).eq('id', recipe.id)
      : supabase.from('recipes').insert({
          ...row,
          author: user.user_metadata?.display_name || user.email,
          slug: uniqueSlug(row.title, recipes.map(r => r.slug)),
        })
    // single() meldet auch den Fall, dass ohne gültige Anmeldung nichts geändert wurde.
    const { data, error } = await query.select('slug').single()

    if (error) {
      setError('Das Rezept konnte nicht gespeichert werden. Bitte noch einmal versuchen.')
      setSaving(false)
      return
    }
    onSaved(data.slug)
  }

  return (
    <>
      <div className="sheet-body">
        <div className="form-group">
          <label htmlFor="recipe-title">Titel *</label>
          <input {...field('title')} ref={titleRef} autoFocus={!recipe && !draft} required placeholder="z.B. Spaghetti Cacio e Pepe" />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="recipe-duration">Dauer</label>
            <input {...field('duration')} placeholder="z.B. 30 min" />
          </div>
          <div className="form-group">
            <label htmlFor="recipe-portions">Ergibt</label>
            <input {...field('portions')} ref={portionsRef} placeholder="z.B. 4 Portionen" />
          </div>
        </div>

        <div className="form-group">
          <span className="form-label">Tags</span>
          <div className="tag-selector">
            {allTags.map(tag => (
              <button
                key={tag}
                type="button"
                className={`tag-option ${tags.includes(tag) ? 'tag-option--active' : ''}`}
                aria-pressed={tags.includes(tag)}
                onClick={() => toggleTag(tag)}
              >
                {tag}
              </button>
            ))}
            {showNewTag ? (
              <div className="tag-new-input">
                <input
                  autoFocus
                  value={newTag}
                  onChange={e => setNewTag(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addNewTag()}
                  placeholder="Neuer Tag..."
                  aria-label="Neuer Tag"
                />
                <button type="button" className="btn btn--muted btn--icon" onClick={addNewTag} aria-label="Tag hinzufügen"><Check size={20} /></button>
                <button type="button" className="btn btn--muted btn--icon" onClick={() => setShowNewTag(false)} aria-label="Abbrechen"><X size={20} /></button>
              </div>
            ) : (
              <button type="button" className="tag-option tag-option--add" onClick={() => setShowNewTag(true)}>
                + Neu
              </button>
            )}
          </div>
        </div>

        <div className="form-group">
          <span className="form-label">Bild</span>
          <div className="image-upload-buttons">
            <label className="btn btn--muted">
              <Camera size={18} /> Kamera
              <input type="file" accept="image/*" capture="environment" onChange={handleImageChange} hidden />
            </label>
            <label className="btn btn--muted">
              <Images size={18} /> Galerie
              <input type="file" accept="image/*" onChange={handleImageChange} hidden />
            </label>
          </div>
          {imagePreview && (
            <>
              <img src={imagePreview} alt="Vorschau" className="image-preview" />
              <button type="button" className="btn btn--muted" onClick={removeImage}><Trash2 size={18} /> Foto entfernen</button>
            </>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="recipe-ingredients">Zutaten (eine pro Zeile)</label>
          <textarea {...field('ingredients')} placeholder={'250g Mehl\n4g Hefe\n6g Salz'} rows={6} />
        </div>

        <div className="form-group">
          <label htmlFor="recipe-steps">Zubereitung (ein Schritt pro Zeile)</label>
          <textarea
            {...field('steps')}
            placeholder={'Alle Zutaten vermischen.\nTeig kneten.\n30 Minuten ruhen lassen.'}
            rows={8}
          />
        </div>
      </div>

      <footer className="sheet-footer">
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn btn--primary" onClick={handleSubmit} disabled={saving}>
          {saving ? 'Speichert...' : recipe ? 'Änderungen speichern' : 'Rezept speichern'}
        </button>
      </footer>
    </>
  )
}

export default RecipeForm
