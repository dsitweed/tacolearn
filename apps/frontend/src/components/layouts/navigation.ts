import {
  BookMarked,
  BookOpen,
  LayoutDashboard,
  Shuffle,
} from 'lucide-react';

export const DASHBOARD_NAV_ITEMS = [
  {
    title: 'Tổng quan',
    href: '/dashboard',
    description: 'Chọn việc cần làm',
    icon: LayoutDashboard,
  },
  {
    title: 'Đề thi JLPT',
    href: '/dashboard/exams',
    description: 'Làm đề và xem đáp án',
    icon: BookOpen,
  },
  {
    title: 'Luyện tập',
    href: '/dashboard/practice',
    description: 'Câu hỏi ngẫu nhiên theo kỹ năng',
    icon: Shuffle,
  },
  {
    title: 'Thư viện & Flashcard',
    href: '/dashboard/library',
    description: 'Sách, từ vựng, ngữ pháp',
    icon: BookMarked,
  },
] as const;

export function findDashboardSection(pathname: string) {
  return (
    [...DASHBOARD_NAV_ITEMS]
      .reverse()
      .find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`)) ??
    DASHBOARD_NAV_ITEMS[0]
  );
}
