import { useEffect } from 'react';
import { Alert, Pressable, StyleSheet, Switch, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { router } from 'expo-router';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { AppText } from '@/components/app-text';
import { FormField } from '@/components/form-field';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { SettingsRow } from '@/components/settings-row';
import { resetDatabase } from '@/database/logs.repository';
import { ChallengePanel } from '@/features/challenges/challenge-panel';
import { radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { requestNotificationPermission } from '@/notifications/permissions';
import { exportCsv, exportJson, importJson } from '@/services/data-transfer';
import { cancelPersistentNotification, requestPinWidget, syncNativeSurfaces } from '@/services/native-surfaces';
import { useAppStore } from '@/store/use-app-store';

const schema = z.object({
  baseline: z.string().refine((v) => Number(v) > 0, 'Required'),
  packPrice: z.string().refine((v) => Number(v) >= 0, 'Required'),
  packSize: z.string().refine((v) => Number(v) > 0, 'Required'),
  currency: z.string().length(3, 'Use a 3-letter code'),
  goal: z.string().refine((v) => Number(v) >= 0, 'Required'),
});
type Values = z.infer<typeof schema>;

export default function SettingsScreen() {
  const theme = useTheme();
  const settings = useAppStore((state) => state.settings);
  const update = useAppStore((state) => state.updateSettings);
  const refresh = useAppStore((state) => state.refresh);
  const { control, handleSubmit, reset, formState: { errors, isDirty } } = useForm<Values>({ resolver: zodResolver(schema) });
  useEffect(() => {
    if (settings) reset({
      baseline: String(settings.cigarettesPerDay),
      packPrice: String(settings.pricePerPack ?? settings.unitPrice * settings.cigarettesPerPack),
      packSize: String(settings.cigarettesPerPack), currency: settings.currency, goal: String(settings.dailyGoal),
    });
  }, [reset, settings]);
  if (!settings) return null;

  const save = handleSubmit(async (values) => {
    const packSize = Number(values.packSize);
    await update({ ...settings, cigarettesPerDay: Number(values.baseline), pricePerPack: Number(values.packPrice), cigarettesPerPack: packSize, unitPrice: Number(values.packPrice) / packSize, currency: values.currency.toUpperCase(), dailyGoal: Number(values.goal) });
    reset(values);
  });
  const toggleNotifications = async (enabled: boolean) => {
    const granted = !enabled || await requestNotificationPermission();
    if (!granted) return Alert.alert('Notifications are off', 'Allow notifications in Android settings to use the ongoing counter.');
    await update({ ...settings, notificationsEnabled: enabled });
  };
  const run = (action: () => Promise<unknown>, success?: string) => void action().then(() => success && Alert.alert(success)).catch((error: unknown) => Alert.alert('Could not complete action', error instanceof Error ? error.message : 'Unknown error'));
  const confirmReset = () => Alert.alert('Reset OneTap?', 'This permanently deletes settings, challenges, and every cigarette log on this device.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete everything', style: 'destructive', onPress: () => void resetDatabase().then(cancelPersistentNotification).then(() => router.replace('/onboarding')) },
  ]);

  return (
    <Screen title="Settings" subtitle="All changes stay on this device">
      <Section title="Baseline and goal">
        <View style={styles.form}>
          <Controller control={control} name="baseline" render={({ field }) => <FormField label="Cigarettes per day" value={field.value ?? ''} onChangeText={field.onChange} keyboardType="number-pad" error={errors.baseline?.message} />} />
          <Controller control={control} name="packPrice" render={({ field }) => <FormField label="Price per pack" value={field.value ?? ''} onChangeText={field.onChange} keyboardType="decimal-pad" error={errors.packPrice?.message} />} />
          <Controller control={control} name="packSize" render={({ field }) => <FormField label="Cigarettes per pack" value={field.value ?? ''} onChangeText={field.onChange} keyboardType="number-pad" error={errors.packSize?.message} />} />
          <Controller control={control} name="currency" render={({ field }) => <FormField label="Currency" value={field.value ?? ''} onChangeText={field.onChange} error={errors.currency?.message} placeholder="USD" />} />
          <Controller control={control} name="goal" render={({ field }) => <FormField label="Daily goal" value={field.value ?? ''} onChangeText={field.onChange} keyboardType="number-pad" error={errors.goal?.message} />} />
          <Pressable disabled={!isDirty} onPress={() => void save()} style={[styles.save, { backgroundColor: isDirty ? theme.primary : theme.elevated }]}><AppText variant="label" style={isDirty ? { color: theme.primaryInk } : { color: theme.muted }}>Save changes</AppText></Pressable>
        </View>
      </Section>

      <Section title="Reduction challenge"><ChallengePanel /></Section>
      <Section title="Android surfaces">
        <SettingsRow title="Ongoing notification" subtitle="One-tap logging from the notification shade" trailing={<Switch value={settings.notificationsEnabled} onValueChange={(value) => void toggleNotifications(value)} trackColor={{ true: theme.primary }} />} />
        <SettingsRow title="Home screen widget" subtitle="Keep widget data active" trailing={<Switch value={settings.widgetEnabled} onValueChange={(value) => void update({ ...settings, widgetEnabled: value })} trackColor={{ true: theme.primary }} />} />
        <SettingsRow title="Add widget to home screen" subtitle="Android 8 or newer" onPress={() => run(requestPinWidget)} />
      </Section>

      <Section title="Your data">
        <SettingsRow title="Export JSON" subtitle="Full backup including settings" onPress={() => run(exportJson)} />
        <SettingsRow title="Export CSV" subtitle="Spreadsheet-ready log history" onPress={() => run(exportCsv)} />
        <SettingsRow title="Import JSON" subtitle="Replaces local settings and history" onPress={() => run(async () => { const count = await importJson(); await refresh(); await syncNativeSurfaces(); if (count) Alert.alert('Import complete', `${count} logs restored.`); })} />
        <SettingsRow title="Reset app" subtitle="Permanently delete all local data" danger onPress={confirmReset} />
      </Section>
      <AppText variant="meta" muted style={styles.footer}>OneTap 1.0 · Offline by design · No account</AppText>
    </Screen>
  );
}
const styles = StyleSheet.create({ form: { gap: spacing.lg }, save: { minHeight: 52, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' }, footer: { textAlign: 'center', marginBottom: 24 } });
