'use client';

import { CheckCircle2, Circle, Clock, Target, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { Badge, Button, Card } from '@/components/ui';
import { SECTION_LABELS } from '@/features/exams/lib/examMeta';
import type { QuestionAttempt } from '@/features/practice/hooks/useQuestions';
import {
  usePracticeResults,
  usePracticeSessionById,
  useQuestionById,
} from '@/features/practice/hooks/useQuestions';

interface PracticeResultContentProps {
  sessionId: string | null;
}

type ResultFilter = 'all' | 'incorrect' | 'unanswered';

function formatDuration(seconds: number | null) {
  if (!seconds) {
    return '—';
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}m ${remainingSeconds.toString().padStart(2, '0')}s`;
}

function PracticeAttemptReview({
  attempt,
  index,
}: {
  attempt: QuestionAttempt;
  index: number;
}) {
  const { data: question, isLoading } = useQuestionById(attempt.questionId);
  const isUnanswered = !attempt.studentAnswerCode;

  return (
    <article className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-900 dark:text-white">
            Câu {index + 1}
          </span>
          {isUnanswered ? (
            <>
              <Circle className="size-4 text-slate-400" />
              <span className="text-xs font-medium text-slate-500">
                Chưa trả lời
              </span>
            </>
          ) : attempt.isCorrect ? (
            <CheckCircle2 className="size-4 text-emerald-600" />
          ) : (
            <XCircle className="size-4 text-red-600" />
          )}
        </div>
        {question && (
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {SECTION_LABELS[question.section] ?? question.section} ·{' '}
            {question.jlptLevel}
          </span>
        )}
      </div>

      {isLoading ? (
        <p className="text-on-surface-variant text-xs">Đang tải câu hỏi...</p>
      ) : !question ? (
        <p className="text-on-surface-variant text-xs">
          Không tải được nội dung câu hỏi.
        </p>
      ) : (
        <>
          <div
            className="text-on-surface text-sm leading-relaxed dark:text-slate-200"
            dangerouslySetInnerHTML={{ __html: question.content }}
          />

          <div className="mt-3 flex flex-col gap-2">
            {question.choices.map((choice) => {
              const isSelected = attempt.studentAnswerCode === choice.code;
              const isCorrectChoice =
                question.correctAnswerCode === choice.code;

              let choiceStyle =
                'border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/30';
              if (isSelected && isCorrectChoice) {
                choiceStyle =
                  'border-emerald-400 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/30';
              } else if (isSelected) {
                choiceStyle =
                  'border-red-400 bg-red-50 dark:border-red-700 dark:bg-red-950/30';
              } else if (isCorrectChoice) {
                choiceStyle =
                  'border-emerald-300 bg-emerald-50/40 dark:border-emerald-800 dark:bg-emerald-950/20';
              }

              return (
                <div
                  key={choice.code}
                  className={`flex items-start gap-3 rounded-lg border p-2.5 text-xs ${choiceStyle}`}
                >
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-bold text-slate-700 dark:bg-slate-700 dark:text-white">
                    {choice.code}
                  </span>
                  <span className="text-on-surface flex-1 leading-relaxed dark:text-slate-200">
                    {choice.text}
                  </span>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {isSelected && (
                      <Badge
                        className={`border-none px-1.5 py-0 text-[10px] font-bold ${
                          isCorrectChoice
                            ? 'bg-emerald-500 text-white'
                            : 'bg-red-500 text-white'
                        }`}
                      >
                        {isCorrectChoice ? 'Bạn chọn · Đúng' : 'Bạn chọn'}
                      </Badge>
                    )}
                    {isCorrectChoice && !isSelected && (
                      <Badge className="border-none bg-emerald-500 px-1.5 py-0 text-[10px] font-bold text-white">
                        Đáp án đúng
                      </Badge>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {question.explanation && (
            <div className="mt-3 rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
              <p className="text-on-surface text-xs font-semibold dark:text-white">
                Giải thích
              </p>
              <p className="text-on-surface-variant mt-1 text-xs leading-relaxed dark:text-slate-300">
                {question.explanation}
              </p>
            </div>
          )}
        </>
      )}
    </article>
  );
}

export function PracticeResultContent({
  sessionId,
}: PracticeResultContentProps) {
  const [filter, setFilter] = useState<ResultFilter>('all');
  const {
    data: result,
    isLoading,
    isError,
  } = usePracticeResults(sessionId ?? '');
  const { data: detail, isLoading: detailLoading } = usePracticeSessionById(
    sessionId ?? '',
  );

  if (!sessionId) {
    return (
      <div className="flex w-full flex-col items-start gap-4 pb-16">
        <h1 className="font-heading text-primary text-2xl font-bold dark:text-white">
          Kết quả luyện tập
        </h1>
        <p className="text-on-surface-variant text-sm">
          Không có phiên luyện tập nào được chọn.
        </p>
        <Button asChild>
          <Link href="/dashboard/practice">Quay lại luyện tập</Link>
        </Button>
      </div>
    );
  }

  if (isLoading || detailLoading) {
    return (
      <p className="text-on-surface-variant pb-16 text-sm">
        Đang tải kết quả...
      </p>
    );
  }

  if (isError || !result) {
    return (
      <div className="flex w-full flex-col items-start gap-4 pb-16">
        <h1 className="font-heading text-primary text-2xl font-bold dark:text-white">
          Kết quả luyện tập
        </h1>
        <p className="text-error text-sm">Không thể tải kết quả phiên luyện.</p>
        <Button asChild>
          <Link href="/dashboard/practice">Quay lại luyện tập</Link>
        </Button>
      </div>
    );
  }

  const attempts = detail?.attempts ?? [];
  const wrongCount = attempts.filter(
    (attempt) => Boolean(attempt.studentAnswerCode) && !attempt.isCorrect,
  ).length;
  const unansweredCount = attempts.filter(
    (attempt) => !attempt.studentAnswerCode,
  ).length;
  const filterOptions: Array<{
    value: ResultFilter;
    label: string;
    count: number;
  }> = [
    { value: 'all', label: 'Tất cả', count: attempts.length },
    { value: 'incorrect', label: 'Câu sai', count: wrongCount },
    { value: 'unanswered', label: 'Chưa trả lời', count: unansweredCount },
  ];
  const filteredAttempts = attempts
    .map((attempt, index) => ({ attempt, index }))
    .filter(({ attempt }) => {
      if (filter === 'incorrect') {
        return Boolean(attempt.studentAnswerCode) && !attempt.isCorrect;
      }
      if (filter === 'unanswered') {
        return !attempt.studentAnswerCode;
      }
      return true;
    });

  return (
    <div className="flex w-full flex-col gap-6 pb-16">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-primary text-2xl font-bold dark:text-white">
          Kết quả luyện tập
        </h1>
        <p className="text-on-surface-variant text-sm">
          JLPT {result.session.jlptLevel ?? '—'} ·{' '}
          {formatDuration(result.session.totalTimeSeconds)}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="bg-surface-container-lowest flex items-center gap-3 border-slate-100 p-4 dark:border-slate-800 dark:bg-slate-900">
          <Target className="text-primary size-5" />
          <div>
            <p className="text-on-surface-variant text-xs">Tỉ lệ đúng</p>
            <p className="text-on-surface text-xl font-bold dark:text-white">
              {result.accuracy}%
            </p>
          </div>
        </Card>

        <Card className="bg-surface-container-lowest flex items-center gap-3 border-slate-100 p-4 dark:border-slate-800 dark:bg-slate-900">
          <CheckCircle2 className="text-secondary size-5" />
          <div>
            <p className="text-on-surface-variant text-xs">Câu đúng</p>
            <p className="text-on-surface text-xl font-bold dark:text-white">
              {result.correctAnswers}/{result.totalQuestions}
            </p>
          </div>
        </Card>

        <Card className="bg-surface-container-lowest flex items-center gap-3 border-slate-100 p-4 dark:border-slate-800 dark:bg-slate-900">
          <Clock className="text-on-surface-variant size-5" />
          <div>
            <p className="text-on-surface-variant text-xs">Đã trả lời</p>
            <p className="text-on-surface text-xl font-bold dark:text-white">
              {result.questionsCompleted}/{result.totalQuestions}
            </p>
          </div>
        </Card>
      </div>

      {attempts.length > 0 && (
        <Card className="bg-surface-container-lowest border-slate-100 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 pb-3">
            <h2 className="text-on-surface text-sm font-bold dark:text-white">
              Đáp án và giải thích
            </h2>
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

          <div className="flex flex-col gap-3 p-4 pt-0">
            {filteredAttempts.length === 0 ? (
              <p className="text-on-surface-variant py-6 text-center text-sm">
                {filter === 'incorrect'
                  ? 'Không có câu sai.'
                  : filter === 'unanswered'
                    ? 'Bạn đã trả lời hết các câu.'
                    : 'Chưa có câu hỏi.'}
              </p>
            ) : (
              filteredAttempts.map(({ attempt, index }) => (
                <PracticeAttemptReview
                  key={attempt.id}
                  attempt={attempt}
                  index={index}
                />
              ))
            )}
          </div>
        </Card>
      )}

      <div>
        <Button asChild>
          <Link href="/dashboard/practice">Luyện tập tiếp</Link>
        </Button>
      </div>
    </div>
  );
}
