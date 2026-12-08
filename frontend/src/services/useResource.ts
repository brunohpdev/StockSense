import { useEffect, useState } from 'react';
import { api, errorMessage } from './api';

export function useResource<T>(
  path: string,
  token: string
) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let alive = true;

    setLoading(true);
    setError('');
    setData(null);

    api<T>(path, {
      token,
      signal: controller.signal
    })
      .then(value => {
        if (alive) setData(value);
      })
      .catch(e => {
        if (alive) setError(errorMessage(e));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
      controller.abort();
    };
  }, [path, token, version]);

  return {
    data,
    error,
    loading,
    reload: () => setVersion(v => v + 1)
  };
}