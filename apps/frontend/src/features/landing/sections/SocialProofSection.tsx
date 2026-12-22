import {
  BookOpenCheck,
  Headphones,
  Languages,
  ListChecks,
} from 'lucide-react';

const CONTENT_FEATURES = [
  { name: 'Đề JLPT N1–N3', icon: BookOpenCheck },
  { name: 'Đáp án & giải thích', icon: ListChecks },
  { name: 'Transcript nghe hiểu', icon: Headphones },
  { name: 'Flashcard theo bài', icon: Languages },
];

export function SocialProofSection() {
  return (
    <section className="border-y border-slate-200/80 bg-slate-50/50 py-8 dark:border-slate-800/80 dark:bg-slate-900/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="mb-5 text-center text-xs font-semibold tracking-widest text-slate-500 uppercase dark:text-slate-400">
          Nội dung có trong TacoLearn
        </p>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {CONTENT_FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.name}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200/60 bg-white px-3 py-3.5 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <Icon className="text-secondary size-4 shrink-0" />
                <span className="text-on-surface text-xs font-semibold sm:text-sm dark:text-slate-200">
                  {feature.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
