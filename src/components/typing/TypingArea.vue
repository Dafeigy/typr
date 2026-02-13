<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, computed } from 'vue'
import { useTypingEngine } from '@/composables/useTypingEngine'
import { useTypingStore } from '@/stores/typing'
import { useStatsStore } from '@/stores/stats'
import Button from '@/components/ui/button.vue'
import Card from '@/components/ui/card.vue'
import CardContent from '@/components/ui/card-content.vue'
import Tabs from '@/components/ui/tabs.vue'
import TabsTrigger from '@/components/ui/tabs-trigger.vue'

// Component emits
// const emit = defineEmits<{...}>()

const typingStore = useTypingStore()
const statsStore = useStatsStore()

const {
  targetText,
  userInput,
  errors,
  isFinished,
  wpm,
  rawWpm,
  accuracy,
  duration,
  generateText,
  reset,
  handleInput,
  handleBackspace,
  getCharStatus
} = useTypingEngine()

const containerRef = ref<HTMLDivElement>()

const lines = computed(() => typingStore.lines)
const mode = computed(() => typingStore.mode)

const formattedTime = computed(() => {
  const mins = Math.floor(duration.value / 60)
  const secs = duration.value % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
})

const wordGroups = computed(() => {
  const words = targetText.value.split(' ')
  const groups: { word: string; startIndex: number; endIndex: number }[] = []
  let currentIndex = 0
  
  words.forEach(word => {
    groups.push({
      word,
      startIndex: currentIndex,
      endIndex: currentIndex + word.length
    })
    currentIndex += word.length + 1
  })
  
  return groups
})

const setMode = (newMode: 'words' | 'numbers' | 'symbols' | 'random') => {
  typingStore.setMode(newMode)
  generateText(newMode, lines.value)
}

const setLines = (newLines: number) => {
  typingStore.setLines(newLines)
  generateText(mode.value, newLines)
}

const handleKeydown = (e: KeyboardEvent) => {
  if (isFinished.value) {
    if (e.ctrlKey && e.key.toLowerCase() === 'r') {
      e.preventDefault()
      restart()
    }
    return
  }

  if (e.ctrlKey && e.key.toLowerCase() === 'r') {
    e.preventDefault()
    restart()
    return
  }

  if (e.key === 'Backspace') {
    e.preventDefault()
    handleBackspace()
    return
  }

  if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault()
    handleInput(e.key)
    
    if (isFinished.value) {
      saveSession()
    }
  }
}

const restart = () => {
  reset()
  generateText(mode.value, lines.value)
  containerRef.value?.focus()
}

const saveSession = async () => {
  const session = {
    startedAt: Date.now() - duration.value * 1000,
    completedAt: Date.now(),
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
  
  const sessionId = await statsStore.saveSession(session) ?? 0
  
  const keyStats = new Map<string, { count: number; errors: number; totalTime: number }>()
  for (let i = 0; i < userInput.value.length; i++) {
    const char = userInput.value[i]
    const isError = errors.value.has(i)
    const stats = keyStats.get(char) || { count: 0, errors: 0, totalTime: 100 }
    stats.count++
    if (isError) stats.errors++
    keyStats.set(char, stats)
  }
  
  await statsStore.saveKeyStats(sessionId, keyStats)
  // Session completed
}

onMounted(() => {
  generateText(mode.value, lines.value)
  containerRef.value?.focus()
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})

watch([mode, lines], () => {
  generateText(mode.value, lines.value)
})
</script>

<template>
  <div class="max-w-4xl mx-auto">
    <!-- Mode Selector -->
    <div class="flex items-center justify-between mb-6">
      <Tabs :value="mode" @update:value="(v: string) => setMode(v as any)" class="bg-muted">
        <TabsTrigger value="words">Words</TabsTrigger>
        <TabsTrigger value="numbers">Numbers</TabsTrigger>
        <TabsTrigger value="symbols">Symbols</TabsTrigger>
        <TabsTrigger value="random">Random</TabsTrigger>
      </Tabs>
      
      <div class="flex items-center gap-2">
        <span class="text-sm text-muted-foreground">Lines:</span>
        <div class="flex gap-1">
          <Button
            v-for="n in [3, 6, 9]"
            :key="n"
            :variant="lines === n ? 'default' : 'ghost'"
            size="sm"
            @click="setLines(n)"
          >
            {{ n }}
          </Button>
        </div>
      </div>
    </div>

    <!-- Typing Area -->
    <Card class="mb-6">
      <CardContent class="py-8">
        <div
          ref="containerRef"
          class="text-2xl font-mono leading-relaxed cursor-text outline-none select-none"
          tabindex="0"
        >
          <span
            v-for="(group, groupIndex) in wordGroups"
            :key="groupIndex"
            class="inline-block mr-3"
          >
            <span
              v-for="(char, charIndex) in group.word.split('')"
              :key="group.startIndex + charIndex"
              :class="{
                'text-green-600 dark:text-green-400': getCharStatus(group.startIndex + charIndex) === 'correct',
                'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-950/30 rounded px-0.5': getCharStatus(group.startIndex + charIndex) === 'error',
                'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400': getCharStatus(group.startIndex + charIndex) === 'current',
                'text-slate-400 dark:text-slate-600 opacity-70': getCharStatus(group.startIndex + charIndex) === 'untyped'
              }"
            >
              {{ char }}
            </span>
          </span>
        </div>
      </CardContent>
    </Card>

    <!-- Stats Bar -->
    <div class="flex items-center justify-center gap-8 mb-6">
      <div class="text-center">
        <div class="text-3xl font-bold">{{ wpm }}</div>
        <div class="text-sm text-muted-foreground">WPM</div>
      </div>
      <div class="text-center">
        <div class="text-3xl font-bold">{{ accuracy }}%</div>
        <div class="text-sm text-muted-foreground">Accuracy</div>
      </div>
      <div class="text-center">
        <div class="text-3xl font-bold">{{ formattedTime }}</div>
        <div class="text-sm text-muted-foreground">Time</div>
      </div>
      <div class="text-center">
        <div class="text-3xl font-bold">{{ errors.size }}</div>
        <div class="text-sm text-muted-foreground">Errors</div>
      </div>
    </div>

    <!-- Controls -->
    <div class="flex items-center justify-center gap-4">
      <Button variant="outline" @click="restart">
        <kbd class="mr-2 px-2 py-0.5 text-xs bg-muted rounded">Ctrl</kbd>
        <kbd class="mr-2 px-2 py-0.5 text-xs bg-muted rounded">R</kbd>
        Restart
      </Button>
    </div>

    <!-- Completion Message -->
    <div
      v-if="isFinished"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    >
      <Card class="w-96">
        <CardContent class="p-6 text-center">
          <h2 class="text-2xl font-bold mb-4">Completed!</h2>
          <div class="grid grid-cols-2 gap-4 mb-6">
            <div>
              <div class="text-3xl font-bold text-[hsl(var(--correct))]">{{ wpm }}</div>
              <div class="text-sm text-muted-foreground">WPM</div>
            </div>
            <div>
              <div class="text-3xl font-bold text-[hsl(var(--correct))]">{{ accuracy }}%</div>
              <div class="text-sm text-muted-foreground">Accuracy</div>
            </div>
          </div>
          <Button @click="restart" class="w-full">
            <kbd class="mr-2 px-2 py-0.5 text-xs bg-primary-foreground/20 rounded">Ctrl</kbd>
            <kbd class="mr-2 px-2 py-0.5 text-xs bg-primary-foreground/20 rounded">R</kbd>
            Try Again
          </Button>
        </CardContent>
      </Card>
    </div>
  </div>
</template>