const pad = (value: number) => String(value).padStart(2, '0');

export const toDayKey = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const parseDay = (day: string): Date => {
  const [year = 0, month = 1, dayOfMonth = 1] = day.split('-').map(Number);
  return new Date(year, month - 1, dayOfMonth);
};

export const formatDay = (day: string): string => day.split('-').reverse().join('.');
