import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  Bell,
  BookOpen,
  CalendarDays,
  ChefHat,
  Check,
  Clock3,
  Gift,
  Heart,
  ImagePlus,
  Menu,
  MessageCircleHeart,
  Moon,
  Plus,
  Search,
  ShoppingCart,
  Sparkles,
  Star,
  Sun,
  TreePine,
  Trash2,
  UtensilsCrossed,
  UsersRound,
  X,
} from 'lucide-react'
import { fetchMealCategories, fetchMealDetails, fetchMeals } from './services/mealDb'
import CookingMode from './components/CookingMode'
import FamilyRecipeCollection from './components/FamilyRecipeCollection'
import KitchenTimer from './components/KitchenTimer'
import PantrySearch from './components/PantrySearch'
import RecipeExportActions from './components/RecipeExportActions'
import RecipeReviews from './components/RecipeReviews'
import RecipeServingScaler from './components/RecipeServingScaler'
import WeeklyMealPlanner from './components/WeeklyMealPlanner'
import { getSavedServings, readStoredJson, scaleIngredients, writeStoredJson } from './utils/recipeFeatures'
import './App.css'
import './components/recipe-features.css'

const recipes = [
  {
    id: 'olivye',
    name: 'Bayramona Olivye',
    category: 'Salatlar',
    time: '35 daqiqa',
    image: 'photo-1512621776951-a57141f2eefd',
    description: 'Yangi yil dasturxonining hammaga tanish, ko‘ngilga yaqin klassik salati.',
    servings: 6,
    ingredients: ['4 dona kartoshka', '2 dona sabzi', '4 dona tuxum', '250 g qaynatilgan tovuq', '3 dona tuzlangan bodring', '150 g yashil no‘xat', 'Mayonez, tuz va murch'],
    steps: ['Kartoshka, sabzi va tuxumni pishirib, sovuting.', 'Barcha masalliqlarni bir xil mayda kub shaklida to‘g‘rang.', 'No‘xat va mayonez qo‘shib, ta’bga ko‘ra tuzlang.', 'Dasturxonga tortishdan oldin biroz sovuting.'],
    tip: 'Sabzavotlarni kechqurun qaynatib qo‘ysangiz, salat yanada tez tayyor bo‘ladi.',
  },
  {
    id: 'anorli-salat',
    name: 'Anor donali salat',
    category: 'Salatlar',
    time: '20 daqiqa',
    image: 'photo-1540420773420-3366772f4999',
    description: 'Anorning yoqutdek donalari va mayin ko‘katlar bilan bayramona bezak.',
    servings: 4,
    ingredients: ['1 dona katta anor', '150 g salat barglari', '100 g feta pishlog‘i', 'Bir hovuch yong‘oq', '2 osh qoshiq zaytun moyi', '1 choy qoshiq asal', 'Limon sharbati'],
    steps: ['Salat barglarini yuvib, yaxshilab quriting.', 'Anor donalari va maydalangan yong‘oqni qo‘shing.', 'Fetani uvalab salat ustiga seping.', 'Moy, asal va limon sharbatini aralashtirib, salatga quying.'],
    tip: 'Anorni dasturxonga tortish oldidan qo‘shing — donalari yanada chiroyli ko‘rinadi.',
  },
  {
    id: 'vinegret',
    name: 'Rang-barang vinegret',
    category: 'Salatlar',
    time: '45 daqiqa',
    image: 'photo-1515543904379-3d757afe72e4',
    description: 'Qizil lavlagi, kartoshka va no‘xatdan tayyorlanadigan yengil uy salati.',
    servings: 5,
    ingredients: ['2 dona lavlagi', '2 dona kartoshka', '1 dona sabzi', '2 dona tuzlangan bodring', '100 g yashil no‘xat', '3 osh qoshiq o‘simlik moyi', 'Ko‘k piyoz'],
    steps: ['Lavlagi, kartoshka va sabzini alohida pishirib sovuting.', 'Sabzavot va bodringlarni mayda kubik qilib to‘g‘rang.', 'No‘xat va moy bilan aralashtiring.', 'Ustiga ko‘k piyoz sepib torting.'],
    tip: 'Lavlagini alohida moylab olsangiz, qolgan sabzavotlar rangini saqlaydi.',
  },
  {
    id: 'tovuq',
    name: 'Tandir usulidagi tovuq',
    category: 'Asosiy taomlar',
    time: '1 soat 20 daqiqa',
    image: 'photo-1604908176997-125f25cc6f3d',
    description: 'Usti tillarang, ichi shirali — bayram dasturxonining bosh taomi.',
    servings: 5,
    ingredients: ['1 dona butun tovuq', '3 osh qoshiq qatiq', '2 osh qoshiq zaytun moyi', '3 dona sarimsoq', '1 choy qoshiq paprika', '1 dona limon', 'Tuz va murch'],
    steps: ['Qatiq, moy, ezilgan sarimsoq va ziravorlarni aralashtiring.', 'Tovuqni marinad bilan yaxshilab surting va 30 daqiqa tindiring.', 'Limon bo‘laklarini ichiga joylang, 190°C da 70 daqiqa pishiring.', 'Usti qizargach, 10 daqiqa dam oldirib dasturxonga torting.'],
    tip: 'Pishirish vaqtida tovuq ustiga o‘z sharbatidan quyib turing — go‘sht quruq bo‘lmaydi.',
  },
  {
    id: 'osh',
    name: 'Bayramona palov',
    category: 'Asosiy taomlar',
    time: '1 soat 15 daqiqa',
    image: 'photo-1512058564366-18510be2db19',
    description: 'Mayiz va sabzili, xushbo‘y ziravorlar bilan sekin damlangan palov.',
    servings: 6,
    ingredients: ['500 g guruch', '500 g qo‘y go‘shti', '3 dona sabzi', '2 dona piyoz', '100 g mayiz', '1 choy qoshiq zira', 'O‘simlik moyi va tuz'],
    steps: ['Guruchni yuvib, iliq sho‘r suvda ivitib qo‘ying.', 'Qizigan yog‘da go‘shtni qizartirib, piyoz va sabzini soling.', 'Zira, mayiz va suv qo‘shib zirvakni 25 daqiqa pishiring.', 'Guruchni tekis yoyib, suvi tortilgach past olovda damlang.'],
    tip: 'Palovni damlagandan so‘ng 10 daqiqa ochmay turing — guruch donador chiqadi.',
  },
  {
    id: 'somsa',
    name: 'Uy somsalari',
    category: 'Asosiy taomlar',
    time: '1 soat',
    image: 'photo-1601050690597-df0568f70950',
    description: 'Qarsildoq qatlama xamir ichida piyozli, shirali go‘shtli masalliq.',
    servings: 8,
    ingredients: ['500 g qatlama xamir', '350 g mol go‘shti', '2 dona piyoz', '1 osh qoshiq zira', '1 dona tuxum sarig‘i', 'Kunjut', 'Tuz va murch'],
    steps: ['Go‘sht va piyozni mayda to‘g‘rab, ziravorlar bilan aralashtiring.', 'Xamirni yoyib, teng kvadratlarga bo‘ling.', 'Masalliqni solib, burchaklarini mahkam yoping.', 'Tuxum sarig‘i surting, kunjut seping va 200°C da 25 daqiqa pishiring.'],
    tip: 'Piyozni ko‘proq solsangiz, somsa ichi shiraliroq chiqadi.',
  },
  {
    id: 'medovik',
    name: 'Asalli Medovik',
    category: 'Shirinliklar',
    time: '1 soat 30 daqiqa',
    image: 'photo-1578985545062-69928b1d9587',
    description: 'Bolalik xotiralarini eslatuvchi, qaymoqli krem singgan nozik tort.',
    servings: 10,
    ingredients: ['3 osh qoshiq asal', '150 g sariyog‘', '150 g shakar', '2 dona tuxum', '450 g un', '1 choy qoshiq soda', '500 g smetana', '100 g shakar upasi'],
    steps: ['Asal, sariyog‘ va shakarni past olovda eritib, sodani qo‘shing.', 'Tuxum va un bilan yumshoq xamir qorib, 7 bo‘lakka ajrating.', 'Yupqa yoyilgan qatlamlarni 180°C da 4–5 daqiqadan pishiring.', 'Smetana krem surib qatlamlang va sovutkichda tindiring.'],
    tip: 'Tortni bir kecha tindirsangiz, qatlamlari kremga to‘liq singib yanada mayin bo‘ladi.',
  },
  {
    id: 'trifle',
    name: 'Qulupnayli trifle',
    category: 'Shirinliklar',
    time: '25 daqiqa',
    image: 'photo-1488477181946-6428a0291777',
    description: 'Shisha qadahda qatlamlangan krem, biskvit va mevalardan yengil desert.',
    servings: 4,
    ingredients: ['250 g qulupnay', '200 g biskvit', '250 ml qaymoq', '2 osh qoshiq shakar upasi', '1 choy qoshiq vanil', 'Yalpiz barglari'],
    steps: ['Qaymoqni shakar upasi va vanil bilan quyuq holga kelguncha ko‘pirtiring.', 'Qulupnayni tilimlang, biskvitni mayda bo‘laklarga ajrating.', 'Qadahga biskvit, krem va qulupnayni qatlamlab joylang.', 'Ustini meva va yalpiz bilan bezatib, sovuq holda torting.'],
    tip: 'Qulupnay o‘rniga mavsumiy rezavorlardan ham foydalanish mumkin.',
  },
  {
    id: 'shokolad',
    name: 'Qorli shokoladli fondant',
    category: 'Shirinliklar',
    time: '30 daqiqa',
    image: 'photo-1606313564200-e75d5e30476c',
    description: 'Iliq biskvit ichidan oqib chiqadigan shokolad — kichik bayram mo‘jizasi.',
    servings: 4,
    ingredients: ['150 g qora shokolad', '100 g sariyog‘', '2 dona tuxum', '2 dona tuxum sarig‘i', '80 g shakar', '50 g un', 'Shakar upasi'],
    steps: ['Shokolad va sariyog‘ni suv bug‘ida eritib, biroz sovuting.', 'Tuxum, sarig‘ va shakarni ko‘pirtirib, shokoladga qo‘shing.', 'Unni elab aralashtiring va qoliplarga quying.', '200°C da 10–12 daqiqa pishirib, ustiga shakar upasi seping.'],
    tip: 'Ichining suyuq qolishi uchun pechda uzoq ushlab yubormang.',
  },
  {
    id: 'pechenye',
    name: 'Zanjabilli pechenyelar',
    category: 'Pishiriqlar',
    time: '50 daqiqa',
    image: 'photo-1499636136210-6f4ee915583e',
    description: 'Dolchin va zanjabil isi taralgan, archa shaklidagi bayram pechenyelari.',
    servings: 18,
    ingredients: ['300 g un', '100 g sariyog‘', '100 g jigarrang shakar', '1 dona tuxum', '2 osh qoshiq asal', '1 choy qoshiq zanjabil', 'Dolchin va bir chimdim tuz'],
    steps: ['Yumshoq sariyog‘ni shakar bilan ko‘pirtirib, tuxum va asal qo‘shing.', 'Un, zanjabil va dolchinni elab, xamirga aralashtiring.', 'Xamirni 30 daqiqa sovutib, yoying va shakllar kesing.', '180°C da 10–12 daqiqa pishirib, sovigach bezating.'],
    tip: 'Xamirni sovutish shakllarni pishirishda yoyilib ketishidan saqlaydi.',
  },
  {
    id: 'kruassan',
    name: 'Shokoladli kruassan',
    category: 'Pishiriqlar',
    time: '35 daqiqa',
    image: 'photo-1555507036-ab1f4038808a',
    description: 'Yangi damlangan choy bilan tortiladigan, usti qarsildoq kruassanlar.',
    servings: 8,
    ingredients: ['1 qadoq qatlama xamir', '100 g qora shokolad', '1 dona tuxum sarig‘i', '1 osh qoshiq sut', 'Shakar upasi'],
    steps: ['Xamirni yoyib, uchburchak shakllarda kesing.', 'Har birining keng tomoniga shokolad bo‘lagini qo‘ying.', 'Uchiga qarab o‘rab, chetlarini ichkariga buking.', 'Tuxum-sut aralashmasini surting va 200°C da 18 daqiqa pishiring.'],
    tip: 'Shokoladni chetga yaqin qo‘ying, shunda o‘rash osonroq bo‘ladi.',
  },
  {
    id: 'issiq-shokolad',
    name: 'Qishki issiq shokolad',
    category: 'Ichimliklar',
    time: '10 daqiqa',
    image: 'photo-1517578239113-b03992dcdd25',
    description: 'Sovuq qish oqshomida ko‘ngilni isitadigan quyuq va mayin ichimlik.',
    servings: 2,
    ingredients: ['500 ml sut', '100 g qora shokolad', '1 osh qoshiq kakao', '1 choy qoshiq asal', 'Bir chimdim dolchin', 'Ko‘pirtirilgan qaymoq'],
    steps: ['Sutni kastryulkada qizdiring, lekin qaynab ketishiga yo‘l qo‘ymang.', 'Maydalangan shokolad va kakaoni solib, eriguncha aralashtiring.', 'Asal va dolchin qo‘shib, piyolalarga quying.', 'Ustiga qaymoq va ozgina kakao seping.'],
    tip: 'Bir chimdim dengiz tuzi shokolad ta’mini yanada boyitadi.',
  },
  {
    id: 'mevali-choy',
    name: 'Dolchinli mevali choy',
    category: 'Ichimliklar',
    time: '15 daqiqa',
    image: 'photo-1544787219-7f47ccb76574',
    description: 'Olma, apelsin va dolchinli xushbo‘y choy — dasturxonga iliqlik qo‘shadi.',
    servings: 4,
    ingredients: ['800 ml qora choy', '1 dona olma', '1 dona apelsin', '2 dona dolchin tayoqchasi', '2 osh qoshiq asal', '3 dona chinnigul'],
    steps: ['Choyni damlab, olma va apelsinni tilimlang.', 'Mevalar, dolchin va chinnigulni choynakka soling.', 'Ustidan issiq choy quyib, 7 daqiqa tindiring.', 'Asal qo‘shib, issiq holda torting.'],
    tip: 'Asalning foydali xususiyatlarini saqlash uchun uni biroz sovigan choyga qo‘shing.',
  },
]

const categories = ['Barchasi', 'Salatlar', 'Asosiy taomlar', 'Shirinliklar', 'Pishiriqlar', 'Ichimliklar']

function getLocalDateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function isMealDbRecipeId(id) {
  return typeof id === 'string' && /^themealdb-\d+$/.test(id)
}

function loadPersonalRecipes() {
  try {
    const saved = JSON.parse(localStorage.getItem('onajon-personal-recipes') || '[]')
    if (!Array.isArray(saved)) return []
    return saved.filter((recipe) =>
      recipe &&
      typeof recipe.id === 'string' &&
      typeof recipe.name === 'string' &&
      typeof recipe.image === 'string' &&
      categories.includes(recipe.category) &&
      Array.isArray(recipe.ingredients) &&
      Array.isArray(recipe.steps),
    )
  } catch {
    return []
  }
}

function loadShoppingItems() {
  try {
    const saved = JSON.parse(localStorage.getItem('onajon-shopping-list') || '[]')
    if (!Array.isArray(saved)) return []
    return saved.filter((item) =>
      item &&
      typeof item.id === 'string' &&
      typeof item.ingredient === 'string' &&
      typeof item.recipeName === 'string' &&
      typeof item.done === 'boolean',
    )
  } catch {
    return []
  }
}

function loadTheme() {
  try {
    return localStorage.getItem('onajon-theme') === 'night' ? 'night' : 'light'
  } catch {
    return 'light'
  }
}

function getRecipeOfTheDay(recipeList, dateKey) {
  if (recipeList.length === 0) return null
  const [year, month, day] = dateKey.split('-').map(Number)
  const dayOfYear = Math.floor((Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 0)) / 86400000)
  return recipeList[(year + dayOfYear) % recipeList.length]
}

function FoodImage({ image, alt, className = '' }) {
  const [imageStatus, setImageStatus] = useState({ source: image, loaded: false, failed: false })
  const isCurrentSource = imageStatus.source === image
  const failed = isCurrentSource && imageStatus.failed
  const loaded = isCurrentSource && imageStatus.loaded

  if (failed) {
    return (
      <div className={`food-fallback ${className}`} role="img" aria-label={alt}>
        <UtensilsCrossed size={30} />
        <span>Mehr bilan tayyorlangan</span>
      </div>
    )
  }

  const safeImage = /^https?:\/\//i.test(image) || /^data:image\/(?:jpeg|png|webp|gif);base64,/i.test(image)
  const imageSource = safeImage
    ? image
    : image.startsWith('photo-')
      ? `https://images.unsplash.com/${image}?auto=format&fit=crop&w=900&q=85`
      : null

  if (!imageSource) {
    return (
      <div className={`food-fallback ${className}`} role="img" aria-label={alt}>
        <UtensilsCrossed size={30} />
        <span>Mehr bilan tayyorlangan</span>
      </div>
    )
  }

  return (
    <img
      key={image}
      className={`${className} ${loaded ? 'food-image-loaded' : 'food-image-loading'}`.trim()}
      src={imageSource}
      alt={alt}
      loading="lazy"
      decoding="async"
      onLoad={() => setImageStatus({ source: image, loaded: true, failed: false })}
      onError={() => setImageStatus({ source: image, loaded: false, failed: true })}
    />
  )
}

function ToastNotification({ toast }) {
  if (!toast) return null

  return (
    <div key={toast.id} className="toast-notification" role="status" aria-live="polite" aria-atomic="true">
      <span className="toast-icon"><Check size={16} /></span>
      <span>{toast.message}</span>
    </div>
  )
}

function Snowfall() {
  return (
    <div className="snowfall" aria-hidden="true">
      {Array.from({ length: 28 }, (_, index) => (
        <span
          className="snowflake"
          key={index}
          style={{
            left: `${(index * 37 + 5) % 100}%`,
            animationDelay: `${(index % 9) * -1.7}s`,
            animationDuration: `${12 + (index % 8) * 2}s`,
            opacity: 0.3 + ((index * 7) % 6) / 10,
            fontSize: `${8 + (index % 4) * 3}px`,
          }}
        >
          ❄
        </span>
      ))}
    </div>
  )
}

function AnimatedChristmasBackdrop() {
  return (
    <div className="animated-christmas-backdrop" aria-hidden="true">
      <div className="ambient-garland">
        {Array.from({ length: 17 }, (_, index) => (
          <span key={index} style={{ left: `${index * 6.1}%`, '--light-delay': `${index * 110}ms` }} />
        ))}
      </div>
      <div className="ambient-window ambient-window-left">
        {Array.from({ length: 10 }, (_, index) => (
          <span key={index} style={{ left: `${(index * 29) % 100}%`, '--snow-delay': `${index * -1.4}s` }} />
        ))}
      </div>
      <div className="ambient-window ambient-window-right">
        {Array.from({ length: 10 }, (_, index) => (
          <span key={index} style={{ left: `${(index * 37) % 100}%`, '--snow-delay': `${index * -1.1}s` }} />
        ))}
      </div>
      <div className="ambient-stars">
        {Array.from({ length: 16 }, (_, index) => (
          <span
            key={index}
            style={{
              left: `${(index * 41) % 98}%`,
              top: `${(index * 29) % 88}%`,
              '--star-delay': `${(index % 6) * -0.65}s`,
            }}
          >
            ✦
          </span>
        ))}
      </div>
    </div>
  )
}

function NewYearConfetti() {
  return (
    <div className="new-year-confetti" aria-hidden="true">
      {Array.from({ length: 34 }, (_, index) => (
        <span
          key={index}
          style={{
            left: `${(index * 47) % 100}%`,
            '--confetti-delay': `${(index % 12) * -0.19}s`,
            '--confetti-duration': `${3.4 + (index % 5) * 0.4}s`,
            '--confetti-sway': `${(index % 2 ? 1 : -1) * (18 + (index % 6) * 7)}px`,
          }}
        />
      ))}
    </div>
  )
}

function CountdownSection() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timerId = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timerId)
  }, [])

  const isNewYear = now.getMonth() === 0 && now.getDate() === 1
  const nextNewYear = new Date(now.getFullYear() + 1, 0, 1)
  const remainingSeconds = Math.max(0, Math.floor((nextNewYear.getTime() - now.getTime()) / 1000))
  const units = [
    { label: 'kun', value: Math.floor(remainingSeconds / 86400) },
    { label: 'soat', value: Math.floor((remainingSeconds % 86400) / 3600) },
    { label: 'daqiqa', value: Math.floor((remainingSeconds % 3600) / 60) },
    { label: 'soniya', value: remainingSeconds % 60 },
  ]

  return (
    <section className={`countdown-section reveal-on-scroll ${isNewYear ? 'new-year-today' : ''}`} id="countdown">
      <div className="countdown-window" aria-hidden="true"><span /><span /><span /><span /></div>
      <div className="countdown-garland" aria-hidden="true">
        {Array.from({ length: 11 }, (_, index) => <i key={index} style={{ left: `${index * 10}%`, '--light-delay': `${index * 120}ms` }} />)}
      </div>
      <div className="countdown-content">
        <div className="countdown-kicker"><CalendarDays size={15} /> YANGI YILNI BIRGA KUTAMIZ</div>
        {isNewYear ? (
          <div className="new-year-greeting" aria-live="polite">
            <NewYearConfetti />
            <span className="countdown-sparkle"><Sparkles size={20} /></span>
            <h2>Yangi yilingiz<br /><em>muborak, Onajon!</em></h2>
            <p>Yangi yil qalbingizga quvonch, xonadonimizga fayz olib kelsin.</p>
            <div className="new-year-heart">♥</div>
          </div>
        ) : (
          <>
            <h2>Yangi yilgacha <em>qoldi</em></h2>
            <div className="countdown-clock" role="timer" aria-label="Yangi yilgacha qolgan vaqt" aria-live="off">
              {units.map((unit) => (
                <div className="countdown-unit" key={unit.label}>
                  <strong>{String(unit.value).padStart(2, '0')}</strong>
                  <span>{unit.label}</span>
                </div>
              ))}
            </div>
            <p className="countdown-note"><Sparkles size={13} /> Har bir soniya bayramga yanada yaqinlashtiradi <Sparkles size={13} /></p>
          </>
        )}
      </div>
    </section>
  )
}

function RecipeOfTheDay({ recipe, onOpen }) {
  if (!recipe) return null

  return (
    <section className="daily-section reveal-on-scroll" id="recipe-of-day">
      <div className="daily-heading">
        <span className="section-overline"><span /> HAR KUNGI ILIQLIK <span /></span>
        <h2>Bugungi kun <em>retsepti</em></h2>
      </div>
      <article className="daily-card">
        <button className="daily-image-button" type="button" onClick={() => onOpen(recipe)} aria-label={`${recipe.name} retseptini ko‘rish`}>
          <FoodImage className="daily-image" image={recipe.image} alt={recipe.name} />
          <span className="daily-date"><CalendarDays size={14} /> BUGUN UCHUN TANLANDI</span>
        </button>
        <div className="daily-copy">
          <div className="daily-label"><Sparkles size={15} /> ONAJONIM TAVSIYA QILADI</div>
          <h3>{recipe.name}</h3>
          <div className="daily-facts"><span>{recipe.category}</span><i>·</i><span><Clock3 size={14} /> {recipe.time}</span></div>
          <p>{recipe.description}</p>
          <button type="button" className="daily-open" onClick={() => onOpen(recipe)}>
            Bugungi retseptni ko‘rish <ArrowRight size={16} />
          </button>
        </div>
        <span className="daily-watermark" aria-hidden="true">♥</span>
      </article>
    </section>
  )
}

function optimizeRecipeImage(file, maxBytes = 750_000) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Rasm faylini tanlang.'))
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      reject(new Error('Rasm 8 MB dan kichik bo‘lishi kerak.'))
      return
    }

    const objectUrl = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      try {
        const scale = Math.min(1, 1100 / Math.max(image.naturalWidth, image.naturalHeight))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
        const context = canvas.getContext('2d')
        if (!context) throw new Error('Rasmni qayta ishlash imkoni bo‘lmadi.')
        context.fillStyle = '#fff8e9'
        context.fillRect(0, 0, canvas.width, canvas.height)
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        let dataUrl = canvas.toDataURL('image/jpeg', 0.75)
        if (dataUrl.length > maxBytes) dataUrl = canvas.toDataURL('image/jpeg', 0.5)
        if (dataUrl.length > maxBytes) throw new Error('Rasm hajmi juda katta. Kichikroq rasm tanlang.')
        resolve(dataUrl)
      } catch (error) {
        reject(error)
      } finally {
        URL.revokeObjectURL(objectUrl)
      }
    }
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Tanlangan rasmni ochib bo‘lmadi.'))
    }
    image.src = objectUrl
  })
}

function PersonalRecipeForm({ onSave }) {
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')
    setIsSaving(true)

    try {
      const form = event.currentTarget
      const data = new FormData(form)
      const imageFile = data.get('recipe-image')
      const imageUrl = String(data.get('image-url') || '').trim()
      const image = imageFile instanceof File && imageFile.size > 0
        ? await optimizeRecipeImage(imageFile)
        : imageUrl
      const ingredients = String(data.get('ingredients') || '').split('\n').map((item) => item.trim()).filter(Boolean)
      const steps = String(data.get('steps') || '').split('\n').map((item) => item.trim()).filter(Boolean)
      const category = String(data.get('category') || '')
      const name = String(data.get('name') || '').trim()

      if (!name || !categories.slice(1).includes(category) || !image || ingredients.length === 0 || steps.length === 0) {
        throw new Error('Retsept nomi, rasmi, kategoriyasi, masalliqlari va tayyorlash bosqichlarini to‘ldiring.')
      }
      if (imageUrl && !/^https?:\/\//i.test(imageUrl) && !(image.startsWith('data:image/'))) {
        throw new Error('Rasm havolasi http:// yoki https:// bilan boshlanishi kerak.')
      }

      onSave({
        id: `mom-${Date.now()}`,
        name,
        category,
        image,
        time: String(data.get('time') || '').trim() || '30 daqiqa',
        description: 'Onajonimning shaxsiy retsepti — mehr bilan tayyorlangan.',
        servings: 4,
        ingredients,
        steps,
        tip: 'Bu retsept Onajonimning o‘ziga xos mehrli usuli bilan tayyorlanadi.',
      })
      form.reset()
      setSuccessMessage('Retsept kitobingizga qo‘shildi va saqlandi.')
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Retseptni saqlashda xatolik yuz berdi.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <section className="personal-recipe-section reveal-on-scroll" id="personal-recipes">
      <div className="personal-recipe-heading">
        <span className="section-overline"><span /> OILAMIZ RETSEPTLARI KO‘PAYADI <span /></span>
        <h2>O‘z retseptingizni <em>qo‘shing</em></h2>
        <p>Onajonimning yangi ta’mlari ham ushbu kitobdan joy olsin.</p>
      </div>
      <form className="personal-recipe-form" onSubmit={handleSubmit}>
        <label className="form-field">
          <span>Retsept nomi <b>*</b></span>
          <input type="text" name="name" maxLength="70" placeholder="Masalan, Onajonimning mastavasi" required />
        </label>
        <label className="form-field">
          <span>Kategoriya <b>*</b></span>
          <select name="category" defaultValue="" required>
            <option value="" disabled>Kategoriyani tanlang</option>
            {categories.slice(1).map((category) => <option value={category} key={category}>{category}</option>)}
          </select>
        </label>
        <label className="form-field form-field-wide">
          <span>Taom rasmi <b>*</b></span>
          <input type="url" name="image-url" placeholder="Rasm havolasi (https://...)" />
          <span className="form-hint">Yoki qurilmangizdan rasm yuklang — rasm avtomatik kichraytiriladi.</span>
          <span className="file-picker"><ImagePlus size={16} /><span>Rasm tanlash</span><input type="file" name="recipe-image" accept="image/*" /></span>
        </label>
        <label className="form-field">
          <span>Masalliqlar <b>*</b></span>
          <textarea
            name="ingredients"
            rows="5"
            placeholder={`Har bir masalliqni yangi qatordan yozing
2 dona tuxum
1 piyola un`}
            required
          />
        </label>
        <label className="form-field">
          <span>Tayyorlash usuli <b>*</b></span>
          <textarea
            name="steps"
            rows="5"
            placeholder={`Har bir bosqichni yangi qatordan yozing
Masalliqlarni aralashtiring...`}
            required
          />
        </label>
        <label className="form-field form-field-time">
          <span>Tayyorlash vaqti</span>
          <input type="text" name="time" maxLength="30" placeholder="Masalan, 40 daqiqa" />
        </label>
        <div className="form-submit-area">
          {errorMessage && <p className="form-feedback form-error" role="alert">{errorMessage}</p>}
          {successMessage && <p className="form-feedback form-success" role="status">{successMessage}</p>}
          <button className="primary-button form-submit" type="submit" disabled={isSaving}>
            <Plus size={17} /> {isSaving ? 'Saqlanmoqda…' : 'Retseptni kitobga qo‘shish'}
          </button>
        </div>
      </form>
    </section>
  )
}

const affectionMessages = [
  'Onajon, sizning mehringiz har qanday bayramdan ham chiroyliroq. Borligingizga shukr!',
  'Siz tayyorlagan taomlarning siri retseptda emas — undagi mehringizda.',
  'Onajon, tabassumingiz uyimizning eng yorqin chirog‘i. Sizni juda yaxshi ko‘raman!',
  'Har bir duoyingiz va mehringiz uchun rahmat. Siz bizning eng katta baxtimizsiz.',
  'Siz bor joyda uyimiz hamisha iliq, dasturxonimiz hamisha fayzli.',
  'Onajon, bugun ham o‘zingizni asrang — siz biz uchun juda qadrlisiz.',
  'Bolaligimdagi eng shirin xotiralarim sizning mehrli qo‘llaringiz bilan bog‘liq.',
  'Sizning mehringiz qalbimga yo‘l ko‘rsatadigan eng go‘zal chiroqdir.',
  'Yangi yilning har kuni sizga quvonch, sihat-salomatlik va ko‘p tabassum olib kelsin.',
  'Onajon, sizning borligingiz har bir kunimni bayramga aylantiradi.',
]

function DailyAffectionMessage() {
  const [messageIndex, setMessageIndex] = useState(() => Math.floor(Math.random() * affectionMessages.length))

  const showAnotherMessage = () => {
    const offset = 1 + Math.floor(Math.random() * (affectionMessages.length - 1))
    setMessageIndex((current) => (current + offset) % affectionMessages.length)
  }

  return (
    <section className="today-message-section reveal-on-scroll" id="today-message">
      <div className="today-message-card">
        <span className="today-message-icon"><MessageCircleHeart size={24} /></span>
        <span className="section-overline">HAR KUNGI MEHR</span>
        <h2>Bugungi mehrli <em>xabar</em></h2>
        <p className="affection-message" aria-live="polite" aria-atomic="true">{affectionMessages[messageIndex]}</p>
        <button type="button" className="message-refresh" onClick={showAnotherMessage}>
          <Heart size={15} /> Yana bir mehrli xabar
        </button>
      </div>
    </section>
  )
}

function ShoppingListSection({ items, onToggle, onClear, errorMessage }) {
  const remainingCount = items.filter((item) => !item.done).length

  return (
    <section className="shopping-section reveal-on-scroll" id="shopping-list">
      <div className="shopping-heading">
        <span className="section-overline"><span /> BAYRAMGA TAYYORGARLIK <span /></span>
        <h2>Xaridlar <em>ro‘yxati</em></h2>
        <p>Retsept uchun kerakli masalliqlarni shu yerda jamlang.</p>
      </div>
      <div className="shopping-list-card">
        <div className="shopping-list-top">
          <span><ShoppingCart size={18} /> {remainingCount} ta mahsulot qoldi</span>
          <button type="button" className="shopping-clear" onClick={onClear} disabled={items.length === 0}>
            <Trash2 size={15} /> Barchasini tozalash
          </button>
        </div>
        {errorMessage && <p className="shopping-error" role="alert">{errorMessage}</p>}
        {items.length > 0 ? (
          <ul className="shopping-items">
            {items.map((item) => (
              <li key={item.id}>
                <label className={`shopping-item ${item.done ? 'is-done' : ''}`}>
                  <input type="checkbox" checked={item.done} onChange={() => onToggle(item.id)} />
                  <span className="shopping-checkbox"><Check size={12} /></span>
                  <span className="shopping-item-copy">
                    <strong>{item.ingredient}</strong>
                    <small>{item.recipeName}</small>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        ) : (
          <div className="shopping-empty">
            <ShoppingCart size={25} />
            <p>Ro‘yxat hozircha bo‘sh.</p>
            <span>Retsept tafsilotlaridan masalliqlarni shu yerga qo‘shing.</span>
          </div>
        )}
      </div>
    </section>
  )
}

function ChristmasSurprise({ onEnter }) {
  const [opened, setOpened] = useState(false)
  const giftButtonRef = useRef(null)
  const enterButtonRef = useRef(null)
  const particles = Array.from({ length: 28 }, (_, index) => ({
    id: index,
    glyph: index % 3 === 0 ? '♥' : index % 3 === 1 ? '✦' : '▪',
    className: index % 3 === 0 ? 'heart-particle' : index % 3 === 1 ? 'star-particle' : 'confetti-particle',
    x: `${((index * 47) % 320) - 160}px`,
    y: `${-65 - ((index * 31) % 210)}px`,
    delay: `${(index % 7) * 35}ms`,
    rotation: `${(index * 61) % 360}deg`,
  }))

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    giftButtonRef.current?.focus()
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    if (opened) enterButtonRef.current?.focus()
  }, [opened])

  return (
    <div
      className="surprise-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="surprise-title"
      onClick={(event) => opened && event.target === event.currentTarget && onEnter()}
    >
      <div className="surprise-window" aria-hidden="true"><span /><span /><span /><span /></div>
      <div className="surprise-garland" aria-hidden="true">
        {Array.from({ length: 13 }, (_, index) => (
          <i
            key={index}
            style={{
              left: `${index * 8.3}%`,
              bottom: `${Math.abs(index - 6) * 4 + 3}px`,
            }}
          />
        ))}
      </div>
      <div className="surprise-starfield" aria-hidden="true">
        {Array.from({ length: 18 }, (_, index) => (
          <span
            key={index}
            style={{
              '--star-left': `${(index * 37) % 97}%`,
              '--star-top': `${(index * 23) % 62}%`,
              '--star-delay': `${(index % 7) * -0.5}s`,
              '--star-size': `${8 + (index % 3) * 4}px`,
            }}
          >
            ✦
          </span>
        ))}
      </div>
      <div className="surprise-content">
        <p className="surprise-kicker"><Sparkles size={14} /> YURAGIMDAN, SIZGA <Sparkles size={14} /></p>
        <div className={`gift-stage ${opened ? 'gift-is-open' : ''}`}>
          <div className="gift-burst" aria-hidden="true">
            {particles.map((particle) => (
              <span
                key={particle.id}
                className={`gift-particle ${particle.className}`}
                style={{
                  '--particle-x': particle.x,
                  '--particle-y': particle.y,
                  '--particle-delay': particle.delay,
                  '--particle-rotation': particle.rotation,
                }}
              >
                {particle.glyph}
              </span>
            ))}
          </div>
          <button
            type="button"
            className="gift-box"
            ref={giftButtonRef}
            aria-label={opened ? 'Sovg‘a ochildi' : 'Sovg‘a qutisini ochish'}
            onClick={() => setOpened(true)}
            disabled={opened}
          >
            <span className="gift-box-lid"><span className="gift-bow" /></span>
            <span className="gift-box-body"><span className="gift-ribbon" /></span>
            <span className="gift-box-shadow" />
          </button>
        </div>
        <div className={`surprise-message ${opened ? 'is-visible' : ''}`} aria-live="polite">
          <h1 id="surprise-title">Bu sovg‘a siz uchun,<br /><em>Onajonim!</em></h1>
          <p>Mehr va eng shirin xotiralar bilan tayyorlandi</p>
          <button ref={enterButtonRef} type="button" className="surprise-enter" onClick={onEnter} tabIndex={opened ? 0 : -1}>
            Asosiy saytga o‘tish <ArrowRight size={17} />
          </button>
        </div>
        {!opened && <p className="surprise-hint">Sovg‘ani ochish uchun ustiga bosing</p>}
      </div>
      <div className="surprise-footer" aria-hidden="true"><TreePine size={16} /> BAYRAM • OILA • MEHR <Heart size={13} fill="currentColor" /></div>
    </div>
  )
}

function SignatureCollection({ recipes, onToggle, onOpen }) {
  return (
    <section className="signature-section reveal-on-scroll" id="signature-recipes">
      <div className="signature-heading reveal-on-scroll">
        <span className="section-overline"><span /> ONAJONIMNING MAXSUS TO‘PLAMI <span /></span>
        <h2>Onajonim tayyorlagan<br /><em>eng mazali taomlar</em></h2>
        <p>Oilamizning eng aziz ta’mlari — Onajonimning mehridan yodgorlik.</p>
      </div>
      {recipes.length > 0 ? (
        <div className="signature-grid">
          {recipes.map((recipe, index) => (
            <article className="signature-card" key={recipe.id} style={{ '--card-index': index }}>
              <button className="signature-image-button" type="button" onClick={() => onOpen(recipe)} aria-label={`${recipe.name} retseptini ko‘rish`}>
                <FoodImage className="signature-image" image={recipe.image} alt={recipe.name} />
                <span className="signature-ribbon"><Heart size={12} fill="currentColor" /> OILAMIZDAN</span>
              </button>
              <button
                type="button"
                className="signature-remove"
                onClick={() => onToggle(recipe.id)}
                aria-label={`${recipe.name} taomini maxsus to‘plamdan olib tashlash`}
              >
                <Star size={17} fill="currentColor" />
              </button>
              <div className="signature-card-copy">
                <span>{recipe.category} <i>·</i> {recipe.time}</span>
                <h3>{recipe.name}</h3>
                <p>{recipe.description}</p>
                <button type="button" onClick={() => onOpen(recipe)}>Oilaviy retseptni ko‘rish <ArrowRight size={14} /></button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="signature-empty">
          <span><Star size={23} /></span>
          <p>Hozircha maxsus to‘plam bo‘sh. Retseptlardagi yulduzchani bosib, Onajonimning sevimli taomlarini qo‘shing.</p>
          <a href="#recipes">Retseptlarni ko‘rish <ArrowRight size={14} /></a>
        </div>
      )}
      <p className="signature-note"><Sparkles size={14} /> Yulduzchani bosib, kolleksiyani o‘zingizga moslab boring</p>
    </section>
  )
}

function RecipeModal({ recipe, onClose, isFavorite, onToggleFavorite, shoppingItems, onAddIngredients }) {
  const [checked, setChecked] = useState([])
  const [shoppingMessage, setShoppingMessage] = useState('')
  const [recipeDetails, setRecipeDetails] = useState(recipe)
  const [detailsLoading, setDetailsLoading] = useState(recipe.source === 'themealdb' && !recipe.detailsLoaded)
  const [detailsError, setDetailsError] = useState('')
  const [servings, setServings] = useState(() => getSavedServings(recipe))
  const [servingError, setServingError] = useState('')
  const [cookingMode, setCookingMode] = useState(false)

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [onClose])

  useEffect(() => {
    if (recipe.source !== 'themealdb' || recipe.detailsLoaded) return undefined

    const controller = new AbortController()
    fetchMealDetails(recipe.apiId, controller.signal)
      .then(setRecipeDetails)
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setDetailsError('Retsept tafsilotlarini yuklab bo‘lmadi. Iltimos, qayta urinib ko‘ring.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setDetailsLoading(false)
      })

    return () => controller.abort()
  }, [recipe])

  const currentRecipe = recipeDetails
  const baseServings = Number(currentRecipe.servings) || 4
  const scaledIngredients = scaleIngredients(currentRecipe.ingredients, baseServings, servings)

  const changeServings = (nextServings) => {
    const stored = readStoredJson('onajon-recipe-servings', {})
    const savedServings = stored.value && typeof stored.value === 'object' ? stored.value : {}
    const error = writeStoredJson('onajon-recipe-servings', { ...savedServings, [recipe.id]: nextServings })
    setServings(nextServings)
    setServingError(error)
  }

  const toggleIngredient = (ingredient) => {
    setChecked((current) =>
      current.includes(ingredient)
        ? current.filter((item) => item !== ingredient)
        : [...current, ingredient],
    )
  }

  const addIngredients = (ingredients) => {
    const addedCount = onAddIngredients(currentRecipe, ingredients)
    setShoppingMessage(
      addedCount
        ? `${addedCount} ta masalliq ro‘yxatga qo‘shildi.`
        : 'Bu masalliqlar ro‘yxatda bor yoki saqlashda xatolik yuz berdi.',
    )
  }

  const shoppingNames = new Set(shoppingItems.map((item) => item.ingredient.toLowerCase()))

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <article className="recipe-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <button className="icon-button modal-close" type="button" aria-label="Yopish" onClick={onClose}>
          <X size={21} />
        </button>
        <div className="modal-photo">
          <FoodImage image={currentRecipe.image} alt={currentRecipe.name} />
          <span className="modal-category">{currentRecipe.category}</span>
        </div>
        <div className="modal-content">
          <div className="modal-heading">
            <div>
              <span className="eyebrow">{currentRecipe.source === 'themealdb' ? 'TheMealDB retsepti' : 'Onajonimning retseptidan'}</span>
              <h2 id="modal-title">{currentRecipe.name}</h2>
            </div>
            <div className="modal-actions">
              <button
                className="cooking-mode-button"
                type="button"
                onClick={() => setCookingMode(true)}
                disabled={detailsLoading}
              >
                <ChefHat size={15} /> Pishirish rejimi
              </button>
              <button
                className={`icon-button modal-heart ${isFavorite ? 'is-favorite' : ''}`}
                type="button"
                onClick={() => onToggleFavorite(recipe.id)}
                aria-label={isFavorite ? 'Sevimlilardan olib tashlash' : 'Sevimlilarga qo‘shish'}
              >
                <Heart size={20} fill={isFavorite ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>
          <div className="recipe-facts">
            <span><Clock3 size={16} /> {currentRecipe.time}</span>
            <span><UsersRound size={16} /> {currentRecipe.servings ? `${currentRecipe.servings} kishilik` : 'Porsiya soni manbada berilmagan'}</span>
          </div>
          <RecipeServingScaler
            servings={servings}
            onChange={changeServings}
            assumed={!currentRecipe.servings}
            error={servingError}
          />
          <RecipeExportActions recipe={currentRecipe} ingredients={scaledIngredients} servings={servings} disabled={detailsLoading} />
          <p className="modal-description">{currentRecipe.description}</p>
          {currentRecipe.originalName && currentRecipe.originalName !== currentRecipe.name && (
            <p className="api-original-name">Asl nomi: {currentRecipe.originalName}</p>
          )}
          {currentRecipe.source === 'themealdb' && (
            <p className="api-translation-note">Nomi, kategoriyasi va ayrim masalliqlar o‘zbekchalashtirilgan. Tayyorlash ko‘rsatmalari manbada ingliz tilida berilgan.</p>
          )}
          {detailsError && <p className="api-detail-error" role="alert">{detailsError}</p>}
          <div className="modal-columns">
            <section>
              <div className="ingredients-heading">
                <h3><span className="section-icon"><ChefHat size={17} /></span> Masalliqlar</h3>
                <button type="button" className="add-all-ingredients" onClick={() => addIngredients(scaledIngredients)} disabled={detailsLoading || !scaledIngredients.length}>
                  <ShoppingCart size={14} /> Ro‘yxatga
                </button>
              </div>
              {detailsLoading ? <p className="api-detail-loading">Masalliqlar yuklanmoqda…</p> : (
                <ul className="ingredient-list">
                {scaledIngredients.map((ingredient) => (
                  <li key={ingredient}>
                    <div className="ingredient-row">
                      <label className={checked.includes(ingredient) ? 'ingredient-checked' : ''}>
                        <input
                          type="checkbox"
                          checked={checked.includes(ingredient)}
                          onChange={() => toggleIngredient(ingredient)}
                        />
                        <span className="custom-checkbox"><Check size={12} /></span>
                        {ingredient}
                      </label>
                      <button
                        type="button"
                        className="ingredient-add"
                        onClick={() => addIngredients([ingredient])}
                        disabled={shoppingNames.has(ingredient.toLowerCase())}
                        aria-label={shoppingNames.has(ingredient.toLowerCase()) ? `${ingredient} xaridlar ro‘yxatida` : `${ingredient} xaridlar ro‘yxatiga qo‘shish`}
                        title={shoppingNames.has(ingredient.toLowerCase()) ? 'Ro‘yxatda bor' : 'Xaridlar ro‘yxatiga qo‘shish'}
                      >
                        {shoppingNames.has(ingredient.toLowerCase()) ? <Check size={14} /> : <Plus size={14} />}
                      </button>
                    </div>
                  </li>
                ))}
                </ul>
              )}
              {shoppingMessage && <p className="shopping-modal-feedback" role="status">{shoppingMessage}</p>}
            </section>
            <section>
              <h3><span className="section-icon"><BookOpen size={17} /></span> Tayyorlanishi</h3>
              {detailsLoading ? <p className="api-detail-loading">Tayyorlash usuli yuklanmoqda…</p> : (
                <ol className="steps-list">
                {currentRecipe.steps.map((step, index) => (
                  <li key={step}><span>{String(index + 1).padStart(2, '0')}</span>{step}</li>
                ))}
                </ol>
              )}
              {currentRecipe.steps.length > 0 && (
                <div className="tip-card"><Sparkles size={16} /><p><strong>{currentRecipe.source === 'themealdb' ? 'Manba haqida' : 'Onajonimning maslahati'}</strong>{currentRecipe.tip}</p></div>
              )}
            </section>
          </div>
          {!cookingMode && <KitchenTimer key={currentRecipe.id} recipeId={currentRecipe.id} />}
          <RecipeReviews key={currentRecipe.id} recipeId={currentRecipe.id} />
        </div>
        {cookingMode && (
          <CookingMode
            key={currentRecipe.id}
            recipe={currentRecipe}
            ingredients={scaledIngredients}
            onClose={() => setCookingMode(false)}
          >
            <KitchenTimer key={currentRecipe.id} recipeId={currentRecipe.id} />
          </CookingMode>
        )}
      </article>
    </div>
  )
}

function App() {
  const [personalRecipes, setPersonalRecipes] = useState(loadPersonalRecipes)
  const [shoppingItems, setShoppingItems] = useState(loadShoppingItems)
  const [shoppingError, setShoppingError] = useState('')
  const [theme, setTheme] = useState(loadTheme)
  const [themeError, setThemeError] = useState('')
  const [toast, setToast] = useState(null)
  const [apiRecipes, setApiRecipes] = useState([])
  const [apiCategories, setApiCategories] = useState([])
  const [apiLoading, setApiLoading] = useState(true)
  const [apiError, setApiError] = useState('')
  const [categoryError, setCategoryError] = useState('')
  const [recipeSearch, setRecipeSearch] = useState('')
  const [selectedApiCategory, setSelectedApiCategory] = useState('')
  const allRecipes = [...apiRecipes, ...recipes, ...personalRecipes]
  const [activeCategory, setActiveCategory] = useState('Barchasi')
  const [showFavorites, setShowFavorites] = useState(false)
  const [showSurprise, setShowSurprise] = useState(true)
  const [todayKey, setTodayKey] = useState(() => getLocalDateKey(new Date()))
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('onajon-favorites') || '[]')
        return Array.isArray(saved)
          ? saved.filter((id) => allRecipes.some((recipe) => recipe.id === id) || isMealDbRecipeId(id))
          : []
    } catch {
      return []
    }
  })
  const [signatureRecipes, setSignatureRecipes] = useState(() => {
    const defaultIds = ['olivye', 'tovuq', 'medovik']
    try {
      const saved = JSON.parse(localStorage.getItem('onajon-signature-recipes') || 'null')
      return Array.isArray(saved)
        ? saved.filter((id) => allRecipes.some((recipe) => recipe.id === id) || isMealDbRecipeId(id))
        : defaultIds
    } catch {
      return defaultIds
    }
  })
  const [selectedRecipe, setSelectedRecipe] = useState(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    const controller = new AbortController()
    fetchMealCategories(controller.signal)
      .then((loadedCategories) => {
        if (!controller.signal.aborted) setApiCategories(loadedCategories)
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setCategoryError('API kategoriyalarini yuklab bo‘lmadi.')
        }
      })

    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const searchTerm = recipeSearch.trim()
    const timeoutId = window.setTimeout(async () => {
      setApiLoading(true)
      setApiError('')
      try {
        const loadedRecipes = await fetchMeals({
          search: searchTerm,
          category: selectedApiCategory,
          signal: controller.signal,
        })
        if (!controller.signal.aborted) {
          setApiRecipes(loadedRecipes.slice(0, searchTerm ? 24 : selectedApiCategory ? 30 : 12))
        }
      } catch (error) {
        if (error.name !== 'AbortError') {
          setApiRecipes([])
          setApiError('TheMealDB xizmatiga ulanishda muammo bo‘ldi. Namunaviy retseptlar ko‘rsatilmoqda.')
        }
      } finally {
        if (!controller.signal.aborted) setApiLoading(false)
      }
    }, searchTerm ? 300 : 0)

    return () => {
      window.clearTimeout(timeoutId)
      controller.abort()
    }
  }, [recipeSearch, selectedApiCategory])

  useEffect(() => {
    if (!toast) return undefined
    const timerId = window.setTimeout(() => setToast(null), 2800)
    return () => window.clearTimeout(timerId)
  }, [toast])

  useEffect(() => {
    const dateTimer = window.setInterval(() => {
      const currentDate = getLocalDateKey(new Date())
      setTodayKey((previousDate) => previousDate === currentDate ? previousDate : currentDate)
    }, 60_000)
    return () => window.clearInterval(dateTimer)
  }, [])

  useEffect(() => {
    const elements = document.querySelectorAll('.reveal-on-scroll:not(.is-revealed)')
    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('is-revealed'))
      return undefined
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' })
    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [activeCategory, favorites.length, personalRecipes.length, showFavorites, showSurprise, signatureRecipes.length])

  const notify = (message) => {
    setToast({ id: `${Date.now()}-${Math.random()}`, message })
  }

  const toggleFavorite = (id) => {
    const adding = !favorites.includes(id)
    const nextFavorites = adding ? [...favorites, id] : favorites.filter((favorite) => favorite !== id)
    try {
      localStorage.setItem('onajon-favorites', JSON.stringify(nextFavorites))
      setFavorites(nextFavorites)
    } catch {
      notify('Sevimlilarni saqlab bo‘lmadi. Qurilmangiz xotirasini tekshiring.')
      return
    }
    notify(adding ? 'Retsept sevimlilarga qo‘shildi.' : 'Retsept sevimlilardan olib tashlandi.')
  }

  const toggleSignatureRecipe = (id) => {
    const adding = !signatureRecipes.includes(id)
    const nextRecipes = adding ? [...signatureRecipes, id] : signatureRecipes.filter((recipeId) => recipeId !== id)
    try {
      localStorage.setItem('onajon-signature-recipes', JSON.stringify(nextRecipes))
      setSignatureRecipes(nextRecipes)
    } catch {
      notify('Maxsus to‘plamni saqlab bo‘lmadi. Qurilmangiz xotirasini tekshiring.')
      return
    }
    if (adding) notify('Retsept Onajonimning maxsus to‘plamiga qo‘shildi.')
  }

  const savePersonalRecipe = (recipe) => {
    const nextRecipes = [...personalRecipes, recipe]
    localStorage.setItem('onajon-personal-recipes', JSON.stringify(nextRecipes))
    setPersonalRecipes(nextRecipes)
    notify('Yangi retsept kitobingizga saqlandi.')
  }

  const saveShoppingItems = (nextItems) => {
    try {
      localStorage.setItem('onajon-shopping-list', JSON.stringify(nextItems))
      setShoppingItems(nextItems)
      setShoppingError('')
      return true
    } catch {
      setShoppingError('Xaridlar ro‘yxatini saqlab bo‘lmadi. Qurilmangiz xotirasini tekshiring.')
      return false
    }
  }

  const addShoppingIngredients = (recipe, ingredients) => {
    const existingIngredients = new Set(shoppingItems.map((item) => item.ingredient.toLowerCase()))
    const newItems = []
    ingredients.forEach((value, index) => {
      const ingredient = value.trim()
      const normalizedIngredient = ingredient.toLowerCase()
      if (!ingredient || existingIngredients.has(normalizedIngredient)) return
      existingIngredients.add(normalizedIngredient)
      newItems.push({
        id: `${recipe.id}-${Date.now()}-${index}`,
        ingredient,
        recipeName: recipe.name,
        done: false,
      })
    })

    if (!newItems.length) return 0
    return saveShoppingItems([...shoppingItems, ...newItems]) ? newItems.length : 0
  }

  const toggleShoppingItem = (id) => {
    saveShoppingItems(shoppingItems.map((item) => item.id === id ? { ...item, done: !item.done } : item))
  }

  const clearShoppingList = () => {
    if (shoppingItems.length) saveShoppingItems([])
  }

  const toggleTheme = () => {
    const nextTheme = theme === 'night' ? 'light' : 'night'
    setTheme(nextTheme)
    setThemeError('')
    try {
      localStorage.setItem('onajon-theme', nextTheme)
    } catch {
      setThemeError('Tanlangan ko‘rinishni saqlab bo‘lmadi.')
    }
  }

  const openFavorites = () => {
    setShowFavorites(true)
    setActiveCategory('Barchasi')
    setSelectedApiCategory('')
    setRecipeSearch('')
    setMobileMenuOpen(false)
    document.getElementById('recipes')?.scrollIntoView({ behavior: 'smooth' })
  }

  const navigateTo = (section) => {
    setMobileMenuOpen(false)
    if (section !== 'recipes') setShowFavorites(false)
    document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' })
  }

  const visibleRecipes = allRecipes.filter((recipe) => {
    const matchesCategory = activeCategory === 'Barchasi' || recipe.category === activeCategory
    const matchesApiCategory = !selectedApiCategory ||
      recipe.apiCategory === selectedApiCategory ||
      (Boolean(apiError) && !recipe.apiCategory)
    const matchesFavorites = !showFavorites || favorites.includes(recipe.id)
    const normalizedSearch = recipeSearch.trim().toLocaleLowerCase()
    const matchesSearch = !normalizedSearch || [recipe.name, recipe.originalName, recipe.category, recipe.description]
      .some((value) => value?.toLocaleLowerCase().includes(normalizedSearch))
    return matchesCategory && matchesApiCategory && matchesFavorites && matchesSearch
  })
  const dailyRecipe = getRecipeOfTheDay(allRecipes, todayKey)

  return (
    <div className="site-shell" data-theme={theme}>
      <AnimatedChristmasBackdrop />
      <Snowfall />
      <div className="edge-decor edge-left" aria-hidden="true">
        <TreePine /><span className="edge-star">✦</span><Bell /><span className="edge-bauble" />
      </div>
      <div className="edge-decor edge-right" aria-hidden="true">
        <span className="edge-star">✦</span><TreePine /><span className="edge-bauble" /><Bell />
      </div>

      <header className="site-header" inert={showSurprise}>
        <a className="brand" href="#home" onClick={() => navigateTo('home')} aria-label="Bosh sahifa">
          <span className="brand-mark"><TreePine size={22} /></span>
          <span><strong>Onajonim</strong><small>retseptlar kitobi</small></span>
        </a>
        <button
          className="mobile-menu-toggle"
          type="button"
          aria-label={mobileMenuOpen ? 'Menyuni yopish' : 'Menyuni ochish'}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          {mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
        <nav className={`main-nav ${mobileMenuOpen ? 'is-open' : ''}`} aria-label="Asosiy navigatsiya">
          <button type="button" className="nav-link" onClick={() => navigateTo('home')}>Bosh sahifa</button>
          <button type="button" className="nav-link" onClick={() => navigateTo('signature-recipes')}>Onajonim taomlari</button>
          <button type="button" className="nav-link" onClick={() => navigateTo('recipe-of-day')}>Bugungi retsept</button>
          <button type="button" className="nav-link" onClick={() => navigateTo('weekly-planner')}>Haftalik reja</button>
          <button type="button" className="nav-link" onClick={() => { setShowFavorites(false); navigateTo('recipes') }}>Retseptlar</button>
          <button type="button" className={`nav-link favorites-nav ${showFavorites ? 'active' : ''}`} onClick={openFavorites}>
            Sevimlilar <span className="favorite-count">{favorites.length}</span>
          </button>
          <button type="button" className="nav-link" onClick={() => navigateTo('personal-recipes')}>Retsept qo‘shish</button>
          <button type="button" className="nav-link" onClick={() => navigateTo('family-recipes')}>Oilaviy retseptlar</button>
          <button type="button" className="nav-link" onClick={() => navigateTo('pantry-search')}>Uyda bor</button>
          <button type="button" className="nav-link" onClick={() => navigateTo('shopping-list')}>Xaridlar</button>
        </nav>
        <button
          className="theme-toggle"
          type="button"
          onClick={toggleTheme}
          aria-label={`Christmas ${theme === 'night' ? 'Light' : 'Night'} ko‘rinishiga o‘tish`}
          title={themeError || `Christmas ${theme === 'night' ? 'Light' : 'Night'}`}
        >
          {theme === 'night' ? <Sun size={17} /> : <Moon size={17} />}
          <span>Christmas {theme === 'night' ? 'Light' : 'Night'}</span>
        </button>
        {themeError && <span className="theme-error" role="status">{themeError}</span>}
        <button className="header-gift" type="button" onClick={() => navigateTo('letter')}>
          <Gift size={16} /><span>Mehr bilan tayyorlangan</span>
        </button>
      </header>

      <main inert={showSurprise}>
        <section className="hero-section" id="home">
          <div className="hero-backdrop" />
          <div className="hero-vignette" />
          <div className="hero-content">
            <div className="hero-kicker"><span /> OILAMIZNING BAYRAM AN’ANASI <span /></div>
            <h1>Onajonimning<br /><em>sehrli retseptlar</em><br />kitobi</h1>
            <p className="hero-tagline">Har bir taomda mehr, har bir retseptda<br className="desktop-break" /> sizning mehringiz bor <span>♥</span></p>
            <div className="hero-greeting"><Sparkles size={15} /> Yangi yilingiz muborak, aziz Onajon! <Sparkles size={15} /></div>
            <button className="primary-button" type="button" onClick={() => navigateTo('recipes')}>
              Retseptlarni ko‘rish <span className="button-tree">♧</span><ArrowRight size={17} />
            </button>
          </div>
          <div className="hero-stamp"><span>MADE WITH</span><Heart size={16} fill="currentColor" /><span>LOVE</span></div>
          <div className="hero-scroll"><span>BAYRAM MO‘JIZASIGA TUSHING</span><ArrowDown size={14} /></div>
          <div className="hero-corner hero-corner-left"><Star size={16} /><span>✦</span></div>
          <div className="hero-corner hero-corner-right"><span>✦</span><Bell size={18} /></div>
        </section>

        <section className="welcome-strip" aria-label="Bayram tilagi">
          <span className="strip-line" />
          <TreePine size={18} />
          <p>Bu kitobdagi har bir sahifada <em>Onajonimning mehri</em> bor</p>
          <Sparkles size={16} />
          <span className="strip-line" />
        </section>

        <RecipeOfTheDay recipe={dailyRecipe} onOpen={setSelectedRecipe} />
        <WeeklyMealPlanner recipes={allRecipes} onOpen={setSelectedRecipe} />

        <SignatureCollection
          recipes={signatureRecipes.map((id) => allRecipes.find((recipe) => recipe.id === id)).filter(Boolean)}
          onToggle={toggleSignatureRecipe}
          onOpen={setSelectedRecipe}
        />
        <FamilyRecipeCollection recipes={allRecipes} onOpen={setSelectedRecipe} />

        <section className="recipes-section section-wrap reveal-on-scroll" id="recipes">
          <div className="section-heading">
            <div className="section-overline"><span /> OILAMIZ DASTURXONIDAN <span /></div>
            <h2>{showFavorites ? 'Sevimli retseptlarimiz' : 'Bayram dasturxoniga' }<br /><em>mehr qo‘shamiz</em></h2>
            <p>Onajonimning qo‘li tekkan, ko‘ngildan-ko‘ngilga o‘tadigan ta’mlar.</p>
          </div>

          <div className="recipe-api-tools">
            <label className="api-category-select">
              <span>Kategoriya</span>
              <select
                value={selectedApiCategory}
                onChange={(event) => {
                  setSelectedApiCategory(event.target.value)
                  setActiveCategory('Barchasi')
                  setShowFavorites(false)
                }}
                disabled={!apiCategories.length}
                aria-label="TheMealDB retsept kategoriyasini tanlang"
              >
                <option value="">API kategoriyalari</option>
                {apiCategories.map((category) => (
                  <option value={category.name} key={category.name}>{category.label}</option>
                ))}
              </select>
            </label>
            <label className="recipe-search">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                value={recipeSearch}
                onChange={(event) => setRecipeSearch(event.target.value)}
                placeholder="Retsept nomini qidiring…"
                aria-label="Retsept qidirish"
              />
              {recipeSearch && (
                <button type="button" onClick={() => setRecipeSearch('')} aria-label="Qidiruvni tozalash">
                  <X size={15} />
                </button>
              )}
            </label>
          </div>

          <div className="recipe-toolbar">
            <div className="category-list" role="group" aria-label="Retsept kategoriyalari">
              {categories.map((category) => (
                <button
                  type="button"
                  key={category}
                  className={`category-chip ${activeCategory === category ? 'selected' : ''}`}
                  onClick={() => {
                    setActiveCategory(category)
                    setSelectedApiCategory('')
                    setShowFavorites(false)
                  }}
                >
                  {category}
                </button>
              ))}
            </div>
            <span className="recipe-count">{visibleRecipes.length} ta retsept</span>
          </div>

          {apiLoading && (
            <p className="api-state api-loading" role="status">
              <span className="loading-spinner" aria-hidden="true" /> Retseptlar TheMealDB’dan yuklanmoqda…
            </p>
          )}
          {apiError && <p className="api-state api-error" role="status">{apiError}</p>}
          {categoryError && !apiError && <p className="api-state api-error" role="status">{categoryError}</p>}

          {visibleRecipes.length > 0 ? (
            <div className="recipe-grid">
              {visibleRecipes.map((recipe, index) => {
                const isFavorite = favorites.includes(recipe.id)
                return (
                  <article className="recipe-card" key={recipe.id} style={{ '--card-index': index }}>
                    <button className="card-image-button" type="button" onClick={() => setSelectedRecipe(recipe)} aria-label={`${recipe.name} retseptini ko‘rish`}>
                      <FoodImage className="card-image" image={recipe.image} alt={recipe.name} />
                      <span className="card-category">{recipe.category}</span>
                    </button>
                    <button
                      type="button"
                      className={`favorite-button ${isFavorite ? 'is-favorite' : ''}`}
                      onClick={() => toggleFavorite(recipe.id)}
                      aria-label={isFavorite ? 'Sevimlilardan olib tashlash' : 'Sevimlilarga qo‘shish'}
                      aria-pressed={isFavorite}
                    >
                      <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      className={`collection-button ${signatureRecipes.includes(recipe.id) ? 'in-collection' : ''}`}
                      onClick={() => toggleSignatureRecipe(recipe.id)}
                      aria-label={signatureRecipes.includes(recipe.id) ? 'Maxsus to‘plamdan olib tashlash' : 'Onajonimning maxsus to‘plamiga qo‘shish'}
                      aria-pressed={signatureRecipes.includes(recipe.id)}
                      title={signatureRecipes.includes(recipe.id) ? 'Maxsus to‘plamdan olib tashlash' : 'Maxsus to‘plamga qo‘shish'}
                    >
                      <Star size={16} fill={signatureRecipes.includes(recipe.id) ? 'currentColor' : 'none'} />
                    </button>
                    <div className="card-body">
                      <div className="card-time"><Clock3 size={14} /> {recipe.time}</div>
                      <h3>{recipe.name}</h3>
                      <p>{recipe.description}</p>
                      <button className="details-link" type="button" onClick={() => setSelectedRecipe(recipe)}>
                        Retseptni ko‘rish <ArrowRight size={15} />
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="empty-favorites">
              <span>{showFavorites ? <Heart size={26} /> : <Search size={25} />}</span>
              <h3>{showFavorites ? 'Hali sevimli retseptlar yo‘q' : 'Retsept topilmadi'}</h3>
              <p>{showFavorites ? 'Yurakchani bosib, yoqtirgan taomlaringizni shu yerga yig‘ing.' : 'Boshqa so‘z bilan qidiring yoki tanlangan filtrlarni tozalang.'}</p>
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setShowFavorites(false)
                  setActiveCategory('Barchasi')
                  setSelectedApiCategory('')
                  setRecipeSearch('')
                }}
              >
                {showFavorites ? 'Barcha retseptlarni ko‘rish' : 'Filtrlarni tozalash'} <ArrowRight size={15} />
              </button>
            </div>
          )}
        </section>

        <PantrySearch recipes={allRecipes} onOpen={setSelectedRecipe} />
        <ShoppingListSection
          items={shoppingItems}
          onToggle={toggleShoppingItem}
          onClear={clearShoppingList}
          errorMessage={shoppingError}
        />
        <PersonalRecipeForm onSave={savePersonalRecipe} />

        <section className="letter-section reveal-on-scroll" id="letter">
          <div className="letter-ornament letter-ornament-left"><TreePine size={42} /><span>✦</span></div>
          <div className="letter-card">
            <div className="letter-topline"><span /><Heart size={15} fill="currentColor" /><span /></div>
            <div className="letter-icon"><BookOpen size={21} /></div>
            <span className="section-overline">YURAGIMDAN, SIZGA</span>
            <h2>Onajonimga <em>maktub</em></h2>
            <div className="letter-copy">
              <p className="letter-salutation">Aziz va mehribon Onajonim!</p>
              <p>Sizga ushbu kichkina retseptlar kitobini Yangi yil sovg‘asi sifatida tayyorladim. Siz tayyorlagan har bir taomda mehringiz, har bir luqmangizda bizga bo‘lgan cheksiz g‘amxo‘rligingiz bor.</p>
              <p>Bolaligimdan uyimizni to‘ldirgan o‘sha tanish hidlar, dasturxon atrofidagi iliq suhbatlar — bularning barchasi men uchun eng aziz xotiralardir. Endi bu retseptlar sizning mehringizni kelajak avlodlarga ham yetkazsin.</p>
              <p>Yangi yil sizga sihat-salomatlik, qalbingizga quvonch va har kuningizga fayz olib kelsin. Sizni juda yaxshi ko‘raman!</p>
            </div>
            <div className="letter-signature">Cheksiz mehr bilan, <span>farzandingiz ♥</span></div>
            <div className="letter-bottom"><Sparkles size={14} /> YANGI YIL • OILAMIZ • MEHR <Sparkles size={14} /></div>
          </div>
          <div className="letter-ornament letter-ornament-right"><Bell size={33} /><span>✦</span></div>
        </section>

        <section className="closing-note reveal-on-scroll">
          <div className="closing-star"><Star size={17} /></div>
          <p>Eng mazali taom — <em>mehr bilan tayyorlangani.</em></p>
          <div className="closing-icons"><span>❄</span><TreePine size={17} /><span>❄</span></div>
        </section>
        <DailyAffectionMessage />
        <CountdownSection />
      </main>

      <footer className="site-footer" inert={showSurprise}>
        <div className="footer-brand"><TreePine size={19} /><span>Onajonimning retseptlar kitobi</span></div>
        <p>Made with <Heart size={12} fill="currentColor" role="img" aria-label="love" /> for the most wonderful Mom in the world.</p>
        <span className="footer-year">2026 Christmas Edition</span>
      </footer>

      <ToastNotification toast={toast} />

      {selectedRecipe && (
        <RecipeModal
          key={selectedRecipe.id}
          recipe={selectedRecipe}
          onClose={() => setSelectedRecipe(null)}
          isFavorite={favorites.includes(selectedRecipe.id)}
          onToggleFavorite={toggleFavorite}
          shoppingItems={shoppingItems}
          onAddIngredients={addShoppingIngredients}
        />
      )}
      {showSurprise && <ChristmasSurprise onEnter={() => setShowSurprise(false)} />}
    </div>
  )
}

export default App
