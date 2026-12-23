'use client';

import type {
  ExamSummaryView as Exam,
  QuestionSection,
} from '@tacolearn/contracts';
import { BookOpen, Search, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';

import {
  Button,
  Card,
  CardContent,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui';
import { ExamCard } from '@/features/exams/components/ExamCard';
import {
  EXAM_LEVELS,
  EXAM_SECTIONS,
  isDeferredExam,
} from '@/features/exams/lib/examMeta';
import { useExams } from '@/hooks/api';

const PAGE_SIZE = 24;

function matchesExam(
  exam: Exam,
  searchTerm: string,
  level: string,
  section: QuestionSection | 'all',
  year: string,
) {
  const query = searchTerm.trim().toLowerCase();
  const matchesSearch =
    query.length === 0 ||
    exam.title.toLowerCase().includes(query) ||
    (exam.description ?? '').toLowerCase().includes(query);

  return (
    matchesSearch &&
    (level === 'all' || exam.jlptLevel === level) &&
    (section === 'all' || exam.sections.includes(section)) &&
    (year === 'all' || exam.year?.toString() === year)
  );
}

export default function ExamsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [sectionFilter, setSectionFilter] = useState<
    QuestionSection | 'all'
  >('all');
  const [yearFilter, setYearFilter] = useState('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const filterKey = `${searchTerm}|${levelFilter}|${sectionFilter}|${yearFilter}`;
  const [previousFilterKey, setPreviousFilterKey] = useState(filterKey);

  const { data: exams, isLoading, error } = useExams();

  if (previousFilterKey !== filterKey) {
    setPreviousFilterKey(filterKey);
    setVisibleCount(PAGE_SIZE);
  }

  const visibleExams = (exams ?? []).filter(
    (exam) => !isDeferredExam(exam),
  );
  const years = [
    ...new Set(
      visibleExams
        .map((exam) => exam.year)
        .filter((year): year is number => year !== null),
    ),
  ].sort((a, b) => b - a);

  const filteredExams = visibleExams.filter((exam) =>
    matchesExam(exam, searchTerm, levelFilter, sectionFilter, yearFilter),
  );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-12">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="text-secondary flex items-center gap-2 text-xs font-bold tracking-widest uppercase">
            <BookOpen className="size-4" />
            Luyện tập
          </div>
          <h1 className="text-primary text-2xl font-bold tracking-tight sm:text-3xl dark:text-white">
            Đề thi JLPT
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Chọn đề theo kỳ thi và kỹ năng, làm bài rồi xem điểm và đáp án.
          </p>
        </div>
        {exams && (
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {filteredExams.length}/{visibleExams.length} đề
          </p>
        )}
      </header>

      <Card className="border-slate-200/80 dark:border-slate-800">
        <CardContent className="space-y-4 p-4 sm:p-5">
          <div className="relative">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Tìm đề theo tên hoặc mô tả"
              className="pl-9"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Cấp độ
              </span>
              <Select value={levelFilter} onValueChange={setLevelFilter}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  {EXAM_LEVELS.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Kỹ năng
              </span>
              <Select
                value={sectionFilter}
                onValueChange={(value) =>
                  setSectionFilter(value as QuestionSection | 'all')
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  {EXAM_SECTIONS.map((section) => (
                    <SelectItem key={section.value} value={section.value}>
                      {section.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Năm
              </span>
              <Select value={yearFilter} onValueChange={setYearFilter}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  {years.map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => {
                  setSearchTerm('');
                  setLevelFilter('all');
                  setSectionFilter('all');
                  setYearFilter('all');
                }}
              >
                <SlidersHorizontal className="size-4" />
                Đặt lại
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {isLoading && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <Card key={index} className="h-64 animate-pulse bg-slate-100 dark:bg-slate-900" />
          ))}
        </div>
      )}

      {error && (
        <div className="border-destructive/30 bg-destructive/5 rounded-xl border p-6">
          <h2 className="text-destructive font-semibold">
            Không tải được danh sách đề
          </h2>
          <p className="text-destructive/80 mt-1 text-sm">{error.message}</p>
        </div>
      )}

      {!isLoading && !error && filteredExams.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 py-16 text-center dark:border-slate-700">
          <BookOpen className="mx-auto size-10 text-slate-400" />
          <h2 className="mt-3 font-semibold text-slate-900 dark:text-white">
            Không tìm thấy đề phù hợp
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Thử đổi từ khóa hoặc bộ lọc.
          </p>
        </div>
      )}

      {filteredExams.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredExams.slice(0, visibleCount).map((exam) => (
              <ExamCard key={exam.id} exam={exam} />
            ))}
          </div>

          {visibleCount < filteredExams.length && (
            <div className="flex justify-center">
              <Button
                variant="outline"
                onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
              >
                Xem thêm đề
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
