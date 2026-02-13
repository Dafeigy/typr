import Database from '@tauri-apps/plugin-sql'

let db: Database | null = null

export const initDatabase = async (): Promise<Database> => {
  if (db) return db
  
  db = await Database.load('sqlite:typer.db')
  
  await db.execute(`
    CREATE TABLE IF NOT EXISTS typing_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      completed_at TIMESTAMP,
      duration_seconds INTEGER,
      wpm REAL,
      raw_wpm REAL,
      accuracy REAL,
      total_keystrokes INTEGER,
      correct_keystrokes INTEGER,
      wrong_keystrokes INTEGER,
      mode TEXT,
      lines INTEGER
    )
  `)
  
  await db.execute(`
    CREATE TABLE IF NOT EXISTS key_stats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER,
      key_char TEXT,
      press_count INTEGER DEFAULT 0,
      error_count INTEGER DEFAULT 0,
      avg_response_time_ms REAL,
      FOREIGN KEY (session_id) REFERENCES typing_sessions(id)
    )
  `)
  
  await db.execute(`
    CREATE TABLE IF NOT EXISTS daily_stats (
      date TEXT PRIMARY KEY,
      session_count INTEGER DEFAULT 0,
      total_time_seconds INTEGER DEFAULT 0,
      avg_wpm REAL DEFAULT 0,
      activity_level INTEGER DEFAULT 0
    )
  `)
  
  return db
}

export const getDatabase = (): Database => {
  if (!db) {
    throw new Error('Database not initialized')
  }
  return db
}