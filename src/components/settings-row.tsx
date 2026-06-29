import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppText } from './app-text';
import { useTheme } from '@/hooks/use-theme';

type Props = { title: string; subtitle?: string; onPress?: () => void; trailing?: ReactNode; danger?: boolean };
export function SettingsRow({ title, subtitle, onPress, trailing, danger }: Props) {
  const theme = useTheme();
  return (
    <Pressable disabled={!onPress} onPress={onPress} style={({ pressed }) => [styles.row, { borderBottomColor: theme.divider }, pressed && { opacity: 0.7 }]}>
      <View style={styles.copy}><AppText variant="label" style={danger ? { color: theme.danger } : undefined}>{title}</AppText>{subtitle ? <AppText variant="meta" muted>{subtitle}</AppText> : null}</View>
      {trailing ?? (onPress ? <MaterialCommunityIcons name="chevron-right" color={theme.muted} size={22} /> : null)}
    </Pressable>
  );
}
const styles = StyleSheet.create({ row: { minHeight: 58, flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth }, copy: { flex: 1, gap: 2 } });
