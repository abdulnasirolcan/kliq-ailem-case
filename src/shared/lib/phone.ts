export const parsePhoneInput = (text: string): string =>
  text
    .replace(/\D/g, '')
    .replace(/^(90(?=5)|0)/, '')
    .slice(0, 10);

export const formatPhone = (digits: string): string =>
  [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 8), digits.slice(8, 10)]
    .filter(Boolean)
    .join(' ');

export const isValidPhone = (digits: string): boolean => /^5\d{9}$/.test(digits);
