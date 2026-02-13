import { defineStore } from 'pinia'
import { ref } from 'vue'
import { initDatabase, getDatabase } from '@/db'

export interface DashboardStats {
  totalTime: number
  totalTests: number
  lowestWpm: number
  highestWpm: number
  avgRawWpm: number
  avgAccuracy: number
  currentLevel: number
}

export interface KeyStat {
  key: string
  avgTime: number
  errorCount: number
  pressCount: number
}

export interface DailyActivity {
  date: string
  level: number
  sessionCount: number
}

export interface SessionRecord {
  id: number
  wpm: number
  accuracy: number
  duration: number
  mode: string
  createdAt: string
}

export const useStatsStore = defineStore('stats', () => {
  const dashboardStats = ref<DashboardStats>({
    totalTime: 0,
    totalTests: 0,
    lowestWpm: 0,
    highestWpm: 0,
    avgRawWpm: 0,
    avgAccuracy: 0,
    currentLevel: 1
  })
  
  const recentSessions = ref<SessionRecord[]>([])
  const slowestKeys = ref<KeyStat[]>([])
  const fastestKeys = ref<KeyStat[]>([])
  const dailyActivity = ref<DailyActivity[]>([])

  const initStats = async () => {
    await initDatabase()
    await loadDashboardStats()
    await loadRecentSessions()
    await loadKeyStats()
    await loadDailyActivity()
  }

  const loadDashboardStats = async () => {
    const db = getDatabase()
    
    const result = await db.select<{
      total_time: number
      total_tests: number
      lowest_wpm: number
      highest_wpm: number
      avg_raw_wpm: number
      avg_accuracy: number
    }[]>(`
      SELECT 
        COALESCE(SUM(duration_seconds), 0) as total_time,
        COUNT(*) as total_tests,
        COALESCE(MIN(wpm), 0) as lowest_wpm,
        COALESCE(MAX(wpm), 0) as highest_wpm,
        COALESCE(AVG(raw_wpm), 0) as avg_raw_wpm,
        COALESCE(AVG(accuracy), 0) as avg_accuracy
      FROM typing_sessions
    `)
    
    if (result.length > 0) {
      const stats = result[0]
      dashboardStats.value = {
        totalTime: stats.total_time,
        totalTests: stats.total_tests,
        lowestWpm: Math.round(stats.lowest_wpm),
        highestWpm: Math.round(stats.highest_wpm),
        avgRawWpm: Math.round(stats.avg_raw_wpm),
        avgAccuracy: Math.round(stats.avg_accuracy),
        currentLevel: calculateLevel(stats.avg_raw_wpm)
      }
    }
  }

  const calculateLevel = (avgWpm: number): number => {
    if (avgWpm >= 100) return 10
    if (avgWpm >= 90) return 9
    if (avgWpm >= 80) return 8
    if (avgWpm >= 70) return 7
    if (avgWpm >= 60) return 6
    if (avgWpm >= 50) return 5
    if (avgWpm >= 40) return 4
    if (avgWpm >= 30) return 3
    if (avgWpm >= 20) return 2
    return 1
  }

  const loadRecentSessions = async () => {
    const db = getDatabase()
    const result = await db.select<{
      id: number
      wpm: number
      accuracy: number
      duration_seconds: number
      mode: string
      started_at: string
    }[]>(`
      SELECT id, wpm, accuracy, duration_seconds, mode, started_at
      FROM typing_sessions
      ORDER BY started_at DESC
      LIMIT 50
    `)
    
    recentSessions.value = result.map(r => ({
      id: r.id,
      wpm: Math.round(r.wpm),
      accuracy: Math.round(r.accuracy),
      duration: r.duration_seconds,
      mode: r.mode,
      createdAt: r.started_at
    }))
  }

  const loadKeyStats = async () => {
    const db = getDatabase()
    const result = await db.select<{
      key_char: string
      avg_time: number
      error_count: number
      press_count: number
    }[]>(`
      SELECT 
        key_char,
        AVG(avg_response_time_ms) as avg_time,
        SUM(error_count) as error_count,
        SUM(press_count) as press_count
      FROM key_stats
      GROUP BY key_char
      HAVING SUM(press_count) > 0
      ORDER BY avg_time DESC
    `)
    
    const stats = result.map(r => ({
      key: r.key_char,
      avgTime: Math.round(r.avg_time),
      errorCount: r.error_count,
      pressCount: r.press_count
    }))
    
    slowestKeys.value = stats.slice(0, 5)
    fastestKeys.value = [...stats].reverse().slice(0, 5)
  }

  const loadDailyActivity = async () => {
    const db = getDatabase()
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    
    const result = await db.select<{
      date: string
      session_count: number
      total_time: number
    }[]>(`
      SELECT 
        DATE(started_at) as date,
        COUNT(*) as session_count,
        SUM(duration_seconds) as total_time
      FROM typing_sessions
      WHERE DATE(started_at) >= DATE(?)
      GROUP BY DATE(started_at)
      ORDER BY date
    `, [thirtyDaysAgo.toISOString().split('T')[0]])
    
    dailyActivity.value = result.map(r => ({
      date: r.date,
      level: calculateActivityLevel(r.session_count, r.total_time),
      sessionCount: r.session_count
    }))
  }

  const calculateActivityLevel = (count: number, time: number): number => {
    if (count >= 5 || time >= 1800) return 4
    if (count >= 3 || time >= 900) return 3
    if (count >= 1 || time >= 300) return 2
    if (count >= 1) return 1
    return 0
  }

  const saveSession = async (session: {
    startedAt: number
    completedAt: number
    durationSeconds: number
    wpm: number
    rawWpm: number
    accuracy: number
    totalKeystrokes: number
    correctKeystrokes: number
    wrongKeystrokes: number
    mode: string
    lines: number
  }) => {
    const db = getDatabase()
    
    const result = await db.execute(`
      INSERT INTO typing_sessions 
      (started_at, completed_at, duration_seconds, wpm, raw_wpm, accuracy, 
       total_keystrokes, correct_keystrokes, wrong_keystrokes, mode, lines)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      new Date(session.startedAt).toISOString(),
      new Date(session.completedAt).toISOString(),
      session.durationSeconds,
      session.wpm,
      session.rawWpm,
      session.accuracy,
      session.totalKeystrokes,
      session.correctKeystrokes,
      session.wrongKeystrokes,
      session.mode,
      session.lines
    ])
    
    await updateDailyStats(session.completedAt, session.durationSeconds, session.wpm)
    await loadDashboardStats()
    await loadRecentSessions()
    
    return result.lastInsertId
  }

  const updateDailyStats = async (date: number, duration: number, wpm: number) => {
    const db = getDatabase()
    const dateStr = new Date(date).toISOString().split('T')[0]
    
    await db.execute(`
      INSERT INTO daily_stats (date, session_count, total_time_seconds, avg_wpm)
      VALUES (?, 1, ?, ?)
      ON CONFLICT(date) DO UPDATE SET
        session_count = session_count + 1,
        total_time_seconds = total_time_seconds + ?,
        avg_wpm = (avg_wpm * session_count + ?) / (session_count + 1)
    `, [dateStr, duration, wpm, duration, wpm])
  }

  const saveKeyStats = async (sessionId: number, keyStats: Map<string, { count: number; errors: number; totalTime: number }>) => {
    const db = getDatabase()
    
    for (const [keyChar, stats] of keyStats) {
      const avgTime = stats.count > 0 ? stats.totalTime / stats.count : 0
      await db.execute(`
        INSERT INTO key_stats (session_id, key_char, press_count, error_count, avg_response_time_ms)
        VALUES (?, ?, ?, ?, ?)
      `, [sessionId, keyChar, stats.count, stats.errors, avgTime])
    }
  }

  return {
    dashboardStats,
    recentSessions,
    slowestKeys,
    fastestKeys,
    dailyActivity,
    initStats,
    loadDashboardStats,
    saveSession,
    saveKeyStats
  }
})