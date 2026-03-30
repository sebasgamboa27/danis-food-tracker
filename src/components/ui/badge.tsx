import * as React from 'react';
import { cn } from '@/lib/utils';
import type { FoodCategory } from '@/types';
import { CATEGORY_BG_COLORS, CATEGORY_LABELS } from '@/lib/constants';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'outline';
}

function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
        variant === 'default' && 'bg-primary-100 text-primary-700',
        variant === 'outline' && 'border border-warm-300 text-warm-600',
        className
      )}
      {...props}
    />
  );
}

interface CategoryBadgeProps {
  category: FoodCategory;
  className?: string;
}

function CategoryBadge({ category, className }: CategoryBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        CATEGORY_BG_COLORS[category],
        className
      )}
    >
      {CATEGORY_LABELS[category]}
    </span>
  );
}

export { Badge, CategoryBadge };
