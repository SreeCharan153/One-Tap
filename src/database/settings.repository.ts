import { getDatabase } from './client';
import type { Settings } from '@/types';

type SettingsRow = {
  daily_baseline: number;
  unit_price: number;
  price_per_pack: number | null;
  cigarettes_per_pack: number;
  currency: string;
  daily_goal: number;
  onboarding_date: string;
  notification_enabled: number;
  widget_enabled: number;
  theme: Settings['theme'];
};

const mapRow = (row: SettingsRow): Settings => ({
  cigarettesPerDay: row.daily_baseline,
  unitPrice: row.unit_price,
  pricePerPack: row.price_per_pack,
  cigarettesPerPack: row.cigarettes_per_pack,
  currency: row.currency,
  dailyGoal: row.daily_goal,
  onboardingDate: row.onboarding_date,
  notificationsEnabled: Boolean(row.notification_enabled),
  widgetEnabled: Boolean(row.widget_enabled),
  theme: row.theme,
});

export async function getSettings(): Promise<Settings | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<SettingsRow>('SELECT * FROM settings WHERE id = 1');
  return row ? mapRow(row) : null;
}

export async function saveSettings(settings: Settings): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO settings (
      id, daily_baseline, unit_price, price_per_pack, cigarettes_per_pack, currency,
      daily_goal, onboarding_date, notification_enabled, widget_enabled, theme, updated_at
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      daily_baseline=excluded.daily_baseline, unit_price=excluded.unit_price,
      price_per_pack=excluded.price_per_pack, cigarettes_per_pack=excluded.cigarettes_per_pack,
      currency=excluded.currency, daily_goal=excluded.daily_goal,
      notification_enabled=excluded.notification_enabled, widget_enabled=excluded.widget_enabled,
      theme=excluded.theme, updated_at=excluded.updated_at`,
    settings.cigarettesPerDay,
    settings.unitPrice,
    settings.pricePerPack,
    settings.cigarettesPerPack,
    settings.currency,
    settings.dailyGoal,
    settings.onboardingDate,
    settings.notificationsEnabled ? 1 : 0,
    settings.widgetEnabled ? 1 : 0,
    settings.theme,
    Date.now(),
  );
}
