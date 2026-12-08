export type {
  UserView as User,
  UserProfileView as UserProfile,
} from '@tacolearn/contracts';

// Exam-related types live in the shared contracts package so backend, frontend,
// and tests validate the same shapes.
export type { ExamSummaryView as Exam } from '@tacolearn/contracts';
export { ExamType, JlptLevel } from '@tacolearn/contracts';
