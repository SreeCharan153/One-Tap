import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { z } from 'zod';

import { AppText } from '@/components/app-text';
import { FormField } from '@/components/form-field';
import { Screen } from '@/components/screen';
import { currencies, radius, spacing, touchTarget } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { requestNotificationPermission } from '@/notifications/permissions';
import { useAppStore } from '@/store/use-app-store';
import { toLocalDate } from '@/utils/date';

const schema = z.object({
  cigarettesPerDay: z.string().refine((v) => Number(v) > 0 && Number(v) <= 200, 'Enter 1–200'),
  mode: z.enum(['each', 'pack']),
  price: z.string().refine((v) => Number(v) >= 0, 'Enter a valid price'),
  cigarettesPerPack: z.string().refine((v) => Number(v) > 0 && Number(v) <= 100, 'Enter 1–100'),
  currency: z.string().length(3),
  dailyGoal: z.string().refine((v) => Number(v) >= 0 && Number(v) <= 200, 'Enter 0–200'),
});
type FormValues = z.infer<typeof schema>;

export default function OnboardingScreen() {
  const theme = useTheme();
  const complete = useAppStore((state) => state.completeOnboarding);
  const [saving, setSaving] = useState(false);
  const { control, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { cigarettesPerDay: '10', mode: 'pack', price: '', cigarettesPerPack: '20', currency: 'INR', dailyGoal: '8' },
  });
  const mode = watch('mode');
  const currency = watch('currency');
  const submit = handleSubmit(async (values) => {
    setSaving(true);
    try {
      const packSize = Number(values.cigarettesPerPack);
      const rawPrice = Number(values.price);
      const permission = await requestNotificationPermission();
      await complete({
        cigarettesPerDay: Number(values.cigarettesPerDay),
        unitPrice: values.mode === 'each' ? rawPrice : rawPrice / packSize,
        pricePerPack: values.mode === 'pack' ? rawPrice : null,
        cigarettesPerPack: packSize,
        currency: values.currency,
        dailyGoal: Number(values.dailyGoal),
        onboardingDate: toLocalDate(),
        notificationsEnabled: permission,
        widgetEnabled: true,
        theme: 'system',
      });
      router.replace('/(tabs)');
    } finally { setSaving(false); }
  });

  return (
    <Screen>
      <View style={styles.intro}>
        <View style={[styles.mark, { backgroundColor: theme.primary }]}><AppText variant="title" style={{ color: theme.primaryInk }}>1</AppText></View>
        <AppText variant="title">Set your baseline</AppText>
        <AppText muted>One tap will record the time and cost. These values make savings and reduction calculations accurate.</AppText>
      </View>
      <View style={styles.form}>
        <Controller control={control} name="cigarettesPerDay" render={({ field }) => <FormField label="Cigarettes per day" value={field.value} onChangeText={field.onChange} keyboardType="number-pad" error={errors.cigarettesPerDay?.message} />} />
        <View style={styles.segment}>
          {(['pack', 'each'] as const).map((item) => <Pressable key={item} onPress={() => setValue('mode', item)} style={[styles.segmentItem, { backgroundColor: mode === item ? theme.primary : theme.surface }]}><AppText variant="label" style={mode === item ? { color: theme.primaryInk } : undefined}>{item === 'pack' ? 'Price per pack' : 'Price each'}</AppText></Pressable>)}
        </View>
        <Controller control={control} name="price" render={({ field }) => <FormField label={mode === 'pack' ? 'Pack price' : 'Price per cigarette'} value={field.value} onChangeText={field.onChange} keyboardType="decimal-pad" error={errors.price?.message} suffix={currency} />} />
        {mode === 'pack' ? <Controller control={control} name="cigarettesPerPack" render={({ field }) => <FormField label="Cigarettes per pack" value={field.value} onChangeText={field.onChange} keyboardType="number-pad" error={errors.cigarettesPerPack?.message} />} /> : null}
        <AppText variant="label">Currency</AppText>
        <View style={styles.currencyWrap}>{currencies.map((item) => <Pressable key={item} onPress={() => setValue('currency', item)} style={[styles.currency, { backgroundColor: currency === item ? theme.elevated : theme.surface, borderColor: currency === item ? theme.primary : theme.divider }]}><AppText variant="label">{item}</AppText></Pressable>)}</View>
        <Controller control={control} name="dailyGoal" render={({ field }) => <FormField label="Daily reduction goal" value={field.value} onChangeText={field.onChange} keyboardType="number-pad" error={errors.dailyGoal?.message} suffix="per day" />} />
        <Pressable disabled={saving} onPress={() => void submit()} style={({ pressed }) => [styles.continue, { backgroundColor: theme.primary }, pressed && { opacity: 0.8 }]}><AppText variant="label" style={{ color: theme.primaryInk }}>{saving ? 'Setting up…' : 'Start tracking'}</AppText></Pressable>
        <AppText variant="meta" muted style={styles.privacy}>Stored only on this device. No account or network connection.</AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { gap: 12, paddingTop: 40, paddingBottom: 32 }, mark: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  form: { gap: 18 }, segment: { flexDirection: 'row', gap: 8 }, segmentItem: { flex: 1, minHeight: touchTarget, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  currencyWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, currency: { minWidth: 64, paddingHorizontal: 14, height: 44, borderRadius: radius.md, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  continue: { height: 56, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', marginTop: spacing.sm }, privacy: { textAlign: 'center' },
});
