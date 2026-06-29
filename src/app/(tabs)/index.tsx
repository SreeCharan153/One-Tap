import { StyleSheet, View } from 'react-native';
import { format, parseISO } from 'date-fns';

import { AppText } from '@/components/app-text';
import { BarChart } from '@/components/bar-chart';
import { Metric } from '@/components/metric';
import { ProgressRing } from '@/components/progress-ring';
import { QuickLogButton } from '@/components/quick-log-button';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useAppStore } from '@/store/use-app-store';
import { formatMoney } from '@/utils/format';

export default function DashboardScreen() {
  const theme = useTheme();
  const settings = useAppStore((state) => state.settings);
  const snapshot = useAppStore((state) => state.snapshot);
  const quickLog = useAppStore((state) => state.quickLog);
  if (!settings || !snapshot) return null;
  const week = snapshot.daily.slice(-7);
  const monthCount = snapshot.daily.reduce((sum, day) => sum + day.count, 0);
  const weekCount = week.reduce((sum, day) => sum + day.count, 0);

  return (
    <Screen title="Today" subtitle={format(new Date(), 'EEEE, d MMMM')}>
      <View style={styles.hero}>
        <ProgressRing value={snapshot.todayCount} goal={settings.dailyGoal} />
        <View style={styles.heroMetrics}>
          <Metric compact label="SPENT" value={formatMoney(snapshot.todaySpent, settings.currency)} />
          <Metric compact label="SAVED" value={formatMoney(snapshot.todaySaved, settings.currency)} accent={theme.savings} />
        </View>
      </View>

      <View style={styles.logRow}>
        <View style={styles.streakCopy}>
          <AppText variant="heading" tabular>{snapshot.currentStreak} day streak</AppText>
          <AppText muted>At or below {settings.dailyGoal} per day</AppText>
        </View>
        <QuickLogButton onPress={quickLog} />
      </View>

      <Section title="This week">
        <BarChart data={week.map((day) => ({ label: format(parseISO(day.date), 'EEEEE'), value: day.count }))} />
        <View style={styles.summaryRow}>
          <Metric compact label="7 DAYS" value={`${weekCount}`} />
          <Metric compact label="AVERAGE" value={(weekCount / 7).toFixed(1)} />
          <Metric compact label="BEST STREAK" value={`${snapshot.longestStreak}d`} />
        </View>
      </Section>

      <Section title="Month at a glance">
        <View style={styles.summaryRow}>
          <Metric label="CIGARETTES" value={`${monthCount}`} />
          <Metric label="REDUCTION" value={`${Math.round(snapshot.reductionPercentage)}%`} accent={theme.savings} />
        </View>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: spacing.xl, paddingBottom: 28 },
  heroMetrics: { width: '100%', flexDirection: 'row', justifyContent: 'space-around' },
  logRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32, gap: 16 },
  streakCopy: { flex: 1, gap: 2 }, summaryRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginTop: 20 },
});
