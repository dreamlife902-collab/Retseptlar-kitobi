import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Minus, Plus, X } from 'lucide-react'
import { readStoredJson, writeStoredJson } from '../utils/recipeFeatures'

function loadCookingSettings(recipeId, stepCount) {
  const stored = readStoredJson('onajon-cooking-mode', {})
  const settings = stored.value?.[recipeId] || {}
  return {
    value: {
      step: Math.min(Math.max(0, Number(settings.step) || 0), Math.max(stepCount - 1, 0)),
      fontSize: Math.min(32, Math.max(18, Number(settings.fontSize) || 22)),
      checked: Array.isArray(settings.checked) ? settings.checked.filter(Number.isInteger) : [],
    },
    error: stored.error,
  }
}

export default function CookingMode({ recipe, ingredients, onClose, children }) {
  const [initialSettings] = useState(() => loadCookingSettings(recipe.id, recipe.steps.length))
  const [settings, setSettings] = useState(initialSettings.value)
  const [storageError, setStorageError] = useState(initialSettings.error)
  const currentStep = recipe.steps[settings.step] || ''

  const updateSettings = (changes) => {
    const nextSettings = { ...settings, ...changes }
    const stored = readStoredJson('onajon-cooking-mode', {})
    const current = stored.value && typeof stored.value === 'object' ? stored.value : {}
    const next = { ...current, [recipe.id]: nextSettings }
    const error = writeStoredJson('onajon-cooking-mode', next)
    if (error) {
      setStorageError(error)
      return
    }
    setSettings(nextSettings)
    setStorageError('')
  }

  return (
    <section className="cooking-mode-overlay" aria-label={`${recipe.name} pishirish rejimi`}>
      <header className="cooking-mode-header">
        <button type="button" className="cooking-exit" onClick={onClose}><X size={18} /> Oddiy ko‘rinish</button>
        <span>QULAY PISHIRISH REJIMI</span>
        <h2>{recipe.name}</h2>
      </header>
      <div className="cooking-mode-body">
        <div className="cooking-step-heading">
          <span>{recipe.steps.length ? `QADAM ${settings.step + 1} / ${recipe.steps.length}` : 'QADAMLAR'}</span>
          <div>
            <button type="button" aria-label="Shriftni kichraytirish" onClick={() => updateSettings({ fontSize: Math.max(18, settings.fontSize - 2) })} disabled={settings.fontSize <= 18}><Minus size={15} /></button>
            <span>A</span>
            <button type="button" aria-label="Shriftni kattalashtirish" onClick={() => updateSettings({ fontSize: Math.min(32, settings.fontSize + 2) })} disabled={settings.fontSize >= 32}><Plus size={15} /></button>
          </div>
        </div>
        <div className="cooking-progress"><span style={{ width: `${recipe.steps.length ? ((settings.step + 1) / recipe.steps.length) * 100 : 0}%` }} /></div>
        {currentStep ? (
          <p className="cooking-current-step" style={{ fontSize: `${settings.fontSize}px` }}>{currentStep}</p>
        ) : (
          <p className="cooking-current-step">Bu retsept uchun tayyorlash bosqichlari mavjud emas.</p>
        )}
        <div className="cooking-step-navigation">
          <button type="button" onClick={() => updateSettings({ step: Math.max(0, settings.step - 1) })} disabled={settings.step <= 0}><ArrowLeft size={17} /> Oldingi</button>
          <button type="button" onClick={() => updateSettings({ step: Math.min(recipe.steps.length - 1, settings.step + 1) })} disabled={settings.step >= recipe.steps.length - 1}><ArrowRight size={17} /> Keyingi</button>
        </div>
        <div className="cooking-ingredients">
          <h3>Masalliqlarni belgilash</h3>
          {ingredients.map((ingredient, index) => {
            const checked = settings.checked.includes(index)
            return (
              <label className={checked ? 'is-checked' : ''} key={`${index}-${ingredient}`}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => updateSettings({
                    checked: checked
                      ? settings.checked.filter((checkedIndex) => checkedIndex !== index)
                      : [...settings.checked, index],
                  })}
                />
                <span><Check size={14} /></span>{ingredient}
              </label>
            )
          })}
        </div>
        {children}
        {storageError && <p className="feature-error" role="alert">{storageError}</p>}
      </div>
    </section>
  )
}
