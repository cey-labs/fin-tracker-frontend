import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { labelsApi } from '../api/endpoints/labels';
import { LabelCreateRequest, LabelUpdateRequest } from '../types/label';

const KEY = ['labels'] as const;

export function useLabels() {
  return useQuery({ queryKey: KEY, queryFn: labelsApi.getAll });
}

export function useUsedLabels() {
  return useQuery({ queryKey: [...KEY, 'used'], queryFn: labelsApi.getUsed });
}

export function useUnusedLabels() {
  return useQuery({ queryKey: [...KEY, 'unused'], queryFn: labelsApi.getUnused });
}

export function useLabelSearch(query: string) {
  return useQuery({
    queryKey: [...KEY, 'search', query],
    queryFn: () => labelsApi.search(query),
    enabled: query.length > 0,
  });
}

export function useCreateLabel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: LabelCreateRequest) => labelsApi.create(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateLabel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: LabelUpdateRequest }) => labelsApi.update(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeleteLabel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => labelsApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
