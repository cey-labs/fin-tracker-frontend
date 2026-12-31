export interface UserResponse {
  id: number;
  name: string;
  email: string;
  dob: string | null; // called dateOfBirth in requests
  age: number;
}

export interface UserUpdateRequest {
  name: string;
  email: string;
  dateOfBirth: string;
}
