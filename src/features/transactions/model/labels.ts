import type { TransactionStatus, TransactionType } from './types';

const channelLabels: Record<string, string> = {
  ATM_QR: 'ATM (QR)',
  E_COMMERCE: 'İnternet Alışverişi',
  FAST_TRANSFER: 'FAST',
  INTERNAL_TRANSFER: 'Hesaplar Arası Transfer',
  MOBILE_APP: 'Mobil Uygulama',
  POS_CHIP: 'POS (Çipli)',
  POS_CONTACTLESS: 'POS (Temassız)',
};

export const getChannelLabel = (channel: string) => channelLabels[channel] ?? channel;

export const typeLabels: Record<TransactionType, string> = {
  EXPENSE: 'Harcama',
  INCOME: 'Gelen Transfer',
};

export const statusLabels: Record<TransactionStatus, string> = {
  COMPLETED: 'Tamamlandı',
  PENDING_APPROVAL: 'Onay Bekliyor',
  REJECTED: 'Reddedildi',
};
