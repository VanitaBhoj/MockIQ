export type SortOrder = 'asc' | 'desc';

export type DateRangeInput = {
  from?: Date | string;
  to?: Date | string;
};

export const normalizeSearchTerm = (search?: string): string | undefined => {
  const normalized = search?.trim();
  return normalized ? normalized : undefined;
};

export const parseCsvFilter = (value?: string | string[]): string[] | undefined => {
  const values = Array.isArray(value) ? value : value?.split(',');

  const parsed = values?.map((item) => item.trim()).filter(Boolean);
  return parsed && parsed.length > 0 ? parsed : undefined;
};

export const buildInFilter = <TValue extends string>(
  values?: TValue[],
): { in: TValue[] } | undefined => {
  return values && values.length > 0 ? { in: values } : undefined;
};

export const buildDateRangeFilter = (
  range: DateRangeInput,
): { gte?: Date; lte?: Date } | undefined => {
  const filter: { gte?: Date; lte?: Date } = {};

  if (range.from) {
    filter.gte = new Date(range.from);
  }

  if (range.to) {
    filter.lte = new Date(range.to);
  }

  return Object.keys(filter).length > 0 ? filter : undefined;
};

export const buildSearchFilter = <TField extends string>(
  fields: TField[],
  search?: string,
): Array<Record<TField, { contains: string; mode: 'insensitive' }>> | undefined => {
  const term = normalizeSearchTerm(search);

  if (!term) {
    return undefined;
  }

  return fields.map((field) => ({
    [field]: {
      contains: term,
      mode: 'insensitive',
    },
  })) as Array<Record<TField, { contains: string; mode: 'insensitive' }>>;
};

export const cleanFilter = <TFilter extends Record<string, unknown>>(filter: TFilter): Partial<TFilter> => {
  return Object.fromEntries(
    Object.entries(filter).filter(([, value]) => value !== undefined && value !== null),
  ) as Partial<TFilter>;
};

export const normalizeSortOrder = (order?: string): SortOrder => {
  return order?.toLowerCase() === 'asc' ? 'asc' : 'desc';
};
