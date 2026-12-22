'use client';

import { CheckCircle2, Languages, Sparkles } from 'lucide-react';
import { useState } from 'react';

import { Badge, Button, Card } from '@/components/ui';

const CHOICES = ['はんだん', 'はんてい', 'けってい', 'しんだん'];

export function HeroMockup() {
  const [showAnswer, setShowAnswer] = useState(false);
  const [showMeaning, setShowMeaning] = useState(false);

  return (
    <div className="relative mx-auto w-full max-w-5xl rounded-2xl border border-slate-200/80 bg-slate-900/95 p-4 shadow-2xl shadow-indigo-900/20 sm:p-6 dark:border-slate-800">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Sparkles className="size-4 text-emerald-400" />
          Xem trước giao diện
        </div>
        <Badge
          variant="outline"
          className="border-slate-700 bg-slate-800 text-[11px] text-slate-300"
        >
          Dữ liệu minh họa
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="border-slate-800 bg-slate-950/80 p-4 text-white sm:p-5">
          <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-2 text-xs text-slate-400">
            <span className="font-semibold text-indigo-300">
              Đề JLPT N3 · Từ vựng
            </span>
            <span>Câu 1</span>
          </div>

          <p className="text-xs leading-relaxed text-slate-400">
            この言葉の読み方として最もよいものを、1・2・3・4から一つ選びなさい。
          </p>
          <p className="mt-3 text-center text-4xl font-semibold tracking-wider text-white">
            判断
          </p>

          <ul className="mt-4 space-y-2">
            {CHOICES.map((choice, index) => (
              <li
                key={choice}
                className={`rounded-lg border px-3 py-2 text-sm ${
                  showAnswer && index === 0
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                    : 'border-slate-800 bg-slate-900/60 text-slate-300'
                }`}
              >
                <span className="mr-2 font-semibold">{index + 1}.</span>
                {choice}
                {showAnswer && index === 0 && (
                  <CheckCircle2 className="ml-2 inline size-4" />
                )}
              </li>
            ))}
          </ul>

          {showAnswer ? (
            <p className="mt-3 text-xs leading-relaxed text-emerald-300">
              Đáp án: 1. はんだん (phán đoán). Đáp án luôn đi kèm giải thích.
            </p>
          ) : (
            <Button
              size="sm"
              variant="outline"
              className="mt-3 w-full border-slate-700 bg-slate-900 text-xs text-slate-300 hover:bg-indigo-600 hover:text-white"
              onClick={() => setShowAnswer(true)}
            >
              Xem đáp án
            </Button>
          )}
        </Card>

        <Card className="flex flex-col border-slate-800 bg-slate-950/80 p-4 text-white sm:p-5">
          <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-2 text-xs text-slate-400">
            <span className="flex items-center gap-1.5 font-semibold text-emerald-300">
              <Languages className="size-3.5" />
              Flashcard · N3
            </span>
            <span>Từ vựng</span>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-slate-800 bg-gradient-to-b from-slate-900/50 to-slate-950 px-4 py-8 text-center">
            <p className="text-4xl font-semibold tracking-wider">判断</p>
            <p className="mt-2 text-sm text-slate-300">はんだん</p>

            {showMeaning ? (
              <div className="mt-4 space-y-1">
                <Badge className="border-emerald-500/30 bg-emerald-500/20 text-emerald-300">
                  Phán đoán
                </Badge>
                <p className="text-xs text-slate-400">
                  正しい判断を下す — Đưa ra phán đoán đúng đắn.
                </p>
              </div>
            ) : (
              <Button
                size="sm"
                variant="outline"
                className="mt-4 border-slate-700 bg-slate-900 text-xs text-slate-300 hover:bg-emerald-600 hover:text-white"
                onClick={() => setShowMeaning(true)}
              >
                Xem nghĩa
              </Button>
            )}
          </div>

          <p className="mt-3 text-center text-[11px] text-slate-500">
            Ôn lại từ vựng, Hán tự và ngữ pháp theo từng bài học.
          </p>
        </Card>
      </div>
    </div>
  );
}
