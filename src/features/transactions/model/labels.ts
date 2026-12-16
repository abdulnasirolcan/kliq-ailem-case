import type { Transaction, TransactionStatus } from './types';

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

export const getTypeLabel = ({ type, channel }: Pick<Transaction, 'type' | 'channel'>) => {
  if (type === 'INCOME') return 'Gelen Transfer';
  return channel.endsWith('_TRANSFER') ? 'Giden Transfer' : 'Harcama';
};

export const statusLabels: Record<TransactionStatus, string> = {
  COMPLETED: 'Tamamlandı',
  PENDING_APPROVAL: 'Onay Bekliyor',
  REJECTED: 'Reddedildi',
};
