import type { ApiErrorBody, ApiResponse, ResponseMeta } from '../types/api.js';

export const successResponse = <TData>(
  data: TData,
  meta: ResponseMeta = {},
): ApiResponse<TData> => ({
  data,
  meta,
  error: null,
});

export const errorResponse = (
  code: string,
  message: string,
  meta: ResponseMeta = {},
): ApiResponse<null> => ({
  data: null,
  meta,
  error: {
    code,
    message,
  } satisfies ApiErrorBody,
});
