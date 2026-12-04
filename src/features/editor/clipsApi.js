// Mutations that retry or delete a clip.
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { httpClient } from '@core/http/httpClient.js';
import { endpoints } from '@core/http/endpoints.js';
import { queryKeys } from '@core/data/queryKeys.js';
import { forgetUpload } from '@core/upload/uploadManager.js';

export function useRetryClip(projectId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ clip, status }) => httpClient.post(status.retryWith === 'prepare'
      ? endpoints.clipPrepare(projectId, clip.id)
      : endpoints.clipTranscribe(projectId, clip.id)),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.projects.detail(projectId) }),
  });
}

export function useDeleteClip(projectId) {
  const queryClient = useQueryClient();
  const detailKey = queryKeys.projects.detail(projectId);
  return useMutation({
    mutationFn: (clipId) => {
      forgetUpload(projectId, clipId);
      return httpClient.delete(endpoints.clip(projectId, clipId));
    },
    onSuccess: (_result, clipId) => {
      queryClient.setQueryData(detailKey, (project) =>
        project && { ...project, clips: project.clips.filter((clip) => clip.id !== clipId) });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.projects.all }),
  });
}
