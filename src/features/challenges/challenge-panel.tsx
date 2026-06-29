import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { createChallenge, getChallenges } from '@/database/challenges.repository';
import { radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Challenge } from '@/types';
import { toLocalDate } from '@/utils/date';
import { useAppStore } from '@/store/use-app-store';

export function ChallengePanel() {
  const theme = useTheme();
  const [items, setItems] = useState<Challenge[]>([]);
  const [target, setTarget] = useState('');
  const settings = useAppStore((state) => state.settings);
  const snapshot = useAppStore((state) => state.snapshot);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const load = () => getChallenges().then(setItems);
  useEffect(() => { void load(); }, []);
  const add = async () => {
    const value = Number(target);
    if (!Number.isInteger(value) || value < 0) return;
    await createChallenge(value, toLocalDate());
    if (settings) await updateSettings({ ...settings, dailyGoal: value });
    setTarget('');
    await load();
  };
  return (
    <View style={styles.wrap}>
      {items.length ? items.slice(0, 4).map((item, index) => (
        <View key={item.id} style={styles.goalRow}>
          <View style={[styles.dot, { backgroundColor: item.completed ? theme.muted : theme.primary }]} />
          <AppText muted={item.completed}>{item.targetPerDay}/day</AppText>
          {index < items.length - 1 ? <AppText muted>↓</AppText> : null}
        </View>
      )) : <AppText muted>No reduction steps yet.</AppText>}
      {items[0] && !items[0].completed && snapshot ? (
        <AppText variant="label" style={{ color: snapshot.todayCount <= items[0].targetPerDay ? theme.savings : theme.danger }}>
          Today: {snapshot.todayCount} / {items[0].targetPerDay}
        </AppText>
      ) : null}
      <View style={styles.addRow}>
        <TextInput value={target} onChangeText={setTarget} keyboardType="number-pad" placeholder="Next target" placeholderTextColor={theme.muted} style={[styles.input, { color: theme.text, backgroundColor: theme.elevated }]} />
        <Pressable onPress={() => void add()} style={[styles.add, { backgroundColor: theme.primary }]}><AppText variant="label" style={{ color: theme.primaryInk }}>Set goal</AppText></Pressable>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({ wrap: { gap: spacing.md }, goalRow: { flexDirection: 'row', alignItems: 'center', gap: 10 }, dot: { width: 10, height: 10, borderRadius: 5 }, addRow: { flexDirection: 'row', gap: 8, marginTop: 6 }, input: { flex: 1, minHeight: 48, borderRadius: radius.md, paddingHorizontal: 12, fontSize: 16 }, add: { minHeight: 48, paddingHorizontal: 16, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' } });
