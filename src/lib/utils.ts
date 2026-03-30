import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateId(): string {
  return crypto.randomUUID();
}

export function formatCalories(cal: number): string {
  return `${Math.round(cal)} cal`;
}

export function totalCalories(items: { caloriesPerServing: number; servings: number }[]): number {
  return items.reduce((sum, item) => sum + item.caloriesPerServing * item.servings, 0);
}
