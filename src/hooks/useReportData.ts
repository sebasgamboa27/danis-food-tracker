import { useMealEntries } from './useMealEntries';
import { getMealCalories, getCategoryBreakdown, getTopFoods } from '@/lib/calories';
import type { MealType } from '@/types';
import { eachDayOfInterval, parseISO, format } from 'date-fns';

export interface DailyCalorieData {
  date: string;
  label: string;
  calories: number;
  breakfast: number;
  lunch: number;
  snack: number;
  dinner: number;
}

export function useReportData(startDate: string, endDate: string) {
  const meals = useMealEntries(startDate, endDate);

  const days = eachDayOfInterval({
    start: parseISO(startDate),
    end: parseISO(endDate),
  });

  const dailyData: DailyCalorieData[] = days.map((day) => {
    const dateStr = format(day, 'yyyy-MM-dd');
    const dayMeals = meals.filter((m) => m.date === dateStr);

    const byType = (type: MealType) =>
      dayMeals.filter((m) => m.mealType === type).reduce((s, m) => s + getMealCalories(m), 0);

    return {
      date: dateStr,
      label: format(day, 'MMM d'),
      calories: dayMeals.reduce((s, m) => s + getMealCalories(m), 0),
      breakfast: byType('breakfast'),
      lunch: byType('lunch'),
      snack: byType('snack'),
      dinner: byType('dinner'),
    };
  });

  const totalCalories = dailyData.reduce((s, d) => s + d.calories, 0);
  const daysWithData = dailyData.filter((d) => d.calories > 0).length;
  const avgDailyCalories = daysWithData > 0 ? Math.round(totalCalories / daysWithData) : 0;

  return {
    dailyData,
    totalCalories,
    avgDailyCalories,
    totalMeals: meals.length,
    categoryBreakdown: getCategoryBreakdown(meals),
    topFoods: getTopFoods(meals),
    mealTypeData: {
      breakfast: meals.filter((m) => m.mealType === 'breakfast').reduce((s, m) => s + getMealCalories(m), 0),
      lunch: meals.filter((m) => m.mealType === 'lunch').reduce((s, m) => s + getMealCalories(m), 0),
      snack: meals.filter((m) => m.mealType === 'snack').reduce((s, m) => s + getMealCalories(m), 0),
      dinner: meals.filter((m) => m.mealType === 'dinner').reduce((s, m) => s + getMealCalories(m), 0),
    },
  };
}
