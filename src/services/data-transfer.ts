import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { z } from 'zod';

import { getAllLogs, replaceAllLogs } from '@/database/logs.repository';
import { getSettings, saveSettings } from '@/database/settings.repository';

const logSchema = z.object({
  id: z.string(), timestamp: z.number(), date: z.string(), time: z.string(),
  price: z.number(), dailyCount: z.number().int().positive(),
});

const importSchema = z.object({
  version: z.literal(1),
  exportedAt: z.string(),
  settings: z.object({
    cigarettesPerDay: z.number(), unitPrice: z.number(), pricePerPack: z.number().nullable(),
    cigarettesPerPack: z.number(), currency: z.string(), dailyGoal: z.number(),
    onboardingDate: z.string(), notificationsEnabled: z.boolean(), widgetEnabled: z.boolean(),
    theme: z.enum(['system', 'dark', 'light']),
  }),
  logs: z.array(logSchema),
});

function csvEscape(value: string | number): string {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

async function shareFile(name: string, content: string, mimeType: string): Promise<void> {
  const file = new File(Paths.cache, name);
  file.create({ overwrite: true });
  file.write(content);
  await Sharing.shareAsync(file.uri, { mimeType, dialogTitle: 'Export OneTap data' });
}

export async function exportJson(): Promise<void> {
  const [settings, logs] = await Promise.all([getSettings(), getAllLogs()]);
  if (!settings) throw new Error('Complete setup before exporting.');
  await shareFile(
    `onetap-${new Date().toISOString().slice(0, 10)}.json`,
    JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), settings, logs }, null, 2),
    'application/json',
  );
}

export async function exportCsv(): Promise<void> {
  const logs = await getAllLogs();
  const rows = [
    ['id', 'timestamp', 'date', 'time', 'price', 'dailyCount'],
    ...logs.map((log) => [log.id, log.timestamp, log.date, log.time, log.price, log.dailyCount]),
  ];
  await shareFile(
    `onetap-${new Date().toISOString().slice(0, 10)}.csv`,
    rows.map((row) => row.map(csvEscape).join(',')).join('\n'),
    'text/csv',
  );
}

export async function importJson(): Promise<number> {
  const result = await DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true });
  if (result.canceled) return 0;
  const content = await new File(result.assets[0].uri).text();
  const parsed = importSchema.parse(JSON.parse(content));
  await replaceAllLogs(parsed.logs);
  await saveSettings(parsed.settings);
  return parsed.logs.length;
}
