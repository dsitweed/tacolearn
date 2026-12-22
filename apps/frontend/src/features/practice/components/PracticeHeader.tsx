import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

export function PracticeHeader() {
  return (
    <div className="mb-6 flex flex-col gap-2">
      <nav className="text-on-surface-variant flex flex-wrap items-center gap-1.5 text-xs font-medium">
        <Link
          href="/dashboard"
          className="hover:text-primary cursor-pointer transition-colors"
        >
          TacoLearn
        </Link>
        <ChevronRight className="text-outline size-3" />
        <span className="text-primary font-semibold">Luyện tập</span>
      </nav>

      <div className="mt-1 flex flex-col gap-1.5">
        <h1 className="font-heading text-primary text-2xl font-bold tracking-tight sm:text-3xl dark:text-white">
          Luyện tập theo cấu hình
        </h1>
        <p className="text-on-surface-variant text-xs leading-relaxed sm:text-sm">
          Chọn trình độ, phần thi và số câu. Câu hỏi được lấy ngẫu nhiên từ ngân
          hàng câu hỏi của TacoLearn.
        </p>
      </div>
    </div>
  );
}
