import { StyleSheet, View } from 'react-native';
import { AppText } from './app-text';
import { useTheme } from '@/hooks/use-theme';

type Item = { label: string; value: number };
type Props = { data: Item[]; height?: number; color?: string };

export function BarChart({ data, height = 128, color }: Props) {
  const theme = useTheme();
  const max = Math.max(1, ...data.map((item) => item.value));
  return (
    <View accessible accessibilityLabel={data.map((item) => `${item.label}: ${item.value}`).join(', ')}>
      <View style={[styles.chart, { height }]}>
        {data.map((item) => (
          <View key={item.label} style={styles.column}>
            <AppText variant="meta" muted tabular>{item.value}</AppText>
            <View style={[styles.bar, { height: Math.max(3, (item.value / max) * (height - 40)), backgroundColor: color ?? theme.primary }]} />
          </View>
        ))}
      </View>
      <View style={styles.labels}>
        {data.map((item) => <AppText key={item.label} variant="meta" muted style={styles.label}>{item.label}</AppText>)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chart: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  column: { flex: 1, height: '100%', justifyContent: 'flex-end', alignItems: 'center', gap: 4 },
  bar: { width: '70%', minWidth: 8, maxWidth: 28, borderRadius: 4 },
  labels: { flexDirection: 'row', gap: 6, marginTop: 6 }, label: { flex: 1, textAlign: 'center' },
});
