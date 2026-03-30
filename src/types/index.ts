export type FoodCategory = string;
export type MealType = 'breakfast' | 'lunch' | 'snack' | 'dinner';

export interface CustomCategory {
  key: string;
  label: string;
  color: string;
  emoji: string;
}

export interface FoodItem {
  id: string;
  name: string;
  category: FoodCategory;
  caloriesPerServing: number;
  servingSize: string;
  emoji?: string;
  isFavorite: boolean;
  isMock?: boolean;
  createdAt: string;
}

export interface MealItem {
  foodItemId: string;
  servings: number;
  name: string;
  category: FoodCategory;
  caloriesPerServing: number;
  servingSize: string;
}

export interface MealEntry {
  id: string;
  date: string;
  mealType: MealType;
  items: MealItem[];
  notes?: string;
  isMock?: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface DateRange {
  start: string;
  end: string;
}

export interface FoodPack {
  name: string;
  emoji: string;
  description: string;
  items: Omit<FoodItem, 'id' | 'isFavorite' | 'isMock' | 'createdAt'>[];
}
