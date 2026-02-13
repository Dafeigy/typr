<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { ScatterChart } from 'echarts/charts'
import { GridComponent, TooltipComponent } from 'echarts/components'
import VChart from 'vue-echarts'
import { useStatsStore } from '@/stores/stats'
import { useThemeStore } from '@/stores/theme'

use([CanvasRenderer, ScatterChart, GridComponent, TooltipComponent])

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
    type: 'value',
    min: 0,
    max: 100,
    splitLine: {
      lineStyle: {
        color: 'rgba(128, 128, 128, 0.1)'
      }
    },
    axisLabel: {
      color: textColor.value
    }
  },
  yAxis: {
    type: 'value',
    min: 0,
    max: 100,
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
    trigger: 'item',
    formatter: (params: any) => `Accuracy: ${params.data[0]}%<br>WPM: ${params.data[1]}`,
    backgroundColor: themeStore.isDark ? '#1e293b' : '#ffffff',
    borderColor: themeStore.isDark ? '#334155' : '#e2e8f0',
    textStyle: {
      color: themeStore.isDark ? '#f8fafc' : '#0f172a'
    }
  },
  series: [{
    symbolSize: 10,
    data: [] as [number, number][],
    type: 'scatter',
    itemStyle: {
      color: (params: any) => {
        const accuracy = params.data[0]
        if (accuracy >= 95) return '#4ade80'
        if (accuracy >= 80) return '#fbbf24'
        return '#f87171'
      }
    }
  }]
})

const updateChart = () => {
  const recentSessions = statsStore.recentSessions.slice(0, 20)
  
  option.value.series[0].data = recentSessions.map(s => [s.accuracy, s.wpm])
  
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