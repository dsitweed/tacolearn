'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

import { PracticeHeader } from '@/features/practice';
import { PracticeSetupPanel } from '@/features/practice';
import { QuestionInterface } from '@/features/practice';
import type { Question } from '@/features/practice/hooks/useQuestions';
import {
  useCompletePracticeSession,
  useCreatePracticeSession,
} from '@/features/practice/hooks/useQuestions';
import { apiClient } from '@/libs/apiClient';

export default function PracticeHubPage() {
  const router = useRouter();
  const [level, setLevel] = useState('N2');
  const [section, setSection] = useState('VOCABULARY');
  const [questionCount, setQuestionCount] = useState(10);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);

  const createSessionMutation = useCreatePracticeSession();
  const completeSessionMutation = useCompletePracticeSession();

  const fetchRandomQuestions = async () => {
    const response = await apiClient.get<Question[]>('/questions/random', {
      params: { level, section, count: questionCount },
    });
    return response.data;
  };

  const handleRefreshQuestions = async () => {
    try {
      const data = await fetchRandomQuestions();
      if (!data || data.length === 0) {
        toast.info('Không có câu hỏi nào cho cấu hình này');
        return;
      }

      const session = await createSessionMutation.mutateAsync({
        sessionType: 'MIXED',
        jlptLevel: level as 'N1' | 'N2' | 'N3' | 'N4' | 'N5',
        skill: section,
        totalQuestions: data.length,
        questionIds: data.map((question) => question.id),
      });

      setQuestions(data);
      setSessionId(session.id);
      setCurrentIndex(0);
      toast.success('Đã tải bộ câu hỏi và bắt đầu phiên luyện tập!');
    } catch {
      toast.error('Không thể tải câu hỏi hoặc tạo phiên luyện tập');
    }
  };

  const handleCompletePractice = async () => {
    if (!sessionId) {
      toast.info('Hãy bắt đầu thực hành trước khi hoàn thành');
      return;
    }

    try {
      await completeSessionMutation.mutateAsync(sessionId);
      router.push(`/dashboard/practice-result?sessionId=${sessionId}`);
    } catch {
      toast.error('Không thể hoàn thành phiên luyện');
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      void handleCompletePractice();
    }
  };

  const handlePrevQuestion = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleResetConfig = () => {
    setLevel('N2');
    setSection('VOCABULARY');
    setQuestionCount(10);
    setQuestions([]);
    setCurrentIndex(0);
    setSessionId(null);
    toast.info('Đã đặt lại cấu hình mặc định');
  };

  return (
    <div className="flex w-full flex-col pb-16">
      <PracticeHeader />

      <PracticeSetupPanel
        level={level}
        onLevelChange={setLevel}
        section={section}
        onSectionChange={setSection}
        questionCount={questionCount}
        onQuestionCountChange={setQuestionCount}
        onResetConfig={handleResetConfig}
        onRefreshQuestions={handleRefreshQuestions}
      />

      {questions.length > 0 && sessionId ? (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-on-surface-variant text-sm">
              Đang làm: Câu {currentIndex + 1}/{questions.length}
            </p>
            <p className="text-secondary text-xs font-semibold">
              Phiên {sessionId.slice(0, 8)} · JLPT {level} · {questions.length}{' '}
              câu
            </p>
          </div>

          <QuestionInterface
            key={sessionId}
            questions={questions}
            currentIndex={currentIndex}
            onNext={handleNextQuestion}
            onPrev={handlePrevQuestion}
            onComplete={handleCompletePractice}
            sessionId={sessionId}
            isCompleting={completeSessionMutation.isPending}
          />
        </>
      ) : (
        <div className="text-on-surface-variant flex flex-col items-center justify-center py-20">
          <p className="text-lg font-semibold dark:text-white">
            Chọn cấu hình và tải câu hỏi
          </p>
          <p className="text-sm">
            Nhấn &ldquo;Làm mới bộ câu hỏi&rdquo; để bắt đầu
          </p>
        </div>
      )}
    </div>
  );
}
