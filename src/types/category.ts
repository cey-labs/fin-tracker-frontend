import { CategoryType } from './enums';

export interface CategoryCreateRequest {
  name: string;
  categoryType: CategoryType;
  color: string;
  icon?: string;
}

export interface CategoryUpdateRequest {
  name: string;
  categoryType: CategoryType;
  color: string;
  icon?: string;
}

export interface CategoryResponse {
  id: number;
  name: string;
  categoryType: CategoryType;
  color: string;
  icon?: string;
  isSystemDefault: boolean;
}
