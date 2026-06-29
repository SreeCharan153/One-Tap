import { StyleSheet, View } from 'react-native';
import { format, parseISO } from 'date-fns';

import { BarChart } from '@/components/bar-chart';
import { Metric } from '@/components/metric';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { useTheme } from '@/hooks/use-theme';
import { useAppStore } from '@/store/use-app-store';
import { formatDuration, formatMoney } from '@/utils/format';

export default function StatisticsScreen() {
  const theme = useTheme();
  const settings = useAppStore((state) => state.settings);
  const snapshot = useAppStore((state) => state.snapshot);
  if (!settings || !snapshot) return null;
  const last7 = snapshot.daily.slice(-7);
  const weeks = Array.from({ length: 4 }, (_, index) => {
    const segment = snapshot.daily.slice(-(index + 1) * 7, -index * 7 || undefined);
    return { label: `W${4 - index}`, value: segment.reduce((sum, day) => sum + day.count, 0) };
  }).reverse();
  const hourData = snapshot.hourly.map((value, hour) => ({ hour, value })).filter((item) => item.value > 0);
  const commonHour = hourData.sort((a, b) => b.value - a.value)[0]?.hour;
  const spent = snapshot.daily.reduce((sum, day) => sum + day.spent, 0);
  const saved = snapshot.daily.reduce((sum, day) => sum + day.saved, 0);
  const hourBuckets = [
    { label: 'Night', value: snapshot.hourly.slice(0, 6).reduce((a, b) => a + b, 0) },
    { label: 'Morning', value: snapshot.hourly.slice(6, 12).reduce((a, b) => a + b, 0) },
    { label: 'Afternoon', value: snapshot.hourly.slice(12, 18).reduce((a, b) => a + b, 0) },
    { label: 'Evening', value: snapshot.hourly.slice(18).reduce((a, b) => a + b, 0) },
  ];

  return (
    <Screen title="Statistics" subtitle="Patterns from your local history">
      <Section title="Last 7 days"><BarChart data={last7.map((day) => ({ label: format(parseISO(day.date), 'EEEEE'), value: day.count }))} /></Section>
      <Section title="Four-week trend"><BarChart data={weeks} /></Section>
      <Section title="Smoking time distribution"><BarChart data={hourBuckets} color={theme.savings} /></Section>
      <Section title="Key measures">
        <View style={styles.grid}>
          <Metric label="AVERAGE / DAY" value={snapshot.averagePerDay.toFixed(1)} />
          <Metric label="COMMON HOUR" value={commonHour === undefined ? '—' : `${String(commonHour).padStart(2, '0')}:00`} />
          <Metric label="30-DAY SPEND" value={formatMoney(spent, settings.currency)} />
          <Metric label="30-DAY SAVED" value={formatMoney(saved, settings.currency)} accent={theme.savings} />
          <Metric label="LONGEST GAP" value={formatDuration(snapshot.longestSmokeFreeMinutes)} />
          <Metric label="REDUCTION" value={`${Math.round(snapshot.reductionPercentage)}%`} />
        </View>
      </Section>
    </Screen>
  );
}
const styles = StyleSheet.create({ grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 24 }, });
