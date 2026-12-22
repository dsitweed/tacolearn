import type { FlashcardView } from '@tacolearn/contracts';
import { Check, Eye, RotateCcw, X } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils';

interface FlashcardPlayerProps {
  card: FlashcardView;
  revealed: boolean;
  onReveal: () => void;
  onReview: (known: boolean) => void;
  pending?: boolean;
  position: number;
  total: number;
}

export function FlashcardPlayer({
  card,
  revealed,
  onReveal,
  onReview,
  pending = false,
  position,
  total,
}: FlashcardPlayerProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground font-medium">
          Thẻ {position} / {total}
        </span>
        <Badge variant="outline" className="gap-1">
          {card.contentType === 'GRAMMAR'
            ? 'Ngữ pháp'
            : card.contentType === 'KANJI'
              ? 'Kanji'
              : 'Từ vựng'}
        </Badge>
      </div>

      <div
        className={cn(
          'relative flex min-h-[280px] flex-col items-center justify-center rounded-2xl border bg-white p-6 text-center shadow-sm sm:min-h-[320px]',
          revealed
            ? 'border-indigo-200 dark:border-indigo-900'
            : 'border-slate-200 dark:border-slate-800',
          'dark:bg-slate-900',
        )}
      >
        <p className="font-japanese text-3xl leading-snug font-bold break-words sm:text-4xl">
          {card.front}
        </p>
        {card.reading && (
          <p className="text-muted-foreground mt-2 text-sm">{card.reading}</p>
        )}

        {revealed ? (
          <div className="mt-6 w-full space-y-3 border-t border-dashed border-slate-200 pt-5 dark:border-slate-700">
            <p className="text-lg font-semibold text-indigo-700 dark:text-indigo-300">
              {card.back}
            </p>
            {card.examples.length > 0 && (
              <ul className="text-muted-foreground space-y-1 text-sm">
                {card.examples.map((example) => (
                  <li key={example} className="font-japanese">
                    {example}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <Button
            type="button"
            variant="outline"
            className="mt-6"
            onClick={onReveal}
          >
            <Eye className="size-4" />
            Xem đáp án
          </Button>
        )}
      </div>

      {revealed && (
        <div className="grid grid-cols-2 gap-3">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="border-amber-300 text-amber-700 hover:bg-amber-50 dark:border-amber-800 dark:text-amber-300 dark:hover:bg-amber-950"
            onClick={() => onReview(false)}
            disabled={pending}
          >
            <X className="size-4" />
            Chưa nhớ
          </Button>
          <Button
            type="button"
            size="lg"
            className="bg-emerald-600 hover:bg-emerald-700"
            onClick={() => onReview(true)}
            disabled={pending}
          >
            {card.known ? (
              <RotateCcw className="size-4" />
            ) : (
              <Check className="size-4" />
            )}
            Đã nhớ
          </Button>
        </div>
      )}
    </div>
  );
}
