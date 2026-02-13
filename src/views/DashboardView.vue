<script setup lang="ts">
import StatsCards from '@/components/dashboard/StatsCards.vue'
import WpmChart from '@/components/dashboard/WpmChart.vue'
import AccuracyScatter from '@/components/dashboard/AccuracyScatter.vue'
import ActivityHeatmap from '@/components/dashboard/ActivityHeatmap.vue'
import KeyHeatmap from '@/components/dashboard/KeyHeatmap.vue'
import KeyStatsTable from '@/components/dashboard/KeyStatsTable.vue'
import Card from '@/components/ui/card.vue'
import CardHeader from '@/components/ui/card-header.vue'
import CardContent from '@/components/ui/card-content.vue'
import CardTitle from '@/components/ui/card-title.vue'
</script>

<template>
  <div class="max-w-7xl mx-auto space-y-6">
    <div class="text-center mb-8">
      <h1 class="text-4xl font-bold mb-2">Dashboard</h1>
      <p class="text-muted-foreground">Track your typing progress and statistics</p>
    </div>

    <!-- Stats Cards -->
    <StatsCards />

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- WPM Chart -->
      <Card>
        <CardHeader>
          <CardTitle>WPM Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <WpmChart />
        </CardContent>
      </Card>

      <!-- Accuracy Scatter -->
      <Card>
        <CardHeader>
          <CardTitle>Accuracy Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <AccuracyScatter />
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Key Heatmap -->
      <Card>
        <CardHeader>
          <CardTitle>Keyboard Accuracy</CardTitle>
        </CardHeader>
        <CardContent>
          <KeyHeatmap />
        </CardContent>
      </Card>

      <!-- Key Stats Table -->
      <Card class="lg:col-span-2">
        <CardHeader>
          <CardTitle>Key Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <KeyStatsTable />
        </CardContent>
      </Card>
    </div>

    <!-- Activity Heatmap -->
    <Card>
      <CardHeader>
        <CardTitle>Activity (Last 30 Days)</CardTitle>
      </CardHeader>
      <CardContent>
        <ActivityHeatmap />
      </CardContent>
    </Card>
  </div>
</template>