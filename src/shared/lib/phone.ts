export const parsePhoneInput = (text: string): string =>
  text
    .replace(/\D/g, '')
    .replace(/^(90(?=5)|0)/, '')
    .slice(0, 10);

export const formatPhone = (digits: string): string => {
  if (digits === '') return '';
  const area = digits.length > 3 ? `(${digits.slice(0, 3)})` : `(${digits}`;
  const rest = [digits.slice(3, 6), digits.slice(6, 8), digits.slice(8, 10)].filter(Boolean);
  return [area, ...rest].join(' ');
};

export const applyPhoneEdit = (previousDigits: string, text: string): string => {
  const digits = parsePhoneInput(text);
  const isDeletingSeparator =
    digits === previousDigits && text.length < formatPhone(previousDigits).length;
  return isDeletingSeparator ? previousDigits.slice(0, -1) : digits;
};

export const isValidPhone = (digits: string): boolean => /^5\d{9}$/.test(digits);
