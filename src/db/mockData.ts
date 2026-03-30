import type { FoodItem, MealEntry, FoodCategory, MealType } from '@/types';
import type { FoodPack } from '@/types';
import { generateId } from '@/lib/utils';
import { format, subDays, startOfWeek, addDays } from 'date-fns';

// ---- Mock Food Items ----

interface MockFood {
  name: string;
  category: FoodCategory;
  caloriesPerServing: number;
  servingSize: string;
  emoji: string;
}

const MOCK_FOODS: MockFood[] = [
  // Proteins
  { name: 'Grilled Chicken Breast', category: 'protein', caloriesPerServing: 165, servingSize: '100g', emoji: '🍗' },
  { name: 'Scrambled Eggs', category: 'protein', caloriesPerServing: 147, servingSize: '2 eggs', emoji: '🥚' },
  { name: 'Grilled Salmon', category: 'protein', caloriesPerServing: 208, servingSize: '100g', emoji: '🐟' },
  { name: 'Ground Beef', category: 'protein', caloriesPerServing: 250, servingSize: '100g', emoji: '🥩' },
  { name: 'Black Beans', category: 'protein', caloriesPerServing: 132, servingSize: '1 cup', emoji: '🫘' },
  { name: 'Tofu', category: 'protein', caloriesPerServing: 76, servingSize: '100g', emoji: '🧊' },
  { name: 'Tuna', category: 'protein', caloriesPerServing: 130, servingSize: '1 can', emoji: '🐟' },

  // Carbs
  { name: 'White Rice', category: 'carb', caloriesPerServing: 206, servingSize: '1 cup', emoji: '🍚' },
  { name: 'Whole Wheat Bread', category: 'carb', caloriesPerServing: 69, servingSize: '1 slice', emoji: '🍞' },
  { name: 'Oatmeal', category: 'carb', caloriesPerServing: 150, servingSize: '1 cup', emoji: '🥣' },
  { name: 'Sweet Potato', category: 'carb', caloriesPerServing: 103, servingSize: '1 medium', emoji: '🍠' },
  { name: 'Pasta', category: 'carb', caloriesPerServing: 220, servingSize: '1 cup', emoji: '🍝' },
  { name: 'Arepa', category: 'carb', caloriesPerServing: 150, servingSize: '1 unit', emoji: '🫓' },
  { name: 'Gallo Pinto', category: 'carb', caloriesPerServing: 180, servingSize: '1 cup', emoji: '🍛' },

  // Fats
  { name: 'Avocado', category: 'fat', caloriesPerServing: 160, servingSize: '1/2 avocado', emoji: '🥑' },
  { name: 'Olive Oil', category: 'fat', caloriesPerServing: 119, servingSize: '1 tbsp', emoji: '🫒' },
  { name: 'Almonds', category: 'fat', caloriesPerServing: 164, servingSize: '1/4 cup', emoji: '🥜' },
  { name: 'Peanut Butter', category: 'fat', caloriesPerServing: 188, servingSize: '2 tbsp', emoji: '🥜' },
  { name: 'Coconut Oil', category: 'fat', caloriesPerServing: 121, servingSize: '1 tbsp', emoji: '🥥' },

  // Vegetables
  { name: 'Broccoli', category: 'vegetable', caloriesPerServing: 55, servingSize: '1 cup', emoji: '🥦' },
  { name: 'Spinach', category: 'vegetable', caloriesPerServing: 7, servingSize: '1 cup', emoji: '🥬' },
  { name: 'Tomato', category: 'vegetable', caloriesPerServing: 22, servingSize: '1 medium', emoji: '🍅' },
  { name: 'Onion', category: 'vegetable', caloriesPerServing: 44, servingSize: '1 medium', emoji: '🧅' },
  { name: 'Bell Pepper', category: 'vegetable', caloriesPerServing: 30, servingSize: '1 medium', emoji: '🫑' },
  { name: 'Mushrooms', category: 'vegetable', caloriesPerServing: 15, servingSize: '1/2 cup', emoji: '🍄' },
  { name: 'Lettuce', category: 'vegetable', caloriesPerServing: 10, servingSize: '2 cups', emoji: '🥬' },

  // Fruits
  { name: 'Banana', category: 'fruit', caloriesPerServing: 105, servingSize: '1 medium', emoji: '🍌' },
  { name: 'Apple', category: 'fruit', caloriesPerServing: 95, servingSize: '1 medium', emoji: '🍎' },
  { name: 'Strawberries', category: 'fruit', caloriesPerServing: 49, servingSize: '1 cup', emoji: '🍓' },
  { name: 'Mango', category: 'fruit', caloriesPerServing: 99, servingSize: '1 cup', emoji: '🥭' },
  { name: 'Mixed Berries', category: 'fruit', caloriesPerServing: 70, servingSize: '1 cup', emoji: '🫐' },

  // Dairy
  { name: 'Greek Yogurt', category: 'dairy', caloriesPerServing: 100, servingSize: '170g', emoji: '🥛' },
  { name: 'Whole Milk', category: 'dairy', caloriesPerServing: 149, servingSize: '1 cup', emoji: '🥛' },
  { name: 'Cheddar Cheese', category: 'dairy', caloriesPerServing: 113, servingSize: '1 oz', emoji: '🧀' },
  { name: 'Cottage Cheese', category: 'dairy', caloriesPerServing: 98, servingSize: '1/2 cup', emoji: '🧀' },
];

export function createMockFoodItems(): FoodItem[] {
  return MOCK_FOODS.map((food, index) => ({
    id: `mock-food-${index}`,
    name: food.name,
    category: food.category,
    caloriesPerServing: food.caloriesPerServing,
    servingSize: food.servingSize,
    emoji: food.emoji,
    isFavorite: ['Scrambled Eggs', 'Grilled Chicken Breast', 'Avocado', 'Greek Yogurt', 'Banana', 'White Rice'].includes(food.name),
    isMock: true,
    createdAt: new Date().toISOString(),
  }));
}

// ---- Meal Templates (realistic combinations) ----

interface MealTemplate {
  foods: { foodIndex: number; servings: number }[];
}

const BREAKFAST_TEMPLATES: MealTemplate[] = [
  { foods: [{ foodIndex: 1, servings: 1 }, { foodIndex: 12, servings: 1 }, { foodIndex: 14, servings: 1 }] }, // Eggs + Arepa + Avocado
  { foods: [{ foodIndex: 10, servings: 1 }, { foodIndex: 27, servings: 1 }, { foodIndex: 31, servings: 1 }] }, // Oatmeal + Banana + Greek Yogurt
  { foods: [{ foodIndex: 1, servings: 1 }, { foodIndex: 8, servings: 2 }, { foodIndex: 22, servings: 1 }] }, // Eggs + Bread + Tomato
  { foods: [{ foodIndex: 13, servings: 1 }, { foodIndex: 1, servings: 1 }, { foodIndex: 21, servings: 1 }] }, // Gallo Pinto + Eggs + Spinach
  { foods: [{ foodIndex: 10, servings: 1 }, { foodIndex: 30, servings: 1 }, { foodIndex: 17, servings: 1 }] }, // Oatmeal + Berries + Peanut Butter
];

const LUNCH_TEMPLATES: MealTemplate[] = [
  { foods: [{ foodIndex: 0, servings: 1 }, { foodIndex: 7, servings: 1 }, { foodIndex: 20, servings: 1 }, { foodIndex: 14, servings: 1 }] }, // Chicken + Rice + Broccoli + Avocado
  { foods: [{ foodIndex: 2, servings: 1 }, { foodIndex: 11, servings: 1 }, { foodIndex: 21, servings: 2 }] }, // Salmon + Sweet Potato + Spinach
  { foods: [{ foodIndex: 3, servings: 1 }, { foodIndex: 12, servings: 1 }, { foodIndex: 22, servings: 1 }, { foodIndex: 23, servings: 1 }] }, // Beef + Arepa + Tomato + Onion
  { foods: [{ foodIndex: 4, servings: 1 }, { foodIndex: 7, servings: 1 }, { foodIndex: 24, servings: 1 }] }, // Beans + Rice + Bell Pepper
  { foods: [{ foodIndex: 6, servings: 1 }, { foodIndex: 12, servings: 1 }, { foodIndex: 26, servings: 1 }, { foodIndex: 22, servings: 1 }] }, // Tuna + Arepa + Lettuce + Tomato
];

const SNACK_TEMPLATES: MealTemplate[] = [
  { foods: [{ foodIndex: 31, servings: 1 }, { foodIndex: 28, servings: 1 }] }, // Yogurt + Strawberries
  { foods: [{ foodIndex: 28, servings: 1 }, { foodIndex: 27, servings: 1 }] }, // Apple + Banana
  { foods: [{ foodIndex: 16, servings: 1 }] }, // Almonds
  { foods: [{ foodIndex: 31, servings: 1 }, { foodIndex: 30, servings: 1 }] }, // Yogurt + Berries
];

const DINNER_TEMPLATES: MealTemplate[] = [
  { foods: [{ foodIndex: 0, servings: 1 }, { foodIndex: 20, servings: 1 }, { foodIndex: 15, servings: 1 }] }, // Chicken + Broccoli + Olive Oil
  { foods: [{ foodIndex: 2, servings: 1 }, { foodIndex: 21, servings: 2 }, { foodIndex: 25, servings: 1 }] }, // Salmon + Spinach + Mushrooms
  { foods: [{ foodIndex: 5, servings: 1 }, { foodIndex: 7, servings: 1 }, { foodIndex: 24, servings: 1 }] }, // Tofu + Rice + Bell Pepper
  { foods: [{ foodIndex: 0, servings: 1 }, { foodIndex: 11, servings: 1 }, { foodIndex: 26, servings: 1 }, { foodIndex: 22, servings: 1 }] }, // Chicken + Pasta + Lettuce + Tomato
];

export function createMockMealEntries(foodItems: FoodItem[]): MealEntry[] {
  const entries: MealEntry[] = [];
  const today = new Date();

  // Generate 3 weeks of data (current week partial, 2 previous weeks full)
  for (let weekOffset = 0; weekOffset < 3; weekOffset++) {
    const weekStart = startOfWeek(subDays(today, weekOffset * 7), { weekStartsOn: 1 });

    for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
      const day = addDays(weekStart, dayOffset);
      const dateStr = format(day, 'yyyy-MM-dd');

      // Skip future dates
      if (day > today) continue;

      // Current week: only log ~4-5 days to show partial data
      if (weekOffset === 0 && dayOffset > 4) continue;

      // Random: skip a day occasionally for realism
      if (weekOffset > 0 && Math.random() < 0.1) continue;

      const mealTypes: { type: MealType; templates: MealTemplate[]; sortOrder: number }[] = [
        { type: 'breakfast', templates: BREAKFAST_TEMPLATES, sortOrder: 0 },
        { type: 'lunch', templates: LUNCH_TEMPLATES, sortOrder: 100 },
        { type: 'dinner', templates: DINNER_TEMPLATES, sortOrder: 300 },
      ];

      // Add snack ~60% of days
      if (Math.random() < 0.6) {
        mealTypes.push({ type: 'snack', templates: SNACK_TEMPLATES, sortOrder: 200 });
      }

      for (const { type, templates, sortOrder } of mealTypes) {
        const template = templates[Math.floor(Math.random() * templates.length)];

        const items = template.foods.map((f) => {
          const food = foodItems[f.foodIndex];
          return {
            foodItemId: food.id,
            servings: f.servings,
            name: food.name,
            category: food.category,
            caloriesPerServing: food.caloriesPerServing,
            servingSize: food.servingSize,
          };
        });

        entries.push({
          id: generateId(),
          date: dateStr,
          mealType: type,
          items,
          sortOrder,
          isMock: true,
          createdAt: new Date().toISOString(),
        });
      }
    }
  }

  return entries;
}

// ---- Food Packs for onboarding ----

export const FOOD_PACKS: FoodPack[] = [
  {
    name: 'Breakfast Basics',
    emoji: '🌅',
    description: 'Eggs, bread, oatmeal, fruits, and more',
    items: [
      { name: 'Scrambled Eggs', category: 'protein', caloriesPerServing: 147, servingSize: '2 eggs', emoji: '🥚' },
      { name: 'Whole Wheat Bread', category: 'carb', caloriesPerServing: 69, servingSize: '1 slice', emoji: '🍞' },
      { name: 'Oatmeal', category: 'carb', caloriesPerServing: 150, servingSize: '1 cup', emoji: '🥣' },
      { name: 'Banana', category: 'fruit', caloriesPerServing: 105, servingSize: '1 medium', emoji: '🍌' },
      { name: 'Greek Yogurt', category: 'dairy', caloriesPerServing: 100, servingSize: '170g', emoji: '🥛' },
      { name: 'Peanut Butter', category: 'fat', caloriesPerServing: 188, servingSize: '2 tbsp', emoji: '🥜' },
      { name: 'Mixed Berries', category: 'fruit', caloriesPerServing: 70, servingSize: '1 cup', emoji: '🫐' },
      { name: 'Whole Milk', category: 'dairy', caloriesPerServing: 149, servingSize: '1 cup', emoji: '🥛' },
    ],
  },
  {
    name: 'Proteins',
    emoji: '💪',
    description: 'Chicken, fish, beef, beans, and tofu',
    items: [
      { name: 'Grilled Chicken Breast', category: 'protein', caloriesPerServing: 165, servingSize: '100g', emoji: '🍗' },
      { name: 'Grilled Salmon', category: 'protein', caloriesPerServing: 208, servingSize: '100g', emoji: '🐟' },
      { name: 'Ground Beef', category: 'protein', caloriesPerServing: 250, servingSize: '100g', emoji: '🥩' },
      { name: 'Black Beans', category: 'protein', caloriesPerServing: 132, servingSize: '1 cup', emoji: '🫘' },
      { name: 'Tofu', category: 'protein', caloriesPerServing: 76, servingSize: '100g', emoji: '🧊' },
      { name: 'Tuna', category: 'protein', caloriesPerServing: 130, servingSize: '1 can', emoji: '🐟' },
    ],
  },
  {
    name: 'Fruits & Veggies',
    emoji: '🥦',
    description: 'Fresh produce for balanced meals',
    items: [
      { name: 'Broccoli', category: 'vegetable', caloriesPerServing: 55, servingSize: '1 cup', emoji: '🥦' },
      { name: 'Spinach', category: 'vegetable', caloriesPerServing: 7, servingSize: '1 cup', emoji: '🥬' },
      { name: 'Tomato', category: 'vegetable', caloriesPerServing: 22, servingSize: '1 medium', emoji: '🍅' },
      { name: 'Avocado', category: 'fat', caloriesPerServing: 160, servingSize: '1/2 avocado', emoji: '🥑' },
      { name: 'Apple', category: 'fruit', caloriesPerServing: 95, servingSize: '1 medium', emoji: '🍎' },
      { name: 'Strawberries', category: 'fruit', caloriesPerServing: 49, servingSize: '1 cup', emoji: '🍓' },
      { name: 'Bell Pepper', category: 'vegetable', caloriesPerServing: 30, servingSize: '1 medium', emoji: '🫑' },
      { name: 'Mushrooms', category: 'vegetable', caloriesPerServing: 15, servingSize: '1/2 cup', emoji: '🍄' },
    ],
  },
  {
    name: 'Rice & Grains',
    emoji: '🍚',
    description: 'Rice, pasta, sweet potato, and arepas',
    items: [
      { name: 'White Rice', category: 'carb', caloriesPerServing: 206, servingSize: '1 cup', emoji: '🍚' },
      { name: 'Pasta', category: 'carb', caloriesPerServing: 220, servingSize: '1 cup', emoji: '🍝' },
      { name: 'Sweet Potato', category: 'carb', caloriesPerServing: 103, servingSize: '1 medium', emoji: '🍠' },
      { name: 'Arepa', category: 'carb', caloriesPerServing: 150, servingSize: '1 unit', emoji: '🫓' },
      { name: 'Gallo Pinto', category: 'carb', caloriesPerServing: 180, servingSize: '1 cup', emoji: '🍛' },
    ],
  },
];
