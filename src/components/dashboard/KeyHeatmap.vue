<script setup lang="ts">
import { computed } from 'vue'

// Using static data for keyboard heatmap

const keyboardRows = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/']
]

const keyStats = computed(() => {
  const stats = new Map<string, { accuracy: number; count: number }>()
  
  // Aggregate key stats from recent sessions
  // For now, using mock data structure
  keyboardRows.flat().forEach(key => {
    stats.set(key, { accuracy: Math.random() * 30 + 70, count: Math.floor(Math.random() * 100) })
  })
  
  return stats
})

const getKeyColor = (key: string): string => {
  const stat = keyStats.value.get(key)
  if (!stat) return 'bg-muted/50'
  
  if (stat.accuracy >= 95) return 'bg-emerald-500/80'
  if (stat.accuracy >= 90) return 'bg-emerald-400/60'
  if (stat.accuracy >= 80) return 'bg-yellow-400/60'
  if (stat.accuracy >= 70) return 'bg-orange-400/60'
  return 'bg-red-400/60'
}

const getKeyTextColor = (key: string): string => {
  const stat = keyStats.value.get(key)
  if (!stat) return 'text-muted-foreground'
  return 'text-white'
}
</script>

<template>
  <div class="space-y-2">
    <div
      v-for="(row, rowIndex) in keyboardRows"
      :key="rowIndex"
      class="flex justify-center gap-1"
      :style="{ marginLeft: rowIndex === 1 ? '12px' : rowIndex === 2 ? '24px' : '0' }"
    >
      <div
        v-for="key in row"
        :key="key"
        :class="[
          'w-8 h-10 rounded flex items-center justify-center text-sm font-medium transition-all',
          getKeyColor(key),
          getKeyTextColor(key)
        ]"
      >
        {{ key.toUpperCase() }}
      </div>
    </div>
    <div class="flex justify-center gap-1">
      <div class="w-48 h-10 rounded bg-muted/50" />
    </div>
  </div>
</template>