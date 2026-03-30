import { create } from 'zustand';
import { getCurrentWeekStart } from '@/lib/dates';

interface UIState {
  selectedWeekStart: Date;
  selectedDayIndex: number;
  activeTab: 'board' | 'foods' | 'reports';
  setSelectedWeekStart: (date: Date) => void;
  setSelectedDayIndex: (index: number) => void;
  setActiveTab: (tab: 'board' | 'foods' | 'reports') => void;
}

export const useUIStore = create<UIState>((set) => ({
  selectedWeekStart: getCurrentWeekStart(),
  selectedDayIndex: new Date().getDay() === 0 ? 6 : new Date().getDay() - 1,
  activeTab: 'board',
  setSelectedWeekStart: (date) => set({ selectedWeekStart: date }),
  setSelectedDayIndex: (index) => set({ selectedDayIndex: index }),
  setActiveTab: (tab) => set({ activeTab: tab }),
}));
