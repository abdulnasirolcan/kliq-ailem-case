import {
  formatCurrency,
  IDENTITY_NUMBER_LENGTH,
  isValidIdentityNumber,
  isValidTurkishIban,
  TR_IBAN_LENGTH,
} from '@/shared/lib';
import { t } from '@/shared/i18n';

const NAME_PATTERN = /^[A-Za-zÇĞİÖŞÜÂÎÛçğıöşüâîû]{2,}(?:[ '-][A-Za-zÇĞİÖŞÜÂÎÛçğıöşüâîû]{2,})+$/;

export function getIbanError(iban: string, ownIban: string | undefined, isFinished: boolean) {
  if (iban.length <= 2) return null;
  if (iban.length < TR_IBAN_LENGTH && !isFinished) return null;
  if (iban.length !== TR_IBAN_LENGTH) return t('IBAN, TR dahil 26 karakter olmalı.');
  if (iban === ownIban) return t('Kendi hesabınıza FAST ile gönderim yapamazsınız.');
  if (!isValidTurkishIban(iban)) return t('IBAN hatalı görünüyor. Lütfen kontrol edin.');
  return null;
}

export function getIdentityNumberError(identityNumber: string, isFinished: boolean) {
  if (identityNumber === '') return null;
  if (identityNumber.startsWith('0')) return t('TCKN 0 ile başlayamaz.');
  if (identityNumber.length < IDENTITY_NUMBER_LENGTH && !isFinished) return null;
  if (identityNumber.length !== IDENTITY_NUMBER_LENGTH) return t('TCKN 11 haneli olmalı.');
  if (!isValidIdentityNumber(identityNumber)) return t('Geçerli bir TCKN girin.');
  return null;
}

export const isValidRecipientName = (name: string) => NAME_PATTERN.test(name.trim());

export function validateTransferAmount(amount: number, balance: number, maxAmount: number) {
  if (amount <= 0) return t('Göndermek istediğiniz tutarı girin.');
  if (amount > maxAmount)
    return t('Tek seferde en fazla {{amount}} gönderebilirsiniz.', {
      amount: formatCurrency(maxAmount),
    });
  if (amount > balance) return t('Bakiyeniz bu tutar için yeterli değil.');
  return null;
}
