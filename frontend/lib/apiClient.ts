import { ApiEnvelope, ApiErrorEnvelope, PaginationMeta } from '@/types';

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || '/api').replace(/\/+$/, '');

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: Array<{ field: string; message: string }>;

  constructor(
    message: string,
    status: number,
    code = 'API_ERROR',
    details?: Array<{ field: string; message: string }>
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export interface ApiResult<T> {
  data: T;
  meta?: PaginationMeta;
}

class ApiClient {
  private buildUrl(path: string, query?: Record<string, string | number | boolean | undefined | null>) {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    const full = `${API_BASE}${normalizedPath}`;
    if (!query) return full;

    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        params.set(key, String(value));
      }
    }
    const qs = params.toString();
    return qs ? `${full}?${qs}` : full;
  }

  async request<T>(
    path: string,
    options: RequestInit & {
      query?: Record<string, string | number | boolean | undefined | null>;
    } = {}
  ): Promise<ApiResult<T>> {
    const { query, headers, body, signal, ...rest } = options;
    const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
    const controller = new AbortController();
    const timeoutId = globalThis.setTimeout(() => controller.abort(), 15_000);
    const onExternalAbort = () => controller.abort();
    if (signal) {
      if (signal.aborted) controller.abort();
      else signal.addEventListener('abort', onExternalAbort, { once: true });
    }

    let response: Response;
    try {
      response = await fetch(this.buildUrl(path, query), {
        credentials: 'include',
        cache: 'no-store',
        signal: controller.signal,
        headers: {
          ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
          ...headers,
        },
        body,
        ...rest,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError' && !signal?.aborted) {
        throw new ApiError(
          'Request timed out. Please try again in a moment.',
          408,
          'TIMEOUT'
        );
      }
      throw new ApiError(
        'Unable to reach server. Please check your internet connection.',
        0,
        'NETWORK_ERROR'
      );
    } finally {
      globalThis.clearTimeout(timeoutId);
      signal?.removeEventListener('abort', onExternalAbort);
    }

    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');

    if (!response.ok) {
      if (isJson) {
        const errBody = (await response.json()) as ApiErrorEnvelope;
        throw new ApiError(
          errBody.error?.message || 'Request failed',
          response.status,
          errBody.error?.code || 'REQUEST_FAILED',
          errBody.error?.details
        );
      }
      throw new ApiError(`Request failed (${response.status})`, response.status);
    }

    const json = (await response.json()) as ApiEnvelope<T>;
    return { data: json.data, meta: json.meta };
  }

  async get<T>(
    path: string,
    query?: Record<string, string | number | boolean | undefined | null>
  ): Promise<ApiResult<T>> {
    return this.request<T>(path, { method: 'GET', query });
  }

  async post<T>(path: string, payload?: unknown): Promise<ApiResult<T>> {
    const body = payload instanceof FormData ? payload : JSON.stringify(payload ?? {});
    return this.request<T>(path, { method: 'POST', body });
  }

  async put<T>(path: string, payload?: unknown): Promise<ApiResult<T>> {
    return this.request<T>(path, {
      method: 'PUT',
      body: JSON.stringify(payload ?? {}),
    });
  }

  async delete<T>(
    path: string,
    options?: {
      query?: Record<string, string | number | boolean | undefined | null>;
      payload?: unknown;
    }
  ): Promise<ApiResult<T>> {
    return this.request<T>(path, {
      method: 'DELETE',
      query: options?.query,
      body: options?.payload ? JSON.stringify(options.payload) : undefined,
    });
  }

  getRawUrl(path: string, query?: Record<string, string | number | undefined>) {
    return this.buildUrl(path, query);
  }
}

export const apiClient = new ApiClient();
