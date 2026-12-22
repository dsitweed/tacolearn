import { ArrowDown, ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { Badge, Button } from '@/components/ui';

import { HeroMockup } from '../components/HeroMockup';

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/50 via-white to-slate-50 pt-12 pb-20 lg:pt-20 lg:pb-28 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="pointer-events-none absolute top-1/4 left-1/2 size-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-400/15 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 right-10 size-[300px] rounded-full bg-emerald-400/10 blur-2xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 flex max-w-4xl flex-col items-center space-y-6 text-center">
          <Badge
            variant="outline"
            className="rounded-full border-indigo-200 bg-indigo-50/80 px-4 py-2 text-[10px] font-semibold text-indigo-700 shadow-sm backdrop-blur sm:text-xs dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
          >
            JLPT N1–N3 • ĐỀ THI &amp; FLASHCARD
          </Badge>

          <h1 className="text-primary text-4xl leading-[1.15] font-extrabold tracking-tight sm:text-5xl lg:text-6xl dark:text-white">
            Luyện đề JLPT.{' '}
            <span className="from-primary via-primary-container to-secondary bg-gradient-to-r bg-clip-text text-transparent dark:from-indigo-300 dark:via-white dark:to-emerald-400">
              Ôn lại bằng flashcard.
            </span>
          </h1>

          <p className="text-secondary text-xs font-semibold tracking-tight sm:text-base dark:text-emerald-400">
            Learn Japanese. Remember it. Improve every day.（学ぶ。覚える。伸ばす。）
          </p>

          <p className="text-on-surface-variant max-w-2xl text-base leading-relaxed sm:text-lg dark:text-slate-300">
            Đề thi JLPT N1–N3 kèm đáp án, giải thích và transcript. Thư viện từ
            vựng, Hán tự, ngữ pháp, đọc hiểu cùng flashcard theo từng bài học.
          </p>

          <div className="flex flex-col items-center gap-4 pt-2 sm:flex-row">
            <Button
              size="lg"
              className="bg-primary hover:bg-primary-container h-13 w-full rounded-xl px-8 text-base font-semibold text-white shadow-md sm:w-auto dark:bg-emerald-600 dark:hover:bg-emerald-700"
              asChild
            >
              <Link href="/register">
                <span>Bắt đầu học</span>
                <ArrowRight className="ml-2 size-5" />
              </Link>
            </Button>

            <Button
              size="lg"
              variant="outline"
              className="h-13 w-full rounded-xl border-slate-300 px-6 text-base font-semibold text-slate-700 hover:bg-slate-100 sm:w-auto dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              asChild
            >
              <a href="#how-it-works">
                <ArrowDown className="mr-2 size-4" />
                <span>Xem cách hoạt động</span>
              </a>
            </Button>
          </div>
        </div>

        <HeroMockup />
      </div>
    </section>
  );
}
