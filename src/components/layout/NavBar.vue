<script setup lang="ts">
import { useRoute } from 'vue-router'
import Button from '@/components/ui/button.vue'
import ThemeToggle from './ThemeToggle.vue'

const route = useRoute()
</script>

<template>
  <nav class="border-b bg-background">
    <div class="container mx-auto px-4 h-14 flex items-center justify-between">
      <div class="flex items-center gap-6">
        <router-link to="/" class="font-bold text-xl">
          Typer
        </router-link>
        <div class="flex items-center gap-2">
          <router-link to="/">
            <Button
              variant="ghost"
              :class="route.path === '/' ? 'bg-accent' : ''"
            >
              打字练习
            </Button>
          </router-link>
          <router-link to="/dashboard">
            <Button
              variant="ghost"
              :class="route.path === '/dashboard' ? 'bg-accent' : ''"
            >
              统计
            </Button>
          </router-link>
        </div>
      </div>
      <ThemeToggle />
    </div>
  </nav>
</template>