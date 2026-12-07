# Onajonimning Christmas Recipe Book

Onajon uchun yaratilgan, React va Vite asosidagi bayramona retseptlar kitobi. Sayt TheMealDB’dan retseptlar, rasmlar va kategoriyalarni yuklaydi; API vaqtincha ishlamasa, mahalliy namunaviy retseptlar ko‘rsatiladi.

## Ishga tushirish

```sh
npm install
npm run dev
```

Ishlab chiqarish buildi va lint:

```sh
npm run build
npm run lint
```

## TheMealDB integratsiyasi

API so‘rovlari `src/services/mealDb.js` faylida jamlangan:

- `categories.php` — API kategoriyalari
- `search.php` — dastlabki retseptlar va qidiruv
- `filter.php` — tanlangan kategoriya bo‘yicha retseptlar
- `lookup.php` — retsept kartasidan ochiladigan to‘liq tafsilotlar

API retseptlari, oilaviy namunalar va foydalanuvchi qo‘shgan retseptlar bir katalogda ko‘rsatiladi. API’dan kelgan taom nomlari hamda ko‘p uchraydigan masalliqlar uchun tarjimalar servis ichidagi lug‘atlarda saqlanadi; lug‘atni kengaytirish mumkin. Manbada tarjimasi yo‘q tayyorlash ko‘rsatmalari asl tilida qoladi va bu retsept oynasida izohlanadi.

## Retsept vositalari

Har bir yangi imkoniyat alohida komponentda:

- `src/components/WeeklyMealPlanner.jsx` — haftalik reja
- `src/components/RecipeServingScaler.jsx` — porsiya va masalliq miqdorini moslash
- `src/components/RecipeExportActions.jsx` — PDF yuklab olish va chop etish
- `src/components/KitchenTimer.jsx` — LocalStorage’da davom etadigan, ovozli oshxona taymeri
- `src/components/RecipeReviews.jsx` — yulduzli baho va izohlar
- `src/components/PantrySearch.jsx` — uyda bor mahsulotlar bo‘yicha qidiruv
- `src/components/CookingMode.jsx` — katta shriftli bosqichma-bosqich pishirish rejimi
- `src/components/FamilyRecipeCollection.jsx` — oilaviy maxsus retseptlar to‘plami

Reja, porsiya, taymer, baho/izoh, mahsulotlar, pishirish rejimi va oilaviy to‘plam brauzerning LocalStorage xotirasida saqlanadi. PDF yaratish uchun jsPDF ishlatiladi; chop etish brauzerning print oynasini ochadi.
