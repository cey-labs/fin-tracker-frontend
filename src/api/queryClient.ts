import { MutationCache, QueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useUiStore } from '../stores/uiStore';
import { errorMessage } from './errorMessage';

/** Caches the signed-in user's data, so authStore empties it whenever that user changes. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      // Without data the page would look empty, so let LoadErrorBoundary replace it. Otherwise keep the old data.
      throwOnError: (_error, query) => query.state.data === undefined,
      // By default requests wait silently while offline. Let them fail, so that the user is told.
      networkMode: 'always',
      refetchOnReconnect: true,
    },
    mutations: { networkMode: 'always' },
  },
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      // Set by forms that show the error themselves. A 401 means the session ended, which leads to the login page.
      const handled = mutation.meta?.showsOwnError || (isAxiosError(error) && error.response?.status === 401);
      if (!handled) useUiStore.getState().showToast(errorMessage(error), 'error');
    },
  }),
});
