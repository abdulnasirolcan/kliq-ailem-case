export const IDENTITY_NUMBER_LENGTH = 11;

export function isValidIdentityNumber(value: string): boolean {
  if (!/^[1-9]\d{10}$/.test(value)) return false;
  const digits = Array.from(value, Number);
  const sumAt = (indexes: number[]) =>
    indexes.reduce((sum, index) => sum + (digits[index] ?? 0), 0);
  const odd = sumAt([0, 2, 4, 6, 8]);
  const even = sumAt([1, 3, 5, 7]);
  const tenth = (((odd * 7 - even) % 10) + 10) % 10;
  const eleventh = sumAt([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) % 10;
  return digits[9] === tenth && digits[10] === eleventh;
}
