import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  Search,
  Star,
  Plus,
  Minus,
  X,
  Trash2,
  ChevronDown,
  ChevronUp,
  Sparkles,
  StickyNote,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CategoryBadge } from '@/components/ui/badge';
import {
  useFoodItems,
  useFavoriteItems,
  addFoodItem,
} from '@/hooks/useFoodItems';
import {
  addMealEntry,
  updateMealEntry,
  deleteMealEntry,
} from '@/hooks/useMealEntries';
import { useCategories } from '@/hooks/useCategories';
import {
  MEAL_LABELS,
  MEAL_EMOJIS,
} from '@/lib/constants';
import { cn, formatCalories, totalCalories } from '@/lib/utils';
import { formatDateFull, toDate } from '@/lib/dates';
import type { MealType, MealEntry, MealItem, FoodItem, FoodCategory } from '@/types';

// ------------------------------------------------------------------
// Types
// ------------------------------------------------------------------

interface SelectedItem {
  foodItemId: string;
  servings: number;
  name: string;
  category: FoodCategory;
  caloriesPerServing: number;
  servingSize: string;
  emoji?: string;
}

interface QuickAddMealProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mealType: MealType;
  date: string;
  existingEntry?: MealEntry;
}

// ------------------------------------------------------------------
// Component
// ------------------------------------------------------------------

export function QuickAddMeal({
  open,
  onOpenChange,
  mealType,
  date,
  existingEntry,
}: QuickAddMealProps) {
  const { allCategories, getColor } = useCategories();

  // ------ State ------
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<FoodCategory | 'all'>('all');
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);
  const [notes, setNotes] = useState('');
  const [showNotes, setShowNotes] = useState(false);
  const [saving, setSaving] = useState(false);

  // Inline creation state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newFoodName, setNewFoodName] = useState('');
  const [newFoodCategory, setNewFoodCategory] = useState<FoodCategory>('protein');
  const [newFoodCalories, setNewFoodCalories] = useState('');
  const [newFoodServingSize, setNewFoodServingSize] = useState('');
  const [newFoodEmoji, setNewFoodEmoji] = useState('');
  const [creating, setCreating] = useState(false);

  // ------ Data hooks ------
  const foodItems = useFoodItems(
    categoryFilter === 'all' ? undefined : categoryFilter,
    searchQuery || undefined
  );
  const favoriteItems = useFavoriteItems();

  // ------ Derived ------
  const isEditing = !!existingEntry;

  const selectedCalories = useMemo(
    () => totalCalories(selectedItems),
    [selectedItems]
  );

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const hasExactMatch = useMemo(
    () =>
      trimmedQuery.length > 0 &&
      foodItems.some((f) => f.name.toLowerCase() === trimmedQuery),
    [foodItems, trimmedQuery]
  );

  const showCreateButton = trimmedQuery.length > 1 && !hasExactMatch && foodItems.length === 0;

  // ------ Reset state when dialog opens ------
  useEffect(() => {
    if (open) {
      if (existingEntry) {
        setSelectedItems(
          existingEntry.items.map((item) => ({
            ...item,
            emoji: undefined,
          }))
        );
        setNotes(existingEntry.notes ?? '');
        setShowNotes(!!existingEntry.notes);
      } else {
        setSelectedItems([]);
        setNotes('');
        setShowNotes(false);
      }
      setSearchQuery('');
      setCategoryFilter('all');
      setShowCreateForm(false);
      setSaving(false);
    }
  }, [open, existingEntry]);

  // ------ Handlers ------

  const addItem = useCallback((food: FoodItem) => {
    setSelectedItems((prev) => {
      const existing = prev.find((i) => i.foodItemId === food.id);
      if (existing) {
        return prev.map((i) =>
          i.foodItemId === food.id
            ? { ...i, servings: i.servings + 1 }
            : i
        );
      }
      return [
        ...prev,
        {
          foodItemId: food.id,
          servings: 1,
          name: food.name,
          category: food.category,
          caloriesPerServing: food.caloriesPerServing,
          servingSize: food.servingSize,
          emoji: food.emoji,
        },
      ];
    });
  }, []);

  const removeItem = useCallback((foodItemId: string) => {
    setSelectedItems((prev) => prev.filter((i) => i.foodItemId !== foodItemId));
  }, []);

  const adjustServings = useCallback(
    (foodItemId: string, delta: number) => {
      setSelectedItems((prev) =>
        prev
          .map((i) => {
            if (i.foodItemId !== foodItemId) return i;
            const next = i.servings + delta;
            return next < 1 ? null : { ...i, servings: next };
          })
          .filter(Boolean) as SelectedItem[]
      );
    },
    []
  );

  async function handleSave() {
    if (selectedItems.length === 0) return;
    setSaving(true);

    const mealItems: MealItem[] = selectedItems.map(
      ({ emoji, ...rest }) => rest
    );

    try {
      if (isEditing && existingEntry) {
        await updateMealEntry(existingEntry.id, {
          items: mealItems,
          notes: notes.trim() || undefined,
        });
      } else {
        await addMealEntry({
          date,
          mealType,
          items: mealItems,
          notes: notes.trim() || undefined,
        });
      }
      onOpenChange(false);
    } catch (err) {
      console.error('Failed to save meal:', err);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!existingEntry) return;
    setSaving(true);
    try {
      await deleteMealEntry(existingEntry.id);
      onOpenChange(false);
    } catch (err) {
      console.error('Failed to delete meal:', err);
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateFood() {
    if (!newFoodName.trim() || !newFoodCalories) return;
    setCreating(true);
    try {
      const id = await addFoodItem({
        name: newFoodName.trim(),
        category: newFoodCategory,
        caloriesPerServing: Number(newFoodCalories),
        servingSize: newFoodServingSize.trim() || '1 serving',
        emoji: newFoodEmoji.trim() || undefined,
      });

      // Auto-add the newly created food to the meal
      setSelectedItems((prev) => [
        ...prev,
        {
          foodItemId: id,
          servings: 1,
          name: newFoodName.trim(),
          category: newFoodCategory,
          caloriesPerServing: Number(newFoodCalories),
          servingSize: newFoodServingSize.trim() || '1 serving',
          emoji: newFoodEmoji.trim() || undefined,
        },
      ]);

      // Reset inline form
      setShowCreateForm(false);
      setNewFoodName('');
      setNewFoodCategory(allCategories[0]?.key ?? 'protein');
      setNewFoodCalories('');
      setNewFoodServingSize('');
      setNewFoodEmoji('');
      setSearchQuery('');
    } catch (err) {
      console.error('Failed to create food:', err);
    } finally {
      setCreating(false);
    }
  }

  function openCreateForm() {
    setNewFoodName(searchQuery.trim());
    setShowCreateForm(true);
  }

  // ------ Render ------

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85dvh] flex-col gap-0 p-0 sm:max-w-md">
        {/* ---- Header ---- */}
        <div className="border-b border-warm-100 p-5 pb-4">
          <DialogHeader className="mb-0">
            <DialogTitle className="flex items-center gap-2">
              <span className="text-xl">{MEAL_EMOJIS[mealType]}</span>
              {isEditing ? 'Edit' : 'Log'} {MEAL_LABELS[mealType]}
            </DialogTitle>
            <DialogDescription>
              {formatDateFull(toDate(date))}
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* ---- Scrollable body ---- */}
        <div className="flex-1 overflow-y-auto">
          {/* Search */}
          <div className="sticky top-0 z-10 bg-white px-5 pt-4 pb-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-warm-400" />
              <Input
                placeholder="Search foods..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowCreateForm(false);
                }}
                className="pl-9"
                autoFocus
              />
            </div>
          </div>

          {/* Category filter tabs */}
          <div className="flex gap-1 overflow-x-auto px-5 pb-3">
            <button
              onClick={() => setCategoryFilter('all')}
              className={cn(
                'flex-shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer',
                categoryFilter === 'all'
                  ? 'bg-primary-500 text-white'
                  : 'bg-warm-100 text-warm-600 hover:bg-warm-200'
              )}
            >
              All
            </button>
            {allCategories.map((cat) => (
              <button
                key={cat.key}
                onClick={() =>
                  setCategoryFilter(categoryFilter === cat.key ? 'all' : cat.key)
                }
                className={cn(
                  'flex-shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer',
                  categoryFilter === cat.key
                    ? 'bg-primary-500 text-white'
                    : 'bg-warm-100 text-warm-600 hover:bg-warm-200'
                )}
              >
                {cat.emoji} {cat.label}
              </button>
            ))}
          </div>

          {/* Favorites section */}
          {!searchQuery && favoriteItems.length > 0 && categoryFilter === 'all' && (
            <div className="px-5 pb-3">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-accent-600">
                <Star className="h-3.5 w-3.5 fill-accent-400 text-accent-400" />
                Favorites
              </div>
              <div className="flex flex-wrap gap-1.5">
                {favoriteItems.map((food) => {
                  const isSelected = selectedItems.some(
                    (i) => i.foodItemId === food.id
                  );
                  return (
                    <button
                      key={food.id}
                      onClick={() => addItem(food)}
                      className={cn(
                        'flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-all cursor-pointer',
                        isSelected
                          ? 'border-primary-300 bg-primary-50 text-primary-700'
                          : 'border-warm-200 bg-white text-warm-600 hover:border-primary-200 hover:bg-primary-50'
                      )}
                    >
                      {food.emoji && <span>{food.emoji}</span>}
                      {food.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Food items list */}
          <div className="px-5 pb-3">
            {!searchQuery && categoryFilter === 'all' && favoriteItems.length > 0 && (
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-warm-500">
                All Foods
              </div>
            )}

            {foodItems.length > 0 ? (
              <ul className="space-y-0.5">
                {foodItems.map((food) => {
                  const isSelected = selectedItems.some(
                    (i) => i.foodItemId === food.id
                  );
                  return (
                    <li key={food.id} className="animate-fade-in">
                      <button
                        onClick={() => addItem(food)}
                        className={cn(
                          'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all cursor-pointer',
                          isSelected
                            ? 'bg-primary-50 ring-1 ring-primary-200'
                            : 'hover:bg-warm-50'
                        )}
                      >
                        {/* Emoji or color dot */}
                        <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-warm-100 text-sm">
                          {food.emoji || (
                            <span
                              className="h-3 w-3 rounded-full"
                              style={{
                                backgroundColor: getColor(food.category),
                              }}
                            />
                          )}
                        </span>

                        {/* Name + badge */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-medium text-warm-800">
                              {food.name}
                            </span>
                            {food.isFavorite && (
                              <Star className="h-3 w-3 flex-shrink-0 fill-accent-400 text-accent-400" />
                            )}
                          </div>
                          <div className="mt-0.5 flex items-center gap-2">
                            <CategoryBadge category={food.category} className="text-[10px] px-1.5 py-0" />
                            <span className="text-[11px] text-warm-400">
                              {food.servingSize}
                            </span>
                          </div>
                        </div>

                        {/* Calories */}
                        <span className="flex-shrink-0 text-xs font-semibold text-accent-600">
                          {formatCalories(food.caloriesPerServing)}
                        </span>

                        {/* Selected indicator */}
                        {isSelected && (
                          <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-primary-500 text-[10px] font-bold text-white">
                            {selectedItems.find((i) => i.foodItemId === food.id)
                              ?.servings ?? 1}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              /* No results / create prompt */
              <div className="py-6 text-center">
                {showCreateButton && !showCreateForm ? (
                  <div className="space-y-3">
                    <p className="text-sm text-warm-400">
                      No foods matching "{searchQuery.trim()}"
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={openCreateForm}
                      className="gap-1.5"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-accent-500" />
                      Create "{searchQuery.trim()}"
                    </Button>
                  </div>
                ) : !showCreateForm ? (
                  <p className="text-sm text-warm-400">
                    {searchQuery
                      ? 'No foods found'
                      : 'No foods yet. Add some in the Foods tab!'}
                  </p>
                ) : null}
              </div>
            )}

            {/* Show create button below results when there are results but no exact match */}
            {trimmedQuery.length > 1 && !hasExactMatch && foodItems.length > 0 && !showCreateForm && (
              <button
                onClick={openCreateForm}
                className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-warm-300 py-2 text-xs font-medium text-warm-500 hover:border-primary-300 hover:text-primary-600 transition-colors cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Create "{searchQuery.trim()}"
              </button>
            )}
          </div>

          {/* ---- Inline create food form ---- */}
          {showCreateForm && (
            <div className="mx-5 mb-3 animate-slide-up rounded-xl border border-primary-200 bg-primary-50/50 p-4">
              <div className="mb-3 flex items-center justify-between">
                <h4 className="text-sm font-semibold text-warm-800">
                  Create New Food
                </h4>
                <button
                  onClick={() => setShowCreateForm(false)}
                  className="rounded-lg p-1 text-warm-400 hover:bg-warm-100 hover:text-warm-600 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3">
                {/* Name + emoji row */}
                <div className="flex gap-2">
                  <Input
                    placeholder="Food name"
                    value={newFoodName}
                    onChange={(e) => setNewFoodName(e.target.value)}
                    className="flex-1"
                  />
                  <Input
                    placeholder="Emoji"
                    value={newFoodEmoji}
                    onChange={(e) => setNewFoodEmoji(e.target.value)}
                    className="w-16 text-center"
                    maxLength={4}
                  />
                </div>

                {/* Category selector */}
                <div className="flex flex-wrap gap-1.5">
                  {allCategories.map((cat) => (
                    <button
                      key={cat.key}
                      onClick={() => setNewFoodCategory(cat.key)}
                      className={cn(
                        'rounded-full px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                        newFoodCategory === cat.key
                          ? 'text-white'
                          : 'bg-warm-100 text-warm-600 hover:bg-warm-200'
                      )}
                      style={
                        newFoodCategory === cat.key
                          ? { backgroundColor: cat.color }
                          : undefined
                      }
                    >
                      {cat.emoji} {cat.label}
                    </button>
                  ))}
                </div>

                {/* Calories + serving size */}
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="Calories"
                    value={newFoodCalories}
                    onChange={(e) => setNewFoodCalories(e.target.value)}
                    className="flex-1"
                    min={0}
                  />
                  <Input
                    placeholder="Serving size (e.g. 100g)"
                    value={newFoodServingSize}
                    onChange={(e) => setNewFoodServingSize(e.target.value)}
                    className="flex-1"
                  />
                </div>

                <Button
                  onClick={handleCreateFood}
                  disabled={
                    !newFoodName.trim() || !newFoodCalories || creating
                  }
                  size="sm"
                  className="w-full"
                >
                  {creating ? 'Creating...' : 'Create & Add to Meal'}
                </Button>
              </div>
            </div>
          )}

          {/* ---- Notes section ---- */}
          <div className="px-5 pb-3">
            <button
              onClick={() => setShowNotes(!showNotes)}
              className="flex items-center gap-1.5 text-xs font-medium text-warm-400 hover:text-warm-600 transition-colors cursor-pointer"
            >
              <StickyNote className="h-3.5 w-3.5" />
              {showNotes ? 'Hide notes' : 'Add notes'}
              {showNotes ? (
                <ChevronUp className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
            </button>
            {showNotes && (
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="How was this meal? Any notes..."
                rows={2}
                className="mt-2 w-full rounded-xl border border-warm-300 bg-white px-3 py-2 text-sm text-warm-900 placeholder:text-warm-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition-all resize-none"
              />
            )}
          </div>
        </div>

        {/* ---- Footer: selected items + save ---- */}
        <div className="border-t border-warm-100 bg-warm-50/50 p-4">
          {/* Selected item chips */}
          {selectedItems.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-1.5">
              {selectedItems.map((item) => (
                <div
                  key={item.foodItemId}
                  className="flex items-center gap-1 rounded-full border border-primary-200 bg-primary-50 pl-2.5 pr-1 py-1 text-xs font-medium text-primary-700 animate-fade-in"
                >
                  {item.emoji && <span className="mr-0.5">{item.emoji}</span>}
                  <span className="truncate max-w-[100px]">{item.name}</span>

                  {/* Serving adjuster */}
                  <div className="ml-1 flex items-center gap-0.5">
                    <button
                      onClick={() => adjustServings(item.foodItemId, -1)}
                      className="flex h-5 w-5 items-center justify-center rounded-full hover:bg-primary-100 transition-colors cursor-pointer"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="min-w-[16px] text-center text-xs font-bold">
                      {item.servings}
                    </span>
                    <button
                      onClick={() => adjustServings(item.foodItemId, 1)}
                      className="flex h-5 w-5 items-center justify-center rounded-full hover:bg-primary-100 transition-colors cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  {/* Remove */}
                  <button
                    onClick={() => removeItem(item.foodItemId)}
                    className="ml-0.5 flex h-5 w-5 items-center justify-center rounded-full hover:bg-red-100 hover:text-red-500 transition-colors cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Total + buttons */}
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm">
              {selectedItems.length > 0 ? (
                <span className="font-semibold text-warm-700">
                  Total:{' '}
                  <span className="text-accent-600">
                    {formatCalories(selectedCalories)}
                  </span>
                </span>
              ) : (
                <span className="text-warm-400">No items selected</span>
              )}
            </div>

            <div className="flex gap-2">
              {isEditing && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleDelete}
                  disabled={saving}
                  className="gap-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </Button>
              )}
              <Button
                onClick={handleSave}
                disabled={selectedItems.length === 0 || saving}
                size="sm"
                className="min-w-[80px] gap-1"
              >
                {saving ? 'Saving...' : isEditing ? 'Update' : 'Save'}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
