import { z } from 'zod';

export const UserRole = {
  STUDENT: 'STUDENT',
  TEACHER: 'TEACHER',
  ADMIN: 'ADMIN',
} as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];
export const userRoleSchema = z.enum(['STUDENT', 'TEACHER', 'ADMIN']);

export const JlptLevel = {
  N1: 'N1',
  N2: 'N2',
  N3: 'N3',
  N4: 'N4',
  N5: 'N5',
} as const;
export type JlptLevel = (typeof JlptLevel)[keyof typeof JlptLevel];
export const jlptLevelSchema = z.enum(['N1', 'N2', 'N3', 'N4', 'N5']);

export const QuestionSection = {
  VOCABULARY: 'VOCABULARY',
  GRAMMAR: 'GRAMMAR',
  KANJI: 'KANJI',
  READING: 'READING',
  LISTENING: 'LISTENING',
} as const;
export type QuestionSection =
  (typeof QuestionSection)[keyof typeof QuestionSection];
export const questionSectionSchema = z.enum([
  'VOCABULARY',
  'GRAMMAR',
  'KANJI',
  'READING',
  'LISTENING',
]);

export const QuestionType = {
  MULTIPLE_CHOICE: 'MULTIPLE_CHOICE',
  FILL_IN: 'FILL_IN',
  MATCHING: 'MATCHING',
} as const;
export type QuestionType = (typeof QuestionType)[keyof typeof QuestionType];
export const questionTypeSchema = z.enum([
  'MULTIPLE_CHOICE',
  'FILL_IN',
  'MATCHING',
]);

export const Difficulty = {
  EASY: 'EASY',
  MEDIUM: 'MEDIUM',
  HARD: 'HARD',
} as const;
export type Difficulty = (typeof Difficulty)[keyof typeof Difficulty];
export const difficultySchema = z.enum(['EASY', 'MEDIUM', 'HARD']);

export const lessonDifficultySchema = z.enum([
  'BEGINNER',
  'INTERMEDIATE',
  'ADVANCED',
]);

export const QuestionSource = {
  OFFICIAL_PAST_PAPER: 'OFFICIAL_PAST_PAPER',
  TEXTBOOK: 'TEXTBOOK',
  AI_GENERATED: 'AI_GENERATED',
  MANUAL: 'MANUAL',
} as const;
export type QuestionSource =
  (typeof QuestionSource)[keyof typeof QuestionSource];
export const questionSourceSchema = z.enum([
  'OFFICIAL_PAST_PAPER',
  'TEXTBOOK',
  'AI_GENERATED',
  'MANUAL',
]);

export const ExamType = {
  OFFICIAL: 'OFFICIAL',
  MOCK: 'MOCK',
} as const;
export type ExamType = (typeof ExamType)[keyof typeof ExamType];
export const examTypeSchema = z.enum(['OFFICIAL', 'MOCK']);

export const ContentBookKind = {
  VOCABULARY: 'VOCABULARY',
  KANJI: 'KANJI',
  GRAMMAR: 'GRAMMAR',
  READING: 'READING',
  PRACTICE: 'PRACTICE',
} as const;
export type ContentBookKind =
  (typeof ContentBookKind)[keyof typeof ContentBookKind];
export const contentBookKindSchema = z.enum([
  'VOCABULARY',
  'KANJI',
  'GRAMMAR',
  'READING',
  'PRACTICE',
]);

export const FlashcardContentType = {
  VOCABULARY: 'VOCABULARY',
  KANJI: 'KANJI',
  GRAMMAR: 'GRAMMAR',
} as const;
export type FlashcardContentType =
  (typeof FlashcardContentType)[keyof typeof FlashcardContentType];
export const flashcardContentTypeSchema = z.enum([
  'VOCABULARY',
  'KANJI',
  'GRAMMAR',
]);

export const ConfidenceLevel = {
  VERY_LOW: 'VERY_LOW',
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  VERY_HIGH: 'VERY_HIGH',
} as const;
export type ConfidenceLevel =
  (typeof ConfidenceLevel)[keyof typeof ConfidenceLevel];
export const confidenceLevelSchema = z.enum([
  'VERY_LOW',
  'LOW',
  'MEDIUM',
  'HIGH',
  'VERY_HIGH',
]);

export const MistakeType = {
  CARELESS: 'CARELESS',
  MISUNDERSTANDING: 'MISUNDERSTANDING',
  SKILL_GAP: 'SKILL_GAP',
  TIME_PRESSURE: 'TIME_PRESSURE',
} as const;
export type MistakeType = (typeof MistakeType)[keyof typeof MistakeType];
export const mistakeTypeSchema = z.enum([
  'CARELESS',
  'MISUNDERSTANDING',
  'SKILL_GAP',
  'TIME_PRESSURE',
]);

export const SessionType = {
  TARGETED: 'TARGETED',
  MIXED: 'MIXED',
  WEAK_AREAS: 'WEAK_AREAS',
  PREVIOUS_MISTAKES: 'PREVIOUS_MISTAKES',
  MOCK_TEST: 'MOCK_TEST',
} as const;
export type SessionType = (typeof SessionType)[keyof typeof SessionType];
export const sessionTypeSchema = z.enum([
  'TARGETED',
  'MIXED',
  'WEAK_AREAS',
  'PREVIOUS_MISTAKES',
  'MOCK_TEST',
]);

export const SessionStatus = {
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  ABANDONED: 'ABANDONED',
} as const;
export type SessionStatus = (typeof SessionStatus)[keyof typeof SessionStatus];
export const sessionStatusSchema = z.enum([
  'IN_PROGRESS',
  'COMPLETED',
  'ABANDONED',
]);

export const UploadPurpose = {
  BUILDING_IMAGE: 'BUILDING_IMAGE',
  ROOM_IMAGE: 'ROOM_IMAGE',
  USER_AVATAR: 'USER_AVATAR',
  USER_ID_CARD_FRONT_PHOTO: 'USER_ID_CARD_FRONT_PHOTO',
  USER_ID_CARD_BACK_PHOTO: 'USER_ID_CARD_BACK_PHOTO',
  USER_PORTRAIT_PHOTO: 'USER_PORTRAIT_PHOTO',
  PAYMENT_RECEIPT_IMAGE: 'PAYMENT_RECEIPT_IMAGE',
} as const;
export type UploadPurpose =
  (typeof UploadPurpose)[keyof typeof UploadPurpose];
export const uploadPurposeSchema = z.enum([
  'BUILDING_IMAGE',
  'ROOM_IMAGE',
  'USER_AVATAR',
  'USER_ID_CARD_FRONT_PHOTO',
  'USER_ID_CARD_BACK_PHOTO',
  'USER_PORTRAIT_PHOTO',
  'PAYMENT_RECEIPT_IMAGE',
]);
