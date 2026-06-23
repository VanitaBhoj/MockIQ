import axios, { AxiosError } from 'axios';
import { authTokenStorage } from '@/lib/auth-token-storage';
import { env } from '@/lib/env';
import type { ApiResponse } from '@/types/api';
import type { AuthResponse } from '@/types/auth';

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 30_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = authTokenStorage.getAccessToken();

  // Let the browser add the multipart boundary. Keeping the client's default
  // application/json header here makes Multer receive an empty req.file.
  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    config.headers.delete('Content-Type');
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

let refreshPromise: Promise<string | null> | null = null;

const refreshAccessToken = async (): Promise<string | null> => {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refreshToken = authTokenStorage.getRefreshToken();

      if (!refreshToken) {
        return null;
      }

      try {
        const response = await axios.post<ApiResponse<AuthResponse>>(`${env.apiBaseUrl}/auth/refresh-token`, {
          refreshToken,
        });

        if (response.data.error) {
          return null;
        }

        authTokenStorage.setTokens(response.data.data.tokens);
        return response.data.data.tokens.accessToken;
      } catch {
        authTokenStorage.clearTokens();
        return null;
      }
    })().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config;

    if (error.response?.status !== 401 || !originalRequest || originalRequest.headers?.['x-auth-retried']) {
      throw error;
    }

    const accessToken = await refreshAccessToken();

    if (!accessToken) {
      throw error;
    }

    originalRequest.headers.Authorization = `Bearer ${accessToken}`;
    originalRequest.headers['x-auth-retried'] = 'true';

    return apiClient(originalRequest);
  },
);

export class ApiClientError extends Error {
  code: string;
  status?: number;

  constructor(message: string, code = 'API_ERROR', status?: number) {
    super(message);
    this.name = 'ApiClientError';
    this.code = code;
    this.status = status;
  }
}

export function normalizeApiError(error: unknown): ApiClientError {
  if (error instanceof AxiosError) {
    const response = error.response?.data as ApiResponse<null> | undefined;
    const apiError = response?.error;

    return new ApiClientError(
      apiError?.message ?? error.message,
      apiError?.code ?? 'API_ERROR',
      error.response?.status,
    );
  }

  if (error instanceof Error) {
    return new ApiClientError(error.message);
  }

  return new ApiClientError('Unexpected API error');
}

export async function unwrapApiResponse<TData>(request: Promise<{ data: ApiResponse<TData> }>): Promise<TData> {
  try {
    const response = await request;

    if (response.data.error) {
      throw new ApiClientError(response.data.error.message, response.data.error.code);
    }

    return response.data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
