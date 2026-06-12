import { useState, useEffect } from 'react';
import { api } from '../apiClient.js';

interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useApi<T>(
  method: string,
  path: string,
  body?: unknown,
  deps: unknown[] = [],
) {
  const [state, setState] = useState<ApiState<T>>({ data: null, loading: true, error: null });

  useEffect(() => {
    setState({ data: null, loading: true, error: null });
    api<T>(method, path, body)
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((err: unknown) =>
        setState({ data: null, loading: false, error: (err as Error).message }),
      );
    // deps are caller-controlled
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return state;
}
