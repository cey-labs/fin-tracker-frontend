import { QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { categoriesApi } from '../api/endpoints/categories';
import { CategoryCreateRequest, CategoryUpdateRequest } from '../types/category';

const KEY = ['categories'] as const;

/** Records and their totals include category names and colors. */
const invalidateCategoriesAndRecords = (qc: QueryClient) =>
  Promise.all([qc.invalidateQueries({ queryKey: KEY }), qc.invalidateQueries({ queryKey: ['records'] })]);

export function useCategories() {
  return useQuery({ queryKey: KEY, queryFn: categoriesApi.getAll });
}

export function useCategoriesByType(type: 'expense' | 'income') {
  return useQuery({ queryKey: [...KEY, type], queryFn: () => categoriesApi.getByType(type) });
}

export function useCustomCategories() {
  return useQuery({ queryKey: [...KEY, 'custom'], queryFn: categoriesApi.getCustom });
}

export function useSystemCategories() {
  return useQuery({ queryKey: [...KEY, 'system-defaults'], queryFn: categoriesApi.getSystemDefaults });
}

export function useCategorySearch(query: string) {
  return useQuery({
    queryKey: [...KEY, 'search', query],
    queryFn: () => categoriesApi.search(query),
    enabled: query.length > 0,
  });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CategoryCreateRequest) => categoriesApi.create(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: CategoryUpdateRequest }) => categoriesApi.update(id, body),
    onSuccess: () => invalidateCategoriesAndRecords(qc),
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => categoriesApi.delete(id),
    onSuccess: () => invalidateCategoriesAndRecords(qc),
  });
}
