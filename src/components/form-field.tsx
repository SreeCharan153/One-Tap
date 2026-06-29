import { StyleSheet, TextInput, View } from 'react-native';
import { AppText } from './app-text';
import { radius, spacing, touchTarget } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  label: string; value: string; onChangeText: (value: string) => void; error?: string;
  suffix?: string; keyboardType?: 'default' | 'decimal-pad' | 'number-pad'; placeholder?: string;
};

export function FormField({ label, value, onChangeText, error, suffix, keyboardType = 'default', placeholder }: Props) {
  const theme = useTheme();
  return (
    <View style={styles.wrap}>
      <AppText variant="label">{label}</AppText>
      <View style={[styles.inputWrap, { backgroundColor: theme.surface, borderColor: error ? theme.danger : theme.divider }]}>
        <TextInput
          value={value} onChangeText={onChangeText} keyboardType={keyboardType} placeholder={placeholder}
          placeholderTextColor={theme.muted} selectionColor={theme.primary}
          style={[styles.input, { color: theme.text }]}
          accessibilityLabel={label}
        />
        {suffix ? <AppText muted>{suffix}</AppText> : null}
      </View>
      {error ? <AppText variant="meta" style={{ color: theme.danger }}>{error}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  inputWrap: { minHeight: touchTarget, borderRadius: radius.md, borderWidth: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md },
  input: { flex: 1, fontSize: 17, paddingVertical: 12 },
});
