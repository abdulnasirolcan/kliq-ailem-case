import { formatIban } from '@/shared/lib';

import { getChannelLabel, typeLabels } from './labels';
import type { Receipt } from './types';

export type DetailRow = readonly [label: string, value: string];

const getIban = (iban: string | null) => (iban ? formatIban(iban) : '-');

export const getReceiptRows = (receipt: Receipt): DetailRow[] => [
  ['Dekont No', receipt.receiptNo],
  ['İşlem No', receipt.transactionId],
  ['Gönderen', receipt.sender.name],
  ['Gönderen IBAN', getIban(receipt.sender.iban)],
  ['Alıcı', receipt.receiver.name],
  ['Alıcı IBAN', getIban(receipt.receiver.iban)],
  ['İşlem Tipi', typeLabels[receipt.type]],
  ['Kategori', receipt.category],
  ['İşlem Tarihi', receipt.formattedDate],
  ['Kanal', getChannelLabel(receipt.channel)],
  ['Tutar', receipt.formattedAmount],
  ['İşlem Ücreti', receipt.formattedFee],
];
