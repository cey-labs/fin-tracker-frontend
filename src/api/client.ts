import axios, { AxiosRequestConfig } from 'axios';
import { useAuthStore } from '../stores/authStore';
import { refreshSession } from './session';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

// Request interceptor — attach Bearer token
client.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor — transparent token refresh on 401
client.interceptors.response.use(undefined, async (error) => {
  const originalConfig: AxiosRequestConfig & { _retry?: boolean } = error.config;

  if (error.response?.status !== 401 || originalConfig._retry) {
    return Promise.reject(error);
  }

  originalConfig._retry = true;

  try {
    const newToken = await refreshSession();
    originalConfig.headers = { ...originalConfig.headers, Authorization: `Bearer ${newToken}` };
    return client(originalConfig);
  } catch {
    useAuthStore.getState().logout();
    window.location.href = '/login';
    return Promise.reject(error);
  }
});

export default client;
