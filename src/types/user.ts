export interface UserResponse {
  id: number;
  name: string;
  email: string;
  dateOfBirth: string;
  age: number;
}

export interface UserUpdateRequest {
  name: string;
  email: string;
  dateOfBirth: string;
}
