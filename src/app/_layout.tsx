import '@/global.css';
import 'react-native-gesture-handler';

import { useEffect } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { useAppLifecycle } from '@/hooks/use-app-lifecycle';
import { useAppStore } from '@/store/use-app-store';
import { useTheme } from '@/hooks/use-theme';

export default function RootLayout() {
  const theme = useTheme();
  const colorScheme = useColorScheme();
  const initialized = useAppStore((state) => state.initialized);
  const bootstrapError = useAppStore((state) => state.bootstrapError);
  const bootstrap = useAppStore((state) => state.bootstrap);
  useAppLifecycle();
  useEffect(() => { void bootstrap(); }, [bootstrap]);

  if (bootstrapError) {
    return (
      <View style={[styles.loading, { backgroundColor: theme.background }]}>
        <Text style={[styles.errorTitle, { color: theme.text }]}>OneTap could not start</Text>
        <Text style={[styles.errorMessage, { color: theme.muted }]}>{bootstrapError}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => void bootstrap()}
          style={[styles.retry, { backgroundColor: theme.primary }]}
        >
          <Text style={[styles.retryText, { color: theme.primaryInk }]}>Try again</Text>
        </Pressable>
      </View>
    );
  }
  if (!initialized) {
    return <View style={[styles.loading, { backgroundColor: theme.background }]}><ActivityIndicator color={theme.primary} /></View>;
  }
  return (
    <>
      <StatusBar style={colorScheme === 'light' ? 'dark' : 'light'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.background }, animation: 'fade' }} />
    </>
  );
}
const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  errorTitle: { fontSize: 20, fontWeight: '600', marginBottom: 8 },
  errorMessage: { fontSize: 15, lineHeight: 22, textAlign: 'center', marginBottom: 20 },
  retry: { minHeight: 48, paddingHorizontal: 20, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  retryText: { fontSize: 14, fontWeight: '600' },
});
