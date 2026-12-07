import { Minus, Plus, UsersRound } from 'lucide-react'

export default function RecipeServingScaler({ servings, onChange, assumed, error }) {
  const setServings = (value) => {
    const number = Number(value)
    if (Number.isInteger(number) && number >= 1 && number <= 30) onChange(number)
  }

  return (
    <div className="serving-scaler">
      <div><UsersRound size={16} /><span>Porsiyani moslash</span></div>
      <div className="serving-stepper">
        <button type="button" aria-label="Porsiyani kamaytirish" onClick={() => setServings(servings - 1)} disabled={servings <= 1}>
          <Minus size={14} />
        </button>
        <input
          type="number"
          min="1"
          max="30"
          value={servings}
          aria-label="Porsiyalar soni"
          onChange={(event) => setServings(event.target.value)}
        />
        <button type="button" aria-label="Porsiyani oshirish" onClick={() => setServings(servings + 1)} disabled={servings >= 30}>
          <Plus size={14} />
        </button>
      </div>
      {assumed && <small>Manbada porsiya ko‘rsatilmagan — 4 kishilik asos taxmin qilindi.</small>}
      {error && <small className="feature-error" role="alert">{error}</small>}
    </div>
  )
}
