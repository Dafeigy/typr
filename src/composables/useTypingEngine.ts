import { ref, computed } from 'vue'
import type { TypingMode } from '@/stores/typing'
import { useTextGenerator } from './useTextGenerator'

export function useTypingEngine() {
  const { generateWords, generateNumbers, generateSymbols, generateRandom } = useTextGenerator()
  
  const targetText = ref('')
  const userInput = ref('')
  const currentIndex = ref(0)
  const startTime = ref<number | null>(null)
  const errors = ref<Set<number>>(new Set())
  const isFinished = ref(false)
  const isStarted = ref(false)
  const keyPresses = ref<Map<string, { count: number; errors: number; totalTime: number }>>(new Map())
  const lastKeyTime = ref<number>(0)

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

  const generateText = (mode: TypingMode, lines: number) => {
    switch (mode) {
      case 'words':
        targetText.value = generateWords(lines)
        break
      case 'numbers':
        targetText.value = generateNumbers(lines)
        break
      case 'symbols':
        targetText.value = generateSymbols(lines)
        break
      case 'random':
        targetText.value = generateRandom(lines)
        break
      default:
        targetText.value = generateWords(lines)
    }
    reset()
  }

  const reset = () => {
    userInput.value = ''
    currentIndex.value = 0
    startTime.value = null
    errors.value.clear()
    isFinished.value = false
    isStarted.value = false
    keyPresses.value.clear()
    lastKeyTime.value = 0
  }

  const start = () => {
    if (!isStarted.value) {
      isStarted.value = true
      startTime.value = Date.now()
      lastKeyTime.value = Date.now()
    }
  }

  const handleInput = (char: string) => {
    if (isFinished.value) return
    
    start()
    
    const expectedChar = targetText.value[currentIndex.value]
    const currentTime = Date.now()
    const responseTime = lastKeyTime.value ? currentTime - lastKeyTime.value : 0
    lastKeyTime.value = currentTime
    
    userInput.value += char
    
    if (char !== expectedChar) {
      errors.value.add(currentIndex.value)
      updateKeyStats(char, true, responseTime)
    } else {
      updateKeyStats(char, false, responseTime)
    }
    
    currentIndex.value++
    
    if (currentIndex.value >= targetText.value.length) {
      isFinished.value = true
    }
  }

  const handleBackspace = () => {
    if (userInput.value.length === 0) return
    
    userInput.value = userInput.value.slice(0, -1)
    currentIndex.value--
    errors.value.delete(currentIndex.value)
  }

  const updateKeyStats = (char: string, isError: boolean, responseTime: number) => {
    const stats = keyPresses.value.get(char) || { count: 0, errors: 0, totalTime: 0 }
    stats.count++
    if (isError) stats.errors++
    stats.totalTime += responseTime
    keyPresses.value.set(char, stats)
  }

  const getCharStatus = (index: number): 'correct' | 'error' | 'current' | 'untyped' => {
    if (index < currentIndex.value) {
      return errors.value.has(index) ? 'error' : 'correct'
    }
    if (index === currentIndex.value) {
      return 'current'
    }
    return 'untyped'
  }

  return {
    targetText,
    userInput,
    currentIndex,
    startTime,
    errors,
    isFinished,
    isStarted,
    keyPresses,
    wpm,
    rawWpm,
    accuracy,
    duration,
    generateText,
    reset,
    start,
    handleInput,
    handleBackspace,
    getCharStatus
  }
}