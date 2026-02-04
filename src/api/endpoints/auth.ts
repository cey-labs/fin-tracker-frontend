import axios from 'axios';
import { AuthResponse, LoginRequest, RegisterRequest, RefreshRequest } from '../../types/auth';

const baseURL = import.meta.env.VITE_API_BASE_URL;

export const authApi = {
  register: (body: RegisterRequest) =>
    axios.post<AuthResponse>(`${baseURL}/api/auth/register`, body).then((r) => r.data),

  login: (body: LoginRequest) =>
    axios.post<AuthResponse>(`${baseURL}/api/auth/login`, body).then((r) => r.data),

  refresh: (body: RefreshRequest) =>
    axios.post<{ accessToken: string }>(`${baseURL}/api/auth/refresh`, body).then((r) => r.data),

  logout: (refreshToken: string) =>
    axios.post(`${baseURL}/api/auth/logout`, { refreshToken }),
};
