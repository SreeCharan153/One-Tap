import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useAppStore } from '@/store/use-app-store';

export function useAppLifecycle(): void {
  const refresh = useAppStore((state) => state.refresh);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    return () => subscription.remove();
  }, [refresh]);
}
