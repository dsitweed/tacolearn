import { z } from 'zod';

import { isoDateTimeSchema } from './common.js';
import {
  contentBookKindSchema,
  flashcardContentTypeSchema,
  jlptLevelSchema,
  lessonDifficultySchema,
  questionSectionSchema,
} from './enums.js';
import {
  examQuestionViewSchema,
  examResultItemSchema,
  examSectionBreakdownSchema,
} from './practice.js';

export const contentBookSummarySchema = z.object({
  id: z.string(),
  title: z.string(),
  kind: contentBookKindSchema,
  jlptLevel: jlptLevelSchema,
  description: z.string().nullable(),
  lessonCount: z.number().int().nonnegative(),
  vocabularyCount: z.number().int().nonnegative(),
  grammarPointCount: z.number().int().nonnegative(),
  questionCount: z.number().int().nonnegative(),
});
export type ContentBookSummary = z.infer<typeof contentBookSummarySchema>;

export const lessonSummaryViewSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  jlptLevel: jlptLevelSchema,
  section: questionSectionSchema.nullable(),
  difficulty: lessonDifficultySchema,
  questionCount: z.number().int().nonnegative(),
  vocabularyCount: z.number().int().nonnegative(),
  grammarPointCount: z.number().int().nonnegative(),
  hasTranscript: z.boolean(),
});
export type LessonSummaryView = z.infer<typeof lessonSummaryViewSchema>;

export const contentBookDetailSchema = contentBookSummarySchema.extend({
  lessons: z.array(lessonSummaryViewSchema),
});
export type ContentBookDetail = z.infer<typeof contentBookDetailSchema>;

export const vocabularyViewSchema = z.object({
  id: z.string(),
  word: z.string(),
  hiragana: z.string().nullable(),
  vietnameseMeaning: z.string(),
  englishMeaning: z.string().nullable(),
  jlptLevel: jlptLevelSchema.nullable(),
  partOfSpeech: z.string().nullable(),
  exampleSentences: z.array(z.string()),
});
export type VocabularyView = z.infer<typeof vocabularyViewSchema>;

export const grammarPointViewSchema = z.object({
  id: z.string(),
  pattern: z.string(),
  vietnameseMeaning: z.string(),
  englishMeaning: z.string().nullable(),
  japaneseExplanation: z.string().nullable(),
  jlptLevel: jlptLevelSchema.nullable(),
  exampleSentences: z.array(z.string()),
});
export type GrammarPointView = z.infer<typeof grammarPointViewSchema>;

export const lessonDetailViewSchema = lessonSummaryViewSchema.extend({
  bookId: z.string().nullable(),
  bookTitle: z.string().nullable(),
  questions: z.array(examQuestionViewSchema),
  vocabulary: z.array(vocabularyViewSchema),
  grammarPoints: z.array(grammarPointViewSchema),
});
export type LessonDetailView = z.infer<typeof lessonDetailViewSchema>;

export const contentBooksQuerySchema = z
  .object({
    kind: contentBookKindSchema.optional(),
    level: jlptLevelSchema.optional(),
  })
  .strict();
export type ContentBooksQuery = z.infer<typeof contentBooksQuerySchema>;

export const contentListQuerySchema = z
  .object({
    bookId: z.string().min(1),
    lessonId: z.string().min(1).optional(),
    search: z.string().max(100).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(200).default(50),
  })
  .strict();
export type ContentListQuery = z.infer<typeof contentListQuerySchema>;

export const vocabularyListViewSchema = z.object({
  items: z.array(vocabularyViewSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
});
export type VocabularyListView = z.infer<typeof vocabularyListViewSchema>;

export const grammarListViewSchema = z.object({
  items: z.array(grammarPointViewSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
});
export type GrammarListView = z.infer<typeof grammarListViewSchema>;

export const lessonSubmitInputSchema = z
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
export type LessonSubmitInput = z.infer<typeof lessonSubmitInputSchema>;

export const lessonSubmitResponseSchema = z.object({
  sessionId: z.string(),
  lessonId: z.string(),
  lessonTitle: z.string(),
  bookId: z.string().nullable(),
  bookTitle: z.string().nullable(),
  jlptLevel: jlptLevelSchema,
  score: z.number(),
  correctCount: z.number().int(),
  totalQuestions: z.number().int(),
  answeredCount: z.number().int(),
  timeSpent: z.number().int(),
  startedAt: isoDateTimeSchema,
  completedAt: isoDateTimeSchema.nullable(),
  sections: z.array(examSectionBreakdownSchema),
  results: z.array(examResultItemSchema),
});
export type LessonSubmitResponse = z.infer<typeof lessonSubmitResponseSchema>;

export const flashcardsQuerySchema = z
  .object({
    bookId: z.string().min(1).optional(),
    lessonId: z.string().min(1).optional(),
    kind: flashcardContentTypeSchema,
    limit: z.coerce.number().int().min(1).max(100).default(20),
    offset: z.coerce.number().int().min(0).default(0),
  })
  .strict();
export type FlashcardsQuery = z.infer<typeof flashcardsQuerySchema>;

export const flashcardViewSchema = z.object({
  contentType: flashcardContentTypeSchema,
  contentId: z.string(),
  front: z.string(),
  reading: z.string().nullable(),
  back: z.string(),
  examples: z.array(z.string()),
  known: z.boolean(),
});
export type FlashcardView = z.infer<typeof flashcardViewSchema>;

export const flashcardDeckViewSchema = z.object({
  cards: z.array(flashcardViewSchema),
  total: z.number().int().nonnegative(),
  offset: z.number().int().nonnegative(),
  limit: z.number().int().positive(),
});
export type FlashcardDeckView = z.infer<typeof flashcardDeckViewSchema>;

export const flashcardReviewInputSchema = z
  .object({
    contentType: flashcardContentTypeSchema,
    contentId: z.string().min(1),
    known: z.boolean(),
  })
  .strict();
export type FlashcardReviewInput = z.infer<typeof flashcardReviewInputSchema>;

export const flashcardReviewResponseSchema = z.object({
  contentType: flashcardContentTypeSchema,
  contentId: z.string(),
  known: z.boolean(),
});
export type FlashcardReviewResponse = z.infer<
  typeof flashcardReviewResponseSchema
>;
