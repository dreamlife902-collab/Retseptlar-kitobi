import { useMemo, useState } from 'react'
import { ArrowRight, Search, X } from 'lucide-react'
import { normalizePantryItem, readStoredJson, writeStoredJson } from '../utils/recipeFeatures'

function getPantryMatches(recipes, pantryItems) {
  if (!pantryItems.length) return []

  return recipes
    .map((recipe) => {
      const ingredients = recipe.ingredients.map(normalizePantryItem)
      const matchedItems = pantryItems.filter((item) =>
        ingredients.some((ingredient) => ingredient.includes(item) || item.includes(ingredient)),
      )
      return { recipe, matchedItems }
    })
    .filter(({ matchedItems }) => matchedItems.length > 0)
    .sort((left, right) =>
      right.matchedItems.length - left.matchedItems.length ||
      right.matchedItems.length / pantryItems.length - left.matchedItems.length / pantryItems.length ||
      left.recipe.name.localeCompare(right.recipe.name),
    )
}

export default function PantrySearch({ recipes, onOpen }) {
  const storedPantry = readStoredJson('onajon-pantry-items', [])
  const initialItems = Array.isArray(storedPantry.value)
    ? storedPantry.value.filter((item) => typeof item === 'string')
    : []
  const [pantryItems, setPantryItems] = useState(initialItems)
  const [draft, setDraft] = useState(initialItems.join(', '))
  const [storageError, setStorageError] = useState(storedPantry.error)
  const [validationMessage, setValidationMessage] = useState('')
  const matches = useMemo(() => getPantryMatches(recipes, pantryItems), [recipes, pantryItems])

  const search = (event) => {
    event.preventDefault()
    const nextItems = [...new Set(
      draft.split(/[,\n;]+/).map(normalizePantryItem).filter(Boolean),
    )]
    if (!nextItems.length) {
      setValidationMessage('Kamida bitta mahsulot kiriting.')
      return
    }

    const error = writeStoredJson('onajon-pantry-items', nextItems)
    if (error) {
      setStorageError(error)
      return
    }
    setPantryItems(nextItems)
    setStorageError('')
    setValidationMessage('')
  }

  const clear = () => {
    const error = writeStoredJson('onajon-pantry-items', [])
    if (error) {
      setStorageError(error)
      return
    }
    setPantryItems([])
    setDraft('')
    setStorageError('')
    setValidationMessage('')
  }

  return (
    <section className="pantry-section reveal-on-scroll" id="pantry-search">
      <div className="feature-heading">
        <span className="section-overline"><span /> UYDA BOR MAHSULOTLAR <span /></span>
        <h2>Qo‘lingizdagi mahsulotlardan <em>taom toping</em></h2>
        <p>Mahsulotlarni vergul bilan yozing — mos retseptlar eng ko‘p mos kelganidan boshlab chiqadi.</p>
      </div>
      <form className="pantry-search-form" onSubmit={search}>
        <label htmlFor="pantry-ingredients">Uyda bor mahsulotlar</label>
        <div className="pantry-input-row">
          <input
            id="pantry-ingredients"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Masalan: kartoshka, tuxum, piyoz"
          />
          {draft && <button type="button" onClick={clear} aria-label="Mahsulotlar ro‘yxatini tozalash"><X size={16} /></button>}
          <button type="submit" className="pantry-submit"><Search size={16} /> Retsept topish</button>
        </div>
        {validationMessage && <p className="feature-error" role="alert">{validationMessage}</p>}
        {storageError && <p className="feature-error" role="alert">{storageError}</p>}
      </form>
      {pantryItems.length > 0 && (
        <div className="pantry-results" aria-live="polite">
          <div className="pantry-result-heading">
            <h3>{matches.length ? `${matches.length} ta mos retsept` : 'Mos retsept topilmadi'}</h3>
            <button type="button" onClick={clear}>Ro‘yxatni tozalash</button>
          </div>
          {matches.length > 0 && (
            <div className="pantry-match-list">
              {matches.slice(0, 9).map(({ recipe, matchedItems }) => (
                <article className="pantry-match-card" key={recipe.id}>
                  <div><span>{matchedItems.length}/{pantryItems.length} mahsulot mos</span><h4>{recipe.name}</h4></div>
                  <button type="button" aria-label={`${recipe.name} retseptini ochish`} onClick={() => onOpen(recipe)}>
                    <ArrowRight size={17} />
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
