/**
 * Query Key Factory for TanStack Query
 * Centralized query key management for better organization and type safety
 */

export const queryKeys = {
  // Auth queries
  auth: {
    all: ['auth'] as const,
    profile: () => [...queryKeys.auth.all, 'profile'] as const,
  },

  // Upload queries
  uploads: {
    all: ['uploads'] as const,
    presignedUrls: () => [...queryKeys.uploads.all, 'presignedUrls'] as const,
    deleteObject: () => [...queryKeys.uploads.all, 'deleteObject'] as const,
    deleteObjectsByPrefix: () =>
      [...queryKeys.uploads.all, 'deleteObjectsByPrefix'] as const,
  },

  // Exam queries
  exams: {
    all: ['exams'] as const,
    list: (level?: string) =>
      [...queryKeys.exams.all, 'list', level ?? 'all'] as const,
    detail: (id: string) => [...queryKeys.exams.all, 'detail', id] as const,
    result: (sessionId: string) =>
      [...queryKeys.exams.all, 'result', sessionId] as const,
  },

  // Practice/Questions queries
  questions: {
    all: ['questions'] as const,
  },

  // Library queries
  content: {
    all: ['content'] as const,
    books: (filters: { kind?: string; level?: string } = {}) =>
      [
        ...queryKeys.content.all,
        'books',
        filters.kind ?? 'all',
        filters.level ?? 'all',
      ] as const,
    book: (id: string) => [...queryKeys.content.all, 'book', id] as const,
    lesson: (id: string) =>
      [...queryKeys.content.all, 'lesson', id] as const,
    vocabulary: (filters: {
      bookId: string;
      lessonId?: string;
      search?: string;
      page: number;
    }) =>
      [...queryKeys.content.all, 'vocabulary', filters] as const,
    grammar: (filters: {
      bookId: string;
      lessonId?: string;
      search?: string;
      page: number;
    }) => [...queryKeys.content.all, 'grammar', filters] as const,
    flashcards: (filters: {
      bookId: string;
      lessonId?: string;
      kind: string;
      limit: number;
      offset: number;
    }) => [...queryKeys.content.all, 'flashcards', filters] as const,
  },

  // Practice queries
  practice: {
    all: ['practice'] as const,
    session: (id: string) => [...queryKeys.practice.all, id] as const,
    results: (id: string) =>
      [...queryKeys.practice.all, id, 'results'] as const,
  },
} as const;
