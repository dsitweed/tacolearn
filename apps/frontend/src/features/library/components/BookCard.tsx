import type { ContentBookSummary } from '@tacolearn/contracts';
import {
  ArrowRight,
  BookOpen,
  FileQuestion,
  Languages,
  PenLine,
} from 'lucide-react';
import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/utils';

import {
  BOOK_KIND_LABELS,
  BOOK_KIND_STYLES,
} from '../lib/bookPresentation';

export function BookCard({ book }: { book: ContentBookSummary }) {
  const styles = BOOK_KIND_STYLES[book.kind];
  const hasPractice = book.questionCount > 0;
  const hasVocabulary = book.vocabularyCount > 0;
  const hasGrammar = book.grammarPointCount > 0;
  const actionLabel = hasPractice
    ? 'Học & luyện'
    : hasVocabulary
      ? 'Học từ vựng'
      : hasGrammar
        ? 'Học ngữ pháp'
        : 'Mở sách';

  return (
    <Card className="group flex h-full flex-col transition-shadow duration-300 hover:shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex items-start gap-3">
          <div
            className={cn(
              'flex size-11 shrink-0 items-center justify-center rounded-xl',
              styles.icon,
            )}
          >
            <BookOpen className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className={styles.badge}>
                {BOOK_KIND_LABELS[book.kind]}
              </Badge>
              <Badge variant="outline">{book.jlptLevel}</Badge>
            </div>
            <CardTitle className="mt-2 line-clamp-2 text-base font-semibold transition-colors group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
              {book.title}
            </CardTitle>
          </div>
        </div>
        {book.description && (
          <p className="text-muted-foreground mt-2 line-clamp-2 text-xs">
            {book.description}
          </p>
        )}
      </CardHeader>

      <CardContent className="mt-auto space-y-4 pb-4">
        <dl className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-muted/50 rounded-lg px-2 py-2">
            <dt className="text-muted-foreground flex items-center justify-center gap-1 text-[10px]">
              <BookOpen className="size-3" /> Bài
            </dt>
            <dd className="text-sm font-bold">{book.lessonCount}</dd>
          </div>
          <div className="bg-muted/50 rounded-lg px-2 py-2">
            <dt className="text-muted-foreground flex items-center justify-center gap-1 text-[10px]">
              <Languages className="size-3" /> Từ
            </dt>
            <dd className="text-sm font-bold">{book.vocabularyCount}</dd>
          </div>
          <div className="bg-muted/50 rounded-lg px-2 py-2">
            <dt className="text-muted-foreground flex items-center justify-center gap-1 text-[10px]">
              {hasPractice ? (
                <FileQuestion className="size-3" />
              ) : (
                <PenLine className="size-3" />
              )}
              {hasPractice ? 'Câu' : 'Mẫu'}
            </dt>
            <dd className="text-sm font-bold">
              {hasPractice ? book.questionCount : book.grammarPointCount}
            </dd>
          </div>
        </dl>

        <Button asChild className="w-full" size="sm">
          <Link href={`/dashboard/library/${book.id}`}>
            {actionLabel}
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
