import { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useCategories } from '@/hooks/useCategories';
import { addFoodItem, updateFoodItem, deleteFoodItem } from '@/hooks/useFoodItems';
import type { FoodItem, FoodCategory } from '@/types';

interface FoodFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editItem?: FoodItem | null;
}

export function FoodForm({ open, onOpenChange, editItem }: FoodFormProps) {
  const { allCategories } = useCategories();
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('');
  const [category, setCategory] = useState<FoodCategory>('protein');
  const [calories, setCalories] = useState('');
  const [servingSize, setServingSize] = useState('');
  const [errors, setErrors] = useState<{ name?: string; calories?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditing = !!editItem;

  useEffect(() => {
    if (open) {
      if (editItem) {
        setName(editItem.name);
        setEmoji(editItem.emoji ?? '');
        setCategory(editItem.category);
        setCalories(String(editItem.caloriesPerServing));
        setServingSize(editItem.servingSize);
      } else {
        setName('');
        setEmoji('');
        setCategory(allCategories[0]?.key ?? 'protein');
        setCalories('');
        setServingSize('');
      }
      setErrors({});
      setIsSubmitting(false);
    }
  }, [open, editItem, allCategories]);

  function validate(): boolean {
    const newErrors: { name?: string; calories?: string } = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }

    const calNum = Number(calories);
    if (!calories || isNaN(calNum) || calNum <= 0) {
      newErrors.calories = 'Enter a valid calorie amount';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!validate()) return;

    setIsSubmitting(true);

    try {
      const data = {
        name: name.trim(),
        emoji: emoji.trim() || undefined,
        category,
        caloriesPerServing: Number(calories),
        servingSize: servingSize.trim() || '1 serving',
      };

      if (isEditing && editItem) {
        await updateFoodItem(editItem.id, data);
      } else {
        await addFoodItem(data);
      }

      onOpenChange(false);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!editItem) return;

    setIsSubmitting(true);
    try {
      await deleteFoodItem(editItem.id);
      onOpenChange(false);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Food' : 'Add Food'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update the details for this food item.'
              : 'Add a new food to your database.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-warm-700">
              Name <span className="text-highlight-500">*</span>
            </label>
            <Input
              placeholder="e.g. Grilled Chicken Breast"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              className={cn(errors.name && 'border-red-400 focus:ring-red-400')}
            />
            {errors.name && (
              <p className="text-xs text-red-500 animate-fade-in">{errors.name}</p>
            )}
          </div>

          {/* Emoji */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-warm-700">
              Emoji <span className="text-warm-400">(optional)</span>
            </label>
            <Input
              placeholder="e.g. 🍗"
              value={emoji}
              onChange={(e) => setEmoji(e.target.value)}
              className="max-w-24"
            />
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-warm-700">Category</label>
            <div className="grid grid-cols-3 gap-2">
              {allCategories.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setCategory(cat.key)}
                  className={cn(
                    'flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-all cursor-pointer',
                    'border-2',
                    category === cat.key
                      ? 'border-current shadow-sm scale-[1.02]'
                      : 'border-transparent bg-warm-50 text-warm-600 hover:bg-warm-100'
                  )}
                  style={
                    category === cat.key
                      ? { backgroundColor: `${cat.color}20`, color: cat.color }
                      : undefined
                  }
                >
                  <span className="text-base">{cat.emoji}</span>
                  <span className="truncate">{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Calories and Serving Size */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-warm-700">
                Calories <span className="text-highlight-500">*</span>
              </label>
              <Input
                type="number"
                placeholder="e.g. 165"
                min="0"
                value={calories}
                onChange={(e) => {
                  setCalories(e.target.value);
                  if (errors.calories)
                    setErrors((prev) => ({ ...prev, calories: undefined }));
                }}
                className={cn(errors.calories && 'border-red-400 focus:ring-red-400')}
              />
              {errors.calories && (
                <p className="text-xs text-red-500 animate-fade-in">{errors.calories}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-warm-700">Serving Size</label>
              <Input
                placeholder="e.g. 100g, 1 cup"
                value={servingSize}
                onChange={(e) => setServingSize(e.target.value)}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2">
            {isEditing && (
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={handleDelete}
                disabled={isSubmitting}
                className="mr-auto"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            )}

            <div className={cn('flex items-center gap-2', !isEditing && 'ml-auto')}>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? 'Saving...'
                  : isEditing
                    ? 'Save Changes'
                    : 'Add Food'}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
