import type { ContentBookKind } from '@tacolearn/contracts';

export const BOOK_KIND_LABELS: Record<ContentBookKind, string> = {
  VOCABULARY: 'Từ vựng',
  KANJI: 'Kanji',
  GRAMMAR: 'Ngữ pháp',
  READING: 'Đọc hiểu',
  PRACTICE: 'Luyện tập',
};

export const BOOK_KIND_STYLES: Record<
  ContentBookKind,
  { badge: string; icon: string }
> = {
  VOCABULARY: {
    badge:
      'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-300',
    icon: 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
  },
  KANJI: {
    badge:
      'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300',
    icon: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
  },
  GRAMMAR: {
    badge:
      'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300',
    icon: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  },
  READING: {
    badge:
      'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900 dark:bg-violet-950 dark:text-violet-300',
    icon: 'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300',
  },
  PRACTICE: {
    badge:
      'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300',
    icon: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  },
};

export const JLPT_LEVELS = ['N1', 'N2', 'N3', 'N4', 'N5'] as const;
