import { QueryClient } from '@tanstack/react-query';
import { restoreSavedQueries, saveQueriesOnChange } from './saved';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});

restoreSavedQueries(queryClient);
saveQueriesOnChange(queryClient);

export { forgetQueries } from './saved';
