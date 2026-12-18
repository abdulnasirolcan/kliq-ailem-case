import { findTurkishIban } from '@/shared/lib';

import { isValidRecipientName } from './validateTransfer';

const LABEL = /^(ad\s*soyad|alıcı|alici|name|ad)\s*[:=-]\s*/i;

export interface ScannedTransfer {
  iban: string;
  name?: string;
}

export function readTransferQr(text: string): ScannedTransfer | null {
  const iban = findTurkishIban(text);
  if (!iban) return null;
  const name = text
    .split(/\r?\n|\|/)
    .map((part) => part.trim().replace(LABEL, ''))
    .find((part) => !/\d/.test(part) && isValidRecipientName(part));
  return name ? { iban, name } : { iban };
}
