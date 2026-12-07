import { useState } from 'react'
import { ArrowRight, Heart, Plus, Star, Trash2 } from 'lucide-react'
import { readStoredJson, writeStoredJson } from '../utils/recipeFeatures'

export default function FamilyRecipeCollection({ recipes, onOpen }) {
  const storedIds = readStoredJson('onajon-family-recipes', [])
  const [recipeIds, setRecipeIds] = useState(
    Array.isArray(storedIds.value) ? [...new Set(storedIds.value.filter((id) => typeof id === 'string'))] : [],
  )
  const [selectedId, setSelectedId] = useState('')
  const [storageError, setStorageError] = useState(storedIds.error)
  const familyRecipes = recipeIds.map((id) => recipes.find((recipe) => recipe.id === id)).filter(Boolean)

  const updateCollection = (nextIds) => {
    const error = writeStoredJson('onajon-family-recipes', nextIds)
    if (error) {
      setStorageError(error)
      return false
    }
    setRecipeIds(nextIds)
    setStorageError('')
    return true
  }

  const addRecipe = () => {
    if (!selectedId || recipeIds.includes(selectedId)) return
    if (updateCollection([...recipeIds, selectedId])) setSelectedId('')
  }

  return (
    <section className="family-recipes-section reveal-on-scroll" id="family-recipes">
      <div className="feature-heading">
        <span className="section-overline"><span /> OILAMIZNING MEROSI <span /></span>
        <h2>Oilaviy maxsus <em>retseptlar</em></h2>
        <p>Avloddan avlodga o‘tadigan aziz taomlarni shu yerda alohida saqlang.</p>
      </div>
      <div className="family-add-row">
        <label htmlFor="family-recipe-select">Oilaviy to‘plamga retsept tanlang</label>
        <div>
          <select id="family-recipe-select" value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>
            <option value="">Retsept tanlang</option>
            {recipes.filter((recipe) => !recipeIds.includes(recipe.id)).map((recipe) => (
              <option value={recipe.id} key={recipe.id}>{recipe.name}</option>
            ))}
          </select>
          <button type="button" onClick={addRecipe} disabled={!selectedId}><Plus size={16} /> Oilaviyga qo‘shish</button>
        </div>
      </div>
      {storageError && <p className="feature-error" role="alert">{storageError}</p>}
      {familyRecipes.length ? (
        <div className="family-recipe-grid">
          {familyRecipes.map((recipe) => (
            <article className="family-recipe-card" key={recipe.id}>
              <div className="family-recipe-card-mark"><Heart size={16} fill="currentColor" /><Star size={14} fill="currentColor" /></div>
              <span>{recipe.category} <i>·</i> {recipe.time}</span>
              <h3>{recipe.name}</h3>
              <p>{recipe.description}</p>
              <div>
                <button type="button" onClick={() => onOpen(recipe)}>Retseptni ochish <ArrowRight size={14} /></button>
                <button type="button" aria-label={`${recipe.name} ni oilaviy ro‘yxatdan olib tashlash`} onClick={() => updateCollection(recipeIds.filter((id) => id !== recipe.id))}>
                  <Trash2 size={15} />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="family-empty"><Heart size={22} /><p>Hozircha oilaviy maxsus retsept qo‘shilmagan.</p></div>
      )}
    </section>
  )
}
