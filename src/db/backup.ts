import { db } from './database';
import type { FoodItem, MealEntry } from '@/types';

interface BackupData {
  version: 1;
  exportedAt: string;
  foodItems: FoodItem[];
  mealEntries: MealEntry[];
}

export async function exportData(): Promise<BackupData> {
  const foodItems = await db.foodItems.filter((f) => !f.isMock).toArray();
  const mealEntries = await db.mealEntries.filter((m) => !m.isMock).toArray();

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    foodItems,
    mealEntries,
  };
}

export async function downloadBackup(): Promise<void> {
  const data = await exportData();
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const date = new Date().toISOString().slice(0, 10);
  const a = document.createElement('a');
  a.href = url;
  a.download = `food-tracker-backup-${date}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function importData(file: File): Promise<{ foods: number; meals: number }> {
  const text = await file.text();
  const data = JSON.parse(text) as BackupData;

  if (!data.version || !data.foodItems || !data.mealEntries) {
    throw new Error('Invalid backup file format');
  }

  // Clear existing non-mock data and import
  await db.transaction('rw', db.foodItems, db.mealEntries, async () => {
    // Remove existing non-mock data
    const existingFoods = await db.foodItems.filter((f) => !f.isMock).toArray();
    const existingMeals = await db.mealEntries.filter((m) => !m.isMock).toArray();
    await db.foodItems.bulkDelete(existingFoods.map((f) => f.id));
    await db.mealEntries.bulkDelete(existingMeals.map((m) => m.id));

    // Import new data
    await db.foodItems.bulkAdd(data.foodItems);
    await db.mealEntries.bulkAdd(data.mealEntries);
  });

  return {
    foods: data.foodItems.length,
    meals: data.mealEntries.length,
  };
}

export async function parseBackupFile(
  file: File
): Promise<{ foods: number; meals: number; exportedAt: string }> {
  const text = await file.text();
  const data = JSON.parse(text) as BackupData;

  if (!data.version || !data.foodItems || !data.mealEntries) {
    throw new Error('Invalid backup file format');
  }

  return {
    foods: data.foodItems.length,
    meals: data.mealEntries.length,
    exportedAt: data.exportedAt,
  };
}
