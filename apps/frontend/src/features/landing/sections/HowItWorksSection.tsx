import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Layers3,
  PenLine,
} from 'lucide-react';

import { Badge, Card } from '@/components/ui';

export function HowItWorksSection() {
  const steps = [
    {
      number: '1',
      title: 'Chọn đề hoặc bài học',
      desc: 'Mở đề JLPT N1–N3, hoặc chọn một bộ sách và bài học trong thư viện.',
      icon: FileText,
    },
    {
      number: '2',
      title: 'Làm bài',
      desc: 'Trả lời câu hỏi và nộp bài. Đề thi có thể chạy theo thời gian giới hạn.',
      icon: PenLine,
    },
    {
      number: '3',
      title: 'Xem điểm và đáp án',
      desc: 'Xem số câu đúng, đáp án đã chọn, đáp án đúng và giải thích hoặc transcript.',
      icon: CheckCircle2,
    },
    {
      number: '4',
      title: 'Ôn lại bằng flashcard',
      desc: 'Mở bộ thẻ của bài học để ôn từ vựng, Hán tự và mẫu ngữ pháp.',
      icon: Layers3,
    },
  ];

  return (
    <section
      id="how-it-works"
      className="border-y border-slate-200/80 bg-slate-50 py-16 lg:py-24 dark:border-slate-800/80 dark:bg-slate-900/40"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-14 max-w-3xl space-y-4 text-center">
          <Badge
            variant="outline"
            className="rounded-full border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
          >
            QUY TRÌNH HỌC
          </Badge>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Bốn bước từ lúc chọn đề đến lúc ôn lại
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-400">
            Mỗi bước đều dùng nội dung thật trong thư viện và đề thi của bạn.
          </p>
        </div>

        <div className="relative grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <Card
                key={step.number}
                className="relative flex flex-col border-slate-200 bg-white p-5 transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="mb-3 flex items-center justify-between">
                  <div className="bg-surface-container-low text-primary flex size-9 items-center justify-center rounded-lg text-sm font-bold dark:bg-slate-800 dark:text-white">
                    0{step.number}
                  </div>
                  <Icon className="size-5 text-slate-400" />
                </div>
                <h3 className="text-primary mb-2 text-base font-bold dark:text-white">
                  {step.title}
                </h3>
                <p className="text-on-surface-variant text-sm leading-relaxed dark:text-slate-400">
                  {step.desc}
                </p>

                {index < steps.length - 1 && (
                  <div className="absolute top-1/2 -right-3 z-10 hidden -translate-y-1/2 lg:block">
                    <ArrowRight className="size-5 text-slate-300 dark:text-slate-600" />
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
