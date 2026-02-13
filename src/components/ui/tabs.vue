<script setup lang="ts">
import { provide, ref, watch } from 'vue'
import { cn } from '@/lib/utils'

const props = defineProps<{
  value: string
  class?: string
}>()

const emit = defineEmits<{
  'update:value': [value: string]
}>()

const activeValue = ref(props.value)

watch(() => props.value, (newVal) => {
  activeValue.value = newVal
})

provide('tabs', {
  activeValue,
  setValue: (val: string) => {
    activeValue.value = val
    emit('update:value', val)
  }
})
</script>

<template>
  <div :class="cn('inline-flex h-9 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground', props.class)">
    <slot />
  </div>
</template>