const BASE = (
  import.meta.env.VITE_API_URL ||
  'http://localhost:8080/api'
).replace(/\/$/, '');

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

export const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : 'Erro inesperado.';

export async function api<T>(
  path: string,
  options: {
    token?: string;
    method?: string;
    body?: unknown;
    signal?: AbortSignal;
  } = {}
): Promise<T> {

  const headers: Record<string, string> = {};

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(BASE + path, {
    method: options.method || 'GET',
    headers,
    body: options.body === undefined
      ? undefined
      : JSON.stringify(options.body),
    signal: options.signal
  });

  const text = await response.text();

  let data: unknown;

  try {
    data = text ? JSON.parse(text) : undefined;
  } catch {
    data = undefined;
  }

  if (!response.ok) {
    if (response.status === 401 && options.token) {
      window.dispatchEvent(
        new CustomEvent('stocksense:unauthorized', {
          detail: options.token
        })
      );
    }

    const detail =
      data &&
      typeof data === 'object' &&
      'message' in data &&
      typeof data.message === 'string'
        ? data.message
        : undefined;

    const fallback: Record<number, string> = {
      400: 'Dados inválidos.',
      401: 'Credenciais inválidas ou sessão expirada.',
      403: 'Você não tem permissão para esta operação.',
      404: 'Registro não encontrado.',
      409: 'Conflito com uma regra de negócio.'
    };

    throw new ApiError(
      response.status,
      detail || fallback[response.status] ||
      `Erro HTTP ${response.status}`
    );
  }

  return data as T;
}