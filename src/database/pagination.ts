export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

export type PaginationInput = {
  page?: number | string;
  limit?: number | string;
};

export type PaginationParams = {
  page: number;
  limit: number;
  skip: number;
  take: number;
};

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

const toPositiveInteger = (value: number | string | undefined, fallback: number): number => {
  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    return fallback;
  }

  return parsed;
};

export const getPaginationParams = (input: PaginationInput = {}): PaginationParams => {
  const page = toPositiveInteger(input.page, DEFAULT_PAGE);
  const requestedLimit = toPositiveInteger(input.limit, DEFAULT_PAGE_SIZE);
  const limit = Math.min(requestedLimit, MAX_PAGE_SIZE);

  return {
    page,
    limit,
    skip: (page - 1) * limit,
    take: limit,
  };
};

export const createPaginationMeta = (
  total: number,
  pagination: Pick<PaginationParams, 'page' | 'limit'>,
): PaginationMeta => {
  const totalPages = Math.max(Math.ceil(total / pagination.limit), 1);

  return {
    page: pagination.page,
    limit: pagination.limit,
    total,
    totalPages,
    hasNextPage: pagination.page < totalPages,
    hasPreviousPage: pagination.page > 1,
  };
};

export const createPaginatedResult = <TData>(
  items: TData[],
  total: number,
  pagination: PaginationParams,
): { items: TData[]; pagination: PaginationMeta } => ({
  items,
  pagination: createPaginationMeta(total, pagination),
});
