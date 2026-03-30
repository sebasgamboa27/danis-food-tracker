import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUIStore } from '@/stores/uiStore';
import {
  formatWeekRange,
  nextWeek,
  prevWeek,
  getCurrentWeekStart,
  getWeekDays,
  isTodayDate,
  formatDate,
} from '@/lib/dates';
import { DAY_LABELS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

export function WeekNavigator() {
  const selectedWeekStart = useUIStore((s) => s.selectedWeekStart);
  const selectedDayIndex = useUIStore((s) => s.selectedDayIndex);
  const setSelectedWeekStart = useUIStore((s) => s.setSelectedWeekStart);
  const setSelectedDayIndex = useUIStore((s) => s.setSelectedDayIndex);

  const weekDays = getWeekDays(selectedWeekStart);

  const isCurrentWeek =
    formatDate(selectedWeekStart) === formatDate(getCurrentWeekStart());

  function handlePrevWeek() {
    setSelectedWeekStart(prevWeek(selectedWeekStart));
  }

  function handleNextWeek() {
    setSelectedWeekStart(nextWeek(selectedWeekStart));
  }

  function handleToday() {
    const today = getCurrentWeekStart();
    setSelectedWeekStart(today);
    const dayOfWeek = new Date().getDay();
    setSelectedDayIndex(dayOfWeek === 0 ? 6 : dayOfWeek - 1);
  }

  return (
    <div className="space-y-2">
      {/* Week navigation row */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={handlePrevWeek}
          aria-label="Previous week"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>

        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-warm-800 sm:text-lg">
            {formatWeekRange(selectedWeekStart)}
          </h2>
          {!isCurrentWeek && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleToday}
              className="gap-1"
            >
              <CalendarDays className="h-3.5 w-3.5" />
              Today
            </Button>
          )}
        </div>

        <Button
          variant="ghost"
          size="icon-sm"
          onClick={handleNextWeek}
          aria-label="Next week"
        >
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      {/* Day selector tabs (shown below xl breakpoint) */}
      <div className="flex gap-1 overflow-x-auto pb-1 xl:hidden">
        {weekDays.map((day, index) => {
          const isToday = isTodayDate(day);
          const isSelected = index === selectedDayIndex;

          return (
            <button
              key={formatDate(day)}
              onClick={() => setSelectedDayIndex(index)}
              className={cn(
                'flex min-w-0 flex-1 flex-col items-center rounded-xl px-2 py-1.5 text-xs font-medium transition-all cursor-pointer',
                isSelected
                  ? 'bg-primary-500 text-white shadow-sm'
                  : isToday
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-warm-500 hover:bg-warm-100'
              )}
            >
              <span className="text-[10px] uppercase tracking-wide">
                {DAY_LABELS[index]}
              </span>
              <span className="text-sm font-semibold">
                {format(day, 'd')}
              </span>
              {isToday && !isSelected && (
                <span className="mt-0.5 h-1 w-1 rounded-full bg-primary-500" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
