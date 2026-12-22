'use client';

import type {
  ContentBookKind,
  FlashcardContentType,
} from '@tacolearn/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiClient, handleApiError, queryKeys } from '@/libs';
import type {
  ContentBookDetail,
  ContentBookSummary,
  FlashcardDeckView,
  FlashcardReviewInput,
  FlashcardReviewResponse,
  GrammarListView,
  LessonDetailView,
  LessonSubmitInput,
  LessonSubmitResponse,
  VocabularyListView,
} from '@/types';

export function useContentBooks(filters: {
  kind?: ContentBookKind;
  level?: string;
} = {}) {
  return useQuery<ContentBookSummary[]>({
    queryKey: queryKeys.content.books(filters),
    queryFn: async () => {
      const response = await apiClient.get<ContentBookSummary[]>(
        '/content/books',
        {
          params: {
            ...(filters.kind ? { kind: filters.kind } : {}),
            ...(filters.level ? { level: filters.level } : {}),
          },
        },
      );
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}

export function useContentBook(bookId: string) {
  return useQuery<ContentBookDetail>({
    queryKey: queryKeys.content.book(bookId),
    queryFn: async () => {
      const response = await apiClient.get<ContentBookDetail>(
        `/content/books/${bookId}`,
      );
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
    enabled: Boolean(bookId),
  });
}

export function useContentLesson(lessonId: string) {
  return useQuery<LessonDetailView>({
    queryKey: queryKeys.content.lesson(lessonId),
    queryFn: async () => {
      const response = await apiClient.get<LessonDetailView>(
        `/content/lessons/${lessonId}`,
      );
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
    enabled: Boolean(lessonId),
  });
}

export function useContentVocabulary(filters: {
  bookId: string;
  lessonId?: string;
  search?: string;
  page: number;
}) {
  return useQuery<VocabularyListView>({
    queryKey: queryKeys.content.vocabulary(filters),
    queryFn: async () => {
      const response = await apiClient.get<VocabularyListView>(
        '/content/vocabulary',
        { params: filters },
      );
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
    enabled: Boolean(filters.bookId),
  });
}

export function useContentGrammar(filters: {
  bookId: string;
  lessonId?: string;
  search?: string;
  page: number;
}) {
  return useQuery<GrammarListView>({
    queryKey: queryKeys.content.grammar(filters),
    queryFn: async () => {
      const response = await apiClient.get<GrammarListView>(
        '/content/grammar',
        { params: filters },
      );
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
    enabled: Boolean(filters.bookId),
  });
}

export function useContentFlashcards(filters: {
  bookId: string;
  lessonId?: string;
  kind: FlashcardContentType;
  limit: number;
  offset: number;
}) {
  return useQuery<FlashcardDeckView>({
    queryKey: queryKeys.content.flashcards(filters),
    queryFn: async () => {
      const response = await apiClient.get<FlashcardDeckView>(
        '/content/flashcards',
        { params: filters },
      );
      return response.data;
    },
    staleTime: 60 * 1000,
    retry: false,
    enabled: Boolean(filters.bookId),
  });
}

export function useSubmitLesson() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      lessonId,
      data,
    }: {
      lessonId: string;
      data: LessonSubmitInput;
    }) => {
      const response = await apiClient.post<LessonSubmitResponse>(
        `/content/lessons/${lessonId}/submit`,
        data,
      );
      return response.data;
    },
    onError: handleApiError,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.content.all });
    },
  });
}

export function useReviewFlashcard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: FlashcardReviewInput) => {
      const response = await apiClient.post<FlashcardReviewResponse>(
        '/content/flashcards/review',
        data,
      );
      return response.data;
    },
    onError: handleApiError,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...queryKeys.content.all, 'flashcards'],
      });
    },
  });
}
