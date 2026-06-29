import { Redirect } from 'expo-router';
import { useAppStore } from '@/store/use-app-store';

export default function Entry() {
  const settings = useAppStore((state) => state.settings);
  return <Redirect href={settings ? '/(tabs)' : '/onboarding'} />;
}
