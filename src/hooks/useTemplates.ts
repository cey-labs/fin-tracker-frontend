import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { invalidateRecordsAndBalances } from './useRecords';
import { templatesApi } from '../api/endpoints/templates';
import { TemplateCreateRequest, TemplateUpdateRequest, TemplateUseRequest } from '../types/template';

const KEY = ['templates'] as const;

export function useTemplates() {
  return useQuery({ queryKey: KEY, queryFn: templatesApi.getAll });
}

export function useTemplate(id: number) {
  return useQuery({ queryKey: [...KEY, id], queryFn: () => templatesApi.getById(id), enabled: id > 0 });
}

export function useTemplatesByType(recordType: string) {
  return useQuery({
    queryKey: [...KEY, 'type', recordType],
    queryFn: () => templatesApi.getByType(recordType),
  });
}

export function useTemplateSearch(query: string) {
  return useQuery({
    queryKey: [...KEY, 'search', query],
    queryFn: () => templatesApi.search(query),
    enabled: query.length > 0,
  });
}

export function useTemplateUsageCount(id: number) {
  return useQuery({
    queryKey: [...KEY, id, 'usage-count'],
    queryFn: () => templatesApi.getUsageCount(id),
    enabled: id > 0,
  });
}

export function useCreateTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: TemplateCreateRequest) => templatesApi.create(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: TemplateUpdateRequest }) => templatesApi.update(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeleteTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => templatesApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUseTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: TemplateUseRequest }) => templatesApi.use(id, body),
    onSuccess: () => {
      invalidateRecordsAndBalances(qc);
      qc.invalidateQueries({ queryKey: KEY });
    },
  });
}
