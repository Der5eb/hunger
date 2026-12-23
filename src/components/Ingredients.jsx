import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { isHeading, shoppingText } from '../lib/recipe'
import { amountOf, parseNumber, scaleLine } from '../lib/amounts'
import PortionControl from './PortionControl'

function Ingredients({ items, factor, setFactor }) {
  const [shopping, setShopping] = useState(false)
  const [checked, setChecked] = useState(new Set()) // was schon zu Hause ist
  const [status, setStatus] = useState(null) // 'kopiert' | 'fehler'
  const [editing, setEditing] = useState(null) // Zeile, deren Menge gerade eingegeben wird
  const [recalculated, setRecalculated] = useState(false) // neue Mengen kurz hervorheben

  const lines = items.map(item => scaleLine(item, factor))
  const text = shoppingText(lines.map(line => line.text), checked)
  const count = text ? text.split('\n').length : 0

  function changeFactor(next) {
    setFactor(next)
    setRecalculated(true)
    setStatus(null)
  }

  function toggleShopping() {
    setShopping(prev => !prev)
    setRecalculated(false)
    setChecked(new Set())
    setStatus(null)
    setEditing(null)
  }

  function toggleItem(i) {
    const next = new Set(checked)
    if (!next.delete(i)) next.add(i)
    setChecked(next)
    setStatus(null)
  }

  // "Ich habe nur 700 g": alle anderen Mengen richten sich danach.
  function applyAmount(i, input) {
    setEditing(null)
    const value = parseNumber(input)
    if (value > 0) changeFactor(value / amountOf(items[i]))
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('kopiert')
    } catch {
      setStatus('fehler')
    }
  }

  function renderLine(line, i) {
    if (isHeading(items[i])) return line.text

    if (shopping) {
      return (
        <label className="ingredient-check">
          <input type="checkbox" checked={checked.has(i)} onChange={() => toggleItem(i)} />
          <span>{line.text}</span>
        </label>
      )
    }

    const [, before, amount, rest] = line.text.match(/^((?:ca\.?\s*)?)([\d.,½¼¾⅓⅔⅛/]+(?:\s+\d+\/\d+)?)(.*)$/i) ?? []
    if (!amount || amountOf(items[i]) === null) return line.text

    if (editing === i) {
      return (
        <span className="amount-edit">
          {before}
          <input
            autoFocus
            inputMode="decimal"
            defaultValue={amount}
            aria-label={`Neue Menge für ${rest.trim()}`}
            onFocus={e => e.target.select()}
            onBlur={e => e.target.value === amount ? setEditing(null) : applyAmount(i, e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') e.target.blur()
              if (e.key === 'Escape') {
                e.target.value = amount
                e.target.blur()
              }
            }}
          />
          {rest}
        </span>
      )
    }

    return <>{before}<button key={amount} className={`amount ${recalculated ? 'amount--new' : ''}`} onClick={() => setEditing(i)} title="Menge anpassen">{amount}</button>{rest}</>
  }

  return (
    <div className="detail-section">
      <div className="section-head">
        <h2>Zutaten</h2>
        <label className="switch">
          Einkaufen
          <input type="checkbox" role="switch" checked={shopping} onChange={toggleShopping} />
        </label>
      </div>
      <PortionControl items={items} factor={factor} setFactor={changeFactor} />
      <ul className="ingredient-list">
        {lines.map((line, i) => (
          <li key={i} className={isHeading(items[i]) ? 'ingredient-heading' : line.unsure ? 'ingredient-unsure' : undefined}>
            {renderLine(line, i)}
          </li>
        ))}
      </ul>
      {lines.some(line => line.unsure) && (
        <p className="ingredients-hint">Gelb markierte Mengen ließen sich nicht sicher umrechnen. Dahinter steht, wie oft du sie brauchst.</p>
      )}
      {shopping && (
        <div className="ingredients-shopping">
          <button className="btn btn--primary ingredients-copy" onClick={copy} disabled={count === 0}>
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
        </div>
      )}
    </div>
  )
}

export default Ingredients
