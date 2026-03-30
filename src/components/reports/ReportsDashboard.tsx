import { useState, useMemo } from 'react';
import {
  Calendar,
  Utensils,
  Flame,
  Trophy,
  TrendingUp,
  BarChart3,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from 'recharts';
import {
  startOfWeek,
  endOfWeek,
  subWeeks,
  startOfMonth,
  endOfMonth,
  subMonths,
  startOfYear,
  format,
} from 'date-fns';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { CategoryBadge } from '@/components/ui/badge';
import { cn, formatCalories } from '@/lib/utils';
import { getCategoryColor, MEAL_LABELS } from '@/lib/constants';
import { useReportData } from '@/hooks/useReportData';
import type { MealType } from '@/types';

type Preset = 'this-week' | 'last-week' | 'this-month' | 'last-month' | 'this-year' | 'custom';

const MEAL_COLORS: Record<MealType, string> = {
  breakfast: '#e8b838',
  lunch: '#5aa868',
  snack: '#d48c3e',
  dinner: '#c04e5f',
};

function getPresetRange(preset: Exclude<Preset, 'custom'>): { start: Date; end: Date } {
  const today = new Date();
  switch (preset) {
    case 'this-week':
      return { start: startOfWeek(today, { weekStartsOn: 1 }), end: endOfWeek(today, { weekStartsOn: 1 }) };
    case 'last-week': {
      const lastWeek = subWeeks(today, 1);
      return { start: startOfWeek(lastWeek, { weekStartsOn: 1 }), end: endOfWeek(lastWeek, { weekStartsOn: 1 }) };
    }
    case 'this-month':
      return { start: startOfMonth(today), end: endOfMonth(today) };
    case 'last-month': {
      const lastMonth = subMonths(today, 1);
      return { start: startOfMonth(lastMonth), end: endOfMonth(lastMonth) };
    }
    case 'this-year':
      return { start: startOfYear(today), end: today };
  }
}

export function ReportsDashboard() {
  const [preset, setPreset] = useState<Preset>('this-week');
  const [customStart, setCustomStart] = useState(() => format(new Date(), 'yyyy-MM-dd'));
  const [customEnd, setCustomEnd] = useState(() => format(new Date(), 'yyyy-MM-dd'));

  const { startDate, endDate } = useMemo(() => {
    if (preset === 'custom') {
      return { startDate: customStart, endDate: customEnd };
    }
    const range = getPresetRange(preset);
    return {
      startDate: format(range.start, 'yyyy-MM-dd'),
      endDate: format(range.end, 'yyyy-MM-dd'),
    };
  }, [preset, customStart, customEnd]);

  const {
    dailyData,
    avgDailyCalories,
    totalMeals,
    categoryBreakdown,
    topFoods,
    mealTypeData,
  } = useReportData(startDate, endDate);

  const hasData = totalMeals > 0;

  const topCategory = categoryBreakdown.length > 0 ? categoryBreakdown[0] : null;

  const mealChartData = useMemo(
    () =>
      (['breakfast', 'lunch', 'snack', 'dinner'] as MealType[]).map((type) => ({
        name: MEAL_LABELS[type],
        calories: mealTypeData[type],
        fill: MEAL_COLORS[type],
      })),
    [mealTypeData]
  );

  const presetButtons: { value: Preset; label: string }[] = [
    { value: 'this-week', label: 'This Week' },
    { value: 'last-week', label: 'Last Week' },
    { value: 'this-month', label: 'This Month' },
    { value: 'last-month', label: 'Last Month' },
    { value: 'this-year', label: 'This Year' },
    { value: 'custom', label: 'Custom' },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Date range selector */}
      <Card className="border border-warm-200/60">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="h-4 w-4 text-primary-500" />
            <span className="text-sm font-medium text-warm-700">Date Range</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {presetButtons.map((btn) => (
              <button
                key={btn.value}
                onClick={() => setPreset(btn.value)}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer',
                  preset === btn.value
                    ? 'bg-primary-500 text-white shadow-sm'
                    : 'bg-warm-100 text-warm-600 hover:bg-warm-200'
                )}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {preset === 'custom' && (
            <div className="flex items-center gap-3 mt-3 animate-fade-in">
              <div className="flex-1">
                <label className="text-xs text-warm-500 mb-1 block">Start</label>
                <Input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="text-sm"
                />
              </div>
              <div className="flex-1">
                <label className="text-xs text-warm-500 mb-1 block">End</label>
                <Input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="text-sm"
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {!hasData ? (
        /* Empty state */
        <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
          <div className="rounded-2xl bg-accent-50 p-5 mb-4">
            <TrendingUp className="h-10 w-10 text-accent-400" />
          </div>
          <h3 className="text-lg font-semibold text-warm-800 mb-1">
            No Data Yet
          </h3>
          <p className="text-sm text-warm-500 max-w-xs leading-relaxed">
            Start logging meals to see your nutrition insights here! Your calorie
            trends, category breakdowns, and top foods will appear once you begin
            tracking.
          </p>
        </div>
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-3 gap-3">
            <Card className="border border-warm-200/60">
              <CardContent className="p-3 text-center">
                <div className="inline-flex items-center justify-center rounded-xl bg-primary-50 p-2 mb-2">
                  <Utensils className="h-4 w-4 text-primary-500" />
                </div>
                <p className="text-xl font-bold text-warm-900">{totalMeals}</p>
                <p className="text-xs text-warm-500">Total Meals</p>
              </CardContent>
            </Card>

            <Card className="border border-warm-200/60">
              <CardContent className="p-3 text-center">
                <div className="inline-flex items-center justify-center rounded-xl bg-accent-50 p-2 mb-2">
                  <Flame className="h-4 w-4 text-accent-500" />
                </div>
                <p className="text-xl font-bold text-warm-900">
                  {avgDailyCalories.toLocaleString()}
                </p>
                <p className="text-xs text-warm-500">Avg Daily Cal</p>
              </CardContent>
            </Card>

            <Card className="border border-warm-200/60">
              <CardContent className="p-3 text-center">
                <div className="inline-flex items-center justify-center rounded-xl bg-highlight-50 p-2 mb-2">
                  <Trophy className="h-4 w-4 text-highlight-500" />
                </div>
                <p className="text-xl font-bold text-warm-900 truncate">
                  {topCategory ? topCategory.label : '-'}
                </p>
                <p className="text-xs text-warm-500">Top Category</p>
              </CardContent>
            </Card>
          </div>

          {/* Calorie trend chart */}
          <Card className="border border-warm-200/60">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary-500" />
                Daily Calories
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dailyData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#e8e0d5"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: '#9e8d74' }}
                      axisLine={{ stroke: '#d5c9b8' }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#9e8d74' }}
                      axisLine={false}
                      tickLine={false}
                      width={40}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#fff',
                        border: '1px solid #e8e0d5',
                        borderRadius: '12px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                        fontSize: '13px',
                      }}
                      formatter={(value) => [formatCalories(Number(value)), 'Calories']}
                    />
                    <Line
                      type="monotone"
                      dataKey="calories"
                      stroke="#4d8c57"
                      strokeWidth={2.5}
                      dot={{ r: 3, fill: '#4d8c57', strokeWidth: 0 }}
                      activeDot={{ r: 5, fill: '#4d8c57', strokeWidth: 2, stroke: '#fff' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Category breakdown + Meal type distribution */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Category Donut */}
            <Card className="border border-warm-200/60">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-secondary-500" />
                  By Category
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryBreakdown}
                        dataKey="totalCalories"
                        nameKey="label"
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={75}
                        paddingAngle={3}
                        strokeWidth={0}
                      >
                        {categoryBreakdown.map((entry) => (
                          <Cell
                            key={entry.category}
                            fill={getCategoryColor(entry.category)}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#fff',
                          border: '1px solid #e8e0d5',
                          borderRadius: '12px',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                          fontSize: '13px',
                        }}
                        formatter={(value) => [formatCalories(Number(value))]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                {/* Legend */}
                <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 mt-2">
                  {categoryBreakdown.map((entry) => (
                    <div
                      key={entry.category}
                      className="flex items-center gap-1.5 text-xs text-warm-600"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: getCategoryColor(entry.category) }}
                      />
                      <span>{entry.label}</span>
                      <span className="text-warm-400">{entry.percentage}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Meal type bar chart */}
            <Card className="border border-warm-200/60">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Utensils className="h-4 w-4 text-accent-500" />
                  By Meal
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={mealChartData} barSize={36}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#e8e0d5"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 11, fill: '#9e8d74' }}
                        axisLine={{ stroke: '#d5c9b8' }}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: '#9e8d74' }}
                        axisLine={false}
                        tickLine={false}
                        width={40}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#fff',
                          border: '1px solid #e8e0d5',
                          borderRadius: '12px',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                          fontSize: '13px',
                        }}
                        formatter={(value) => [formatCalories(Number(value)), 'Calories']}
                      />
                      <Bar
                        dataKey="calories"
                        radius={[6, 6, 0, 0]}
                      >
                        {mealChartData.map((entry) => (
                          <Cell key={entry.name} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Top Foods */}
          <Card className="border border-warm-200/60">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-accent-500" />
                Top Foods
              </CardTitle>
            </CardHeader>
            <CardContent>
              {topFoods.length === 0 ? (
                <p className="text-sm text-warm-400 text-center py-4">
                  No food data for this period.
                </p>
              ) : (
                <div className="space-y-2">
                  {topFoods.slice(0, 10).map((food, index) => (
                    <div
                      key={`${food.name}-${index}`}
                      className={cn(
                        'flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors',
                        index % 2 === 0 ? 'bg-warm-50' : 'bg-white'
                      )}
                    >
                      {/* Position */}
                      <span
                        className={cn(
                          'flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold shrink-0',
                          index === 0
                            ? 'bg-accent-400 text-white'
                            : index === 1
                              ? 'bg-warm-300 text-white'
                              : index === 2
                                ? 'bg-secondary-400 text-white'
                                : 'bg-warm-200 text-warm-600'
                        )}
                      >
                        {index + 1}
                      </span>

                      {/* Name + badge */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-warm-900 truncate">
                          {food.name}
                        </p>
                        <CategoryBadge
                          category={food.category}
                          className="mt-0.5 text-[10px] px-2 py-0"
                        />
                      </div>

                      {/* Count + Calories */}
                      <div className="text-right shrink-0">
                        <p className="text-sm font-semibold text-warm-800">
                          {formatCalories(food.totalCalories)}
                        </p>
                        <p className="text-xs text-warm-400">
                          {food.count}x logged
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
