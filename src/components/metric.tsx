import { StyleSheet, View } from 'react-native';
import { AppText } from './app-text';

type Props = { label: string; value: string; accent?: string; compact?: boolean };

export function Metric({ label, value, accent, compact }: Props) {
  return (
    <View style={[styles.container, compact && styles.compact]} accessible accessibilityLabel={`${label}: ${value}`}>
      <AppText variant="meta" muted>{label}</AppText>
      <AppText variant={compact ? 'heading' : 'title'} tabular style={accent ? { color: accent } : undefined}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({ container: { gap: 4 }, compact: { minWidth: 88 } });
