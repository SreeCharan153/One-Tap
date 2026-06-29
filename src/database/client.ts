import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import { databaseName } from '@/constants/theme';
import { migrateDatabase } from './migrations';

let databasePromise: Promise<SQLiteDatabase> | null = null;

export function getDatabase(): Promise<SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = openDatabaseAsync(databaseName).then(async (db) => {
      await migrateDatabase(db);
      return db;
    });
  }
  return databasePromise;
}
