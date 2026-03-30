import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db/database';
import type { FoodItem, FoodCategory } from '@/types';
import { generateId } from '@/lib/utils';

export function useFoodItems(category?: FoodCategory | 'all', searchQuery?: string) {
  const items = useLiveQuery(async () => {
    let collection = db.foodItems.toCollection();

    if (category && category !== 'all') {
      collection = db.foodItems.where('category').equals(category);
    }

    let results = await collection.toArray();

    if (searchQuery && searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      results = results.filter((item) => item.name.toLowerCase().includes(q));
    }

    return results.sort((a, b) => {
      if (a.isFavorite && !b.isFavorite) return -1;
      if (!a.isFavorite && b.isFavorite) return 1;
      return a.name.localeCompare(b.name);
    });
  }, [category, searchQuery]);

  return items ?? [];
}

export function useFavoriteItems() {
  return useLiveQuery(async () => {
    return db.foodItems.where('isFavorite').equals(1).toArray();
  }, []) ?? [];
}

export async function addFoodItem(
  item: Omit<FoodItem, 'id' | 'isFavorite' | 'createdAt'>
): Promise<string> {
  const id = generateId();
  await db.foodItems.add({
    ...item,
    id,
    isFavorite: false,
    createdAt: new Date().toISOString(),
  });
  return id;
}

export async function updateFoodItem(id: string, updates: Partial<FoodItem>): Promise<void> {
  await db.foodItems.update(id, updates);
}

export async function deleteFoodItem(id: string): Promise<void> {
  await db.foodItems.delete(id);
}

export async function toggleFavorite(id: string): Promise<void> {
  const item = await db.foodItems.get(id);
  if (item) {
    await db.foodItems.update(id, { isFavorite: !item.isFavorite });
  }
}

export async function bulkAddFoodItems(
  items: Omit<FoodItem, 'id' | 'isFavorite' | 'createdAt'>[]
): Promise<void> {
  const newItems: FoodItem[] = items.map((item) => ({
    ...item,
    id: generateId(),
    isFavorite: false,
    createdAt: new Date().toISOString(),
  }));
  await db.foodItems.bulkAdd(newItems);
}
