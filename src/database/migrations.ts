import type { SQLiteDatabase } from 'expo-sqlite';

const DATABASE_VERSION = 1;

export async function migrateDatabase(db: SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  if ((row?.user_version ?? 0) >= DATABASE_VERSION) return;

  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      daily_baseline INTEGER NOT NULL,
      unit_price REAL NOT NULL,
      price_per_pack REAL,
      cigarettes_per_pack INTEGER NOT NULL,
      currency TEXT NOT NULL,
      daily_goal INTEGER NOT NULL,
      onboarding_date TEXT NOT NULL,
      notification_enabled INTEGER NOT NULL DEFAULT 1,
      widget_enabled INTEGER NOT NULL DEFAULT 1,
      theme TEXT NOT NULL DEFAULT 'system',
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cigarette_logs (
      id TEXT PRIMARY KEY NOT NULL,
      timestamp INTEGER NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      price REAL NOT NULL,
      daily_count INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_logs_date ON cigarette_logs(date);
    CREATE INDEX IF NOT EXISTS idx_logs_timestamp ON cigarette_logs(timestamp);

    CREATE TABLE IF NOT EXISTS challenges (
      id TEXT PRIMARY KEY NOT NULL,
      target_per_day INTEGER NOT NULL,
      starts_on TEXT NOT NULL,
      ends_on TEXT,
      completed INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );

    PRAGMA user_version = ${DATABASE_VERSION};
  `);
}
