import type { ExamChoice, QuestionView } from '@tacolearn/contracts';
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
