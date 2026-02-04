import client from '../client';
import { LabelCreateRequest, LabelResponse, LabelUpdateRequest } from '../../types/label';

export const labelsApi = {
  getAll: () => client.get<LabelResponse[]>('/api/labels').then((r) => r.data),

  getById: (id: number) => client.get<LabelResponse>(`/api/labels/${id}`).then((r) => r.data),

  create: (body: LabelCreateRequest) =>
    client.post<LabelResponse>('/api/labels', body).then((r) => r.data),

  update: (id: number, body: LabelUpdateRequest) =>
    client.put<LabelResponse>(`/api/labels/${id}`, body).then((r) => r.data),

  delete: (id: number) => client.delete(`/api/labels/${id}`),

  getUsed: () => client.get<LabelResponse[]>('/api/labels/used').then((r) => r.data),

  getUnused: () => client.get<LabelResponse[]>('/api/labels/unused').then((r) => r.data),

  search: (query: string) =>
    client.get<LabelResponse[]>('/api/labels/search', { params: { query } }).then((r) => r.data),

  getByColor: (color: string) =>
    client.get<LabelResponse[]>('/api/labels/color', { params: { color } }).then((r) => r.data),
};
