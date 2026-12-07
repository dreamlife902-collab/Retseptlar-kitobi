const API_BASE_URL = 'https://www.themealdb.com/api/json/v1/1'

const categoryTranslations = {
  Beef: 'Mol go‘shti',
  Chicken: 'Tovuq taomlari',
  Dessert: 'Shirinliklar',
  Lamb: 'Qo‘y go‘shti',
  Miscellaneous: 'Boshqa taomlar',
  Pasta: 'Makaronli taomlar',
  Pork: 'Cho‘chqa go‘shti',
  Seafood: 'Dengiz mahsulotlari',
  Side: 'Garnirlar',
  Starter: 'Gazaklar',
  Vegan: 'Vegan taomlar',
  Vegetarian: 'Vegetarian taomlar',
  Breakfast: 'Nonushta',
  Goat: 'Echki go‘shti',
}

const mealNameTranslations = {
  'arrabiata': 'Achchiq pomidorli makaron',
  'chicken handi': 'Tovuqli handi',
  'chicken tikka masala': 'Tovuqli tikka masala',
  'flan': 'Karamelli flan',
  'kabse': 'Kabsa palovi',
  'moussaka': 'Musaka',
  'sushi': 'Sushi',
}

const ingredientTranslations = {
  'apple': 'Olma',
  'beef': 'Mol go‘shti',
  'butter': 'Sariyog‘',
  'carrot': 'Sabzi',
  'cheese': 'Pishloq',
  'chicken': 'Tovuq go‘shti',
  'chilli': 'Achchiq qalampir',
  'cinnamon': 'Dolchin',
  'cream': 'Qaymoq',
  'cucumber': 'Bodring',
  'egg': 'Tuxum',
  'flour': 'Un',
  'garlic': 'Sarimsoq',
  'lamb': 'Qo‘y go‘shti',
  'lemon': 'Limon',
  'milk': 'Sut',
  'oil': 'O‘simlik moyi',
  'olive oil': 'Zaytun moyi',
  'onion': 'Piyoz',
  'orange': 'Apelsin',
  'parsley': 'Petrushka',
  'pepper': 'Murch',
  'potato': 'Kartoshka',
  'rice': 'Guruch',
  'salt': 'Tuz',
  'sugar': 'Shakar',
  'tomato': 'Pomidor',
  'water': 'Suv',
}

function translateMealName(name) {
  return mealNameTranslations[name.trim().toLowerCase()] || name
}

function translateIngredient(ingredient) {
  return ingredientTranslations[ingredient.trim().toLowerCase()] || ingredient.trim()
}

function formatIngredient(measure, ingredient) {
  const translatedMeasure = measure.trim().toLowerCase() === 'to taste'
    ? 'ta’bga ko‘ra'
    : measure.trim()
  const translatedName = translateIngredient(ingredient)
  return [translatedMeasure, translatedName].filter(Boolean).join(' ')
}

function parseIngredients(meal) {
  return Array.from({ length: 20 }, (_, index) => {
    const ingredient = meal[`strIngredient${index + 1}`]?.trim()
    if (!ingredient) return null
    const measure = meal[`strMeasure${index + 1}`] || ''
    return formatIngredient(measure, ingredient)
  }).filter(Boolean)
}

function parseInstructions(instructions) {
  return (instructions || '')
    .split(/\r?\n+/)
    .map((step) => step.trim().replace(/^(?:step\s*)?\d+\s*[.:)-]?\s*/i, ''))
    .filter(Boolean)
}

function normalizeMeal(meal, categoryOverride = '') {
  const apiCategory = meal.strCategory || categoryOverride
  const name = translateMealName(meal.strMeal || 'Nomsiz retsept')
  const category = categoryTranslations[apiCategory] || apiCategory || 'Boshqa taomlar'
  const ingredients = parseIngredients(meal)
  const steps = parseInstructions(meal.strInstructions)

  return {
    id: `themealdb-${meal.idMeal}`,
    apiId: meal.idMeal,
    source: 'themealdb',
    name,
    originalName: meal.strMeal || '',
    category,
    apiCategory,
    time: 'Vaqti manbada ko‘rsatilmagan',
    image: meal.strMealThumb || '',
    description: `${category} • TheMealDB retseptlar to‘plamidan`,
    servings: null,
    ingredients,
    steps,
    tip: 'TheMealDB manbasida alohida maslahat berilmagan.',
    detailsLoaded: Boolean(meal.strInstructions || meal.strIngredient1),
  }
}

async function requestJson(endpoint, signal) {
  const response = await fetch(`${API_BASE_URL}/${endpoint}`, { signal })
  if (!response.ok) {
    throw new Error(`TheMealDB so‘rovi bajarilmadi (${response.status}).`)
  }
  return response.json()
}

export async function fetchMealCategories(signal) {
  const data = await requestJson('categories.php', signal)
  if (!Array.isArray(data.categories)) {
    throw new Error('TheMealDB kategoriyalarni kutilgan formatda qaytarmadi.')
  }

  return data.categories
    .filter((category) => category.strCategory)
    .map((category) => ({
      name: category.strCategory,
      label: categoryTranslations[category.strCategory] || category.strCategory,
    }))
}

export async function fetchMeals({ search = '', category = '', signal } = {}) {
  const endpoint = search.trim()
    ? `search.php?s=${encodeURIComponent(search.trim())}`
    : category
      ? `filter.php?c=${encodeURIComponent(category)}`
      : 'search.php?s='
  const data = await requestJson(endpoint, signal)
  return Array.isArray(data.meals) ? data.meals.map((meal) => normalizeMeal(meal, category)) : []
}

export async function fetchMealDetails(id, signal) {
  const data = await requestJson(`lookup.php?i=${encodeURIComponent(id)}`, signal)
  const meal = Array.isArray(data.meals) ? data.meals[0] : null
  if (!meal) {
    throw new Error('Tanlangan retsept tafsilotlari topilmadi.')
  }
  return normalizeMeal(meal)
}
