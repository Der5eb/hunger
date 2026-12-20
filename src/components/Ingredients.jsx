import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { isHeading, shoppingText } from '../lib/recipe'

function Ingredients({ items }) {
  const [shopping, setShopping] = useState(false)
  const [checked, setChecked] = useState(new Set()) // was schon zu Hause ist
  const [status, setStatus] = useState(null) // 'kopiert' | 'fehler'

  const text = shoppingText(items, checked)
  const count = text ? text.split('\n').length : 0

  function toggleShopping() {
    setShopping(prev => !prev)
    setChecked(new Set())
    setStatus(null)
  }

  function toggleItem(i) {
    const next = new Set(checked)
    if (!next.delete(i)) next.add(i)
    setChecked(next)
    setStatus(null)
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('kopiert')
    } catch {
      setStatus('fehler')
    }
  }

  return (
    <div className="detail-section">
      <div className="ingredients-head">
        <h2>Zutaten</h2>
        <label className="switch">
          Einkaufen
          <input type="checkbox" role="switch" checked={shopping} onChange={toggleShopping} />
        </label>
      </div>
      <ul className="ingredient-list">
        {items.map((item, i) => (
          <li key={i} className={isHeading(item) ? 'ingredient-heading' : undefined}>
            {shopping && !isHeading(item) ? (
              <label className="ingredient-check">
                <input type="checkbox" checked={checked.has(i)} onChange={() => toggleItem(i)} />
                <span>{item}</span>
              </label>
            ) : item}
          </li>
        ))}
      </ul>
      {shopping && (
        <>
          <button className="form-submit ingredients-copy" onClick={copy} disabled={count === 0}>
            {status === 'kopiert' ? <Check size={18} /> : <Copy size={18} />}
            {status === 'kopiert' ? 'Kopiert'
              : count === 0 ? 'Alles schon da'
              : `${count} ${count === 1 ? 'Zutat' : 'Zutaten'} kopieren`}
          </button>
          <p className="ingredients-hint" role="status">
            {status === 'fehler'
              ? 'Kopieren hat nicht geklappt. Bitte noch einmal versuchen.'
              : 'Hak ab, was du schon da hast. Kopiert wird nur der Rest.'}
          </p>
        </>
      )}
    </div>
  )
}

export default Ingredients
