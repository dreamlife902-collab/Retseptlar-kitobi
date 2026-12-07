import { useCallback, useEffect, useRef, useState } from 'react'
import { Bell, Pause, Play, RotateCcw } from 'lucide-react'
import { readStoredJson, writeStoredJson } from '../utils/recipeFeatures'

function readTimerState(key) {
  const stored = readStoredJson(key, {})
  const saved = stored.value && typeof stored.value === 'object' ? stored.value : {}
  const remaining = saved.running && saved.endAt
    ? Math.max(0, Math.ceil((saved.endAt - Date.now()) / 1000))
    : Number(saved.remainingSeconds) || 0
  const running = Boolean(saved.running && saved.endAt && remaining > 0)
  return {
    value: {
      remainingSeconds: remaining,
      running,
      endAt: running ? saved.endAt : null,
      durationMinutes: Number(saved.durationMinutes) || 10,
    },
    error: stored.error,
    expired: Boolean(saved.running && saved.endAt && remaining === 0),
  }
}

function playAlarm(context) {
  if (!context || context.state === 'closed') return false
  const startAt = context.currentTime
  for (let index = 0; index < 3; index += 1) {
    const oscillator = context.createOscillator()
    const volume = context.createGain()
    const toneStart = startAt + index * 0.42
    oscillator.type = 'sine'
    oscillator.frequency.value = index === 1 ? 1046 : 880
    volume.gain.setValueAtTime(0.0001, toneStart)
    volume.gain.exponentialRampToValueAtTime(0.22, toneStart + 0.025)
    volume.gain.exponentialRampToValueAtTime(0.0001, toneStart + 0.28)
    oscillator.connect(volume)
    volume.connect(context.destination)
    oscillator.start(toneStart)
    oscillator.stop(toneStart + 0.3)
  }
  return true
}

export default function KitchenTimer({ recipeId }) {
  const storageKey = `onajon-kitchen-timer-${recipeId}`
  const [initialTimer] = useState(() => readTimerState(storageKey))
  const [timer, setTimer] = useState(initialTimer.value)
  const [minutes, setMinutes] = useState(initialTimer.value.durationMinutes)
  const [storageError, setStorageError] = useState(initialTimer.error)
  const [message, setMessage] = useState(initialTimer.expired ? 'Vaqt tugadi! Signalni eshitish uchun tugmani bosing.' : '')
  const audioContextRef = useRef(null)
  const alarmedEndRef = useRef(null)

  const saveTimer = useCallback((nextTimer) => {
    const error = writeStoredJson(storageKey, nextTimer)
    setStorageError(error)
    return !error
  }, [storageKey])

  const prepareAudio = async () => {
    try {
      if (!window.AudioContext) throw new Error('AudioContext mavjud emas.')
      if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
        audioContextRef.current = new window.AudioContext()
      }
      if (audioContextRef.current.state === 'suspended') await audioContextRef.current.resume()
      return true
    } catch {
      setMessage('Brauzer ovozga ruxsat bermadi. Vaqt tugaganda ekrandagi signal xabariga qarang.')
      return false
    }
  }

  useEffect(() => {
    if (!timer.running || !timer.endAt) return undefined

    const timerEndAt = timer.endAt
    const durationMinutes = timer.durationMinutes
    const intervalId = window.setInterval(() => {
      const remainingSeconds = Math.max(0, Math.ceil((timerEndAt - Date.now()) / 1000))
      if (remainingSeconds > 0) {
        setTimer((current) => current.remainingSeconds === remainingSeconds
          ? current
          : { ...current, remainingSeconds })
        return
      }

      setTimer((current) => ({ ...current, remainingSeconds: 0, running: false, endAt: null }))
      saveTimer({ remainingSeconds: 0, running: false, endAt: null, durationMinutes })
      if (alarmedEndRef.current !== timerEndAt) {
        alarmedEndRef.current = timerEndAt
        setMessage(playAlarm(audioContextRef.current)
          ? 'Vaqt tugadi! Oshxonadagi ishni tekshiring.'
          : 'Vaqt tugadi! Signalni eshitish uchun quyidagi tugmani bosing.')
        if (navigator.vibrate) navigator.vibrate([180, 90, 180])
      }
    }, 250)

    return () => window.clearInterval(intervalId)
  }, [timer.running, timer.endAt, timer.durationMinutes, saveTimer])

  useEffect(() => () => {
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close()
    }
  }, [])

  const startTimer = async () => {
    const audioReady = await prepareAudio()
    const durationSeconds = timer.remainingSeconds || minutes * 60
    const nextTimer = {
      remainingSeconds: durationSeconds,
      running: true,
      endAt: Date.now() + durationSeconds * 1000,
      durationMinutes: minutes,
    }
    saveTimer(nextTimer)
    setTimer(nextTimer)
    setMessage(audioReady ? '' : 'Taymer ishga tushdi, ammo ovozli signalni yoqib bo‘lmadi.')
  }

  const pauseTimer = () => {
    const remainingSeconds = timer.endAt
      ? Math.max(0, Math.ceil((timer.endAt - Date.now()) / 1000))
      : timer.remainingSeconds
    const nextTimer = { ...timer, remainingSeconds, running: false, endAt: null }
    saveTimer(nextTimer)
    setTimer(nextTimer)
  }

  const resetTimer = () => {
    const nextTimer = { remainingSeconds: 0, running: false, endAt: null, durationMinutes: minutes }
    saveTimer(nextTimer)
    setTimer(nextTimer)
    setMessage('')
  }

  const replayAlarm = async () => {
    if (await prepareAudio()) {
      playAlarm(audioContextRef.current)
      setMessage('Ovozli signal qayta ijro etildi.')
    }
  }

  const displaySeconds = timer.remainingSeconds
  const displayTime = `${String(Math.floor(displaySeconds / 60)).padStart(2, '0')}:${String(displaySeconds % 60).padStart(2, '0')}`

  return (
    <section className="kitchen-timer" aria-label="Oshxona taymeri">
      <div className="timer-heading"><Bell size={16} /><strong>Oshxona taymeri</strong></div>
      <div className="timer-controls">
        <label>
          <span>Daqiqa</span>
          <input
            type="number"
            min="1"
            max="180"
            value={minutes}
            disabled={timer.running}
            onChange={(event) => {
              const nextMinutes = Math.min(180, Math.max(1, Number(event.target.value) || 1))
              setMinutes(nextMinutes)
            }}
          />
        </label>
        <output className={displaySeconds === 0 && message ? 'timer-finished' : ''} aria-live="polite">{displayTime}</output>
        {!timer.running ? (
          <button type="button" onClick={startTimer}><Play size={14} /> {timer.remainingSeconds ? 'Davom ettirish' : 'Boshlash'}</button>
        ) : (
          <button type="button" onClick={pauseTimer}><Pause size={14} /> To‘xtatish</button>
        )}
        <button type="button" className="timer-reset" onClick={resetTimer} aria-label="Taymerni yangilash"><RotateCcw size={14} /></button>
      </div>
      {message && (
        <p className="timer-message" role="status">
          {message}
          {message.includes('Signalni eshitish') && <button type="button" onClick={replayAlarm}>Signalni tinglash</button>}
        </p>
      )}
      {storageError && <p className="feature-error" role="alert">{storageError}</p>}
    </section>
  )
}
