'use client';

import type { ContentBookDetail, LessonSummaryView } from '@tacolearn/contracts';
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  FileQuestion,
  GalleryVerticalEnd,
  Languages,
  Layers3,
  ListChecks,
  PenLine,
  Search,
} from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useMemo, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  BOOK_KIND_LABELS,
  BOOK_KIND_STYLES,
} from '@/features/library/lib/bookPresentation';
import { useContentBook } from '@/hooks/api';
import { cn } from '@/utils';

function lessonHref(bookId: string, lesson: LessonSummaryView) {
  if (lesson.questionCount > 0) {
    return `/dashboard/library/${bookId}/lessons/${lesson.id}`;
  }
  if (lesson.vocabularyCount > 0) {
    return `/dashboard/library/${bookId}/vocabulary?lessonId=${lesson.id}`;
  }
  if (lesson.grammarPointCount > 0) {
    return `/dashboard/library/${bookId}/grammar?lessonId=${lesson.id}`;
  }
  return `/dashboard/library/${bookId}/lessons/${lesson.id}`;
}

function lessonActionLabel(lesson: LessonSummaryView) {
  if (lesson.questionCount > 0) return 'Luyện tập';
  if (lesson.vocabularyCount > 0) return 'Học từ vựng';
  if (lesson.grammarPointCount > 0) return 'Học ngữ pháp';
  return 'Xem bài';
}

export default function BookDetailPage() {
  const params = useParams<{ bookId: string }>();
  const bookId = params.bookId;
  const { data: book, isLoading, error } = useContentBook(bookId);
  const [search, setSearch] = useState('');

  const filteredLessons = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!book || !term) return book?.lessons ?? [];
    return book.lessons.filter(
      (lesson) =>
        lesson.title.toLowerCase().includes(term) ||
        (lesson.description?.toLowerCase().includes(term) ?? false),
    );
  }, [book, search]);

  if (isLoading) {
    return <BookDetailSkeleton />;
  }

  if (error || !book) {
    return (
      <div className="space-y-4 pb-12">
        <BackLink />
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          Không tìm thấy đầu sách này.
        </div>
      </div>
    );
  }

  const styles = BOOK_KIND_STYLES[book.kind];
  const flashcardKind =
    book.kind === 'KANJI'
      ? 'KANJI'
      : book.kind === 'GRAMMAR'
        ? 'GRAMMAR'
        : 'VOCABULARY';
  const hasFlashcards =
    book.vocabularyCount > 0 || book.grammarPointCount > 0;

  return (
    <div className="space-y-6 pb-12">
      <BackLink />

      <BookHero book={book} />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {book.questionCount > 0 && (
          <ActionTile
            icon={<FileQuestion className="size-4" />}
            label="Câu hỏi luyện tập"
            value={`${book.questionCount.toLocaleString('vi-VN')} câu`}
            href={`/dashboard/library/${book.id}/lessons/${firstLessonId(book, 'questions')}`}
          />
        )}
        {book.vocabularyCount > 0 && (
          <ActionTile
            icon={<Languages className="size-4" />}
            label="Danh sách từ vựng"
            value={`${book.vocabularyCount.toLocaleString('vi-VN')} từ`}
            href={`/dashboard/library/${book.id}/vocabulary`}
          />
        )}
        {book.grammarPointCount > 0 && (
          <ActionTile
            icon={<PenLine className="size-4" />}
            label="Mẫu ngữ pháp"
            value={`${book.grammarPointCount.toLocaleString('vi-VN')} mẫu`}
            href={`/dashboard/library/${book.id}/grammar`}
          />
        )}
        {hasFlashcards && (
          <ActionTile
            icon={<Layers3 className="size-4" />}
            label="Flashcard theo sách"
            value={`${BOOK_KIND_LABELS[book.kind]} · ôn nhanh`}
            href={`/dashboard/library/${book.id}/flashcards?kind=${flashcardKind}`}
            highlight
          />
        )}
      </div>

      <section className="rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 border-b border-slate-200/80 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 dark:border-slate-800">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold">
              <GalleryVerticalEnd className="size-4 text-indigo-600" />
              Nội dung sách
            </h2>
            <p className="text-muted-foreground mt-0.5 text-xs">
              {book.lessons.length} bài · chọn bài để học hoặc luyện
            </p>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Tìm bài trong sách..."
              className="pl-9"
              aria-label="Tìm bài học"
            />
          </div>
        </div>

        {filteredLessons.length === 0 ? (
          <p className="text-muted-foreground p-8 text-center text-sm">
            Không có bài học khớp từ khoá.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredLessons.map((lesson, index) => (
              <li key={lesson.id}>
                <Link
                  href={lessonHref(bookId, lesson)}
                  className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-indigo-50/50 sm:px-5 dark:hover:bg-indigo-950/30"
                >
                  <span
                    className={cn(
                      'flex size-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold',
                      styles.icon,
                    )}
                  >
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="group-hover:text-primary truncate text-sm font-semibold transition-colors">
                      {lesson.title}
                    </p>
                    <div className="text-muted-foreground mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                      <span className="flex items-center gap-1">
                        <ListChecks className="size-3" />
                        {lessonActionLabel(lesson)}
                      </span>
                      {lesson.questionCount > 0 && (
                        <span>{lesson.questionCount} câu hỏi</span>
                      )}
                      {lesson.vocabularyCount > 0 && (
                        <span>{lesson.vocabularyCount} từ</span>
                      )}
                      {lesson.grammarPointCount > 0 && (
                        <span>{lesson.grammarPointCount} mẫu</span>
                      )}
                      {lesson.hasTranscript && (
                        <span className="text-emerald-600 dark:text-emerald-400">
                          có bản ghi
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="text-muted-foreground size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function firstLessonId(
  book: ContentBookDetail,
  by: 'questions' | 'vocabulary' | 'grammar',
) {
  const key =
    by === 'questions'
      ? 'questionCount'
      : by === 'vocabulary'
        ? 'vocabularyCount'
        : 'grammarPointCount';
  return (book.lessons.find((lesson) => lesson[key] > 0) ?? book.lessons[0])
    ?.id;
}

function BookHero({ book }: { book: ContentBookDetail }) {
  const styles = BOOK_KIND_STYLES[book.kind];
  return (
    <section className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="absolute top-0 right-0 size-48 rounded-full bg-indigo-50 blur-3xl dark:bg-indigo-950/40" />
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start">
        <div
          className={cn(
            'flex size-14 shrink-0 items-center justify-center rounded-2xl',
            styles.icon,
          )}
        >
          <BookOpen className="size-7" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className={styles.badge}>
              {BOOK_KIND_LABELS[book.kind]}
            </Badge>
            <Badge variant="outline">{book.jlptLevel}</Badge>
            <span className="text-muted-foreground text-xs">
              {book.lessonCount} bài học
            </span>
          </div>
          <h1 className="mt-2 text-xl font-bold sm:text-2xl">{book.title}</h1>
          {book.description && (
            <p className="text-muted-foreground mt-1 text-sm">
              {book.description}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function ActionTile({
  icon,
  label,
  value,
  href,
  highlight = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href: string;
  highlight?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'group flex items-center gap-3 rounded-xl border p-3.5 transition-all hover:-translate-y-0.5 hover:shadow-md',
        highlight
          ? 'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-200'
          : 'border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900',
      )}
    >
      <span
        className={cn(
          'flex size-9 shrink-0 items-center justify-center rounded-lg',
          highlight
            ? 'bg-indigo-600 text-white'
            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
        )}
      >
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-xs font-semibold">{label}</span>
        <span className="text-muted-foreground block truncate text-[11px]">
          {value}
        </span>
      </span>
      <ChevronRight className="text-muted-foreground ml-auto size-4 shrink-0" />
    </Link>
  );
}

function BackLink() {
  return (
    <Button asChild variant="ghost" size="sm" className="-ml-2">
      <Link href="/dashboard/library">
        <ArrowLeft className="size-4" />
        Thư viện
      </Link>
    </Button>
  );
}

function BookDetailSkeleton() {
  return (
    <div className="animate-pulse space-y-4 pb-12">
      <div className="h-8 w-28 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-36 rounded-2xl bg-slate-200 dark:bg-slate-800" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-20 rounded-xl bg-slate-200 dark:bg-slate-800"
          />
        ))}
      </div>
      <div className="h-96 rounded-2xl bg-slate-200 dark:bg-slate-800" />
    </div>
  );
}
