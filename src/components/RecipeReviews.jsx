import { useState } from 'react'
import { Star } from 'lucide-react'
import { readStoredJson, writeStoredJson } from '../utils/recipeFeatures'

export default function RecipeReviews({ recipeId }) {
  const [initialReviews] = useState(() => readStoredJson('onajon-recipe-reviews', {}))
  const loadedReviews = initialReviews.value && typeof initialReviews.value === 'object' && !Array.isArray(initialReviews.value)
    ? initialReviews.value
    : {}
  const [reviews, setReviews] = useState(loadedReviews)
  const savedReview = reviews[recipeId] || null
  const [rating, setRating] = useState(savedReview?.rating || 0)
  const [comment, setComment] = useState(savedReview?.comment || '')
  const [message, setMessage] = useState('')
  const [storageError, setStorageError] = useState(initialReviews.error)

  const saveReview = (event) => {
    event.preventDefault()
    if (!rating) {
      setMessage('Avval 1 dan 5 gacha yulduzli baho tanlang.')
      return
    }
    const nextReviews = {
      ...reviews,
      [recipeId]: { rating, comment: comment.trim(), updatedAt: new Date().toISOString() },
    }
    const error = writeStoredJson('onajon-recipe-reviews', nextReviews)
    if (error) {
      setStorageError(error)
      return
    }
    setReviews(nextReviews)
    setStorageError('')
    setMessage('Baho va izoh saqlandi.')
  }

  return (
    <section className="recipe-reviews">
      <div className="review-heading"><Star size={17} /><h3>Retseptga baho va izoh</h3></div>
      <form onSubmit={saveReview}>
        <div className="review-stars" role="group" aria-label="1 dan 5 gacha baho">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              type="button"
              key={value}
              onClick={() => { setRating(value); setMessage('') }}
              aria-label={`${value} yulduz`}
              aria-pressed={rating === value}
            >
              <Star size={22} fill={value <= rating ? 'currentColor' : 'none'} />
            </button>
          ))}
        </div>
        <label className="review-comment">
          Izohingiz
          <textarea value={comment} onChange={(event) => setComment(event.target.value)} maxLength={500} placeholder="Bu retsept sizga qanday yoqdi?" />
        </label>
        <button className="review-save" type="submit">Bahoni saqlash</button>
      </form>
      {savedReview && (
        <div className="saved-review">
          <span>{'★'.repeat(savedReview.rating)}{'☆'.repeat(5 - savedReview.rating)}</span>
          <p>{savedReview.comment || 'Izoh qoldirilmagan.'}</p>
        </div>
      )}
      {message && <p className="feature-status" role="status">{message}</p>}
      {storageError && <p className="feature-error" role="alert">{storageError}</p>}
    </section>
  )
}
