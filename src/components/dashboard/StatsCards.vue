<script setup lang="ts">
import { computed } from 'vue'
import { useStatsStore } from '@/stores/stats'
import Card from '@/components/ui/card.vue'
import CardHeader from '@/components/ui/card-header.vue'
import CardContent from '@/components/ui/card-content.vue'
import CardTitle from '@/components/ui/card-title.vue'

const statsStore = useStatsStore()

const stats = computed(() => statsStore.dashboardStats)

const formattedTime = computed(() => {
  const hours = Math.floor(stats.value.totalTime / 3600)
  const mins = Math.floor((stats.value.totalTime % 3600) / 60)
  const secs = stats.value.totalTime % 60
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
})
</script>

<template>
  <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
    <Card>
      <CardHeader class="pb-2">
        <CardTitle class="text-sm font-medium text-muted-foreground">
          Total Time
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div class="text-2xl font-bold">{{ formattedTime }}</div>
      </CardContent>
    </Card>
    
    <Card>
      <CardHeader class="pb-2">
        <CardTitle class="text-sm font-medium text-muted-foreground">
          Tests
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div class="text-2xl font-bold">{{ stats.totalTests }}</div>
      </CardContent>
    </Card>
    
    <Card>
      <CardHeader class="pb-2">
        <CardTitle class="text-sm font-medium text-muted-foreground">
          Lowest WPM
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div class="text-2xl font-bold">{{ stats.lowestWpm || '-' }}</div>
      </CardContent>
    </Card>
    
    <Card>
      <CardHeader class="pb-2">
        <CardTitle class="text-sm font-medium text-muted-foreground">
          Highest WPM
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div class="text-2xl font-bold">{{ stats.highestWpm || '-' }}</div>
      </CardContent>
    </Card>
  </div>
</template>