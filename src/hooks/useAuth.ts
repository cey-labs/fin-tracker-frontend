import { useMutation } from '@tanstack/react-query';
import { authApi } from '../api/endpoints/auth';
import { useAuthStore } from '../stores/authStore';
import { LoginRequest, RegisterRequest } from '../types/auth';

export function useLogin() {
  const login = useAuthStore((s) => s.login);
  return useMutation({
    meta: { showsOwnError: true },
    mutationFn: (body: LoginRequest) => authApi.login(body),
    onSuccess: (data) => login(data),
  });
}

export function useRegister() {
  const login = useAuthStore((s) => s.login);
  return useMutation({
    meta: { showsOwnError: true },
    mutationFn: (body: RegisterRequest) => authApi.register(body),
    onSuccess: (data) => login(data),
  });
}

export function useLogout() {
  const { refreshToken, logout } = useAuthStore();
  return useMutation({
    mutationFn: () => {
      if (refreshToken) authApi.logout(refreshToken);
      logout();
      return Promise.resolve();
    },
  });
}
