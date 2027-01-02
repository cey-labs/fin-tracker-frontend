import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { accountsApi } from '../api/endpoints/accounts';
import { invalidateRecordsAndBalances } from './useRecords';
import { AccountCreateRequest, AccountUpdateRequest } from '../types/account';

const KEY = ['accounts'] as const;

export function useAccounts() {
  return useQuery({ queryKey: KEY, queryFn: accountsApi.getAll });
}

export function useAccount(id: number) {
  return useQuery({ queryKey: [...KEY, id], queryFn: () => accountsApi.getById(id), enabled: id > 0 });
}

export function useCreateAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: AccountCreateRequest) => accountsApi.create(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: AccountUpdateRequest }) => accountsApi.update(id, body),
    onSuccess: () => invalidateRecordsAndBalances(qc),
  });
}

export function useDeleteAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => accountsApi.delete(id),
    onSuccess: () => invalidateRecordsAndBalances(qc),
  });
}
