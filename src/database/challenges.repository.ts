import { getDatabase } from './client';
import type { Challenge } from '@/types';

type ChallengeRow = {
  id: string;
  target_per_day: number;
  starts_on: string;
  ends_on: string | null;
  completed: number;
};

export async function getChallenges(): Promise<Challenge[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<ChallengeRow>('SELECT * FROM challenges ORDER BY completed ASC, starts_on DESC, created_at DESC');
  return rows.map((row) => ({
    id: row.id,
    targetPerDay: row.target_per_day,
    startsOn: row.starts_on,
    endsOn: row.ends_on,
    completed: Boolean(row.completed),
  }));
}

export async function createChallenge(targetPerDay: number, startsOn: string): Promise<void> {
  const db = await getDatabase();
  const id = `${Date.now()}-goal`;
  await db.withExclusiveTransactionAsync(async (txn) => {
    await txn.runAsync(
      'UPDATE challenges SET completed = 1, ends_on = ? WHERE completed = 0',
      startsOn,
    );
    await txn.runAsync(
      `INSERT INTO challenges (id, target_per_day, starts_on, completed, created_at)
       VALUES (?, ?, ?, 0, ?)`,
      id,
      targetPerDay,
      startsOn,
      Date.now(),
    );
  });
}
