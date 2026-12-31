import { QueryClient } from '@tanstack/react-query';

/** Caches the signed-in user's data, so authStore empties it whenever that user changes. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});
