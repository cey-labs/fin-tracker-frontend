import axios from 'axios';
import { authApi } from './endpoints/auth';
import { getStoredRefreshToken, useAuthStore } from '../stores/authStore';

const RETRY_DELAY_MS = 1100;

let pending: Promise<string> | null = null;

async function refreshOnce(): Promise<string> {
  // Read from storage, not the store: another tab may have rotated the token.
  const refreshToken = getStoredRefreshToken();
  if (!refreshToken) throw new Error('No refresh token');

  try {
    const res = await authApi.refresh({ refreshToken });
    useAuthStore.getState().login(res);
    return res.accessToken;
  } catch (error) {
    // 400 means the backend rejected the token. Anything else (offline, server error) leaves it usable.
    // Skip the logout if another tab has replaced the token in the meantime.
    const rejected = axios.isAxiosError(error) && error.response?.status === 400;
    if (rejected && getStoredRefreshToken() === refreshToken) {
      useAuthStore.getState().logout();
    }
    throw error;
  }
}

/**
 * Exchange the stored refresh token for a new session. The backend revokes the old
 * refresh token each time, so concurrent callers share a single request.
 */
export function refreshSession(): Promise<string> {
  pending ??= refreshOnce()
    .catch(async (error) => {
      if (!getStoredRefreshToken()) throw error;
      // The backend can't issue two refresh tokens to a user within the same second (e.g. quick reloads).
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
      return refreshOnce();
    })
    .finally(() => {
      pending = null;
    });
  return pending;
}
