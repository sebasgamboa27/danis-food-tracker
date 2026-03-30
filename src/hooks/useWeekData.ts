import { useMealEntries } from './useMealEntries';
import { getWeekDays, formatDate } from '@/lib/dates';
import type { MealEntry } from '@/types';

export interface DayData {
  date: Date;
  dateStr: string;
  meals: MealEntry[];
}

export function useWeekData(weekStart: Date): DayData[] {
  const days = getWeekDays(weekStart);
  const startStr = formatDate(days[0]);
  const endStr = formatDate(days[6]);
  const entries = useMealEntries(startStr, endStr);

  return days.map((date) => {
    const dateStr = formatDate(date);
    const dayMeals = entries
      .filter((e) => e.date === dateStr)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

    return { date, dateStr, meals: dayMeals };
  });
}
