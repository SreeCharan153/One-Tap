import { Text, type TextProps, StyleSheet } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

type Variant = 'display' | 'title' | 'heading' | 'body' | 'label' | 'meta';
type Props = TextProps & { variant?: Variant; muted?: boolean; tabular?: boolean };

export function AppText({ variant = 'body', muted, tabular, style, ...props }: Props) {
  const theme = useTheme();
  return (
    <Text
      allowFontScaling
      maxFontSizeMultiplier={1.6}
      style={[
        styles.base,
        styles[variant],
        { color: muted ? theme.muted : theme.text },
        tabular && styles.tabular,
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  base: { fontFamily: 'sans-serif' },
  display: { fontSize: 40, lineHeight: 44, fontWeight: '700', letterSpacing: -1 },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.4 },
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
  meta: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  tabular: { fontVariant: ['tabular-nums'] },
});
