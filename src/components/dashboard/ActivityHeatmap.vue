<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useStatsStore } from '@/stores/stats'

const statsStore = useStatsStore()

const weeks = ref<string[]>([])
const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const getLevelColor = (level: number): string => {
  const colors = [
    'bg-muted/30',
    'bg-emerald-200 dark:bg-emerald-900/30',
    'bg-emerald-300 dark:bg-emerald-800/50',
    'bg-emerald-400 dark:bg-emerald-700/70',
    'bg-emerald-500 dark:bg-emerald-600'
  ]
  return colors[level] || colors[0]
}

const generateCalendar = () => {
  const result: { date: string; level: number }[][] = []
  const today = new Date()
  const thirtyDaysAgo = new Date(today)
  thirtyDaysAgo.setDate(today.getDate() - 30)
  
  const activityMap = new Map(statsStore.dailyActivity.map(d => [d.date, d.level]))
  
  for (let week = 0; week < 5; week++) {
    const weekData: { date: string; level: number }[] = []
    for (let day = 0; day < 7; day++) {
      const date = new Date(thirtyDaysAgo)
      date.setDate(thirtyDaysAgo.getDate() + week * 7 + day)
      const dateStr = date.toISOString().split('T')[0]
      const level = activityMap.get(dateStr) || 0
      weekData.push({ date: dateStr, level })
    }
    result.push(weekData)
  }
  
  weeks.value = result.map((_, i) => `Week ${i + 1}`)
  return result
}

const calendarData = ref(generateCalendar())

onMounted(() => {
  calendarData.value = generateCalendar()
})

watch(() => statsStore.dailyActivity, () => {
  calendarData.value = generateCalendar()
}, { deep: true })
</script>

<template>
  <div>
    <div class="flex gap-1">
      <div class="flex flex-col gap-1 mr-2">
        <div v-for="day in days" :key="day" class="h-3 text-[10px] text-muted-foreground flex items-center">
          {{ day }}
        </div>
      </div>
      <div v-for="(week, weekIndex) in calendarData" :key="weekIndex" class="flex flex-col gap-1">
        <div
          v-for="(day, dayIndex) in week"
          :key="dayIndex"
          :class="[
            'w-3 h-3 rounded-sm',
            getLevelColor(day.level)
          ]"
          :title="`${day.date}: Level ${day.level}`"
        />
      </div>
    </div>
    <div class="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
      <span>Less</span>
      <div class="flex gap-1">
        <div v-for="i in 5" :key="i" :class="['w-3 h-3 rounded-sm', getLevelColor(i - 1)]" />
      </div>
      <span>More</span>
    </div>
  </div>
</template>