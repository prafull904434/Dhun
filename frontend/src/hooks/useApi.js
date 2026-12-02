import { useCallback, useEffect, useState } from 'react';
import { errorMessage } from '../api/client';

/**
 * Loads data from the API. On error, data that was already loaded stays on screen.
 * `setData` lets pages make optimistic changes to the loaded data.
 */
export function useApi(fetcher, deps) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    fetcher()
      .then((data) => { if (active) setState({ data, loading: false, error: null }); })
      .catch((error) => { if (active) setState((s) => ({ ...s, loading: false, error: errorMessage(error) })); });
    return () => { active = false; };
  }, [...deps, attempt]); // eslint-disable-line react-hooks/exhaustive-deps

  const setData = useCallback((update) => {
    setState((s) => ({ ...s, data: typeof update === 'function' ? update(s.data) : update }));
  }, []);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  return { ...state, setData, reload };
}
