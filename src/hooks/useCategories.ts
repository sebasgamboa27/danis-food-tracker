import { useMemo } from 'react';
import { useSettingsStore } from '@/stores/settingsStore';
import {
  FOOD_CATEGORIES,
  CATEGORY_LABELS,
  CATEGORY_COLORS,
  CATEGORY_EMOJIS,
} from '@/lib/constants';

export interface CategoryInfo {
  key: string;
  label: string;
  color: string;
  emoji: string;
}

export function useCategories(): {
  allCategories: CategoryInfo[];
  getLabel: (key: string) => string;
  getColor: (key: string) => string;
  getEmoji: (key: string) => string;
} {
  const customCategories = useSettingsStore((s) => s.customCategories);

  return useMemo(() => {
    const defaults: CategoryInfo[] = FOOD_CATEGORIES.map((key) => ({
      key,
      label: CATEGORY_LABELS[key] ?? key,
      color: CATEGORY_COLORS[key] ?? '#9ca3af',
      emoji: CATEGORY_EMOJIS[key] ?? '🍽️',
    }));

    const custom: CategoryInfo[] = customCategories.map((c) => ({
      key: c.key,
      label: c.label,
      color: c.color,
      emoji: c.emoji,
    }));

    const allCategories = [...defaults, ...custom];

    const labelMap: Record<string, string> = {};
    const colorMap: Record<string, string> = {};
    const emojiMap: Record<string, string> = {};
    for (const cat of allCategories) {
      labelMap[cat.key] = cat.label;
      colorMap[cat.key] = cat.color;
      emojiMap[cat.key] = cat.emoji;
    }

    return {
      allCategories,
      getLabel: (key: string) => labelMap[key] ?? key.charAt(0).toUpperCase() + key.slice(1),
      getColor: (key: string) => colorMap[key] ?? '#9ca3af',
      getEmoji: (key: string) => emojiMap[key] ?? '🍽️',
    };
  }, [customCategories]);
}
