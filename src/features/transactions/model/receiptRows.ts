import { formatIban } from '@/shared/lib';

import { getChannelLabel, getTypeLabel } from './labels';
import type { Receipt } from './types';
import { t } from '@/shared/i18n';

export type DetailRow = readonly [label: string, value: string];

const getIban = (iban: string | null) => (iban ? formatIban(iban) : '-');

export const getReceiptRows = (receipt: Receipt): DetailRow[] => [
  [t('Dekont No'), receipt.receiptNo],
  [t('İşlem No'), receipt.transactionId],
  [t('Gönderen'), receipt.sender.name],
  [t('Gönderen IBAN'), getIban(receipt.sender.iban)],
  [t('Alıcı'), receipt.receiver.name],
  [t('Alıcı IBAN'), getIban(receipt.receiver.iban)],
  [t('İşlem Tipi'), getTypeLabel(receipt)],
  [t('Kategori'), receipt.category],
  [t('İşlem Tarihi'), receipt.formattedDate],
  [t('Kanal'), getChannelLabel(receipt.channel)],
  [t('Tutar'), receipt.formattedAmount],
  [t('İşlem Ücreti'), receipt.formattedFee],
];
