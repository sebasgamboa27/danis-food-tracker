import { startOfWeek, endOfWeek, addWeeks, subWeeks, format, eachDayOfInterval, isToday, parseISO, startOfMonth, endOfMonth } from 'date-fns';

export function getWeekStart(date: Date): Date {
  return startOfWeek(date, { weekStartsOn: 1 });
}

export function getWeekEnd(date: Date): Date {
  return endOfWeek(date, { weekStartsOn: 1 });
}

export function getWeekDays(weekStart: Date): Date[] {
  return eachDayOfInterval({
    start: weekStart,
    end: getWeekEnd(weekStart),
  });
}

export function nextWeek(weekStart: Date): Date {
  return addWeeks(weekStart, 1);
}

export function prevWeek(weekStart: Date): Date {
  return subWeeks(weekStart, 1);
}

export function formatDate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function formatDateDisplay(date: Date): string {
  return format(date, 'MMM d');
}

export function formatDateFull(date: Date): string {
  return format(date, 'EEEE, MMM d');
}

export function formatWeekRange(weekStart: Date): string {
  const weekEnd = getWeekEnd(weekStart);
  return `${format(weekStart, 'MMM d')} – ${format(weekEnd, 'MMM d, yyyy')}`;
}

export function formatMonthYear(date: Date): string {
  return format(date, 'MMMM yyyy');
}

export function isTodayDate(date: Date): boolean {
  return isToday(date);
}

export function toDate(dateStr: string): Date {
  return parseISO(dateStr);
}

export function getMonthRange(date: Date): { start: string; end: string } {
  return {
    start: formatDate(startOfMonth(date)),
    end: formatDate(endOfMonth(date)),
  };
}

export function getCurrentWeekStart(): Date {
  return getWeekStart(new Date());
}
