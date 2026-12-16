const formatter = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 });

export const parseAmountInput = (text: string): number => Number(text.replace(/\D/g, ''));

export const formatAmountInput = (amount: number): string =>
  amount > 0 ? formatter.format(amount) : '';
