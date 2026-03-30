import { useState } from 'react';
import { Check, Package } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { FOOD_PACKS } from '@/db/mockData';
import { bulkAddFoodItems } from '@/hooks/useFoodItems';

interface FoodPackPickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FoodPackPicker({ open, onOpenChange }: FoodPackPickerProps) {
  const [selectedPacks, setSelectedPacks] = useState<Set<number>>(new Set());
  const [installing, setInstalling] = useState(false);
  const [installed, setInstalled] = useState(false);

  function togglePack(index: number) {
    setSelectedPacks((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  async function handleInstall() {
    if (selectedPacks.size === 0) return;
    setInstalling(true);

    const items = Array.from(selectedPacks).flatMap((index) =>
      FOOD_PACKS[index].items
    );

    await bulkAddFoodItems(items);
    setInstalling(false);
    setInstalled(true);

    setTimeout(() => {
      onOpenChange(false);
      setSelectedPacks(new Set());
      setInstalled(false);
    }, 1200);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5 text-primary-500" />
            Quick Start Food Packs
          </DialogTitle>
          <DialogDescription>
            Tap the packs you want to install. You can always edit or delete any food later.
          </DialogDescription>
        </DialogHeader>

        {installed ? (
          <div className="flex flex-col items-center py-8 animate-fade-in">
            <div className="rounded-full bg-primary-100 p-4 mb-3">
              <Check className="h-8 w-8 text-primary-600" />
            </div>
            <p className="text-sm font-medium text-warm-800">Foods added!</p>
          </div>
        ) : (
          <>
            <div className="space-y-2 mt-2">
              {FOOD_PACKS.map((pack, index) => {
                const isSelected = selectedPacks.has(index);
                return (
                  <button
                    key={pack.name}
                    onClick={() => togglePack(index)}
                    className={cn(
                      'flex w-full items-start gap-3 rounded-xl border-2 p-4 text-left transition-all cursor-pointer',
                      isSelected
                        ? 'border-primary-400 bg-primary-50'
                        : 'border-warm-200 bg-white hover:border-warm-300 hover:bg-warm-50'
                    )}
                  >
                    <span className="text-2xl shrink-0">{pack.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-semibold text-warm-900">
                          {pack.name}
                        </h4>
                        <span className="text-xs text-warm-400">
                          {pack.items.length} items
                        </span>
                      </div>
                      <p className="text-xs text-warm-500 mt-0.5">{pack.description}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {pack.items.slice(0, 4).map((item) => (
                          <span
                            key={item.name}
                            className="text-xs bg-warm-100 text-warm-600 rounded-full px-2 py-0.5"
                          >
                            {item.emoji} {item.name}
                          </span>
                        ))}
                        {pack.items.length > 4 && (
                          <span className="text-xs text-warm-400 px-1 py-0.5">
                            +{pack.items.length - 4} more
                          </span>
                        )}
                      </div>
                    </div>
                    {isSelected && (
                      <div className="rounded-full bg-primary-500 p-1 shrink-0">
                        <Check className="h-3 w-3 text-white" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between mt-4 pt-4 border-t border-warm-100">
              <span className="text-xs text-warm-500">
                {selectedPacks.size > 0
                  ? `${Array.from(selectedPacks).reduce((sum, i) => sum + FOOD_PACKS[i].items.length, 0)} foods selected`
                  : 'Select packs to add'}
              </span>
              <Button
                onClick={handleInstall}
                disabled={selectedPacks.size === 0 || installing}
              >
                {installing ? 'Adding...' : 'Add Selected'}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
