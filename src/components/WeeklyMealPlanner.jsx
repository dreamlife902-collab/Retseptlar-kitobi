import { useState } from 'react'
import { ArrowLeft, ArrowRight, CalendarDays, UtensilsCrossed } from 'lucide-react'
import { readStoredJson, writeStoredJson } from '../utils/recipeFeatures'

const DAYS = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba', 'Yakshanba']
const MEALS = [
  { id: 'breakfast', label: 'Nonushta' },
  { id: 'lunch', label: 'Tushlik' },
  { id: 'dinner', label: 'Kechki ovqat' },
]
const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr']

function getWeekDates(offset) {
  const today = new Date()
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7) + offset * 7)
  return DAYS.map((day, index) => {
    const date = new Date(monday)
    date.setDate(monday.getDate() + index)
    return {
      day,
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
      dateLabel: `${date.getDate()} ${MONTHS[date.getMonth()]}`,
    }
  })
}

export default function WeeklyMealPlanner({ recipes, onOpen }) {
  const storedPlan = readStoredJson('onajon-weekly-meal-plan', {})
  const initialPlan = storedPlan.value && typeof storedPlan.value === 'object' && !Array.isArray(storedPlan.value)
    ? storedPlan.value
    : {}
  const [plan, setPlan] = useState(initialPlan)
  const [storageError, setStorageError] = useState(storedPlan.error)
  const [weekOffset, setWeekOffset] = useState(0)
  const days = getWeekDates(weekOffset)

  const updateMeal = (dateKey, mealId, recipeId) => {
    const nextPlan = {
      ...plan,
      [dateKey]: { ...plan[dateKey], [mealId]: recipeId },
    }
    const error = writeStoredJson('onajon-weekly-meal-plan', nextPlan)
    if (error) {
      setStorageError(error)
      return
    }
    setPlan(nextPlan)
    setStorageError('')
  }

  const weekLabel = `${days[0].dateLabel} – ${days[6].dateLabel}`

  return (
    <section className="weekly-planner-section reveal-on-scroll" id="weekly-planner">
      <div className="feature-heading">
        <span className="section-overline"><span /> HAFTALIK DASTURXON <span /></span>
        <h2>Haftalik ovqatlanish <em>rejasi</em></h2>
        <p>Har kun uchun taomlarni oldindan tanlab, xarid va tayyorgarlikni osonlashtiring.</p>
      </div>
      <div className="planner-week-nav">
        <button type="button" aria-label="Oldingi hafta" onClick={() => setWeekOffset((offset) => offset - 1)}>
          <ArrowLeft size={16} />
        </button>
        <strong><CalendarDays size={16} /> {weekLabel}</strong>
        <button type="button" aria-label="Keyingi hafta" onClick={() => setWeekOffset((offset) => offset + 1)}>
          <ArrowRight size={16} />
        </button>
      </div>
      <div className="planner-grid">
        {days.map(({ day, key, dateLabel }) => (
          <article className="planner-day" key={key}>
            <header><span>{day}</span><small>{dateLabel}</small></header>
            {MEALS.map(({ id, label }) => {
              const selectedRecipe = recipes.find((recipe) => recipe.id === plan[key]?.[id])
              return (
                <div className="planner-slot" key={id}>
                  <label htmlFor={`plan-${key}-${id}`}>{label}</label>
                  <select
                    id={`plan-${key}-${id}`}
                    value={plan[key]?.[id] || ''}
                    onChange={(event) => updateMeal(key, id, event.target.value)}
                  >
                    <option value="">Taom tanlang</option>
                    {recipes.map((recipe) => <option value={recipe.id} key={recipe.id}>{recipe.name}</option>)}
                  </select>
                  {selectedRecipe && (
                    <button className="planner-open-recipe" type="button" onClick={() => onOpen(selectedRecipe)}>
                      <UtensilsCrossed size={13} /> Retseptni ochish
                    </button>
                  )}
                </div>
              )
            })}
          </article>
        ))}
      </div>
      {storageError && <p className="feature-error" role="alert">{storageError}</p>}
    </section>
  )
}
