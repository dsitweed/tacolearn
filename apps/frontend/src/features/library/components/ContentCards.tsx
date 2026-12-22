import type { GrammarPointView, VocabularyView } from '@tacolearn/contracts';

import { Badge } from '@/components/ui/badge';

export function VocabularyCard({ item }: { item: VocabularyView }) {
  return (
    <li className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
      <div className="flex flex-wrap items-baseline gap-x-2">
        <p className="font-japanese text-lg font-bold">{item.word}</p>
        {item.hiragana && (
          <p className="text-muted-foreground text-xs">{item.hiragana}</p>
        )}
        {item.partOfSpeech && (
          <Badge variant="outline" className="text-[10px]">
            {item.partOfSpeech}
          </Badge>
        )}
      </div>
      <p className="mt-1 text-sm font-medium text-indigo-700 dark:text-indigo-300">
        {item.vietnameseMeaning}
      </p>
      {item.englishMeaning && (
        <p className="text-muted-foreground text-[11px]">
          {item.englishMeaning}
        </p>
      )}
      {item.exampleSentences.length > 0 && (
        <ul className="text-muted-foreground mt-1 space-y-0.5 text-xs">
          {item.exampleSentences.map((example) => (
            <li key={example} className="font-japanese">
              {example}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export function GrammarPointCard({ point }: { point: GrammarPointView }) {
  return (
    <li className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4 dark:border-emerald-950 dark:bg-emerald-950/30">
      <div className="flex flex-wrap items-center gap-2">
        <p className="font-japanese text-lg font-bold">{point.pattern}</p>
        {point.jlptLevel && <Badge variant="outline">{point.jlptLevel}</Badge>}
      </div>
      <p className="mt-1 text-sm text-emerald-800 dark:text-emerald-200">
        {point.vietnameseMeaning}
      </p>
      {point.japaneseExplanation && (
        <p className="text-muted-foreground mt-1 text-xs">
          {point.japaneseExplanation}
        </p>
      )}
      {point.exampleSentences.length > 0 && (
        <ul className="text-muted-foreground mt-2 space-y-1 text-sm">
          {point.exampleSentences.map((example) => (
            <li key={example} className="font-japanese">
              {example}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
