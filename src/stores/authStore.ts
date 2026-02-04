import { create } from 'zustand';
import { AuthResponse } from '../types/auth';

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  currentUser: { id: number; name: string; email: string } | null;
  isAuthenticated: boolean;
  login: (response: AuthResponse) => void;
  logout: () => void;
  updateToken: (accessToken: string) => void;
}

const REFRESH_TOKEN_KEY = 'fin_tracker_refresh_token';

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  refreshToken: localStorage.getItem(REFRESH_TOKEN_KEY),
  currentUser: null,
  isAuthenticated: false,

  login: (response: AuthResponse) => {
    localStorage.setItem(REFRESH_TOKEN_KEY, response.refreshToken);
    set({
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
      currentUser: response.user,
      isAuthenticated: true,
    });
  },

  logout: () => {
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    set({
      accessToken: null,
      refreshToken: null,
      currentUser: null,
      isAuthenticated: false,
    });
  },

  updateToken: (accessToken: string) => {
    set({ accessToken });
  },
}));
