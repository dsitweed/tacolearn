import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import Link from 'next/link';

import { Badge, Button } from '@/components/ui';

export function CtaBannerSection() {
  const facts = [
    'Đăng nhập bằng Google',
    'Đề JLPT N1–N3',
    'Thư viện & flashcard',
  ];

  return (
    <section
      id="contact"
      className="bg-gradient-to-b from-white via-indigo-50/40 to-slate-100 py-16 lg:py-24 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="from-primary via-primary-container to-primary relative overflow-hidden rounded-3xl border border-indigo-900/40 bg-gradient-to-r p-8 text-center text-white shadow-2xl sm:p-14">
          <div className="pointer-events-none absolute top-0 right-0 size-96 rounded-full bg-emerald-500/15 blur-3xl" />
          <div className="pointer-events-none absolute bottom-0 left-0 size-80 rounded-full bg-indigo-500/15 blur-3xl" />

          <div className="relative mx-auto max-w-3xl space-y-6">
            <Badge
              variant="outline"
              className="text-secondary-fixed rounded-full border-emerald-400/40 bg-emerald-500/20 px-4 py-1 text-xs font-semibold backdrop-blur"
            >
              <Sparkles className="mr-1.5 size-3.5" />
              BẮT ĐẦU HỌC
            </Badge>

            <h2 className="text-3xl leading-tight font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Sẵn sàng làm đề và ôn lại?
            </h2>

            <p className="text-primary-fixed mx-auto max-w-2xl text-base leading-relaxed sm:text-lg">
              Tạo tài khoản bằng Google để lưu tiến độ làm bài, kết quả và quá
              trình ôn tập của bạn.
            </p>

            <div className="flex flex-col items-center justify-center gap-4 pt-4 sm:flex-row">
              <Button
                size="lg"
                className="bg-secondary h-13 w-full rounded-xl px-8 text-base font-semibold text-white shadow-xl hover:opacity-90 sm:w-auto"
                asChild
              >
                <Link href="/register">
                  <span>Tạo tài khoản</span>
                  <ArrowRight className="size-5" />
                </Link>
              </Button>

              <Button
                size="lg"
                variant="outline"
                className="h-13 w-full rounded-xl border-slate-700 bg-slate-800/80 px-6 text-base font-semibold text-slate-200 hover:bg-slate-700 hover:text-white sm:w-auto"
                asChild
              >
                <Link href="/login">Đăng nhập</Link>
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 border-t border-slate-800/80 pt-8 text-xs text-slate-400">
              {facts.map((fact) => (
                <span key={fact} className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-emerald-400" />
                  {fact}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
