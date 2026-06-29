import { differenceInCalendarDays, eachDayOfInterval, parseISO } from 'date-fns';

import { getDatabase } from './client';
import { daysAgo, toLocalDate, toLocalTime } from '@/utils/date';
import type { CigaretteLog, DailyAggregate, DashboardSnapshot, Settings } from '@/types';

type LogRow = {
  id: string;
  timestamp: number;
  date: string;
  time: string;
  price: number;
  daily_count: number;
};

const mapLog = (row: LogRow): CigaretteLog => ({ ...row, dailyCount: row.daily_count });

export async function logCigarette(unitPrice: number): Promise<CigaretteLog> {
  const db = await getDatabase();
  const timestamp = Date.now();
  const date = toLocalDate(timestamp);
  const time = toLocalTime(timestamp);
  const id = `${timestamp}-${Math.random().toString(36).slice(2, 10)}`;

  let created: CigaretteLog | null = null;
  await db.withExclusiveTransactionAsync(async (txn) => {
    const countRow = await txn.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) AS count FROM cigarette_logs WHERE date = ?',
      date,
    );
    const dailyCount = (countRow?.count ?? 0) + 1;
    await txn.runAsync(
      `INSERT INTO cigarette_logs (id, timestamp, date, time, price, daily_count)
       VALUES (?, ?, ?, ?, ?, ?)`,
      id,
      timestamp,
      date,
      time,
      unitPrice,
      dailyCount,
    );
    created = { id, timestamp, date, time, price: unitPrice, dailyCount };
  });
  if (!created) throw new Error('Could not create cigarette log.');
  return created;
}

export async function deleteLog(id: string): Promise<void> {
  const db = await getDatabase();
  await db.withExclusiveTransactionAsync(async (txn) => {
    const row = await txn.getFirstAsync<{ date: string }>(
      'SELECT date FROM cigarette_logs WHERE id = ?',
      id,
    );
    await txn.runAsync('DELETE FROM cigarette_logs WHERE id = ?', id);
    if (row) {
      const rows = await txn.getAllAsync<{ id: string }>(
        'SELECT id FROM cigarette_logs WHERE date = ? ORDER BY timestamp ASC',
        row.date,
      );
      for (let index = 0; index < rows.length; index += 1) {
        await txn.runAsync(
          'UPDATE cigarette_logs SET daily_count = ? WHERE id = ?',
          index + 1,
          rows[index].id,
        );
      }
    }
  });
}

export async function getTimeline(limit = 250): Promise<CigaretteLog[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<LogRow>(
    'SELECT * FROM cigarette_logs ORDER BY timestamp DESC LIMIT ?',
    limit,
  );
  return rows.map(mapLog);
}

export async function getAllLogs(): Promise<CigaretteLog[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<LogRow>('SELECT * FROM cigarette_logs ORDER BY timestamp ASC');
  return rows.map(mapLog);
}

export async function replaceAllLogs(logs: CigaretteLog[]): Promise<void> {
  const db = await getDatabase();
  await db.withExclusiveTransactionAsync(async (txn) => {
    await txn.runAsync('DELETE FROM cigarette_logs');
    for (const log of logs) {
      await txn.runAsync(
        `INSERT INTO cigarette_logs (id, timestamp, date, time, price, daily_count)
         VALUES (?, ?, ?, ?, ?, ?)`,
        log.id,
        log.timestamp,
        log.date,
        log.time,
        log.price,
        log.dailyCount,
      );
    }
  });
}

export async function getDashboardSnapshot(settings: Settings): Promise<DashboardSnapshot> {
  const db = await getDatabase();
  const startDate = daysAgo(29);
  const rows = await db.getAllAsync<{ date: string; count: number; spent: number }>(
    `SELECT date, COUNT(*) AS count, COALESCE(SUM(price), 0) AS spent
     FROM cigarette_logs WHERE date >= ? GROUP BY date ORDER BY date`,
    startDate,
  );
  const byDate = new Map(rows.map((row) => [row.date, row]));
  const range = eachDayOfInterval({ start: parseISO(startDate), end: new Date() });
  const daily: DailyAggregate[] = range.map((day) => {
    const date = toLocalDate(day);
    const row = byDate.get(date);
    const count = row?.count ?? 0;
    return {
      date,
      count,
      spent: row?.spent ?? 0,
      saved: Math.max(0, settings.cigarettesPerDay - count) * settings.unitPrice,
    };
  });
  const all = await db.getAllAsync<Pick<LogRow, 'timestamp' | 'time'>>(
    'SELECT timestamp, time FROM cigarette_logs ORDER BY timestamp ASC',
  );
  const hourly = Array.from({ length: 24 }, () => 0);
  all.forEach((log) => {
    const hour = Number(log.time.slice(0, 2));
    if (Number.isInteger(hour) && hour >= 0 && hour < 24) hourly[hour] += 1;
  });

  const daysSinceStart = Math.max(
    1,
    differenceInCalendarDays(new Date(), parseISO(settings.onboardingDate)) + 1,
  );
  const totalCigarettes = all.length;
  const averagePerDay = totalCigarettes / daysSinceStart;
  let longestSmokeFreeMinutes = 0;
  for (let index = 1; index < all.length; index += 1) {
    longestSmokeFreeMinutes = Math.max(
      longestSmokeFreeMinutes,
      (all[index].timestamp - all[index - 1].timestamp) / 60000,
    );
  }
  if (all.length) {
    longestSmokeFreeMinutes = Math.max(
      longestSmokeFreeMinutes,
      (Date.now() - all[all.length - 1].timestamp) / 60000,
    );
  }

  const allDayRows = await db.getAllAsync<{ date: string; count: number }>(
    'SELECT date, COUNT(*) AS count FROM cigarette_logs WHERE date >= ? GROUP BY date',
    settings.onboardingDate,
  );
  const allCounts = new Map(allDayRows.map((row) => [row.date, row.count]));
  const compliance = eachDayOfInterval({ start: parseISO(settings.onboardingDate), end: new Date() })
    .map((day) => (allCounts.get(toLocalDate(day)) ?? 0) <= settings.dailyGoal);
  let currentStreak = 0;
  for (let index = compliance.length - 1; index >= 0 && compliance[index]; index -= 1) currentStreak += 1;
  let longestStreak = 0;
  let run = 0;
  compliance.forEach((met) => {
    run = met ? run + 1 : 0;
    longestStreak = Math.max(longestStreak, run);
  });

  const today = daily[daily.length - 1];
  return {
    todayCount: today.count,
    todaySpent: today.spent,
    todaySaved: today.saved,
    currentStreak,
    longestStreak,
    averagePerDay,
    totalCigarettes,
    longestSmokeFreeMinutes,
    reductionPercentage:
      settings.cigarettesPerDay > 0
        ? Math.max(0, ((settings.cigarettesPerDay - averagePerDay) / settings.cigarettesPerDay) * 100)
        : 0,
    daily,
    hourly,
  };
}

export async function resetDatabase(): Promise<void> {
  const db = await getDatabase();
  await db.execAsync('DELETE FROM cigarette_logs; DELETE FROM challenges; DELETE FROM settings;');
}
