import type {
  ExamChoice,
  ExamQuestionView,
  ExamResultItem,
  ExamSectionBreakdown,
  QuestionView,
} from '@tacolearn/contracts';
import type { Prisma, Question } from 'generated/prisma/client';

export function parseChoices(value: Prisma.JsonValue): ExamChoice[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((item) => {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      return [];
    }

    const { code, text } = item as Record<string, unknown>;
    if (typeof code !== 'string') {
      return [];
    }

    return [
      {
        code,
        text: typeof text === 'string' ? text : '',
      },
    ];
  });
}

export function toQuestionView(question: Question): QuestionView {
  return {
    id: question.id,
    jlptLevel: question.jlptLevel,
    section: question.section,
    skill: question.skill,
    questionType: question.questionType,
    difficulty: question.difficulty,
    content: question.content,
    imageUrl: question.imageUrl,
    choices: parseChoices(question.choices),
    correctAnswerCode: question.correctAnswerCode,
    explanation: question.explanation,
    tags: question.tags,
    difficultyIndex: question.difficultyIndex?.toString() ?? null,
    attemptCount: question.attemptCount,
    correctCount: question.correctCount,
    source: question.source,
    sourceReference: question.sourceReference,
    examId: question.examId,
    orderInExam: question.orderInExam,
    createdById: question.createdById,
    createdAt: question.createdAt.toISOString(),
    updatedAt: question.updatedAt.toISOString(),
  };
}

export function toExamQuestionView(question: Question): ExamQuestionView {
  return {
    id: question.id,
    jlptLevel: question.jlptLevel,
    section: question.section,
    skill: question.skill,
    questionType: question.questionType,
    difficulty: question.difficulty,
    content: question.content,
    imageUrl: question.imageUrl,
    choices: parseChoices(question.choices),
    tags: question.tags,
    orderInExam: question.orderInExam,
  };
}

export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function toExamResultItem(
  question: Question,
  selectedAnswer: string | null,
): ExamResultItem {
  return {
    questionId: question.id,
    orderInExam: question.orderInExam,
    section: question.section,
    skill: question.skill,
    content: question.content,
    imageUrl: question.imageUrl,
    choices: parseChoices(question.choices),
    selectedAnswer,
    correctAnswer: question.correctAnswerCode,
    explanation: question.explanation,
    isCorrect:
      selectedAnswer !== null && selectedAnswer === question.correctAnswerCode,
  };
}

export function buildSectionBreakdown(
  results: ExamResultItem[],
): ExamSectionBreakdown[] {
  const breakdown = new Map<string, ExamSectionBreakdown>();

  for (const result of results) {
    const entry = breakdown.get(result.section) ?? {
      section: result.section,
      total: 0,
      correct: 0,
      accuracy: 0,
    };

    entry.total += 1;
    if (result.isCorrect) {
      entry.correct += 1;
    }

    breakdown.set(result.section, entry);
  }

  return [...breakdown.values()].map((entry) => ({
    ...entry,
    accuracy: entry.total > 0 ? round2((entry.correct / entry.total) * 100) : 0,
  }));
}
