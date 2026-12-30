export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  dateOfBirth: string; // yyyy-MM-dd
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  userId: number;
  name: string;
  email: string;
}

export interface RefreshRequest {
  refreshToken: string;
}
