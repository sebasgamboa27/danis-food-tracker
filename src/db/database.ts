import Dexie, { type Table } from 'dexie';
import type { FoodItem, MealEntry } from '@/types';

class FoodTrackerDB extends Dexie {
  foodItems!: Table<FoodItem>;
  mealEntries!: Table<MealEntry>;

  constructor() {
    super('FoodTrackerDB');
    this.version(1).stores({
      foodItems: 'id, name, category, isFavorite, isMock',
      mealEntries: 'id, date, mealType, isMock',
    });
    this.version(2).stores({
      foodItems: 'id, name, category, isFavorite, isMock',
      mealEntries: 'id, date, mealType, isMock, sortOrder',
    }).upgrade((tx) => {
      const mealOrder: Record<string, number> = { breakfast: 0, lunch: 1, snack: 2, dinner: 3 };
      return tx.table('mealEntries').toCollection().modify((entry) => {
        if (entry.sortOrder === undefined) {
          entry.sortOrder = (mealOrder[entry.mealType] ?? 2) * 100;
        }
      });
    });
  }
}

export const db = new FoodTrackerDB();

export async function requestPersistentStorage(): Promise<boolean> {
  if (navigator.storage && navigator.storage.persist) {
    return navigator.storage.persist();
  }
  return false;
}
