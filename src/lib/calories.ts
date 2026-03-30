import type { MealEntry, FoodCategory } from '@/types';
import { CATEGORY_LABELS } from './constants';

export function getMealCalories(meal: MealEntry): number {
  return meal.items.reduce((sum, item) => sum + item.caloriesPerServing * item.servings, 0);
}

export function getDailyCalories(meals: MealEntry[]): number {
  return meals.reduce((sum, meal) => sum + getMealCalories(meal), 0);
}

export interface CategoryBreakdown {
  category: FoodCategory;
  label: string;
  totalCalories: number;
  percentage: number;
  count: number;
}

export function getCategoryBreakdown(meals: MealEntry[]): CategoryBreakdown[] {
  const totals: Record<string, { calories: number; count: number }> = {};

  for (const meal of meals) {
    for (const item of meal.items) {
      if (!totals[item.category]) {
        totals[item.category] = { calories: 0, count: 0 };
      }
      totals[item.category].calories += item.caloriesPerServing * item.servings;
      totals[item.category].count += 1;
    }
  }

  const totalCalories = Object.values(totals).reduce((sum, t) => sum + t.calories, 0);

  return Object.entries(totals)
    .map(([category, data]) => ({
      category: category as FoodCategory,
      label: CATEGORY_LABELS[category as FoodCategory],
      totalCalories: Math.round(data.calories),
      percentage: totalCalories > 0 ? Math.round((data.calories / totalCalories) * 100) : 0,
      count: data.count,
    }))
    .sort((a, b) => b.totalCalories - a.totalCalories);
}

export interface TopFood {
  name: string;
  category: FoodCategory;
  count: number;
  totalCalories: number;
}

export function getTopFoods(meals: MealEntry[], limit = 10): TopFood[] {
  const foods: Record<string, TopFood> = {};

  for (const meal of meals) {
    for (const item of meal.items) {
      if (!foods[item.foodItemId]) {
        foods[item.foodItemId] = {
          name: item.name,
          category: item.category,
          count: 0,
          totalCalories: 0,
        };
      }
      foods[item.foodItemId].count += 1;
      foods[item.foodItemId].totalCalories += item.caloriesPerServing * item.servings;
    }
  }

  return Object.values(foods)
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}
