'use client';

import type {
  LessonDetailView,
  LessonSubmitResponse,
} from '@tacolearn/contracts';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileQuestion,
  Languages,
  Layers3,
  PenLine,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';

import {
  Badge,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Progress,
  Separator,
} from '@/components/ui';
import { ExamQuestion } from '@/features/exams/components';
import {
  GrammarPointCard,
  VocabularyCard,
} from '@/features/library/components/ContentCards';
import { useContentLesson, useSubmitLesson } from '@/hooks/api';

export default function LessonPage() {
  const params = useParams<{ bookId: string; lessonId: string }>();
  const { bookId, lessonId } = params;
  const { data: lesson, isLoading, error } = useContentLesson(lessonId);
  const { mutate: submitLesson, isPending: isSubmitting } = useSubmitLesson();

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [result, setResult] = useState<LessonSubmitResponse | null>(null);
  const startedAtRef = useRef<number | null>(null);

  useEffect(() => {
    if (lesson?.id) {
      startedAtRef.current = Date.now();
    }
  }, [lesson?.id]);

  const questions = lesson?.questions ?? [];
  const totalQuestions = questions.length;
  const answeredQuestions = Object.keys(answers).length;
  const currentQuestion = questions[currentQuestionIndex];
  const progressPercentage =
    totalQuestions > 0 ? (answeredQuestions / totalQuestions) * 100 : 0;

  const submit = () => {
    if (!lesson) return;
    setIsConfirmOpen(false);
    submitLesson(
      {
        lessonId: lesson.id,
        data: {
          answers: Object.entries(answers).map(
            ([questionId, selectedAnswer]) => ({
              questionId,
              selectedAnswer,
            }),
          ),
          timeSpent: startedAtRef.current
            ? Math.floor((Date.now() - startedAtRef.current) / 1000)
            : 0,
        },
      },
      {
        onSuccess: (data) => {
          setResult(data);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        },
      },
    );
  };

  const retry = () => {
    setResult(null);
    setAnswers({});
    setCurrentQuestionIndex(0);
    startedAtRef.current = Date.now();
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl animate-pulse space-y-4 pb-12">
        <div className="h-8 w-40 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-24 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-96 rounded-2xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="space-y-4 pb-12">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link href={`/dashboard/library/${bookId}`}>
            <ArrowLeft className="size-4" /> Quay lại sách
          </Link>
        </Button>
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          Không tìm thấy bài học này.
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <LessonResultView
        result={result}
        lesson={lesson}
        bookId={bookId}
        onRetry={retry}
      />
    );
  }

  if (totalQuestions === 0) {
    return <LessonReader lesson={lesson} bookId={bookId} />;
  }

  const handleAnswerSelect = (questionId: string, answer: string) => {
    setAnswers((current) => ({ ...current, [questionId]: answer }));
  };

  const unansweredQuestions = totalQuestions - answeredQuestions;

  return (
    <div className="space-y-5 pb-12">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link href={`/dashboard/library/${bookId}`}>
          <ArrowLeft className="size-4" /> {lesson.bookTitle ?? 'Quay lại sách'}
        </Link>
      </Button>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-indigo-600 uppercase dark:text-indigo-400">
            Luyện tập theo bài
          </p>
          <h1 className="mt-1 text-xl font-bold sm:text-2xl">{lesson.title}</h1>
          <p className="text-muted-foreground mt-1 text-xs">
            {totalQuestions} câu hỏi · {lesson.jlptLevel}
          </p>
        </div>
        <Button
          className="shrink-0"
          onClick={() => setIsConfirmOpen(true)}
          disabled={isSubmitting}
        >
          Nộp bài
          <ArrowRight className="size-4" />
        </Button>
      </div>

      {lesson.vocabulary.length > 0 && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-800 dark:border-sky-900 dark:bg-sky-950/50 dark:text-sky-200">
          Bài này kèm {lesson.vocabulary.length} từ vựng.{' '}
          <Link
            href={`/dashboard/library/${bookId}/vocabulary?lessonId=${lesson.id}`}
            className="font-semibold underline underline-offset-2"
          >
            Xem danh sách từ
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <aside className="order-2 space-y-4 lg:order-1 lg:col-span-1">
          <Card>
            <CardContent className="space-y-5 p-5">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="text-sm font-semibold">Tiến độ</h2>
                  <span className="text-muted-foreground text-xs">
                    {answeredQuestions}/{totalQuestions} câu
                  </span>
                </div>
                <Progress value={progressPercentage} className="h-2" />
              </div>

              <Separator />

              <div>
                <h2 className="mb-2 text-sm font-semibold">Danh sách câu</h2>
                <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-8 lg:grid-cols-5">
                  {questions.map((question, index) => (
                    <button
                      key={question.id}
                      type="button"
                      onClick={() => setCurrentQuestionIndex(index)}
                      aria-current={
                        currentQuestionIndex === index ? 'true' : undefined
                      }
                      className={
                        currentQuestionIndex === index
                          ? 'flex h-9 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white'
                          : answers[question.id]
                            ? 'flex h-9 items-center justify-center rounded-lg border border-emerald-300 bg-emerald-50 text-xs font-bold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'flex h-9 items-center justify-center rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:border-indigo-300 dark:border-slate-700 dark:text-slate-300'
                      }
                    >
                      {index + 1}
                    </button>
                  ))}
                </div>
              </div>

              <Separator />

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() =>
                    setCurrentQuestionIndex((index) => Math.max(index - 1, 0))
                  }
                  disabled={currentQuestionIndex === 0}
                >
                  <ChevronLeft className="size-4" />
                  Trước
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() =>
                    setCurrentQuestionIndex((index) =>
                      Math.min(index + 1, totalQuestions - 1),
                    )
                  }
                  disabled={currentQuestionIndex >= totalQuestions - 1}
                >
                  Sau
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </aside>

        <div className="order-1 lg:order-2 lg:col-span-2">
          {currentQuestion ? (
            <ExamQuestion
              question={currentQuestion}
              questionNumber={currentQuestionIndex + 1}
              totalQuestions={totalQuestions}
              selectedAnswer={answers[currentQuestion.id]}
              onAnswerSelect={(answer) =>
                handleAnswerSelect(currentQuestion.id, answer)
              }
            />
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <FileQuestion className="text-muted-foreground mx-auto size-10" />
                <p className="mt-3 font-semibold">Bài này chưa có câu hỏi</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nộp bài luyện tập?</DialogTitle>
            <DialogDescription>
              Bạn đã trả lời {answeredQuestions}/{totalQuestions} câu.
              {unansweredQuestions > 0 && (
                <span className="text-destructive mt-2 flex items-center gap-2 font-medium">
                  <AlertTriangle className="size-4" />
                  Còn {unansweredQuestions} câu chưa trả lời.
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsConfirmOpen(false)}>
              Tiếp tục làm bài
            </Button>
            <Button onClick={submit} disabled={isSubmitting}>
              {isSubmitting ? 'Đang nộp...' : 'Nộp bài'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function LessonReader({
  lesson,
  bookId,
}: {
  lesson: LessonDetailView;
  bookId: string;
}) {
  const [search, setSearch] = useState('');
  const vocabulary = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return lesson.vocabulary;
    return lesson.vocabulary.filter(
      (item) =>
        item.word.toLowerCase().includes(term) ||
        (item.hiragana?.toLowerCase().includes(term) ?? false) ||
        item.vietnameseMeaning.toLowerCase().includes(term),
    );
  }, [lesson.vocabulary, search]);

  const flashcardKind =
    lesson.vocabulary.length > 0 ? 'VOCABULARY' : 'GRAMMAR';

  return (
    <div className="space-y-5 pb-12">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link href={`/dashboard/library/${bookId}`}>
          <ArrowLeft className="size-4" /> {lesson.bookTitle ?? 'Quay lại sách'}
        </Link>
      </Button>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <Badge variant="outline" className="mb-2">
            {lesson.section === 'GRAMMAR' ? 'Ngữ pháp' : 'Từ vựng'}
          </Badge>
          <h1 className="text-xl font-bold sm:text-2xl">{lesson.title}</h1>
          {lesson.description && (
            <p className="text-muted-foreground mt-1 text-sm">
              {lesson.description}
            </p>
          )}
        </div>
      </div>

      {lesson.vocabulary.length > 0 && (
        <section className="rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-3 border-b border-slate-200/80 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Languages className="size-4 text-sky-600" />
              Từ vựng trong bài
              <Badge variant="outline">{lesson.vocabulary.length}</Badge>
            </h2>
            <div className="relative w-full sm:max-w-xs">
              <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Tìm từ hoặc nghĩa..."
                className="pl-9"
                aria-label="Tìm từ vựng"
              />
            </div>
          </div>

          {vocabulary.length === 0 ? (
            <p className="text-muted-foreground p-8 text-center text-sm">
              Không có từ khớp từ khoá.
            </p>
          ) : (
            <ul className="grid gap-2 p-4 sm:grid-cols-2">
              {vocabulary.map((item) => (
                <VocabularyCard key={item.id} item={item} />
              ))}
            </ul>
          )}

          <div className="border-t border-slate-200/80 p-4 dark:border-slate-800">
            <Button asChild>
              <Link
                href={`/dashboard/library/${bookId}/flashcards?kind=${flashcardKind}&lessonId=${lesson.id}`}
              >
                <Layers3 className="size-4" />
                Học bài này bằng flashcard
              </Link>
            </Button>
          </div>
        </section>
      )}

      {lesson.grammarPoints.length > 0 && (
        <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <PenLine className="size-4 text-emerald-600" />
            Mẫu ngữ pháp
            <Badge variant="outline">{lesson.grammarPoints.length}</Badge>
          </h2>
          <ul className="space-y-3">
            {lesson.grammarPoints.map((point) => (
              <GrammarPointCard key={point.id} point={point} />
            ))}
          </ul>
          <Button asChild variant="outline">
            <Link
              href={`/dashboard/library/${bookId}/flashcards?kind=GRAMMAR&lessonId=${lesson.id}`}
            >
              <Layers3 className="size-4" />
              Học ngữ pháp bằng flashcard
            </Link>
          </Button>
        </section>
      )}

      {lesson.vocabulary.length === 0 &&
        lesson.grammarPoints.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center dark:border-slate-700 dark:bg-slate-900">
            <BookOpen className="text-muted-foreground mx-auto size-10" />
            <p className="mt-3 font-semibold">Bài này chưa có nội dung</p>
            <p className="text-muted-foreground mt-1 text-sm">
              Quay lại sách và chọn bài khác.
            </p>
          </div>
        )}
    </div>
  );
}

function LessonResultView({
  result,
  lesson,
  bookId,
  onRetry,
}: {
  result: LessonSubmitResponse;
  lesson: LessonDetailView;
  bookId: string;
  onRetry: () => void;
}) {
  const wrongCount = result.totalQuestions - result.correctCount;
  const accuracy =
    result.totalQuestions > 0 ? result.score : 0;
  const mistakes = result.results.filter((item) => !item.isCorrect);

  return (
    <div className="space-y-5 pb-12">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link href={`/dashboard/library/${bookId}`}>
          <ArrowLeft className="size-4" /> {lesson.bookTitle ?? 'Quay lại sách'}
        </Link>
      </Button>

      <section className="rounded-2xl border border-indigo-100 bg-linear-to-br from-indigo-50 via-white to-sky-50 p-5 sm:p-7 dark:border-indigo-950 dark:from-indigo-950/50 dark:via-slate-900 dark:to-slate-900">
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
          <div className="flex size-24 shrink-0 flex-col items-center justify-center rounded-full border-4 border-indigo-500 bg-white text-indigo-700 dark:bg-slate-900 dark:text-indigo-300">
            <span className="text-2xl font-extrabold">
              {Math.round(accuracy)}%
            </span>
            <span className="text-[10px] font-semibold">điểm</span>
          </div>
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <p className="text-xs font-semibold tracking-wide text-indigo-600 uppercase dark:text-indigo-400">
              Hoàn thành bài luyện
            </p>
            <h1 className="mt-1 text-xl font-bold sm:text-2xl">
              {lesson.title}
            </h1>
            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
              <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                <CheckCircle2 className="size-3" /> Đúng {result.correctCount}
              </Badge>
              <Badge className="bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                <XCircle className="size-3" /> Sai {wrongCount}
              </Badge>
              <Badge variant="outline">
                {result.answeredCount}/{result.totalQuestions} câu đã trả lời
              </Badge>
              <Badge variant="outline">
                {Math.floor(result.timeSpent / 60)}m{' '}
                {result.timeSpent % 60}s
              </Badge>
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button onClick={onRetry}>
              <RotateCcw className="size-4" />
              Làm lại
            </Button>
            <Button asChild variant="outline">
              <Link
                href={`/dashboard/library/${bookId}/flashcards?kind=${lesson.vocabulary.length > 0 ? 'VOCABULARY' : 'GRAMMAR'}&lessonId=${lesson.id}`}
              >
                <Layers3 className="size-4" />
                Flashcard
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardContent className="p-5">
            <h2 className="mb-3 text-sm font-bold">Theo phần thi</h2>
            {result.sections.length === 0 ? (
              <p className="text-muted-foreground text-sm">Chưa có dữ liệu.</p>
            ) : (
              <ul className="space-y-3">
                {result.sections.map((section) => (
                  <li key={section.section} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold">{section.section}</span>
                      <span className="text-muted-foreground">
                        {section.correct}/{section.total} ·{' '}
                        {Math.round(section.accuracy)}%
                      </span>
                    </div>
                    <Progress value={section.accuracy} className="h-1.5" />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <h2 className="mb-3 text-sm font-bold">Tổng quan</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Số câu</dt>
                <dd className="font-semibold">{result.totalQuestions}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Đã trả lời</dt>
                <dd className="font-semibold">{result.answeredCount}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Độ chính xác</dt>
                <dd className="font-semibold">{Math.round(accuracy)}%</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Thời gian</dt>
                <dd className="font-semibold">{result.timeSpent}s</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <XCircle className="size-5 text-rose-600" />
          Câu cần xem lại ({mistakes.length})
        </h2>

        {mistakes.length === 0 ? (
          <p className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
            Không có câu sai. Làm tốt lắm!
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {mistakes.map((item) => {
              const selected = item.choices.find(
                (choice) => choice.code === item.selectedAnswer,
              );
              const correct = item.choices.find(
                (choice) => choice.code === item.correctAnswer,
              );
              return (
                <li
                  key={item.questionId}
                  className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                >
                  <div className="flex items-start gap-2">
                    <Badge variant="outline" className="shrink-0">
                      Câu {item.orderInExam ?? '—'}
                    </Badge>
                    <p className="font-japanese text-sm font-semibold">
                      {item.content}
                    </p>
                  </div>
                  <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                    <p className="rounded-lg bg-rose-50 p-2 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300">
                      <span className="font-semibold">Bạn chọn: </span>
                      {selected
                        ? `${selected.code}. ${selected.text}`
                        : item.selectedAnswer
                          ? `Đáp án ${item.selectedAnswer}`
                          : 'Chưa trả lời'}
                    </p>
                    <p className="rounded-lg bg-emerald-50 p-2 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                      <span className="font-semibold">Đáp án: </span>
                      {correct
                        ? `${correct.code}. ${correct.text}`
                        : item.correctAnswer}
                    </p>
                  </div>
                  {item.explanation && (
                    <p className="text-muted-foreground mt-2 text-xs">
                      {item.explanation}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
