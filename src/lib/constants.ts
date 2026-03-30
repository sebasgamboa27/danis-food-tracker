import type { MealType } from '@/types';
import { useSettingsStore } from '@/stores/settingsStore';

export const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'snack', 'dinner'];

export const MEAL_LABELS: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  snack: 'Snack',
  dinner: 'Dinner',
};

export const MEAL_EMOJIS: Record<MealType, string> = {
  breakfast: '🌅',
  lunch: '☀️',
  snack: '🍪',
  dinner: '🌙',
};

// Default built-in categories
export const DEFAULT_CATEGORY_KEYS = ['protein', 'carb', 'fat', 'vegetable', 'fruit', 'dairy'] as const;

export const FOOD_CATEGORIES: string[] = [...DEFAULT_CATEGORY_KEYS];

export const CATEGORY_LABELS: Record<string, string> = {
  protein: 'Protein',
  carb: 'Carbs',
  fat: 'Fats',
  vegetable: 'Vegetables',
  fruit: 'Fruits',
  dairy: 'Dairy',
};

export const CATEGORY_COLORS: Record<string, string> = {
  protein: '#d94f4f',
  carb: '#d4a017',
  fat: '#d48c3e',
  vegetable: '#4d8c57',
  fruit: '#c44d8c',
  dairy: '#6b9fc4',
};

export const CATEGORY_BG_COLORS: Record<string, string> = {
  protein: 'bg-red-100 text-red-700',
  carb: 'bg-amber-100 text-amber-700',
  fat: 'bg-orange-100 text-orange-700',
  vegetable: 'bg-green-100 text-green-700',
  fruit: 'bg-pink-100 text-pink-700',
  dairy: 'bg-blue-100 text-blue-700',
};

export const CATEGORY_EMOJIS: Record<string, string> = {
  protein: '🥩',
  carb: '🍞',
  fat: '🥑',
  vegetable: '🥦',
  fruit: '🍎',
  dairy: '🧀',
};

export const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const DAY_LABELS_FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// Preset colors for new custom categories
export const PRESET_CATEGORY_COLORS = [
  '#8b5cf6', // purple
  '#06b6d4', // cyan
  '#84cc16', // lime
  '#f43f5e', // rose
  '#14b8a6', // teal
  '#f97316', // orange
  '#6366f1', // indigo
  '#ec4899', // pink
  '#10b981', // emerald
  '#eab308', // yellow
];

// Helper functions that merge defaults + custom categories

export function getAllCategoryKeys(): string[] {
  const custom = useSettingsStore.getState().customCategories;
  return [...FOOD_CATEGORIES, ...custom.map((c) => c.key)];
}

export function getCategoryLabel(key: string): string {
  if (CATEGORY_LABELS[key]) return CATEGORY_LABELS[key];
  const custom = useSettingsStore.getState().customCategories;
  const found = custom.find((c) => c.key === key);
  return found?.label ?? key.charAt(0).toUpperCase() + key.slice(1);
}

export function getCategoryColor(key: string): string {
  if (CATEGORY_COLORS[key]) return CATEGORY_COLORS[key];
  const custom = useSettingsStore.getState().customCategories;
  const found = custom.find((c) => c.key === key);
  return found?.color ?? '#9ca3af';
}

export function getCategoryEmoji(key: string): string {
  if (CATEGORY_EMOJIS[key]) return CATEGORY_EMOJIS[key];
  const custom = useSettingsStore.getState().customCategories;
  const found = custom.find((c) => c.key === key);
  return found?.emoji ?? '🍽️';
}
