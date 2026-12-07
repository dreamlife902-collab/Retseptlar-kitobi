export function readStoredJson(key, fallbackValue) {
  try {
    const stored = window.localStorage.getItem(key)
    return {
      value: stored === null ? fallbackValue : JSON.parse(stored),
      error: '',
    }
  } catch {
    return {
      value: fallbackValue,
      error: 'Saqlangan ma’lumotni o‘qib bo‘lmadi.',
    }
  }
}

export function writeStoredJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return ''
  } catch {
    return 'Ma’lumotni brauzer xotirasiga saqlab bo‘lmadi.'
  }
}

export function getSavedServings(recipe) {
  const defaultServings = Number(recipe.servings) || 4
  const saved = readStoredJson('onajon-recipe-servings', {})
  const servings = Number(saved.value?.[recipe.id])
  return Number.isInteger(servings) && servings >= 1 && servings <= 30
    ? servings
    : defaultServings
}

function parseQuantity(value) {
  const trimmed = value.trim().replace(',', '.')
  const mixed = trimmed.match(/^(\d+)\s+(\d+)\/(\d+)$/)
  if (mixed && Number(mixed[3])) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3])

  const fraction = trimmed.match(/^(\d+)\/(\d+)$/)
  if (fraction && Number(fraction[2])) return Number(fraction[1]) / Number(fraction[2])

  const decimal = Number(trimmed)
  return Number.isFinite(decimal) ? decimal : null
}

function formatQuantity(value) {
  const rounded = Math.round(value * 100) / 100
  return String(rounded).replace('.', ',')
}

export function scaleIngredient(ingredient, multiplier) {
  const range = ingredient.match(/^(\s*)(\d+(?:[.,]\d+)?)-(\d+(?:[.,]\d+)?)(?=\s|$)/)
  if (range) {
    const start = Number(range[2].replace(',', '.')) * multiplier
    const end = Number(range[3].replace(',', '.')) * multiplier
    return `${range[1]}${formatQuantity(start)}-${formatQuantity(end)}${ingredient.slice(range[0].length)}`
  }

  const amount = ingredient.match(/^(\s*)(\d+(?:\s+\d+\/\d+|\/\d+|[.,]\d+)?)(?=\s|[a-zA-Z]|$)/)
  if (!amount) return ingredient

  const quantity = parseQuantity(amount[2])
  if (quantity === null) return ingredient
  return `${amount[1]}${formatQuantity(quantity * multiplier)}${ingredient.slice(amount[0].length)}`
}

export function scaleIngredients(ingredients, baseServings, targetServings) {
  const multiplier = targetServings / (Number(baseServings) || 4)
  return ingredients.map((ingredient) => scaleIngredient(ingredient, multiplier))
}

export function normalizePantryItem(value) {
  return value.trim().toLocaleLowerCase().replace(/\s+/g, ' ')
}

export function slugify(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[‘’ʻʼ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}
