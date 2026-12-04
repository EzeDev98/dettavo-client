// Queries the local service's status and tool readiness.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { httpClient } from '@core/http/httpClient.js';
import { endpoints } from '@core/http/endpoints.js';
import { queryKeys } from '@core/data/queryKeys.js';

const STATUS_POLL_INTERVAL = 3_000;

export const fetchSystemStatus = ({ refresh = false } = {}) =>
  httpClient.get(endpoints.systemStatus, { params: refresh ? { refresh: true } : undefined });

export function useSystemStatus() {
  return useQuery({
    queryKey: queryKeys.system.status(),
    queryFn: () => fetchSystemStatus(),
    refetchInterval: STATUS_POLL_INTERVAL,
    refetchIntervalInBackground: false,
    retry: false,
  });
}

export function useRefreshSystemStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => fetchSystemStatus({ refresh: true }),
    onSuccess: (status) => queryClient.setQueryData(queryKeys.system.status(), status),
  });
}

export function modelName(modelPath) {
  if (!modelPath) return null;
  const file = modelPath.split('/').pop();
  return file.replace(/^ggml-/, '').replace(/\.bin$/, '');
}
