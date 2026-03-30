import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db/database';
import type { MealEntry, MealType } from '@/types';
import { generateId } from '@/lib/utils';

export function useMealEntries(startDate: string, endDate: string) {
  return useLiveQuery(async () => {
    return db.mealEntries
      .where('date')
      .between(startDate, endDate, true, true)
      .toArray();
  }, [startDate, endDate]) ?? [];
}

export function useMealsForDate(date: string) {
  return useLiveQuery(async () => {
    return db.mealEntries.where('date').equals(date).toArray();
  }, [date]) ?? [];
}

const DEFAULT_SORT_ORDER: Record<MealType, number> = {
  breakfast: 0,
  lunch: 100,
  snack: 200,
  dinner: 300,
};

export async function addMealEntry(
  entry: Omit<MealEntry, 'id' | 'createdAt' | 'sortOrder'>
): Promise<string> {
  // Find the max sortOrder for this date so new meals go at the end
  const existing = await db.mealEntries.where('date').equals(entry.date).toArray();
  const maxSort = existing.length > 0
    ? Math.max(...existing.map((e) => e.sortOrder ?? 0))
    : -1;

  // If the day is empty, use the default sort order; otherwise append after the last entry
  const sortOrder = existing.length === 0
    ? DEFAULT_SORT_ORDER[entry.mealType]
    : maxSort + 100;

  const id = generateId();
  await db.mealEntries.add({
    ...entry,
    id,
    sortOrder,
    createdAt: new Date().toISOString(),
  });
  return id;
}

export async function updateMealEntry(id: string, updates: Partial<MealEntry>): Promise<void> {
  await db.mealEntries.update(id, updates);
}

export async function deleteMealEntry(id: string): Promise<void> {
  await db.mealEntries.delete(id);
}

export async function reorderMeals(orderedIds: string[]): Promise<void> {
  await db.transaction('rw', db.mealEntries, async () => {
    for (let i = 0; i < orderedIds.length; i++) {
      await db.mealEntries.update(orderedIds[i], { sortOrder: i * 100 });
    }
  });
}

export async function getMealForDateAndType(
  date: string,
  mealType: MealType
): Promise<MealEntry | undefined> {
  return db.mealEntries
    .where('date')
    .equals(date)
    .filter((m) => m.mealType === mealType)
    .first();
}
