import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { AppText } from './app-text';
import { useTheme } from '@/hooks/use-theme';

type Props = { onPress: () => Promise<void>; labeled?: boolean };

export function QuickLogButton({ onPress, labeled }: Props) {
  const theme = useTheme();
  const [busy, setBusy] = useState(false);
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const handlePress = async () => {
    if (busy) return;
    setBusy(true);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try { await onPress(); } finally { setBusy(false); }
  };
  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        accessibilityRole="button" accessibilityLabel="Log cigarette" accessibilityHint="Logs one cigarette immediately"
        disabled={busy} onPress={() => void handlePress()}
        onPressIn={() => { scale.value = withTiming(0.94, { duration: 120, reduceMotion: ReduceMotion.System }); }}
        onPressOut={() => { scale.value = withTiming(1, { duration: 180, reduceMotion: ReduceMotion.System }); }}
        style={[styles.button, { backgroundColor: theme.primary }, busy && styles.busy]}>
        <View style={styles.content}>
          <MaterialCommunityIcons name="plus" size={34} color={theme.primaryInk} />
          {labeled ? <AppText variant="label" style={{ color: theme.primaryInk }}>Log cigarette</AppText> : null}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: { minWidth: 72, height: 72, borderRadius: 999, paddingHorizontal: 20, justifyContent: 'center', alignItems: 'center' },
  content: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  busy: { opacity: 0.72 },
});
