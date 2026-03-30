import { db } from './database';
import type { FoodItem, MealEntry, CustomCategory } from '@/types';
import { useSettingsStore } from '@/stores/settingsStore';

interface BackupData {
  version: 1 | 2;
  exportedAt: string;
  foodItems: FoodItem[];
  mealEntries: MealEntry[];
  customCategories?: CustomCategory[];
}

export async function exportData(): Promise<BackupData> {
  const foodItems = await db.foodItems.filter((f) => !f.isMock).toArray();
  const mealEntries = await db.mealEntries.filter((m) => !m.isMock).toArray();
  const customCategories = useSettingsStore.getState().customCategories;

  return {
    version: 2,
    exportedAt: new Date().toISOString(),
    foodItems,
    mealEntries,
    customCategories,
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

export async function importData(file: File): Promise<{ foods: number; meals: number; categories: number }> {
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

  // Restore custom categories if present
  const categories = data.customCategories ?? [];
  if (categories.length > 0) {
    const store = useSettingsStore.getState();
    for (const cat of categories) {
      // Only add if not already present
      if (!store.customCategories.some((c) => c.key === cat.key)) {
        store.addCustomCategory(cat);
      }
    }
  }

  return {
    foods: data.foodItems.length,
    meals: data.mealEntries.length,
    categories: categories.length,
  };
}

export async function parseBackupFile(
  file: File
): Promise<{ foods: number; meals: number; categories: number; exportedAt: string }> {
  const text = await file.text();
  const data = JSON.parse(text) as BackupData;

  if (!data.version || !data.foodItems || !data.mealEntries) {
    throw new Error('Invalid backup file format');
  }

  return {
    foods: data.foodItems.length,
    meals: data.mealEntries.length,
    categories: data.customCategories?.length ?? 0,
    exportedAt: data.exportedAt,
  };
}
