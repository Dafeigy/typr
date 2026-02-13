<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { BarChart } from 'echarts/charts'
import { GridComponent, TooltipComponent } from 'echarts/components'
import VChart from 'vue-echarts'
import { useStatsStore } from '@/stores/stats'
import { useThemeStore } from '@/stores/theme'

use([CanvasRenderer, BarChart, GridComponent, TooltipComponent])

const statsStore = useStatsStore()
const themeStore = useThemeStore()
const chartRef = ref<InstanceType<typeof VChart>>()

const textColor = computed(() => themeStore.isDark ? '#94a3b8' : '#64748b')

const option = ref({
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    top: '10%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: [] as string[],
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { show: false }
  },
  yAxis: {
    type: 'value',
    splitLine: {
      lineStyle: {
        color: 'rgba(128, 128, 128, 0.1)'
      }
    },
    axisLabel: {
      color: textColor.value
    }
  },
  tooltip: {
    trigger: 'axis',
    formatter: '{b}: {c} WPM',
    backgroundColor: themeStore.isDark ? '#1e293b' : '#ffffff',
    borderColor: themeStore.isDark ? '#334155' : '#e2e8f0',
    textStyle: {
      color: themeStore.isDark ? '#f8fafc' : '#0f172a'
    }
  },
  series: [{
    data: [] as number[],
    type: 'bar',
    itemStyle: {
      color: '#4ade80',
      borderRadius: [4, 4, 0, 0]
    }
  }]
})

const updateChart = () => {
  const recentSessions = statsStore.recentSessions.slice(0, 10).reverse()
  
  option.value.xAxis.data = recentSessions.map((_, i) => `Test ${i + 1}`)
  option.value.series[0].data = recentSessions.map(s => s.wpm)
  
  if (chartRef.value) {
    chartRef.value.setOption(option.value)
  }
}

onMounted(() => {
  updateChart()
})

watch(() => statsStore.recentSessions, updateChart, { deep: true })
</script>

<template>
  <div class="h-48">
    <v-chart ref="chartRef" class="w-full h-full" :option="option" autoresize />
  </div>
</template>