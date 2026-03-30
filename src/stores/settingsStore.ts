import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsState {
  mockDataLoaded: boolean;
  lastBackupDate: string | null;
  hasCompletedOnboarding: boolean;
  setMockDataLoaded: (loaded: boolean) => void;
  setLastBackupDate: (date: string) => void;
  setHasCompletedOnboarding: (completed: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      mockDataLoaded: false,
      lastBackupDate: null,
      hasCompletedOnboarding: false,
      setMockDataLoaded: (loaded) => set({ mockDataLoaded: loaded }),
      setLastBackupDate: (date) => set({ lastBackupDate: date }),
      setHasCompletedOnboarding: (completed) => set({ hasCompletedOnboarding: completed }),
    }),
    { name: 'food-tracker-settings' }
  )
);
