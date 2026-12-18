const MAX_INTEGER_DIGITS = 9;

const integerFormatter = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 });

export interface AmountInput {
  text: string;
  amount: number;
}

export function readAmountInput(raw: string, decimals = 2): AmountInput {
  const typedDot = decimals > 0 && raw.endsWith('.') && !raw.includes(',');
  const text = typedDot ? `${raw.slice(0, -1)},` : raw;
  const commaIndex = decimals > 0 ? text.indexOf(',') : -1;
  const integerPart = commaIndex === -1 ? text : text.slice(0, commaIndex);
  const fraction =
    commaIndex === -1
      ? null
      : text
          .slice(commaIndex + 1)
          .replace(/\D/g, '')
          .slice(0, decimals);
  const integerDigits = integerPart
    .replace(/\D/g, '')
    .replace(/^0+(?=\d)/, '')
    .slice(0, MAX_INTEGER_DIGITS);

  if (integerDigits === '' && fraction === null) return { text: '', amount: 0 };

  const integer = Number(integerDigits || '0');
  const integerText = integerFormatter.format(integer);
  return {
    text: fraction === null ? integerText : `${integerText},${fraction}`,
    amount: fraction ? Number(`${integer}.${fraction}`) : integer,
  };
}

export const formatAmountInput = (amount: number, decimals = 2): string =>
  amount > 0
    ? new Intl.NumberFormat('tr-TR', { maximumFractionDigits: decimals }).format(amount)
    : '';
