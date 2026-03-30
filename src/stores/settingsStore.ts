import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CustomCategory } from '@/types';

interface SettingsState {
  mockDataLoaded: boolean;
  lastBackupDate: string | null;
  hasCompletedOnboarding: boolean;
  customCategories: CustomCategory[];
  setMockDataLoaded: (loaded: boolean) => void;
  setLastBackupDate: (date: string) => void;
  setHasCompletedOnboarding: (completed: boolean) => void;
  addCustomCategory: (category: CustomCategory) => void;
  removeCustomCategory: (key: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      mockDataLoaded: false,
      lastBackupDate: null,
      hasCompletedOnboarding: false,
      customCategories: [],
      setMockDataLoaded: (loaded) => set({ mockDataLoaded: loaded }),
      setLastBackupDate: (date) => set({ lastBackupDate: date }),
      setHasCompletedOnboarding: (completed) => set({ hasCompletedOnboarding: completed }),
      addCustomCategory: (category) =>
        set((state) => ({
          customCategories: [...state.customCategories, category],
        })),
      removeCustomCategory: (key) =>
        set((state) => ({
          customCategories: state.customCategories.filter((c) => c.key !== key),
        })),
    }),
    { name: 'food-tracker-settings' }
  )
);
