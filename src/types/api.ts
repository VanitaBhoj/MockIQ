export type ResponseMeta = Record<string, unknown>;

export type ApiErrorBody = {
  code: string;
  message: string;
};

export type ApiResponse<TData> = {
  data: TData;
  meta: ResponseMeta;
  error: ApiErrorBody | null;
};
