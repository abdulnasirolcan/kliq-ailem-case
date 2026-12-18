import {
  formatCurrency,
  IDENTITY_NUMBER_LENGTH,
  isValidIdentityNumber,
  isValidTurkishIban,
  TR_IBAN_LENGTH,
} from '@/shared/lib';

const NAME_PATTERN = /^[A-Za-zÇĞİÖŞÜÂÎÛçğıöşüâîû]{2,}(?:[ '-][A-Za-zÇĞİÖŞÜÂÎÛçğıöşüâîû]{2,})+$/;

export function getIbanError(iban: string, ownIban: string | undefined, isFinished: boolean) {
  if (iban.length <= 2) return null;
  if (iban.length < TR_IBAN_LENGTH && !isFinished) return null;
  if (iban.length !== TR_IBAN_LENGTH) return 'IBAN, TR dahil 26 karakter olmalı.';
  if (iban === ownIban) return 'Kendi hesabınıza FAST ile gönderim yapamazsınız.';
  if (!isValidTurkishIban(iban)) return 'IBAN hatalı görünüyor. Lütfen kontrol edin.';
  return null;
}

export function getIdentityNumberError(identityNumber: string, isFinished: boolean) {
  if (identityNumber === '') return null;
  if (identityNumber.startsWith('0')) return 'TCKN 0 ile başlayamaz.';
  if (identityNumber.length < IDENTITY_NUMBER_LENGTH && !isFinished) return null;
  if (identityNumber.length !== IDENTITY_NUMBER_LENGTH) return 'TCKN 11 haneli olmalı.';
  if (!isValidIdentityNumber(identityNumber)) return 'Geçerli bir TCKN girin.';
  return null;
}

export const isValidRecipientName = (name: string) => NAME_PATTERN.test(name.trim());

export function getRecipientNameError(name: string, isFinished: boolean) {
  if (name.trim() === '' || !isFinished) return null;
  return isValidRecipientName(name) ? null : 'Alıcının adını ve soyadını girin.';
}

export function validateTransferAmount(amount: number, balance: number, maxAmount: number) {
  if (amount <= 0) return 'Göndermek istediğiniz tutarı girin.';
  if (amount > maxAmount)
    return `Tek seferde en fazla ${formatCurrency(maxAmount)} gönderebilirsiniz.`;
  if (amount > balance) return 'Bakiyeniz bu tutar için yeterli değil.';
  return null;
}
