'use client';

import { ArrowLeft, ChevronLeft, ChevronRight, PenLine } from 'lucide-react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Badge, Button, Input } from '@/components/ui';
import { GrammarPointCard } from '@/features/library/components/ContentCards';
import { useContentBook, useContentGrammar } from '@/hooks/api';

const LIMIT = 50;

export default function GrammarListPage() {
  const params = useParams<{ bookId: string }>();
  const searchParams = useSearchParams();
  const bookId = params.bookId;
  const lessonId = searchParams.get('lessonId') ?? undefined;
  const { data: book } = useContentBook(bookId);

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, error } = useContentGrammar({
    bookId,
    ...(lessonId ? { lessonId } : {}),
    ...(search ? { search } : {}),
    page,
  });

  const lessons = book?.lessons ?? [];
  const activeLesson = lessons.find((lesson) => lesson.id === lessonId);
  const total = data?.total ?? 0;
  const start = total === 0 ? 0 : (page - 1) * LIMIT + 1;
  const end = Math.min(page * LIMIT, total);
  const lastPage = Math.max(Math.ceil(total / LIMIT), 1);

  return (
    <div className="space-y-5 pb-12">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link href={`/dashboard/library/${bookId}`}>
          <ArrowLeft className="size-4" /> {book?.title ?? 'Quay lại sách'}
        </Link>
      </Button>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wide text-emerald-600 uppercase">
            Sổ tay ngữ pháp
          </p>
          <h1 className="mt-1 flex items-center gap-2 text-xl font-bold sm:text-2xl">
            <PenLine className="size-5 text-emerald-600" />
            {activeLesson ? activeLesson.title : (book?.title ?? 'Ngữ pháp')}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {total.toLocaleString('vi-VN')} mẫu
            {activeLesson ? ' trong bài đang chọn' : ' trong sách'}
          </p>
        </div>
        <div className="w-full sm:max-w-sm">
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Tìm mẫu ngữ pháp hoặc nghĩa..."
            aria-label="Tìm ngữ pháp"
          />
        </div>
      </div>

      {activeLesson && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200">
          <Badge className="bg-emerald-600 text-white">Đang lọc</Badge>
          <span className="min-w-0 flex-1 truncate">{activeLesson.title}</span>
          <Link
            href={`/dashboard/library/${bookId}/grammar`}
            className="font-semibold underline underline-offset-2"
          >
            Bỏ lọc bài
          </Link>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-900"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          Không tải được danh sách ngữ pháp.
        </div>
      ) : !data || data.items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center dark:border-slate-700 dark:bg-slate-900">
          <PenLine className="text-muted-foreground mx-auto size-10" />
          <p className="mt-3 font-semibold">Không có mẫu ngữ pháp phù hợp</p>
          <p className="text-muted-foreground mt-1 text-sm">
            Thử xoá từ khoá hoặc chọn bài khác trong sách.
          </p>
        </div>
      ) : (
        <>
          <ul className="space-y-3">
            {data.items.map((point) => (
              <GrammarPointCard key={point.id} point={point} />
            ))}
          </ul>

          <div className="flex flex-col items-center justify-between gap-2 border-t border-slate-200 pt-3 text-xs sm:flex-row dark:border-slate-800">
            <p className="text-muted-foreground">
              Hiển thị {start}–{end} / {total.toLocaleString('vi-VN')} mẫu
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((value) => Math.max(value - 1, 1))}
                disabled={page <= 1}
              >
                <ChevronLeft className="size-4" /> Trước
              </Button>
              <span className="font-semibold">
                {page}/{lastPage}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setPage((value) => Math.min(value + 1, lastPage))
                }
                disabled={page >= lastPage}
              >
                Sau <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
