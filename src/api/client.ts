import axios, { AxiosRequestConfig } from 'axios';
import { useAuthStore } from '../stores/authStore';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

let isRefreshing = false;
let refreshPromise: Promise<string> | null = null;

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
    let newToken: string;

    if (isRefreshing && refreshPromise) {
      newToken = await refreshPromise;
    } else {
      isRefreshing = true;
      refreshPromise = (async () => {
        const refreshToken = useAuthStore.getState().refreshToken;
        if (!refreshToken) throw new Error('No refresh token');

        const res = await axios.post<{ accessToken: string }>(
          `${import.meta.env.VITE_API_BASE_URL}/api/auth/refresh`,
          { refreshToken }
        );
        useAuthStore.getState().updateToken(res.data.accessToken);
        return res.data.accessToken;
      })();

      try {
        newToken = await refreshPromise;
      } finally {
        isRefreshing = false;
        refreshPromise = null;
      }
    }

    originalConfig.headers = { ...originalConfig.headers, Authorization: `Bearer ${newToken}` };
    return client(originalConfig);
  } catch {
    useAuthStore.getState().logout();
    window.location.href = '/login';
    return Promise.reject(error);
  }
});

export default client;
