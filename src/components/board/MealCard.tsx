import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { QuickAddMeal } from '@/components/board/QuickAddMeal';
import { MEAL_LABELS, MEAL_EMOJIS, getCategoryColor } from '@/lib/constants';
import { cn, formatCalories, totalCalories } from '@/lib/utils';
import type { MealType, MealEntry } from '@/types';

interface MealCardProps {
  mealType: MealType;
  entry: MealEntry;
  date: string;
}

export function MealCard({ mealType, entry, date }: MealCardProps) {
  const [dialogOpen, setDialogOpen] = useState(false);

  const calories = totalCalories(entry.items);

  return (
    <>
      <Card
        className={cn(
          'card-hover cursor-pointer border border-warm-200/60 bg-white'
        )}
        onClick={() => setDialogOpen(true)}
      >
        <div className="p-3">
          {/* Header: emoji + label + calories */}
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="text-base">{MEAL_EMOJIS[mealType]}</span>
              <span className="text-xs font-semibold text-warm-700">
                {MEAL_LABELS[mealType]}
              </span>
            </div>
            <span className="text-xs font-medium text-accent-600">
              {formatCalories(calories)}
            </span>
          </div>

          {/* Food items list */}
          <ul className="space-y-1">
            {entry.items.map((item, idx) => (
              <li
                key={`${item.foodItemId}-${idx}`}
                className="flex items-center gap-2 text-xs text-warm-600 animate-fade-in"
              >
                <span
                  className="h-2 w-2 flex-shrink-0 rounded-full"
                  style={{ backgroundColor: getCategoryColor(item.category) }}
                />
                <span className="truncate">
                  {item.name}
                  {item.servings > 1 && (
                    <span className="ml-1 text-warm-400">
                      x{item.servings}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Card>

      <QuickAddMeal
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        mealType={mealType}
        date={date}
        existingEntry={entry}
      />
    </>
  );
}
