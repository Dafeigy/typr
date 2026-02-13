<script setup lang="ts">
import { onMounted } from 'vue'
import { useThemeStore } from '@/stores/theme'
import { useStatsStore } from '@/stores/stats'
import NavBar from '@/components/layout/NavBar.vue'

const themeStore = useThemeStore()
const statsStore = useStatsStore()

onMounted(() => {
  themeStore.initTheme()
  statsStore.initStats()
})
</script>

<template>
  <div class="min-h-screen bg-background text-foreground">
    <NavBar />
    <main class="container mx-auto px-4 py-8">
      <router-view />
    </main>
  </div>
</template>