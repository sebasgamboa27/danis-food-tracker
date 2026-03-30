import { WeekNavigator } from '@/components/board/WeekNavigator';
import { DayColumn } from '@/components/board/DayColumn';
import { useUIStore } from '@/stores/uiStore';
import { useWeekData } from '@/hooks/useWeekData';

export function WeekBoard() {
  const selectedWeekStart = useUIStore((s) => s.selectedWeekStart);
  const selectedDayIndex = useUIStore((s) => s.selectedDayIndex);
  const weekData = useWeekData(selectedWeekStart);

  const selectedDay = weekData[selectedDayIndex];

  return (
    <div className="flex flex-col gap-3">
      <WeekNavigator />

      {/* Desktop (lg+): 7-column grid */}
      <div className="hidden xl:grid xl:grid-cols-7 xl:gap-2">
        {weekData.map((dayData) => (
          <DayColumn key={dayData.dateStr} dayData={dayData} />
        ))}
      </div>

      {/* Tablet and mobile (< lg): single day view */}
      {selectedDay && (
        <div className="xl:hidden animate-fade-in max-w-md mx-auto w-full">
          <DayColumn dayData={selectedDay} />
        </div>
      )}
    </div>
  );
}
