import type { FoodCategory, MealType } from '@/types';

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

export const FOOD_CATEGORIES: FoodCategory[] = ['protein', 'carb', 'fat', 'vegetable', 'fruit', 'dairy'];

export const CATEGORY_LABELS: Record<FoodCategory, string> = {
  protein: 'Protein',
  carb: 'Carbs',
  fat: 'Fats',
  vegetable: 'Vegetables',
  fruit: 'Fruits',
  dairy: 'Dairy',
};

export const CATEGORY_COLORS: Record<FoodCategory, string> = {
  protein: '#d94f4f',
  carb: '#d4a017',
  fat: '#d48c3e',
  vegetable: '#4d8c57',
  fruit: '#c44d8c',
  dairy: '#6b9fc4',
};

export const CATEGORY_BG_COLORS: Record<FoodCategory, string> = {
  protein: 'bg-red-100 text-red-700',
  carb: 'bg-amber-100 text-amber-700',
  fat: 'bg-orange-100 text-orange-700',
  vegetable: 'bg-green-100 text-green-700',
  fruit: 'bg-pink-100 text-pink-700',
  dairy: 'bg-blue-100 text-blue-700',
};

export const CATEGORY_EMOJIS: Record<FoodCategory, string> = {
  protein: '🥩',
  carb: '🍞',
  fat: '🥑',
  vegetable: '🥦',
  fruit: '🍎',
  dairy: '🧀',
};

export const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const DAY_LABELS_FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
