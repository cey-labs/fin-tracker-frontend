import { QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { recordsApi } from '../api/endpoints/records';
import { FinancialRecordCreateRequest, FinancialRecordUpdateRequest, RecordFilters } from '../types/record';

const KEY = ['records'] as const;

/** Every record change also changes account balances. */
export const invalidateRecordsAndBalances = (qc: QueryClient) =>
  Promise.all([qc.invalidateQueries({ queryKey: KEY }), qc.invalidateQueries({ queryKey: ['accounts'] })]);

export function useRecords(filters?: RecordFilters) {
  return useQuery({ queryKey: [...KEY, filters], queryFn: () => recordsApi.getAll(filters) });
}

export function useRecord(id: number) {
  return useQuery({ queryKey: [...KEY, id], queryFn: () => recordsApi.getById(id), enabled: id > 0 });
}

export function useRecordsByAccount(accountId: number) {
  return useQuery({
    queryKey: [...KEY, 'account', accountId],
    queryFn: () => recordsApi.getByAccount(accountId),
    enabled: accountId > 0,
  });
}

export function useRecordsByDateRange(startDate: string, endDate: string) {
  return useQuery({
    queryKey: [...KEY, 'range', startDate, endDate],
    queryFn: () => recordsApi.getByDateRange(startDate, endDate),
    enabled: !!(startDate && endDate),
  });
}

export function useCreateRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: FinancialRecordCreateRequest) => recordsApi.create(body),
    onSuccess: () => invalidateRecordsAndBalances(qc),
  });
}

export function useUpdateRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: FinancialRecordUpdateRequest }) => recordsApi.update(id, body),
    onSuccess: () => invalidateRecordsAndBalances(qc),
  });
}

export function useDeleteRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => recordsApi.delete(id),
    onSuccess: () => invalidateRecordsAndBalances(qc),
  });
}
