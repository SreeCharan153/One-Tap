import { StyleSheet, View } from 'react-native';
import { Metric } from '@/components/metric';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { useTheme } from '@/hooks/use-theme';
import { useAppStore } from '@/store/use-app-store';
import { formatMoney } from '@/utils/format';

export default function CalculatorScreen() {
  const theme = useTheme();
  const settings = useAppStore((state) => state.settings);
  const snapshot = useAppStore((state) => state.snapshot);
  if (!settings || !snapshot) return null;
  const dailySaving = Math.max(0, settings.cigarettesPerDay - snapshot.averagePerDay) * settings.unitPrice;
  const projectedAnnualSpend = snapshot.averagePerDay * settings.unitPrice * 365;
  const money = (value: number) => formatMoney(value, settings.currency);
  return (
    <Screen title="Savings" subtitle="Automatic projections from your baseline">
      <Section title="Today"><View style={styles.row}><Metric label="SPENT" value={money(snapshot.todaySpent)} /><Metric label="SAVED" value={money(snapshot.todaySaved)} accent={theme.savings} /></View></Section>
      <Section title="Projected savings"><View style={styles.grid}><Metric label="WEEKLY" value={money(dailySaving * 7)} /><Metric label="MONTHLY" value={money(dailySaving * 30.44)} /><Metric label="YEARLY" value={money(dailySaving * 365)} accent={theme.savings} /></View></Section>
      <Section title="Consumption"><View style={styles.grid}><Metric label="TOTAL LOGGED" value={`${snapshot.totalCigarettes}`} /><Metric label="DAILY AVERAGE" value={snapshot.averagePerDay.toFixed(1)} /><Metric label="ANNUAL SPEND" value={money(projectedAnnualSpend)} /></View></Section>
    </Screen>
  );
}
const styles = StyleSheet.create({ row: { flexDirection: 'row', justifyContent: 'space-between' }, grid: { gap: 22 } });
