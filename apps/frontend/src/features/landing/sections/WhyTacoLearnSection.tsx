import { BookOpenCheck, Layers3, LibraryBig } from 'lucide-react';

import { Badge, Card } from '@/components/ui';

export function WhyTacoLearnSection() {
  const pillars = [
    {
      icon: BookOpenCheck,
      tag: 'LUYỆN ĐỀ',
      title: 'Làm đề theo cấu trúc JLPT',
      description:
        'Đề N1–N3 gồm từ vựng, ngữ pháp, đọc hiểu và nghe hiểu. Làm bài, nộp bài rồi xem điểm, đáp án và giải thích.',
      points: ['Đề chính thức & mô phỏng', 'Giới hạn thời gian', 'Đáp án kèm giải thích'],
    },
    {
      icon: LibraryBig,
      tag: 'THƯ VIỆN',
      title: 'Học theo sách và từng bài',
      description:
        'Mở một bộ sách, chọn bài học và xem từ vựng, Hán tự, ngữ pháp, đọc hiểu cùng transcript nghe hiểu.',
      points: ['Sách theo cấp độ', 'Bài học rõ ràng', 'Transcript đầy đủ'],
    },
    {
      icon: Layers3,
      tag: 'FLASHCARD',
      title: 'Ôn lại bằng thẻ ghi nhớ',
      description:
        'Chuyển kiến thức của bài học thành flashcard để ôn tập: mặt trước là từ hoặc mẫu câu, mặt sau là nghĩa và ví dụ.',
      points: ['Từ vựng & Hán tự', 'Mẫu ngữ pháp', 'Ôn theo từng bài'],
    },
  ];

  return (
    <section
      id="features"
      className="bg-white py-16 lg:py-24 dark:bg-slate-950"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-14 max-w-3xl space-y-4 text-center">
          <Badge
            variant="outline"
            className="border-outline-variant bg-surface-container-low text-primary rounded-full px-3 py-1 text-xs font-semibold dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            MỘT VÒNG HỌC KHÉP KÍN
          </Badge>
          <h2 className="text-primary text-3xl font-extrabold tracking-tight sm:text-4xl dark:text-white">
            Từ đề thi đến thư viện, rồi ôn lại bằng flashcard
          </h2>
          <p className="text-on-surface-variant text-base dark:text-slate-400">
            Ba phần nối tiếp nhau để mỗi lần học đều có bài làm, đáp án và bước
            ôn tập tiếp theo.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;

            return (
              <Card
                key={pillar.tag}
                className="flex flex-col border-slate-200 bg-white p-6 transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex size-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                  <Icon className="size-6" />
                </div>
                <p className="text-secondary mt-4 text-xs font-bold tracking-widest">
                  {pillar.tag}
                </p>
                <h3 className="text-primary mt-1 text-xl font-bold dark:text-white">
                  {pillar.title}
                </h3>
                <p className="text-on-surface-variant mt-3 flex-1 text-sm leading-relaxed dark:text-slate-300">
                  {pillar.description}
                </p>
                <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
                  {pillar.points.map((point) => (
                    <li
                      key={point}
                      className="text-on-surface-variant flex items-center gap-2 dark:text-slate-300"
                    >
                      <span className="bg-secondary size-1.5 rounded-full" />
                      {point}
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
