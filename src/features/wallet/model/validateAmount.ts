import { formatCurrency } from '@/shared/lib';
import { t } from '@/shared/i18n';

export function validateAmount(
  amount: number,
  maxAmount: number,
  currency?: string,
): string | null {
  if (amount <= 0) return t('Geçerli bir tutar girin.');
  if (amount > maxAmount)
    return t('Tek seferde en fazla {{amount}} girebilirsiniz.', {
      amount: formatCurrency(maxAmount, currency),
    });
  return null;
}
