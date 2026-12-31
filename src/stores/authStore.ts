import { create } from 'zustand';
import { queryClient } from '../api/queryClient';
import { AuthResponse } from '../types/auth';

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  currentUser: { id: number; name: string; email: string } | null;
  isAuthenticated: boolean;
  login: (response: AuthResponse) => void;
  logout: () => void;
}

const REFRESH_TOKEN_KEY = 'fin_tracker_refresh_token';

export const getStoredRefreshToken = () => localStorage.getItem(REFRESH_TOKEN_KEY);

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: null,
  refreshToken: getStoredRefreshToken(),
  currentUser: null,
  isAuthenticated: false,

  login: (response: AuthResponse) => {
    const previousUser = get().currentUser;
    localStorage.setItem(REFRESH_TOKEN_KEY, response.refreshToken);
    set({
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
      currentUser: { id: response.userId, name: response.name, email: response.email },
      isAuthenticated: true,
    });
    // Another tab may have signed in as someone else, which this tab picks up when it refreshes its session
    if (previousUser && previousUser.id !== response.userId) queryClient.resetQueries();
  },

  logout: () => {
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    set({
      accessToken: null,
      refreshToken: null,
      currentUser: null,
      isAuthenticated: false,
    });
    queryClient.clear();
  },
}));
