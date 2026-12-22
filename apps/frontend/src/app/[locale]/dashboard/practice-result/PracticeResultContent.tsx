'use client';

import { CheckCircle2, Clock, Target } from 'lucide-react';
import Link from 'next/link';

import { Button, Card } from '@/components/ui';
import {
  usePracticeResults,
  usePracticeSessionById,
} from '@/features/practice/hooks/useQuestions';

interface PracticeResultContentProps {
  sessionId: string | null;
}

function formatDuration(seconds: number | null) {
  if (!seconds) {
    return '—';
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}m ${remainingSeconds.toString().padStart(2, '0')}s`;
}

export function PracticeResultContent({
  sessionId,
}: PracticeResultContentProps) {
  const {
    data: result,
    isLoading,
    isError,
  } = usePracticeResults(sessionId ?? '');
  const { data: detail } = usePracticeSessionById(sessionId ?? '');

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

  if (isLoading) {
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
  const correctAttempts = attempts.filter((attempt) => attempt.isCorrect);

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
        <Card className="bg-surface-container-lowest border-slate-100 p-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-on-surface mb-3 text-sm font-bold dark:text-white">
            Chi tiết câu đã làm
          </h2>
          <ul className="flex flex-col gap-2">
            {attempts.map((attempt) => (
              <li
                key={attempt.questionId}
                className="text-on-surface-variant flex items-center justify-between border-t border-slate-100 pt-2 text-xs first:border-0 first:pt-0 dark:border-slate-800"
              >
                <span>Câu {attempt.questionId.slice(0, 8)}</span>
                <span
                  className={
                    attempt.isCorrect
                      ? 'font-semibold text-emerald-600 dark:text-emerald-400'
                      : 'font-semibold text-red-500'
                  }
                >
                  {attempt.isCorrect ? 'Đúng' : 'Sai'}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-on-surface-variant mt-3 text-xs">
            Đúng {correctAttempts.length}/{attempts.length} câu đã nộp.
          </p>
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
