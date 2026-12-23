'use client';

import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Info,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';

import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui';
import { SECTION_LABELS } from '@/features/exams/lib/examMeta';
import { useExamSessionResult } from '@/hooks/api';
import type { ExamResultItem } from '@/types';

type ResultFilter = 'all' | 'incorrect' | 'unanswered';

function formatDuration(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes === 0) {
    return `${seconds} giây`;
  }

  return `${minutes} phút ${String(seconds).padStart(2, '0')} giây`;
}

function choiceLabel(item: ExamResultItem, code: string | null) {
  if (!code) {
    return 'Chưa trả lời';
  }
  const choice = item.choices.find((option) => option.code === code);
  return choice ? `${choice.code}. ${choice.text}` : code;
}

function isAnswerEcho(item: ExamResultItem) {
  const explanation = item.explanation?.trim();
  const correct = item.choices.find(
    (option) => option.code === item.correctAnswer,
  );

  if (!explanation || !correct) {
    return false;
  }

  return (
    explanation === correct.text ||
    explanation === `Đáp án đúng: ${correct.text}`
  );
}

function LoadingState() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-12">
      <div className="h-40 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-900" />
      <div className="h-96 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-900" />
    </div>
  );
}

function ExamResultsContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const examId = params.id as string;
  const sessionId = searchParams.get('sessionId') ?? '';
  const [filter, setFilter] = useState<ResultFilter>('all');

  const { data: result, isLoading, error } = useExamSessionResult(sessionId);

  if (!sessionId) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h1 className="font-semibold text-slate-900 dark:text-white">
          Không có kết quả để hiển thị
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Bạn cần hoàn thành bài thi trước khi xem kết quả.
        </p>
        <Button className="mt-4" asChild>
          <Link href={`/dashboard/exams/${examId}`}>
            <ArrowLeft className="size-4" />
            Làm đề thi
          </Link>
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return <LoadingState />;
  }

  if (error || !result) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-red-200 bg-red-50 p-6 dark:border-red-950 dark:bg-red-950/30">
        <h1 className="font-semibold text-red-700 dark:text-red-300">
          Không tải được kết quả
        </h1>
        <p className="mt-1 text-sm text-red-600/80 dark:text-red-300/80">
          {error?.message ?? 'Không tìm thấy kết quả đề thi.'}
        </p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push('/dashboard/exams')}
        >
          <ArrowLeft className="size-4" />
          Quay lại danh sách đề thi
        </Button>
      </div>
    );
  }

  const unanswered = result.totalQuestions - result.answeredCount;
  const wrongCount = result.results.filter(
    (item) => Boolean(item.selectedAnswer) && !item.isCorrect,
  ).length;
  const unansweredCount = result.results.filter(
    (item) => !item.selectedAnswer,
  ).length;
  const filterOptions: Array<{
    value: ResultFilter;
    label: string;
    count: number;
  }> = [
    { value: 'all', label: 'Tất cả', count: result.results.length },
    { value: 'incorrect', label: 'Câu sai', count: wrongCount },
    { value: 'unanswered', label: 'Chưa trả lời', count: unansweredCount },
  ];
  const filteredResults = result.results
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => {
      if (filter === 'incorrect') {
        return Boolean(item.selectedAnswer) && !item.isCorrect;
      }
      if (filter === 'unanswered') {
        return !item.selectedAnswer;
      }
      return true;
    });

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-12">
      <header className="space-y-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/exams">
            <ArrowLeft className="size-4" />
            Danh sách đề thi
          </Link>
        </Button>
        <div>
          <p className="text-secondary text-xs font-bold tracking-widest uppercase">
            Kết quả
          </p>
          <h1 className="text-primary mt-1 text-2xl font-bold tracking-tight sm:text-3xl dark:text-white">
            {result.examTitle}
          </h1>
          <div className="mt-2 flex items-center gap-2">
            <Badge variant="secondary">{result.jlptLevel}</Badge>
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Đã hoàn thành bài làm
            </span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="p-6">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="flex size-32 shrink-0 flex-col items-center justify-center rounded-full border-8 border-emerald-100 bg-emerald-50 dark:border-emerald-950 dark:bg-emerald-950/40">
                <span className="text-4xl font-bold text-emerald-700 dark:text-emerald-300">
                  {Math.round(result.score)}
                </span>
                <span className="text-xs font-medium text-emerald-700/70 dark:text-emerald-300/70">
                  %
                </span>
              </div>

              <dl className="grid flex-1 grid-cols-2 gap-4">
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">
                    Câu đúng
                  </dt>
                  <dd className="text-xl font-bold text-emerald-700 dark:text-emerald-300">
                    {result.correctCount}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">
                    Tổng số câu
                  </dt>
                  <dd className="text-xl font-bold text-slate-900 dark:text-white">
                    {result.totalQuestions}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">
                    Đã trả lời
                  </dt>
                  <dd className="text-xl font-bold text-slate-900 dark:text-white">
                    {result.answeredCount}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">
                    Thời gian
                  </dt>
                  <dd className="text-sm font-semibold text-slate-900 dark:text-white">
                    {formatDuration(result.timeSpent)}
                  </dd>
                </div>
              </dl>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Info className="size-4" />
              Thông tin bài làm
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Cấp độ</span>
              <span className="font-semibold">{result.jlptLevel}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">
                Độ chính xác
              </span>
              <span className="font-semibold">{Math.round(result.score)}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">
                Chưa trả lời
              </span>
              <span className="font-semibold">{unanswered}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild className="flex-1">
          <Link href={`/dashboard/exams/${examId}`}>Làm lại đề thi</Link>
        </Button>
        <Button asChild variant="outline" className="flex-1">
          <Link href="/dashboard/exams">Làm đề thi khác</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle>Đáp án và giải thích</CardTitle>
            <div className="flex flex-wrap gap-2">
              {filterOptions.map((option) => (
                <Button
                  key={option.value}
                  type="button"
                  size="sm"
                  variant={filter === option.value ? 'default' : 'outline'}
                  onClick={() => setFilter(option.value)}
                >
                  {option.label} ({option.count})
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {filteredResults.length === 0 && (
            <p className="text-muted-foreground py-6 text-center text-sm">
              {filter === 'incorrect'
                ? 'Không có câu sai.'
                : filter === 'unanswered'
                  ? 'Bạn đã trả lời hết các câu.'
                  : 'Chưa có câu hỏi.'}
            </p>
          )}
          {filteredResults.map(({ item, index }) => (
            <article
              key={item.questionId}
              className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    Câu {index + 1}
                  </span>
                  {!item.selectedAnswer ? (
                    <Circle className="size-4 text-slate-400" />
                  ) : item.isCorrect ? (
                    <CheckCircle2 className="size-4 text-emerald-600" />
                  ) : (
                    <XCircle className="size-4 text-red-600" />
                  )}
                </div>
                <Badge variant="outline">{SECTION_LABELS[item.section]}</Badge>
              </div>

              <p className="text-sm leading-relaxed whitespace-pre-wrap text-slate-800 dark:text-slate-200">
                {item.content}
              </p>

              {item.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.imageUrl}
                  alt={`Hình minh họa câu ${index + 1}`}
                  className="mt-3 max-h-64 rounded-lg border object-contain"
                />
              )}

              <ul className="mt-4 space-y-2">
                {item.choices.map((choice) => {
                  const isCorrect = choice.code === item.correctAnswer;
                  const isSelected = choice.code === item.selectedAnswer;

                  return (
                    <li
                      key={choice.code}
                      className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-sm ${
                        isCorrect
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100'
                          : isSelected
                            ? 'border-red-300 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-100'
                            : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                      ) : isSelected ? (
                        <XCircle className="mt-0.5 size-4 shrink-0" />
                      ) : (
                        <Circle className="mt-0.5 size-4 shrink-0 text-slate-300 dark:text-slate-600" />
                      )}
                      <span>
                        <span className="font-semibold">{choice.code}.</span>{' '}
                        {choice.text}
                      </span>
                      {isSelected && (
                        <span className="ml-auto shrink-0 text-xs font-medium">
                          Bạn chọn
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>

              <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm dark:bg-slate-900">
                <p className="font-semibold text-slate-900 dark:text-white">
                  Đáp án đúng: {choiceLabel(item, item.correctAnswer)}
                </p>
                {item.explanation && !isAnswerEcho(item) && (
                  <p className="mt-2 leading-relaxed whitespace-pre-wrap text-slate-700 dark:text-slate-300">
                    {item.explanation}
                  </p>
                )}
              </div>
            </article>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export default function ExamResultsPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <ExamResultsContent />
    </Suspense>
  );
}
