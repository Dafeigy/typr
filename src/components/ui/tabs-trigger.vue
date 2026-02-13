<script setup lang="ts">
import { inject, computed } from 'vue'
import { cn } from '@/lib/utils'

interface TabsContext {
  activeValue: { value: string }
  setValue: (val: string) => void
}

const props = defineProps<{
  value: string
  class?: string
}>()

const tabs = inject<TabsContext>('tabs')

const isActive = computed(() => tabs?.activeValue.value === props.value)

const handleClick = () => {
  tabs?.setValue(props.value)
}
</script>

<template>
  <button
    :class="cn(
      'inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
      isActive ? 'bg-background text-foreground shadow' : 'hover:bg-accent hover:text-accent-foreground',
      props.class
    )"
    @click="handleClick"
  >
    <slot />
  </button>
</template>