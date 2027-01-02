import { keepPreviousData, QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { recordsApi } from '../api/endpoints/records';
import { FinancialRecordCreateRequest, FinancialRecordUpdateRequest, RecordFilters } from '../types/record';

const KEY = ['records'] as const;

/** Every record change also changes account balances. */
export const invalidateRecordsAndBalances = (qc: QueryClient) =>
  Promise.all([qc.invalidateQueries({ queryKey: KEY }), qc.invalidateQueries({ queryKey: ['accounts'] })]);

/** One page of records, newest first. Keeps showing the previous page while the next one loads. */
export function useRecordPage(filters: RecordFilters, page = 0, size = 20) {
  return useQuery({
    queryKey: [...KEY, 'page', filters, page, size],
    queryFn: () => recordsApi.getPage(filters, page, size),
    placeholderData: keepPreviousData,
  });
}

export function useRecordSummary(startDate: string, endDate: string) {
  return useQuery({
    queryKey: [...KEY, 'summary', startDate, endDate],
    queryFn: () => recordsApi.getSummary(startDate, endDate),
  });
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
