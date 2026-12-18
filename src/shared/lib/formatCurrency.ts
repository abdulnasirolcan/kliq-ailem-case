const DEFAULT_CURRENCY = 'TRY';
const FRACTION = { minimumFractionDigits: 2, maximumFractionDigits: 2 } as const;

const decimalFormatter = new Intl.NumberFormat('tr-TR', FRACTION);
const currencyFormatters = new Map<string, Intl.NumberFormat | null>();

const getCurrencyFormatter = (currency: string): Intl.NumberFormat | null => {
  if (!currencyFormatters.has(currency)) {
    try {
      currencyFormatters.set(
        currency,
        new Intl.NumberFormat('tr-TR', { ...FRACTION, style: 'currency', currency }),
      );
    } catch {
      currencyFormatters.set(currency, null);
    }
  }
  return currencyFormatters.get(currency) ?? null;
};

export const formatCurrency = (amount: number, currency: string = DEFAULT_CURRENCY): string => {
  const code = currency.toUpperCase();
  if (code === DEFAULT_CURRENCY) return `${decimalFormatter.format(amount)} TL`;
  return getCurrencyFormatter(code)?.format(amount) ?? `${decimalFormatter.format(amount)} ${code}`;
};

export const maskCurrency = (currency?: string): string =>
  formatCurrency(0, currency).replace(/\d[\d.,]*/, '••••••');

export const getCurrencySymbol = (currency: string = DEFAULT_CURRENCY): string => {
  const code = currency.toUpperCase();
  if (code === DEFAULT_CURRENCY) return 'TL';
  const formatter = getCurrencyFormatter(code);
  if (typeof formatter?.formatToParts !== 'function') return code;
  return formatter.formatToParts(0).find(({ type }) => type === 'currency')?.value ?? code;
};

export const formatSignedCurrency = (amount: number, currency?: string): string =>
  `${amount < 0 ? '-' : '+'}${formatCurrency(Math.abs(amount), currency)}`;
