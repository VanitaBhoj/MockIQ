export const formatScore = (value: number | null): string => (value === null ? 'No data' : `${Math.round(value)}%`);

export const formatSignedPercent = (value: number): string => {
  if (value === 0) {
    return '0%';
  }

  return `${value > 0 ? '+' : ''}${value}%`;
};

export const formatDateTime = (value: string): string =>
  new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
