import Link from 'next/link';

import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui';

export function JlptPathsSection() {
  const levels = [
    {
      level: 'N3',
      name: 'Trung cấp',
      desc: 'Luyện từ vựng, ngữ pháp, đọc hiểu và nghe hiểu ở mức trung cấp.',
    },
    {
      level: 'N2',
      name: 'Trung thượng cấp',
      desc: 'Đọc hiểu bài dài hơn và luyện nghe với nội dung ở mức trung thượng cấp.',
    },
    {
      level: 'N1',
      name: 'Thượng cấp',
      desc: 'Luyện đề và thư viện nâng cao dành cho mục tiêu JLPT N1.',
    },
  ];

  return (
    <section
      id="jlpt-paths"
      className="bg-white py-16 lg:py-24 dark:bg-slate-950"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-14 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl space-y-4">
            <Badge
              variant="outline"
              className="bg-surface-container-low text-primary rounded-full border-slate-300 px-3 py-1 text-xs font-semibold dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              NỘI DUNG HIỆN CÓ
            </Badge>
            <h2 className="text-primary text-3xl font-extrabold tracking-tight sm:text-4xl dark:text-white">
              JLPT N3, N2 và N1
            </h2>
            <p className="text-on-surface-variant text-base dark:text-slate-400">
              Mỗi cấp độ đều có đề thi, thư viện bài học và flashcard đi kèm.
            </p>
          </div>

          <Badge
            variant="secondary"
            className="bg-surface-container-high text-primary px-3 py-1.5 text-xs font-semibold dark:bg-slate-800 dark:text-slate-200"
          >
            N1 · N2 · N3
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {levels.map((item) => (
            <Card
              key={item.level}
              className="flex flex-col border-slate-200 bg-white transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <span className="text-primary text-2xl font-extrabold dark:text-white">
                    {item.level}
                  </span>
                  <Badge variant="secondary">{item.name}</Badge>
                </div>
                <CardTitle className="text-on-surface-variant text-sm font-semibold dark:text-slate-400">
                  JLPT {item.level}
                </CardTitle>
              </CardHeader>

              <CardContent className="flex-1 space-y-4 text-sm">
                <p className="leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.desc}
                </p>
                <ul className="space-y-2 border-t border-slate-100 pt-3 text-slate-600 dark:border-slate-800 dark:text-slate-300">
                  <li>Đề thi kèm đáp án và giải thích</li>
                  <li>Thư viện từ vựng, Hán tự, ngữ pháp, đọc hiểu</li>
                  <li>Flashcard theo bài học</li>
                </ul>
              </CardContent>

              <CardFooter className="pt-2 pb-5">
                <Button className="w-full" asChild>
                  <Link href="/register">Bắt đầu với {item.level}</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
