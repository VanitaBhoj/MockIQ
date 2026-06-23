export type ApiErrorBody = {
  code: string;
  message: string;
};

export type ApiResponse<TData> = {
  data: TData;
  meta: {
    requestId?: string;
    [key: string]: unknown;
  };
  error: ApiErrorBody | null;
};
