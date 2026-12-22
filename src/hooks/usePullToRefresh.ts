import { useCallback, useRef, useState } from 'react';

/**
 * Pull-to-refresh state for a RefreshControl: the spinner stays up until the
 * refetch settles, instead of vanishing the moment the finger lifts.
 */
export const usePullToRefresh = (refresh: () => Promise<unknown> | unknown) => {
  const [refreshing, setRefreshing] = useState(false);
  const latest = useRef(refresh);
  latest.current = refresh;

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    Promise.resolve()
      .then(() => latest.current())
      .catch(() => undefined)
      .finally(() => setRefreshing(false));
  }, []);

  return { refreshing, onRefresh };
};
