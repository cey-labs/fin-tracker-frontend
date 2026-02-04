import client from '../client';
import { AccountCreateRequest, AccountResponse, AccountUpdateRequest } from '../../types/account';

export const accountsApi = {
  getAll: () => client.get<AccountResponse[]>('/api/accounts').then((r) => r.data),

  getById: (id: number) => client.get<AccountResponse>(`/api/accounts/${id}`).then((r) => r.data),

  create: (body: AccountCreateRequest) =>
    client.post<AccountResponse>('/api/accounts', body).then((r) => r.data),

  update: (id: number, body: AccountUpdateRequest) =>
    client.put<AccountResponse>(`/api/accounts/${id}`, body).then((r) => r.data),

  delete: (id: number) => client.delete(`/api/accounts/${id}`),
};
