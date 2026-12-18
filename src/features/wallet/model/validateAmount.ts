import { formatCurrency } from '@/shared/lib';
import { t } from '@/shared/i18n';

export function validateAmount(amount: number, maxAmount: number): string | null {
  if (amount <= 0) return t('Geçerli bir tutar girin.');
  if (amount > maxAmount)
    return `Tek seferde en fazla ${formatCurrency(maxAmount)} girebilirsiniz.`;
  return null;
}
