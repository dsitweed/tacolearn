import { BookOpenCheck, Layers3, Library } from 'lucide-react';

import { BrandLogoCombined } from '@/components/BrandKit';

const PRODUCT_POINTS = [
  {
    icon: BookOpenCheck,
    title: 'Đề thi JLPT N1–N3',
    description: 'Làm bài theo cấu trúc kỳ thi, xem điểm và đáp án.',
  },
  {
    icon: Library,
    title: 'Thư viện bài học',
    description: 'Từ vựng, Hán tự và ngữ pháp theo từng bài.',
  },
  {
    icon: Layers3,
    title: 'Flashcard',
    description: 'Ôn lại nội dung đã học bằng thẻ ghi nhớ.',
  },
];

export function AuthHero({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="bg-surface-container-lowest relative hidden flex-1 overflow-hidden lg:flex">
      <div className="from-primary/20 to-primary/5 absolute inset-0 bg-gradient-to-br" />
      <div className="relative flex w-full flex-col justify-between p-16">
        <BrandLogoCombined link="/" />

        <div className="flex max-w-md flex-col gap-8">
          <div className="flex flex-col gap-4">
            <h1 className="font-heading text-on-surface text-4xl font-bold tracking-tight dark:text-white">
              {title}
            </h1>
            <p className="text-on-surface-variant text-base">{subtitle}</p>
          </div>

          <ul className="flex flex-col gap-5">
            {PRODUCT_POINTS.map((point) => (
              <li key={point.title} className="flex items-start gap-3">
                <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg">
                  <point.icon className="size-4" />
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-on-surface text-sm font-semibold dark:text-white">
                    {point.title}
                  </span>
                  <span className="text-on-surface-variant text-sm">
                    {point.description}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-on-surface-variant text-sm font-semibold">
          JLPT N1–N3 · Đề thi &amp; flashcard
        </p>
      </div>
    </div>
  );
}
