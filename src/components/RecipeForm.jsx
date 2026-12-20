import { useState } from 'react'
import { Camera, Images } from 'lucide-react'
import imageCompression from 'browser-image-compression'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useRecipes } from '../context/RecipesContext'
import { toLines, uniqueSlug } from '../lib/recipe'

// Das Foto wird verkleinert und neu gezeichnet. Dabei fällt auch die HDR-Schicht von Handyfotos weg.
async function uploadImage(file) {
  const compressed = await imageCompression(file, {
    maxSizeMB: 0.5,
    maxWidthOrHeight: 1200,
    fileType: 'image/webp',
    useWebWorker: true,
  })
  const fileName = `${Date.now()}.webp`
  const bucket = supabase.storage.from('recipe-images')
  const { error } = await bucket.upload(fileName, compressed)
  if (error) throw error
  return bucket.getPublicUrl(fileName).data.publicUrl
}

// Ohne recipe wird ein neues Rezept angelegt, sonst das vorhandene geändert.
function RecipeForm({ recipe, onDirty, onSaved }) {
  const { user } = useAuth()
  const { recipes } = useRecipes()

  const [values, setValues] = useState(() => ({
    title: recipe?.title ?? '',
    duration: recipe?.duration ?? '',
    ingredients: (recipe?.ingredients ?? []).join('\n'),
    steps: (recipe?.steps ?? []).join('\n'),
  }))
  const [tags, setTags] = useState(recipe?.tags ?? [])
  const [newTag, setNewTag] = useState('')
  const [showNewTag, setShowNewTag] = useState(false)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(recipe?.image_url ?? null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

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
  }

  async function handleSubmit() {
    setSaving(true)
    setError(null)

    const row = {
      title: values.title.trim(),
      duration: values.duration,
      tags,
      ingredients: toLines(values.ingredients),
      steps: toLines(values.steps),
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
          image_url: row.image_url ?? null,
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
          <input {...field('title')} placeholder="z.B. Spaghetti Cacio e Pepe" />
        </div>

        <div className="form-group">
          <label htmlFor="recipe-duration">Dauer</label>
          <input {...field('duration')} placeholder="z.B. 30 min" />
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
                <button type="button" className="tag-confirm" onClick={addNewTag} aria-label="Tag hinzufügen">✓</button>
                <button type="button" className="tag-cancel" onClick={() => setShowNewTag(false)} aria-label="Abbrechen">✕</button>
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
            <label className="upload-btn">
              <Camera size={20} /> Kamera
              <input type="file" accept="image/*" capture="environment" onChange={handleImageChange} hidden />
            </label>
            <label className="upload-btn">
              <Images size={20} /> Galerie
              <input type="file" accept="image/*" onChange={handleImageChange} hidden />
            </label>
          </div>
          {imagePreview && <img src={imagePreview} alt="Vorschau" className="image-preview" />}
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
        <button className="form-submit" onClick={handleSubmit} disabled={saving || !values.title.trim()}>
          {saving ? 'Speichert...' : recipe ? 'Änderungen speichern' : 'Rezept speichern'}
        </button>
      </footer>
    </>
  )
}

export default RecipeForm
