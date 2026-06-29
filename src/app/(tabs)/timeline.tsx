import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { format, fromUnixTime, isToday, isYesterday } from 'date-fns';

import { AppText } from '@/components/app-text';
import { Screen } from '@/components/screen';
import { deleteLog } from '@/database/logs.repository';
import { radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { syncNativeSurfaces } from '@/services/native-surfaces';
import { useAppStore } from '@/store/use-app-store';
import { formatMoney } from '@/utils/format';

function dayLabel(timestamp: number): string {
  const date = fromUnixTime(timestamp / 1000);
  if (isToday(date)) return 'Today';
  if (isYesterday(date)) return 'Yesterday';
  return format(date, 'EEEE, d MMMM');
}

export default function TimelineScreen() {
  const theme = useTheme();
  const logs = useAppStore((state) => state.timeline);
  const settings = useAppStore((state) => state.settings);
  const refresh = useAppStore((state) => state.refresh);
  if (!settings) return null;
  const remove = (id: string) => Alert.alert('Remove this log?', 'This corrects the history and daily count.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Remove', style: 'destructive', onPress: () => void deleteLog(id).then(() => Promise.all([refresh(), syncNativeSurfaces()])) },
  ]);
  let previousDate = '';
  return (
    <Screen title="Timeline" subtitle={`${logs.length} cigarettes in complete history`}>
      {logs.length === 0 ? (
        <View style={styles.empty}><MaterialCommunityIcons name="clock-outline" size={32} color={theme.muted} /><AppText variant="heading">No logs yet</AppText><AppText muted style={styles.emptyCopy}>Use the plus button, widget, or ongoing notification. Each tap appears here.</AppText></View>
      ) : logs.map((log) => {
        const showDate = log.date !== previousDate;
        previousDate = log.date;
        return (
          <View key={log.id}>
            {showDate ? <AppText variant="heading" style={styles.date}>{dayLabel(log.timestamp)}</AppText> : null}
            <View style={[styles.row, { borderBottomColor: theme.divider }]}>
              <View style={[styles.count, { backgroundColor: theme.elevated }]}><AppText variant="label" tabular>{log.dailyCount}</AppText></View>
              <View style={styles.copy}><AppText variant="heading" tabular>{log.time}</AppText><AppText variant="meta" muted>{formatMoney(log.price, settings.currency)}</AppText></View>
              <Pressable accessibilityRole="button" accessibilityLabel={`Remove log at ${log.time}`} hitSlop={10} onPress={() => remove(log.id)} style={styles.remove}><MaterialCommunityIcons name="delete-outline" size={22} color={theme.muted} /></Pressable>
            </View>
          </View>
        );
      })}
    </Screen>
  );
}
const styles = StyleSheet.create({
  date: { marginTop: 8, paddingVertical: 14 }, row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth, gap: 14 },
  count: { width: 36, height: 36, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' }, copy: { flex: 1 }, remove: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', gap: spacing.md, paddingVertical: 80 }, emptyCopy: { textAlign: 'center', maxWidth: 320 },
});
