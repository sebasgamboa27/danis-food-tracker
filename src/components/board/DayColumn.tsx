import { useState } from 'react';
import { format } from 'date-fns';
import { Plus, GripVertical } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { MealCard } from '@/components/board/MealCard';
import { QuickAddMeal } from '@/components/board/QuickAddMeal';
import { isTodayDate } from '@/lib/dates';
import { cn, totalCalories } from '@/lib/utils';
import { MEAL_LABELS, MEAL_EMOJIS } from '@/lib/constants';
import { reorderMeals } from '@/hooks/useMealEntries';
import type { DayData } from '@/hooks/useWeekData';
import type { MealType, MealEntry } from '@/types';

// ---- Sortable wrapper ----

function SortableMealCard({ entry, dateStr }: { entry: MealEntry; dateStr: string }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: entry.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : undefined,
    opacity: isDragging ? 0.8 : undefined,
  };

  return (
    <div ref={setNodeRef} style={style} className="relative group/sortable">
      {/* Drag handle */}
      <div
        {...attributes}
        {...listeners}
        className="absolute left-0 top-0 bottom-0 w-6 flex items-center justify-center opacity-0 group-hover/sortable:opacity-100 transition-opacity cursor-grab active:cursor-grabbing z-10"
      >
        <GripVertical className="h-3.5 w-3.5 text-warm-400" />
      </div>
      <MealCard
        mealType={entry.mealType}
        entry={entry}
        date={dateStr}
      />
    </div>
  );
}

// ---- DayColumn ----

interface DayColumnProps {
  dayData: DayData;
}

const ADD_MEAL_OPTIONS: MealType[] = ['breakfast', 'lunch', 'snack', 'dinner'];

export function DayColumn({ dayData }: DayColumnProps) {
  const { date, dateStr, meals } = dayData;
  const isToday = isTodayDate(date);
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [addMealType, setAddMealType] = useState<MealType>('snack');
  const [addDialogOpen, setAddDialogOpen] = useState(false);

  const dayCalories = meals.reduce((sum, entry) => {
    return sum + totalCalories(entry.items);
  }, 0);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = meals.findIndex((m) => m.id === active.id);
    const newIndex = meals.findIndex((m) => m.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const newOrder = arrayMove(meals, oldIndex, newIndex);
    reorderMeals(newOrder.map((m) => m.id));
  }

  function handleAddMeal(type: MealType) {
    setAddMealType(type);
    setAddMenuOpen(false);
    setAddDialogOpen(true);
  }

  return (
    <div
      className={cn(
        'flex min-w-[160px] flex-col rounded-2xl p-2 transition-colors',
        isToday ? 'bg-primary-50/70' : 'bg-transparent'
      )}
    >
      {/* Day header */}
      <div className="mb-2 flex items-center justify-between px-1">
        <div className="flex items-baseline gap-1.5">
          <span
            className={cn(
              'text-sm font-semibold',
              isToday ? 'text-primary-700' : 'text-warm-700'
            )}
          >
            {format(date, 'EEE')}
          </span>
          <span
            className={cn(
              'flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium',
              isToday
                ? 'bg-primary-500 text-white'
                : 'text-warm-500'
            )}
          >
            {format(date, 'd')}
          </span>
        </div>
        {dayCalories > 0 && (
          <span className="text-[10px] font-medium text-warm-400">
            {Math.round(dayCalories)} cal
          </span>
        )}
      </div>

      {/* Meal cards with drag & drop */}
      <div className="flex flex-1 flex-col gap-2">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={meals.map((m) => m.id)}
            strategy={verticalListSortingStrategy}
          >
            {meals.map((entry) => (
              <SortableMealCard
                key={entry.id}
                entry={entry}
                dateStr={dateStr}
              />
            ))}
          </SortableContext>
        </DndContext>

        {/* Add meal button */}
        <div className="relative">
          <button
            onClick={() => setAddMenuOpen(!addMenuOpen)}
            className={cn(
              'flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed py-2 text-xs font-medium transition-all cursor-pointer',
              addMenuOpen
                ? 'border-primary-300 bg-primary-50 text-primary-600'
                : 'border-warm-300/60 text-warm-400 hover:border-primary-300 hover:text-primary-500 hover:bg-primary-50/50'
            )}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add meal</span>
          </button>

          {/* Meal type dropdown */}
          {addMenuOpen && (
            <div className="absolute top-full left-0 right-0 z-20 mt-1 rounded-xl bg-white border border-warm-200 shadow-lg py-1 animate-fade-in">
              {ADD_MEAL_OPTIONS.map((type) => (
                <button
                  key={type}
                  onClick={() => handleAddMeal(type)}
                  className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-warm-700 hover:bg-warm-50 transition-colors cursor-pointer"
                >
                  <span>{MEAL_EMOJIS[type]}</span>
                  <span>{MEAL_LABELS[type]}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* QuickAddMeal dialog for new meal */}
      <QuickAddMeal
        open={addDialogOpen}
        onOpenChange={setAddDialogOpen}
        mealType={addMealType}
        date={dateStr}
      />
    </div>
  );
}
