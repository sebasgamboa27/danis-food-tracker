import { useState } from 'react';
import { Plus, Search, UtensilsCrossed, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useCategories } from '@/hooks/useCategories';
import { useFoodItems } from '@/hooks/useFoodItems';
import { FoodCard } from '@/components/foods/FoodCard';
import { FoodForm } from '@/components/foods/FoodForm';
import type { FoodCategory } from '@/types';

type FilterCategory = FoodCategory | 'all';

export function FoodList() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<FilterCategory>('all');
  const [formOpen, setFormOpen] = useState(false);

  const { allCategories } = useCategories();

  const foods = useFoodItems(activeCategory, searchQuery);

  const allFoods = useFoodItems('all', '');
  const hasAnyFoods = allFoods.length > 0;

  const categories: { value: FilterCategory; label: string; emoji?: string }[] = [
    { value: 'all', label: 'All' },
    ...allCategories.map((cat) => ({
      value: cat.key as FilterCategory,
      label: cat.label,
      emoji: cat.emoji,
    })),
  ];

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Search bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-warm-400" />
        <Input
          placeholder="Search foods..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Category filter pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide -mx-1 px-1">
        {categories.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setActiveCategory(cat.value)}
            className={cn(
              'flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition-all cursor-pointer shrink-0',
              activeCategory === cat.value
                ? 'bg-primary-500 text-white shadow-sm'
                : 'bg-warm-100 text-warm-600 hover:bg-warm-200'
            )}
          >
            {cat.emoji && <span className="text-sm">{cat.emoji}</span>}
            {cat.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {!hasAnyFoods ? (
        /* No foods at all -- onboarding state */
        <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
          <div className="rounded-2xl bg-primary-50 p-5 mb-4">
            <UtensilsCrossed className="h-10 w-10 text-primary-400" />
          </div>
          <h3 className="text-lg font-semibold text-warm-800 mb-1">
            Build Your Food Database
          </h3>
          <p className="text-sm text-warm-500 max-w-xs mb-6 leading-relaxed">
            Start by adding the foods you eat regularly, or browse food packs for quick
            setup. Your food database makes logging meals a breeze!
          </p>
          <div className="flex items-center gap-3">
            <Button onClick={() => setFormOpen(true)}>
              <Plus className="h-4 w-4" />
              Add Your First Food
            </Button>
            <Button variant="outline">
              <Package className="h-4 w-4" />
              Browse Packs
            </Button>
          </div>
        </div>
      ) : foods.length === 0 ? (
        /* Has foods but no matches */
        <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
          <div className="rounded-2xl bg-warm-100 p-5 mb-4">
            <Search className="h-8 w-8 text-warm-400" />
          </div>
          <h3 className="text-base font-semibold text-warm-700 mb-1">
            No foods found
          </h3>
          <p className="text-sm text-warm-500 max-w-xs mb-4">
            {searchQuery
              ? `No results for "${searchQuery}". Try a different search or add it!`
              : `No foods in this category yet. Add one to get started!`}
          </p>
          <Button size="sm" onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Food
          </Button>
        </div>
      ) : (
        /* Food grid */
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {foods.map((food) => (
            <FoodCard key={food.id} food={food} />
          ))}
        </div>
      )}

      {/* Floating add button (when there are foods) */}
      {hasAnyFoods && (
        <div className="sticky bottom-4 z-40 flex justify-end pointer-events-none">
          <Button
            size="lg"
            className="rounded-full shadow-lg shadow-primary-500/25 h-14 w-14 p-0 pointer-events-auto"
            onClick={() => setFormOpen(true)}
          >
            <Plus className="h-6 w-6" />
          </Button>
        </div>
      )}

      {/* Add form dialog */}
      <FoodForm open={formOpen} onOpenChange={setFormOpen} />
    </div>
  );
}
