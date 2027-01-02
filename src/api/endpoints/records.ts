import client from '../client';
import {
  FinancialRecordCreateRequest,
  FinancialRecordResponse,
  FinancialRecordUpdateRequest,
  RecordFilters,
  RecordSummaryResponse,
} from '../../types/record';
import { PageResponse } from '../../types/page';

export const recordsApi = {
  getPage: (filters: RecordFilters, page: number, size: number) =>
    client
      .get<PageResponse<FinancialRecordResponse>>('/api/records/page', { params: { ...filters, page, size } })
      .then((r) => r.data),

  getSummary: (startDate: string, endDate: string) =>
    client
      .get<RecordSummaryResponse>('/api/records/summary', { params: { startDate, endDate } })
      .then((r) => r.data),

  getById: (id: number) =>
    client.get<FinancialRecordResponse>(`/api/records/${id}`).then((r) => r.data),

  create: (body: FinancialRecordCreateRequest) =>
    client.post<FinancialRecordResponse>('/api/records', body).then((r) => r.data),

  update: (id: number, body: FinancialRecordUpdateRequest) =>
    client.put<FinancialRecordResponse>(`/api/records/${id}`, body).then((r) => r.data),

  delete: (id: number) => client.delete(`/api/records/${id}`),

  getByAccount: (accountId: number) =>
    client.get<FinancialRecordResponse[]>(`/api/records/account/${accountId}`).then((r) => r.data),

  getByDateRange: (startDate: string, endDate: string) =>
    client
      .get<FinancialRecordResponse[]>('/api/records/range', { params: { startDate, endDate } })
      .then((r) => r.data),
};
