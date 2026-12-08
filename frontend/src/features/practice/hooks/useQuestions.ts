import type {
  CreatePracticeSessionInput,
  PracticeSessionDetailView,
  PracticeSessionResult,
  PracticeSessionView,
  QuestionView,
  SubmitPracticeAnswerResponse,
} from '@tacolearn/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiClient } from '@/libs/apiClient';
import { queryKeys } from '@/libs/queryKeys';

export type Question = QuestionView;
export type PracticeSession = PracticeSessionView;
export type QuestionAttempt = NonNullable<
  PracticeSessionDetailView['attempts']
>[number];

export type { PracticeSessionResult };

export function useQuestions(level: string, section: string, count?: number) {
  return useQuery<Question[]>({
    queryKey: [...queryKeys.questions.all, level, section, count],
    queryFn: async () => {
      const response = await apiClient.get<Question[]>('/questions', {
        params: { level, section, limit: count || 10 },
      });
      return response.data;
    },
    enabled: !!level && !!section,
  });
}

export function useRandomQuestions(
  level: string,
  section: string,
  count?: number,
) {
  return useQuery<Question[]>({
    queryKey: [...queryKeys.questions.all, level, section, count, 'random'],
    queryFn: async () => {
      const response = await apiClient.get<Question[]>('/questions/random', {
        params: { level, section, count: count || 10 },
      });
      return response.data;
    },
    enabled: false,
  });
}

export function useQuestionById(id: string) {
  return useQuery<Question>({
    queryKey: [...queryKeys.questions.all, id],
    queryFn: async () => {
      const response = await apiClient.get<Question>(`/questions/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
}

export function usePracticeSessionById(id: string) {
  return useQuery<PracticeSessionDetailView>({
    queryKey: [...queryKeys.practice.all, id],
    queryFn: async () => {
      const response = await apiClient.get<PracticeSessionDetailView>(
        `/practice/sessions/${id}`,
      );
      return response.data;
    },
    enabled: !!id,
  });
}

export function useCreatePracticeSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreatePracticeSessionInput) => {
      const response = await apiClient.post<PracticeSessionView>(
        '/practice/sessions',
        data,
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.practice.all });
    },
  });
}

export function useSubmitAnswer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      sessionId: string;
      questionId: string;
      answerCode: string;
      timeSpentSeconds: number;
    }) => {
      const response = await apiClient.post<SubmitPracticeAnswerResponse>(
        `/practice/sessions/${data.sessionId}/answers`,
        {
          questionId: data.questionId,
          answerCode: data.answerCode,
          timeSpentSeconds: data.timeSpentSeconds,
        },
      );
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [...queryKeys.practice.all, variables.sessionId],
      });
    },
  });
}

export function useCompletePracticeSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (sessionId: string) => {
      const response = await apiClient.post<PracticeSessionView>(
        `/practice/sessions/${sessionId}/complete`,
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.practice.all });
    },
  });
}

export function usePracticeResults(sessionId: string) {
  return useQuery<PracticeSessionResult>({
    queryKey: [...queryKeys.practice.all, sessionId, 'results'],
    queryFn: async () => {
      const response = await apiClient.get<PracticeSessionResult>(
        `/practice/sessions/${sessionId}/results`,
      );
      return response.data;
    },
    enabled: !!sessionId,
  });
}
