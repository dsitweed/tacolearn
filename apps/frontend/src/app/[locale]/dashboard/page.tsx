'use client';

import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Layers3,
  Shuffle,
} from 'lucide-react';
import Link from 'next/link';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui';
import { isDeferredExam } from '@/features/exams/lib/examMeta';
import { useContentBooks, useExams } from '@/hooks/api';
import { useAuthStore } from '@/stores/authStore';

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const { data: exams, isLoading: examsLoading } = useExams();
  const { data: books, isLoading: booksLoading } = useContentBooks();

  const name =
    [user?.profile?.lastName, user?.profile?.firstName]
      .filter(Boolean)
      .join(' ') ||
    user?.email?.split('@')[0] ||
    'bạn';
  const totalLessons =
    books?.reduce((total, book) => total + book.lessonCount, 0) ?? 0;
  const visibleExams = (exams ?? []).filter(
    (exam) => !isDeferredExam(exam),
  );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 pb-12">
      <header className="space-y-2">
        <p className="text-secondary text-xs font-bold tracking-widest uppercase">
          Tổng quan
        </p>
        <h1 className="text-primary text-2xl font-bold tracking-tight sm:text-3xl dark:text-white">
          Chào mừng trở lại, {name}
        </h1>
        <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-400">
          Chọn một việc để bắt đầu. Tiến độ làm bài và ôn tập được lưu theo tài
          khoản của bạn.
        </p>
      </header>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Link href="/dashboard/exams" className="group block h-full">
          <Card className="flex h-full flex-col transition-shadow duration-200 group-hover:shadow-md">
            <CardHeader>
              <BookOpen className="text-secondary size-6" />
              <CardTitle className="mt-2">Đề thi JLPT</CardTitle>
              <CardDescription>
                Đề chính thức và đề mô phỏng N1–N5 theo kỹ năng từ vựng, ngữ
                pháp, hán tự và đọc hiểu.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {examsLoading
                  ? 'Đang tải...'
                  : `${visibleExams.length} đề có sẵn`}
              </p>
            </CardContent>
            <CardFooter className="text-primary text-sm font-semibold dark:text-emerald-300">
              Chọn đề thi
              <ArrowRight className="ml-2 size-4 transition-transform group-hover:translate-x-1" />
            </CardFooter>
          </Card>
        </Link>

        <Link href="/dashboard/practice" className="group block h-full">
          <Card className="flex h-full flex-col transition-shadow duration-200 group-hover:shadow-md">
            <CardHeader>
              <Shuffle className="text-secondary size-6" />
              <CardTitle className="mt-2">Luyện tập</CardTitle>
              <CardDescription>
                Chọn cấp độ, phần thi và số câu để luyện nhanh các câu hỏi
                ngẫu nhiên.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Từ vựng, ngữ pháp, hán tự và đọc hiểu theo cấu hình của bạn.
              </p>
            </CardContent>
            <CardFooter className="text-primary text-sm font-semibold dark:text-emerald-300">
              Bắt đầu luyện tập
              <ArrowRight className="ml-2 size-4 transition-transform group-hover:translate-x-1" />
            </CardFooter>
          </Card>
        </Link>

        <Link href="/dashboard/library" className="group block h-full">
          <Card className="flex h-full flex-col transition-shadow duration-200 group-hover:shadow-md">
            <CardHeader>
              <BookMarked className="text-secondary size-6" />
              <CardTitle className="mt-2">Thư viện</CardTitle>
              <CardDescription>
                Sách từ vựng, Hán tự, ngữ pháp và đọc hiểu theo từng bài học.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {booksLoading
                  ? 'Đang tải...'
                  : `${books?.length ?? 0} bộ sách`}
              </p>
              {!booksLoading && (
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {totalLessons} bài học
                </p>
              )}
            </CardContent>
            <CardFooter className="text-primary text-sm font-semibold dark:text-emerald-300">
              Mở thư viện
              <ArrowRight className="ml-2 size-4 transition-transform group-hover:translate-x-1" />
            </CardFooter>
          </Card>
        </Link>

        <Link href="/dashboard/library" className="group block h-full">
          <Card className="flex h-full flex-col transition-shadow duration-200 group-hover:shadow-md">
            <CardHeader>
              <Layers3 className="text-secondary size-6" />
              <CardTitle className="mt-2">Flashcard</CardTitle>
              <CardDescription>
                Ôn từ vựng, Hán tự và ngữ pháp bằng bộ thẻ của từng bài học.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Mở một bộ sách, chọn bài rồi chuyển sang tab flashcard để bắt
                đầu ôn tập.
              </p>
            </CardContent>
            <CardFooter className="text-primary text-sm font-semibold dark:text-emerald-300">
              Chọn bộ thẻ
              <ArrowRight className="ml-2 size-4 transition-transform group-hover:translate-x-1" />
            </CardFooter>
          </Card>
        </Link>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-semibold text-slate-900 dark:text-white">
          Luồng học trên TacoLearn
        </h2>
        <ol className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <li className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/60">
            <span className="text-secondary text-xs font-bold uppercase">
              01
            </span>
            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
              Chọn đề hoặc bài học
            </p>
          </li>
          <li className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/60">
            <span className="text-secondary text-xs font-bold uppercase">
              02
            </span>
            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
              Làm bài, xem điểm và đáp án
            </p>
          </li>
          <li className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/60">
            <span className="text-secondary text-xs font-bold uppercase">
              03
            </span>
            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
              Ôn lại từ vựng bằng flashcard
            </p>
          </li>
        </ol>
      </section>
    </div>
  );
}
