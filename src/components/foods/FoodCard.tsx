import { useState } from 'react';
import { Heart } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { CategoryBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn, formatCalories } from '@/lib/utils';
import { getCategoryEmoji } from '@/lib/constants';
import { toggleFavorite } from '@/hooks/useFoodItems';
import { FoodForm } from '@/components/foods/FoodForm';
import type { FoodItem } from '@/types';

interface FoodCardProps {
  food: FoodItem;
}

export function FoodCard({ food }: FoodCardProps) {
  const [formOpen, setFormOpen] = useState(false);

  const displayEmoji = food.emoji || getCategoryEmoji(food.category);

  async function handleToggleFavorite(e: React.MouseEvent) {
    e.stopPropagation();
    await toggleFavorite(food.id);
  }

  return (
    <>
      <Card
        className="card-hover cursor-pointer border border-warm-200/60 bg-white relative group animate-fade-in"
        onClick={() => setFormOpen(true)}
      >
        <div className="p-4">
          {/* Favorite button */}
          <Button
            variant="ghost"
            size="icon-sm"
            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={handleToggleFavorite}
          >
            <Heart
              className={cn(
                'h-4 w-4 transition-colors',
                food.isFavorite
                  ? 'fill-highlight-400 text-highlight-400'
                  : 'text-warm-400 hover:text-highlight-400'
              )}
            />
          </Button>

          {/* Always-visible heart for favorited items */}
          {food.isFavorite && (
            <button
              className="absolute top-2 right-2 group-hover:hidden p-1 cursor-pointer"
              onClick={handleToggleFavorite}
            >
              <Heart className="h-4 w-4 fill-highlight-400 text-highlight-400" />
            </button>
          )}

          {/* Emoji */}
          <div className="text-3xl mb-3 select-none">{displayEmoji}</div>

          {/* Name */}
          <h3 className="text-sm font-semibold text-warm-900 truncate mb-1.5">
            {food.name}
          </h3>

          {/* Category badge */}
          <div className="mb-2">
            <CategoryBadge category={food.category} />
          </div>

          {/* Calories and serving */}
          <div className="flex items-center justify-between text-xs text-warm-500">
            <span className="font-medium text-accent-600">
              {formatCalories(food.caloriesPerServing)}
            </span>
            <span className="truncate ml-2">{food.servingSize}</span>
          </div>
        </div>
      </Card>

      <FoodForm
        open={formOpen}
        onOpenChange={setFormOpen}
        editItem={food}
      />
    </>
  );
}
