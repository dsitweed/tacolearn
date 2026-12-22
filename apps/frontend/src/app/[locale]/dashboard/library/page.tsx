'use client';

import type { ContentBookKind } from '@tacolearn/contracts';
import {
  BookMarked,
  BookOpen,
  FileQuestion,
  Languages,
  Search,
  Sparkles,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { Input } from '@/components/ui';
import { BookCard } from '@/features/library/components/BookCard';
import {
  BOOK_KIND_LABELS,
  JLPT_LEVELS,
} from '@/features/library/lib/bookPresentation';
import { useContentBooks } from '@/hooks/api';
import { cn } from '@/utils';

const KIND_FILTERS: Array<{ value: 'ALL' | ContentBookKind; label: string }> = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'VOCABULARY', label: BOOK_KIND_LABELS.VOCABULARY },
  { value: 'KANJI', label: BOOK_KIND_LABELS.KANJI },
  { value: 'GRAMMAR', label: BOOK_KIND_LABELS.GRAMMAR },
  { value: 'READING', label: BOOK_KIND_LABELS.READING },
  { value: 'PRACTICE', label: BOOK_KIND_LABELS.PRACTICE },
];

export default function LibraryPage() {
  const [search, setSearch] = useState('');
  const [kind, setKind] = useState<'ALL' | ContentBookKind>('ALL');
  const [level, setLevel] = useState<'ALL' | string>('ALL');
  const { data: books = [], isLoading, error } = useContentBooks();

  const filteredBooks = useMemo(() => {
    const term = search.trim().toLowerCase();
    return books.filter((book) => {
      const matchesKind = kind === 'ALL' || book.kind === kind;
      const matchesLevel = level === 'ALL' || book.jlptLevel === level;
      const matchesSearch =
        !term ||
        book.title.toLowerCase().includes(term) ||
        (book.description?.toLowerCase().includes(term) ?? false);
      return matchesKind && matchesLevel && matchesSearch;
    });
  }, [books, kind, level, search]);

  const totals = useMemo(
    () => ({
      lessons: books.reduce((sum, book) => sum + book.lessonCount, 0),
      vocabulary: books.reduce((sum, book) => sum + book.vocabularyCount, 0),
      questions: books.reduce((sum, book) => sum + book.questionCount, 0),
    }),
    [books],
  );

  return (
    <div className="space-y-6 pb-12">
      <section className="relative overflow-hidden rounded-2xl bg-linear-to-r from-indigo-600 via-indigo-500 to-sky-500 p-6 text-white shadow-lg sm:p-8">
        <div className="absolute -top-16 -right-10 size-52 rounded-full bg-white/10" />
        <div className="absolute -bottom-20 right-24 size-40 rounded-full bg-white/10" />
        <div className="relative max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-indigo-100 uppercase">
            Sổ tay TacoLearn
          </p>
          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
            Thư viện từ vựng, Kanji, ngữ pháp & đề luyện
          </h1>
          <p className="mt-2 text-sm text-indigo-50">
            Chọn một đầu sách để đi theo đúng lộ trình trong sách, hoặc luyện
            nhanh bằng flashcard và đề thực tế.
          </p>

          <dl className="mt-6 grid max-w-lg grid-cols-3 gap-3">
            <div className="rounded-xl bg-white/10 p-3 backdrop-blur-sm">
              <dt className="flex items-center gap-1 text-[11px] text-indigo-100">
                <BookOpen className="size-3.5" /> Bài học
              </dt>
              <dd className="mt-1 text-xl font-bold">
                {totals.lessons.toLocaleString('vi-VN')}
              </dd>
            </div>
            <div className="rounded-xl bg-white/10 p-3 backdrop-blur-sm">
              <dt className="flex items-center gap-1 text-[11px] text-indigo-100">
                <Languages className="size-3.5" /> Từ vựng
              </dt>
              <dd className="mt-1 text-xl font-bold">
                {totals.vocabulary.toLocaleString('vi-VN')}
              </dd>
            </div>
            <div className="rounded-xl bg-white/10 p-3 backdrop-blur-sm">
              <dt className="flex items-center gap-1 text-[11px] text-indigo-100">
                <FileQuestion className="size-3.5" /> Câu hỏi
              </dt>
              <dd className="mt-1 text-xl font-bold">
                {totals.questions.toLocaleString('vi-VN')}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Tìm sách, từ vựng, ngữ pháp..."
              className="pl-9"
              aria-label="Tìm sách"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-muted-foreground mr-1 text-xs font-medium">
              JLPT
            </span>
            {(['ALL', ...JLPT_LEVELS] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setLevel(item)}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
                  level === item
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-700 dark:text-slate-300',
                )}
              >
                {item === 'ALL' ? 'Tất cả' : item}
              </button>
            ))}
          </div>
        </div>

        <div className="scrollbar-thin flex gap-1.5 overflow-x-auto pb-1">
          {KIND_FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setKind(item.value)}
              className={cn(
                'shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                kind === item.value
                  ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200 dark:bg-indigo-950 dark:text-indigo-300 dark:ring-indigo-900'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-72 animate-pulse rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          Không tải được thư viện. Kiểm tra kết nối và thử lại.
        </div>
      ) : filteredBooks.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center dark:border-slate-700 dark:bg-slate-900">
          <BookMarked className="text-muted-foreground size-12" />
          <h2 className="mt-4 text-lg font-semibold">
            Không tìm thấy đầu sách phù hợp
          </h2>
          <p className="text-muted-foreground mt-1 max-w-sm text-sm">
            Thử đổi cấp độ JLPT, thể loại hoặc từ khoá tìm kiếm.
          </p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
              <Sparkles className="size-3.5" />
              {filteredBooks.length} đầu sách
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
