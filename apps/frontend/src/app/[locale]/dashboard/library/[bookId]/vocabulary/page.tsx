'use client';

import { ArrowLeft, ChevronLeft, ChevronRight, Languages } from 'lucide-react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Badge,Button, Input } from '@/components/ui';
import { VocabularyCard } from '@/features/library/components/ContentCards';
import { useContentBook, useContentVocabulary } from '@/hooks/api';

const LIMIT = 50;

export default function VocabularyListPage() {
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

  const { data, isLoading, error } = useContentVocabulary({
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
          <p className="text-xs font-semibold tracking-wide text-sky-600 uppercase">
            Sổ tay từ vựng
          </p>
          <h1 className="mt-1 flex items-center gap-2 text-xl font-bold sm:text-2xl">
            <Languages className="size-5 text-sky-600" />
            {activeLesson ? activeLesson.title : (book?.title ?? 'Từ vựng')}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {total.toLocaleString('vi-VN')} từ
            {activeLesson ? ' trong bài đang chọn' : ' trong sách'}
          </p>
        </div>
        <div className="w-full sm:max-w-sm">
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Tìm từ, cách đọc, nghĩa tiếng Việt..."
            aria-label="Tìm từ vựng"
          />
        </div>
      </div>

      {activeLesson && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-sky-800 dark:border-sky-900 dark:bg-sky-950/50 dark:text-sky-200">
          <Badge className="bg-sky-600 text-white">Đang lọc</Badge>
          <span className="min-w-0 flex-1 truncate">{activeLesson.title}</span>
          <Link
            href={`/dashboard/library/${bookId}/vocabulary`}
            className="font-semibold underline underline-offset-2"
          >
            Bỏ lọc bài
          </Link>
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-900"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          Không tải được danh sách từ vựng.
        </div>
      ) : !data || data.items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center dark:border-slate-700 dark:bg-slate-900">
          <Languages className="text-muted-foreground mx-auto size-10" />
          <p className="mt-3 font-semibold">Không có từ vựng phù hợp</p>
          <p className="text-muted-foreground mt-1 text-sm">
            Thử xoá từ khoá hoặc chọn bài khác trong sách.
          </p>
        </div>
      ) : (
        <>
          <ul className="grid gap-2 sm:grid-cols-2">
            {data.items.map((item) => (
              <VocabularyCard key={item.id} item={item} />
            ))}
          </ul>

          <div className="flex flex-col items-center justify-between gap-2 border-t border-slate-200 pt-3 text-xs sm:flex-row dark:border-slate-800">
            <p className="text-muted-foreground">
              Hiển thị {start}–{end} / {total.toLocaleString('vi-VN')} từ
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
