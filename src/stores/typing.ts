import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export type TypingMode = 'words' | 'numbers' | 'symbols' | 'random'

export interface TypingSession {
  id?: number
  startedAt: number
  completedAt?: number
  durationSeconds: number
  wpm: number
  rawWpm: number
  accuracy: number
  totalKeystrokes: number
  correctKeystrokes: number
  wrongKeystrokes: number
  mode: TypingMode
  lines: number
}

export const useTypingStore = defineStore('typing', () => {
  const targetText = ref('')
  const userInput = ref('')
  const currentIndex = ref(0)
  const startTime = ref<number | null>(null)
  const errors = ref<Set<number>>(new Set())
  const isFinished = ref(false)
  const mode = ref<TypingMode>('words')
  const lines = ref(3)
  const keyPresses = ref<Map<string, { count: number; errors: number; totalTime: number }>>(new Map())

  const wpm = computed(() => {
    if (!startTime.value || userInput.value.length === 0) return 0
    const minutes = (Date.now() - startTime.value) / 60000
    const correctChars = userInput.value.length - errors.value.size
    return Math.round((correctChars / 5) / minutes) || 0
  })

  const rawWpm = computed(() => {
    if (!startTime.value || userInput.value.length === 0) return 0
    const minutes = (Date.now() - startTime.value) / 60000
    return Math.round((userInput.value.length / 5) / minutes) || 0
  })

  const accuracy = computed(() => {
    if (userInput.value.length === 0) return 100
    return Math.round(((userInput.value.length - errors.value.size) / userInput.value.length) * 100)
  })

  const duration = computed(() => {
    if (!startTime.value) return 0
    return Math.floor((Date.now() - startTime.value) / 1000)
  })

  const startSession = () => {
    startTime.value = Date.now()
    isFinished.value = false
  }

  const resetSession = () => {
    userInput.value = ''
    currentIndex.value = 0
    startTime.value = null
    errors.value.clear()
    isFinished.value = false
    keyPresses.value.clear()
  }

  const finishSession = (): TypingSession => {
    isFinished.value = true
    const completedAt = Date.now()
    
    return {
      startedAt: startTime.value || completedAt,
      completedAt,
      durationSeconds: duration.value,
      wpm: wpm.value,
      rawWpm: rawWpm.value,
      accuracy: accuracy.value,
      totalKeystrokes: userInput.value.length,
      correctKeystrokes: userInput.value.length - errors.value.size,
      wrongKeystrokes: errors.value.size,
      mode: mode.value,
      lines: lines.value
    }
  }

  const setMode = (newMode: TypingMode) => {
    mode.value = newMode
  }

  const setLines = (newLines: number) => {
    lines.value = newLines
  }

  const setTargetText = (text: string) => {
    targetText.value = text
  }

  return {
    targetText,
    userInput,
    currentIndex,
    startTime,
    errors,
    isFinished,
    mode,
    lines,
    keyPresses,
    wpm,
    rawWpm,
    accuracy,
    duration,
    startSession,
    resetSession,
    finishSession,
    setMode,
    setLines,
    setTargetText
  }
})