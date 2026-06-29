import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from './app-text';
import { radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function Section({ title, children }: PropsWithChildren<{ title: string }>) {
  const theme = useTheme();
  return (
    <View style={styles.wrap}>
      <AppText variant="heading">{title}</AppText>
      <View style={[styles.body, { backgroundColor: theme.surface }]}>{children}</View>
    </View>
  );
}
const styles = StyleSheet.create({ wrap: { gap: spacing.md, marginBottom: spacing.xl }, body: { borderRadius: radius.lg, padding: spacing.lg } });
