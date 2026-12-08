import type {
  CreatePresignedUrlsInput,
  DeleteObjectInput,
  DeleteObjectsByPrefixInput,
  PresignedUrlView,
} from '@tacolearn/contracts';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiClient, queryKeys } from '@/libs';

export const uploadsApi = {
  presignedUrls: async (data: CreatePresignedUrlsInput) => {
    const response = await apiClient.post<PresignedUrlView[]>(
      '/uploads/presigned-urls',
      data,
    );
    return response.data;
  },
  deleteObject: async (query: DeleteObjectInput) => {
    return apiClient.delete('/uploads/object', {
      params: query,
    });
  },
  deleteObjectsByPrefix: async (
    query: DeleteObjectsByPrefixInput,
  ) => {
    return apiClient.delete('/uploads/prefix', {
      params: query,
    });
  },
};

export const usePresignedUrls = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: uploadsApi.presignedUrls,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.uploads.presignedUrls(),
      });
    },
  });
};

export const useDeleteObject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: uploadsApi.deleteObject,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.uploads.deleteObject(),
      });
    },
  });
};

export const useDeleteObjectsByPrefix = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: uploadsApi.deleteObjectsByPrefix,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.uploads.deleteObjectsByPrefix(),
      });
    },
  });
};
