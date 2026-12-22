'use client';

import type { FlashcardContentType } from '@tacolearn/contracts';
import { ArrowLeft, Layers3, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { FlashcardPlayer } from '@/features/library/components/FlashcardPlayer';
import {
  useContentBook,
  useContentFlashcards,
  useReviewFlashcard,
} from '@/hooks/api';
import { cn } from '@/utils';

const LIMIT = 20;

export default function FlashcardsPage() {
  const params = useParams<{ bookId: string }>();
  const searchParams = useSearchParams();
  const bookId = params.bookId;
  const requestedKind = searchParams.get('kind');
  const lessonId = searchParams.get('lessonId') ?? undefined;
  const { data: book } = useContentBook(bookId);

  const availableKinds: FlashcardContentType[] = [];
  if (book) {
    if (book.kind === 'KANJI') availableKinds.push('KANJI');
    if (book.vocabularyCount > 0) availableKinds.push('VOCABULARY');
    if (book.grammarPointCount > 0) availableKinds.push('GRAMMAR');
  }
  const defaultKind: FlashcardContentType =
    requestedKind === 'KANJI' ||
    requestedKind === 'GRAMMAR' ||
    requestedKind === 'VOCABULARY'
      ? requestedKind
      : (availableKinds[0] ?? 'VOCABULARY');

  const [kind, setKind] = useState<FlashcardContentType>(defaultKind);
  const [offset, setOffset] = useState(0);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [results, setResults] = useState<boolean[]>([]);
  const review = useReviewFlashcard();

  // The book payload arrives after the first render; fall back to the kinds the
  // book actually carries instead of showing an empty deck.
  const resolvedKind =
    availableKinds.length > 0 && !availableKinds.includes(kind)
      ? availableKinds[0]
      : kind;

  const {
    data: deck,
    isLoading,
    error,
    isFetching,
  } = useContentFlashcards({
    bookId,
    ...(lessonId ? { lessonId } : {}),
    kind: resolvedKind,
    limit: LIMIT,
    offset,
  });

  const cards = deck?.cards ?? [];
  const card = cards[index];
  const finished = cards.length > 0 && index >= cards.length;
  const nextOffset = offset + LIMIT;
  const hasMore = Boolean(deck && nextOffset < deck.total);

  const resetRound = (nextKind = resolvedKind) => {
    setKind(nextKind);
    setOffset(0);
    setIndex(0);
    setRevealed(false);
    setResults([]);
  };

  const handleReview = async (known: boolean) => {
    if (!card) return;
    await review.mutateAsync({
      contentType: card.contentType,
      contentId: card.contentId,
      known,
    });
    setResults((current) => [...current, known]);
    setIndex((current) => current + 1);
    setRevealed(false);
  };

  const startNextPage = () => {
    setOffset(nextOffset);
    setIndex(0);
    setRevealed(false);
    setResults([]);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5 pb-12">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link href={`/dashboard/library/${bookId}`}>
          <ArrowLeft className="size-4" />
          {book?.title ?? 'Quay lại sách'}
        </Link>
      </Button>

      <div className="space-y-1">
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <Layers3 className="size-5 text-indigo-600" />
          Flashcard theo sách
        </h1>
        <p className="text-muted-foreground text-sm">
          Lật thẻ, đánh dấu đã nhớ để đồng bộ vào hàng đợi ôn tập.
        </p>
      </div>

      {availableKinds.length > 1 && (
        <div className="flex flex-wrap gap-1.5">
          {availableKinds.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => resetRound(item)}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                resolvedKind === item
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300',
              )}
            >
              {item === 'GRAMMAR'
                ? 'Ngữ pháp'
                : item === 'KANJI'
                  ? 'Kanji'
                  : 'Từ vựng'}
            </button>
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="h-80 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          Không tải được bộ thẻ. Thử tải lại trang.
        </div>
      ) : cards.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center dark:border-slate-700 dark:bg-slate-900">
          <Layers3 className="text-muted-foreground mx-auto size-10" />
          <p className="mt-3 font-semibold">Sách này chưa có flashcard</p>
          <p className="text-muted-foreground mt-1 text-sm">
            Chọn phần từ vựng hoặc ngữ pháp khác trong sách.
          </p>
        </div>
      ) : finished ? (
        <CompletionCard
          total={results.length}
          remembered={results.filter(Boolean).length}
          hasMore={hasMore}
          onNextPage={startNextPage}
          onRestart={() => {
            setIndex(0);
            setRevealed(false);
            setResults([]);
          }}
          isFetching={isFetching}
        />
      ) : (
        card && (
          <>
            <FlashcardPlayer
              card={card}
              revealed={revealed}
              onReveal={() => setRevealed(true)}
              onReview={handleReview}
              pending={review.isPending}
              position={index + 1}
              total={cards.length}
            />

            <div className="flex items-center justify-between text-xs">
              <p className="text-muted-foreground">
                Đã nhớ {results.filter(Boolean).length}/{results.length} thẻ
                trong lượt này
              </p>
              <p className="text-muted-foreground">
                {offset + 1}–{Math.min(offset + cards.length, deck?.total ?? 0)}{' '}
                / {deck?.total ?? 0} thẻ
              </p>
            </div>
          </>
        )
      )}
    </div>
  );
}

function CompletionCard({
  total,
  remembered,
  hasMore,
  onNextPage,
  onRestart,
  isFetching,
}: {
  total: number;
  remembered: number;
  hasMore: boolean;
  onNextPage: () => void;
  onRestart: () => void;
  isFetching: boolean;
}) {
  return (
    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center dark:border-emerald-900 dark:bg-emerald-950/50">
      <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-600 text-white">
        <RefreshCw className="size-6" />
      </div>
      <h2 className="mt-4 text-lg font-bold">Hoàn thành lượt thẻ</h2>
      <p className="text-muted-foreground mt-1 text-sm">
        Đã nhớ {remembered}/{total} thẻ. Tiến độ đã được lưu vào ôn tập.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {hasMore && (
          <Button onClick={onNextPage} disabled={isFetching}>
            Học {LIMIT} thẻ tiếp
          </Button>
        )}
        <Button variant="outline" onClick={onRestart}>
          <RefreshCw className="size-4" />
          Làm lại
        </Button>
      </div>
    </div>
  );
}
