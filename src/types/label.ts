export interface LabelCreateRequest {
  name: string;
  color: string;
}

export interface LabelUpdateRequest {
  name: string;
  color: string;
}

export interface LabelResponse {
  id: number;
  name: string;
  color: string;
}
