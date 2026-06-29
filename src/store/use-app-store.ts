import { create } from 'zustand';

import { getDashboardSnapshot, getTimeline, logCigarette } from '@/database/logs.repository';
import { getSettings, saveSettings } from '@/database/settings.repository';
import { syncNativeSurfaces } from '@/services/native-surfaces';
import type { CigaretteLog, DashboardSnapshot, Settings } from '@/types';

type AppState = {
  initialized: boolean;
  loading: boolean;
  bootstrapError: string | null;
  settings: Settings | null;
  snapshot: DashboardSnapshot | null;
  timeline: CigaretteLog[];
  bootstrap: () => Promise<void>;
  refresh: () => Promise<void>;
  completeOnboarding: (settings: Settings) => Promise<void>;
  updateSettings: (settings: Settings) => Promise<void>;
  quickLog: () => Promise<void>;
};

export const useAppStore = create<AppState>((set, get) => ({
  initialized: false,
  loading: true,
  bootstrapError: null,
  settings: null,
  snapshot: null,
  timeline: [],
  bootstrap: async () => {
    set({ initialized: false, loading: true, bootstrapError: null });
    try {
      const settings = await getSettings();
      if (!settings) {
        set({ initialized: true, loading: false, settings: null, snapshot: null, timeline: [] });
        return;
      }

      const [snapshot, timeline] = await Promise.all([
        getDashboardSnapshot(settings),
        getTimeline(),
      ]);
      set({ initialized: true, loading: false, settings, snapshot, timeline });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown startup error';
      console.error('OneTap bootstrap failed', error);
      set({ initialized: false, loading: false, bootstrapError: message });
    }
  },
  refresh: async () => {
    const settings = await getSettings();
    if (!settings) return;
    const [snapshot, timeline] = await Promise.all([getDashboardSnapshot(settings), getTimeline()]);
    set({ settings, snapshot, timeline });
  },
  completeOnboarding: async (settings) => {
    await saveSettings(settings);
    set({ settings });
    await get().refresh();
    await syncNativeSurfaces();
  },
  updateSettings: async (settings) => {
    await saveSettings(settings);
    set({ settings });
    await get().refresh();
    await syncNativeSurfaces();
  },
  quickLog: async () => {
    const settings = get().settings;
    if (!settings) return;
    await logCigarette(settings.unitPrice);
    await Promise.all([get().refresh(), syncNativeSurfaces()]);
  },
}));
