import { z } from 'zod';

import { isoDateTimeSchema } from './common.js';
import {
  confidenceLevelSchema,
  difficultySchema,
  examTypeSchema,
  jlptLevelSchema,
  mistakeTypeSchema,
  questionSectionSchema,
  questionSourceSchema,
  questionTypeSchema,
  sessionStatusSchema,
  sessionTypeSchema,
} from './enums.js';

export const examChoiceSchema = z.object({
  code: z.string(),
  text: z.string(),
});
export type ExamChoice = z.infer<typeof examChoiceSchema>;

export const examsListQuerySchema = z
  .object({
    level: jlptLevelSchema.optional(),
    section: questionSectionSchema.optional(),
  })
  .strict();
export type ExamsListQuery = z.infer<typeof examsListQuerySchema>;

export const examSummaryViewSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  jlptLevel: jlptLevelSchema,
  type: examTypeSchema,
  year: z.number().int().nullable(),
  month: z.number().int().nullable(),
  durationMinutes: z.number().int().nullable(),
  totalQuestions: z.number().int().nonnegative(),
  sections: z.array(questionSectionSchema),
  isPublished: z.boolean(),
  createdById: z.string().nullable(),
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
});
export type ExamSummaryView = z.infer<typeof examSummaryViewSchema>;

export const examQuestionViewSchema = z.object({
  id: z.string(),
  jlptLevel: jlptLevelSchema,
  section: questionSectionSchema,
  skill: z.string(),
  questionType: questionTypeSchema,
  difficulty: difficultySchema,
  content: z.string(),
  imageUrl: z.string().nullable(),
  choices: z.array(examChoiceSchema),
  tags: z.array(z.string()),
  orderInExam: z.number().int().nullable(),
});
export type ExamQuestionView = z.infer<typeof examQuestionViewSchema>;

export const examDetailViewSchema = examSummaryViewSchema.extend({
  questions: z.array(examQuestionViewSchema),
});
export type ExamDetailView = z.infer<typeof examDetailViewSchema>;

export const examResultItemSchema = z.object({
  questionId: z.string(),
  orderInExam: z.number().int().nullable(),
  section: questionSectionSchema,
  skill: z.string(),
  content: z.string(),
  imageUrl: z.string().nullable(),
  choices: z.array(examChoiceSchema),
  selectedAnswer: z.string().nullable(),
  correctAnswer: z.string(),
  explanation: z.string(),
  isCorrect: z.boolean(),
});
export type ExamResultItem = z.infer<typeof examResultItemSchema>;

export const examSectionBreakdownSchema = z.object({
  section: z.string(),
  total: z.number().int().nonnegative(),
  correct: z.number().int().nonnegative(),
  accuracy: z.number(),
});
export type ExamSectionBreakdown = z.infer<typeof examSectionBreakdownSchema>;

export const examSubmitInputSchema = z
  .object({
    answers: z
      .array(
        z
          .object({
            questionId: z.string().min(1),
            selectedAnswer: z.string().min(1),
          })
          .strict(),
      )
      .max(500),
    timeSpent: z.number().int().nonnegative(),
  })
  .strict();
export type ExamSubmitInput = z.infer<typeof examSubmitInputSchema>;

export const examSubmitResponseSchema = z.object({
  sessionId: z.string(),
  examId: z.string(),
  examTitle: z.string(),
  jlptLevel: jlptLevelSchema,
  score: z.number(),
  correctCount: z.number().int(),
  totalQuestions: z.number().int(),
  answeredCount: z.number().int(),
  timeSpent: z.number().int(),
  results: z.array(examResultItemSchema),
});
export type ExamSubmitResponse = z.infer<typeof examSubmitResponseSchema>;

export const examSessionResultSchema = examSubmitResponseSchema.extend({
  startedAt: isoDateTimeSchema.nullable(),
  completedAt: isoDateTimeSchema.nullable(),
  sections: z.array(examSectionBreakdownSchema),
});
export type ExamSessionResult = z.infer<typeof examSessionResultSchema>;

export const questionViewSchema = z.object({
  id: z.string(),
  jlptLevel: jlptLevelSchema,
  section: questionSectionSchema,
  skill: z.string(),
  questionType: questionTypeSchema,
  difficulty: difficultySchema,
  content: z.string(),
  imageUrl: z.string().nullable(),
  choices: z.array(examChoiceSchema),
  correctAnswerCode: z.string(),
  explanation: z.string(),
  tags: z.array(z.string()),
  difficultyIndex: z.string().nullable(),
  attemptCount: z.number().int(),
  correctCount: z.number().int(),
  source: questionSourceSchema,
  sourceReference: z.string().nullable(),
  examId: z.string().nullable(),
  orderInExam: z.number().int().nullable(),
  createdById: z.string().nullable(),
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
});
export type QuestionView = z.infer<typeof questionViewSchema>;

export const questionsListQuerySchema = z
  .object({
    level: jlptLevelSchema,
    section: questionSectionSchema,
    limit: z.coerce.number().int().min(1).max(100).default(10),
  })
  .strict();
export type QuestionsListQuery = z.infer<typeof questionsListQuerySchema>;

export const questionsRandomQuerySchema = z
  .object({
    level: jlptLevelSchema,
    section: questionSectionSchema,
    count: z.coerce.number().int().min(1).max(100).default(10),
  })
  .strict();
export type QuestionsRandomQuery = z.infer<typeof questionsRandomQuerySchema>;

export const questionsStatsQuerySchema = z
  .object({
    level: jlptLevelSchema.optional(),
  })
  .strict();
export type QuestionsStatsQuery = z.infer<typeof questionsStatsQuerySchema>;

export const questionStatsViewSchema = z.object({
  total: z.number().int().nonnegative(),
  bySection: z.record(z.string(), z.number().int().nonnegative()),
});
export type QuestionStatsView = z.infer<typeof questionStatsViewSchema>;

export const questionAttemptViewSchema = z.object({
  id: z.string(),
  studentId: z.string(),
  questionId: z.string(),
  sessionId: z.string().nullable(),
  studentAnswerCode: z.string(),
  isCorrect: z.boolean(),
  timeSpentSeconds: z.number().int().nullable(),
  confidenceLevel: confidenceLevelSchema.nullable(),
  hintUsed: z.boolean(),
  markedForReview: z.boolean(),
  mistakeType: mistakeTypeSchema.nullable(),
  attemptedAt: isoDateTimeSchema,
});
export type QuestionAttemptView = z.infer<typeof questionAttemptViewSchema>;

export const practiceSessionViewSchema = z.object({
  id: z.string(),
  studentId: z.string(),
  sessionType: sessionTypeSchema,
  examId: z.string().nullable(),
  jlptLevel: jlptLevelSchema.nullable(),
  skill: z.string().nullable(),
  totalQuestions: z.number().int(),
  questionsCompleted: z.number().int(),
  correctAnswers: z.number().int(),
  totalTimeSeconds: z.number().int().nullable(),
  status: sessionStatusSchema,
  startedAt: isoDateTimeSchema,
  completedAt: isoDateTimeSchema.nullable(),
  createdAt: isoDateTimeSchema,
});
export type PracticeSessionView = z.infer<typeof practiceSessionViewSchema>;

export const practiceSessionDetailViewSchema = practiceSessionViewSchema.extend({
  attempts: z.array(questionAttemptViewSchema),
});
export type PracticeSessionDetailView = z.infer<
  typeof practiceSessionDetailViewSchema
>;

export const createPracticeSessionInputSchema = z
  .object({
    sessionType: sessionTypeSchema,
    jlptLevel: jlptLevelSchema.optional(),
    skill: z.string().max(100).optional(),
    examId: z.string().optional(),
    totalQuestions: z.number().int().nonnegative(),
    questionIds: z.array(z.string()).max(500).optional(),
  })
  .strict();
export type CreatePracticeSessionInput = z.infer<
  typeof createPracticeSessionInputSchema
>;

export const submitPracticeAnswerInputSchema = z
  .object({
    questionId: z.string().min(1),
    answerCode: z.string(),
    timeSpentSeconds: z.number().int().nonnegative(),
  })
  .strict();
export type SubmitPracticeAnswerInput = z.infer<
  typeof submitPracticeAnswerInputSchema
>;

export const submitPracticeAnswerResponseSchema = z.object({
  isCorrect: z.boolean(),
  question: questionViewSchema,
});
export type SubmitPracticeAnswerResponse = z.infer<
  typeof submitPracticeAnswerResponseSchema
>;

export const practiceSessionResultSchema = z.object({
  session: practiceSessionViewSchema,
  totalQuestions: z.number().int(),
  questionsCompleted: z.number().int(),
  correctAnswers: z.number().int(),
  accuracy: z.number(),
});
export type PracticeSessionResult = z.infer<
  typeof practiceSessionResultSchema
>;

