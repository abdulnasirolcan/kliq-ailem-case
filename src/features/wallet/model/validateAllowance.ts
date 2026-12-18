import { t } from '@/shared/i18n';

export function validateAllowance(amount: number, balance: number): string | null {
  if (amount <= 0) return t('Göndermek istediğiniz tutarı girin.');
  if (amount > balance) return t('Bakiyeniz bu tutar için yeterli değil.');
  return null;
}
