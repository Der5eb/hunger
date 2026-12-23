import { Minus, Plus, X } from 'lucide-react'
import { formatFactor, yieldOf } from '../lib/amounts'

const FACTORS = [0.5, 1, 1.5, 2, 3]

// Mit "Für 4 Brötchen:" in der ersten Zeile ein Zähler, sonst feste Faktoren.
function PortionControl({ items, factor, setFactor }) {
  const portion = yieldOf(items)
  const reset = (
    <button className="tag-option portion-reset" onClick={() => setFactor(1)}>
      <X size={14} /> Original
    </button>
  )

  if (portion) {
    const count = Number((portion.count * factor).toFixed(2))
    const step = next => setFactor(Math.max(1, next) / portion.count)
    return (
      <div className="portion" role="group" aria-label="Menge">
        <button className="btn btn--muted btn--icon" onClick={() => step(Math.ceil(count) - 1)} disabled={count <= 1} aria-label="Weniger"><Minus size={20} /></button>
        <span className="portion-count" aria-live="polite">{formatFactor(count)} {portion.label}</span>
        <button className="btn btn--muted btn--icon" onClick={() => step(Math.floor(count) + 1)} aria-label="Mehr"><Plus size={20} /></button>
        {factor !== 1 && reset}
      </div>
    )
  }

  return (
    <div className="portion" role="group" aria-label="Menge">
      {FACTORS.map(f => (
        <button
          key={f}
          className={`tag-option ${factor === f ? 'tag-option--active' : ''}`}
          aria-pressed={factor === f}
          onClick={() => setFactor(f)}
        >
          {formatFactor(f)}×
        </button>
      ))}
      {!FACTORS.includes(factor) && <>
        <span className="tag-option tag-option--active">{formatFactor(factor)}×</span>
        {reset}
      </>}
    </div>
  )
}

export default PortionControl
