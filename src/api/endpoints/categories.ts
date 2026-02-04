import client from '../client';
import { CategoryCreateRequest, CategoryResponse, CategoryUpdateRequest } from '../../types/category';

export const categoriesApi = {
  getAll: () => client.get<CategoryResponse[]>('/api/categories').then((r) => r.data),

  getById: (id: number) => client.get<CategoryResponse>(`/api/categories/${id}`).then((r) => r.data),

  create: (body: CategoryCreateRequest) =>
    client.post<CategoryResponse>('/api/categories', body).then((r) => r.data),

  update: (id: number, body: CategoryUpdateRequest) =>
    client.put<CategoryResponse>(`/api/categories/${id}`, body).then((r) => r.data),

  delete: (id: number) => client.delete(`/api/categories/${id}`),

  getByType: (type: 'expense' | 'income') =>
    client.get<CategoryResponse[]>(`/api/categories/${type}`).then((r) => r.data),

  getCustom: () => client.get<CategoryResponse[]>('/api/categories/custom').then((r) => r.data),

  getSystemDefaults: () =>
    client.get<CategoryResponse[]>('/api/categories/system-defaults').then((r) => r.data),

  search: (query: string) =>
    client.get<CategoryResponse[]>('/api/categories/search', { params: { query } }).then((r) => r.data),
};
