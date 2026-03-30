import { db } from './database';
import { createMockFoodItems, createMockMealEntries } from './mockData';

export async function seedMockData(): Promise<void> {
  // Check if mock data already exists
  const existingMock = await db.foodItems.where('isMock').equals(1).count();
  if (existingMock > 0) return;

  const foodItems = createMockFoodItems();
  const mealEntries = createMockMealEntries(foodItems);

  await db.transaction('rw', db.foodItems, db.mealEntries, async () => {
    await db.foodItems.bulkAdd(foodItems);
    await db.mealEntries.bulkAdd(mealEntries);
  });
}

export async function clearMockData(): Promise<void> {
  await db.transaction('rw', db.foodItems, db.mealEntries, async () => {
    await db.foodItems.where('isMock').equals(1).delete();
    await db.mealEntries.where('isMock').equals(1).delete();
  });
}

export async function hasMockData(): Promise<boolean> {
  const count = await db.foodItems.where('isMock').equals(1).count();
  return count > 0;
}
