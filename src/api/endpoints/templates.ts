import client from '../client';
import {
  TemplateCreateRequest,
  TemplateResponse,
  TemplateUpdateRequest,
  TemplateUseRequest,
} from '../../types/template';
import { FinancialRecordResponse } from '../../types/record';

export const templatesApi = {
  getAll: () => client.get<TemplateResponse[]>('/api/templates').then((r) => r.data),

  getById: (id: number) =>
    client.get<TemplateResponse>(`/api/templates/${id}`).then((r) => r.data),

  create: (body: TemplateCreateRequest) =>
    client.post<TemplateResponse>('/api/templates', body).then((r) => r.data),

  update: (id: number, body: TemplateUpdateRequest) =>
    client.put<TemplateResponse>(`/api/templates/${id}`, body).then((r) => r.data),

  delete: (id: number) => client.delete(`/api/templates/${id}`),

  getByType: (recordType: string) =>
    client.get<TemplateResponse[]>(`/api/templates/type/${recordType}`).then((r) => r.data),

  search: (query: string) =>
    client
      .get<TemplateResponse[]>('/api/templates/search', { params: { query } })
      .then((r) => r.data),

  getUsageCount: (id: number) =>
    client.get<number>(`/api/templates/${id}/usage-count`).then((r) => r.data),

  /** The backend reads these from the URL, not from a body. */
  use: (id: number, params: TemplateUseRequest) =>
    client.post<FinancialRecordResponse>(`/api/templates/${id}/use`, null, { params }).then((r) => r.data),
};
