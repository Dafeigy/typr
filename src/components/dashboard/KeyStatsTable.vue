<script setup lang="ts">
import { computed } from 'vue'
import { useStatsStore } from '@/stores/stats'

const statsStore = useStatsStore()

const slowestKeys = computed(() => statsStore.slowestKeys.slice(0, 5))
const fastestKeys = computed(() => statsStore.fastestKeys.slice(0, 5))
</script>

<template>
  <div class="grid grid-cols-2 gap-4">
    <div>
      <h4 class="text-sm font-medium text-muted-foreground mb-2">Slowest Keys</h4>
      <table class="w-full text-sm">
        <thead>
          <tr class="text-muted-foreground">
            <th class="text-left pb-2">Key</th>
            <th class="text-right pb-2">Avg (ms)</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="key in slowestKeys" :key="key.key" class="border-t border-border">
            <td class="py-2 font-medium">{{ key.key.toUpperCase() }}</td>
            <td class="py-2 text-right text-red-500">{{ key.avgTime }}</td>
          </tr>
          <tr v-if="slowestKeys.length === 0">
            <td colspan="2" class="py-4 text-center text-muted-foreground">No data</td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <div>
      <h4 class="text-sm font-medium text-muted-foreground mb-2">Fastest Keys</h4>
      <table class="w-full text-sm">
        <thead>
          <tr class="text-muted-foreground">
            <th class="text-left pb-2">Key</th>
            <th class="text-right pb-2">Avg (ms)</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="key in fastestKeys" :key="key.key" class="border-t border-border">
            <td class="py-2 font-medium">{{ key.key.toUpperCase() }}</td>
            <td class="py-2 text-right text-emerald-500">{{ key.avgTime }}</td>
          </tr>
          <tr v-if="fastestKeys.length === 0">
            <td colspan="2" class="py-4 text-center text-muted-foreground">No data</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>