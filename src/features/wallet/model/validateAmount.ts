import { formatCurrency } from '@/shared/lib';

export function validateAmount(amount: number, maxAmount: number): string | null {
  if (amount <= 0) return 'Geçerli bir tutar girin.';
  if (amount > maxAmount)
    return `Tek seferde en fazla ${formatCurrency(maxAmount)} girebilirsiniz.`;
  return null;
}
